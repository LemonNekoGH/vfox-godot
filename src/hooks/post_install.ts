import * as cmd from "cmd";
import * as file from "file";
import { buildInstallPlan } from "../lib/install_layout";
import { resolveVersion } from "../lib/versions";

function join(root: string, parts: string[]): string {
  return file.join_path(root, ...parts);
}

function quotePosixShellArgument(value: string): string {
  return `'${value.split("'").join(`'"'"'`)}'`;
}

PLUGIN.PostInstall = function (this: VfoxPlugin, ctx: PostInstallContext) {
  const version = resolveVersion(ctx.runtimeVersion);
  const plan = buildInstallPlan(version, RUNTIME.osType, RUNTIME.archType);

  for (const required of plan.required) {
    const path = join(ctx.rootPath, required);
    if (!file.exists(path)) {
      error(`unexpected-archive-layout: missing ${path}`);
    }
  }

  for (const operation of plan.moves) {
    file.move(
      join(ctx.rootPath, operation.source),
      join(ctx.rootPath, operation.destination),
    );
  }

  const temporaryLauncher = file.join_path(ctx.rootPath, ".godot-launcher.tmp");
  const handle = io.open(temporaryLauncher, "w");
  if (!handle) {
    error(`unexpected-archive-layout: cannot create launcher in ${ctx.rootPath}`);
  }

  if (plan.platform.os === "windows") {
    const target = plan.launcherTarget.join("\\");
    handle.write(
      `@echo off\r\n"%~dp0..\\payload\\${target}" %*\r\n@exit /b %errorlevel%\r\n`,
    );
  } else {
    const target = plan.launcherTarget.join("/");
    handle.write(
      "#!/bin/sh\n"
      + "bin_dir=$(CDPATH= cd -P \"$(dirname \"$0\")\" && pwd)\n"
      + `exec "$bin_dir/../payload/${target}" "$@"\n`,
    );
  }
  handle.close();

  const launcher = file.join_path(ctx.rootPath, "bin", plan.launcherName);
  file.move(temporaryLauncher, launcher);
  if (plan.platform.os !== "windows") {
    cmd.exec(`chmod +x ${quotePosixShellArgument(launcher)}`);
  }
};
