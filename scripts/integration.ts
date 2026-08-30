import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const STANDARD = "4.7.2-stable";
const MONO = "4.7.2-stable_mono";

function mise(...args: string[]): string {
  const result = spawnSync("mise", args, { encoding: "utf8", shell: false });
  if (result.status !== 0) {
    throw new Error(`mise ${args.join(" ")} failed\n${result.stdout}\n${result.stderr}`);
  }
  return `${result.stdout}${result.stderr}`.trim();
}

function walk(root: string): string[] {
  const result: string[] = [];
  for (const entry of readdirSync(root)) {
    const path = join(root, entry);
    result.push(path);
    if (statSync(path).isDirectory()) {
      result.push(...walk(path));
    }
  }
  return result;
}

function runGodot(version: string, mono: boolean): void {
  const output = mise("exec", `godot@${version}`, "--", "godot", "--headless", "--version");
  if (!output.startsWith("4.7.2")) {
    throw new Error(`Unexpected Godot version output: ${output}`);
  }
  if (output.includes(".mono") !== mono) {
    throw new Error(`Unexpected Godot variant output: ${output}`);
  }
}

mise("plugins", "link", "--force", "godot", process.cwd());
mise("install", `godot@${STANDARD}`, `godot@${MONO}`);

const standardRoot = mise("where", `godot@${STANDARD}`);
const monoRoot = mise("where", `godot@${MONO}`);
if (standardRoot === monoRoot) {
  throw new Error("Standard and Mono resolved to the same installation path");
}

const standardPaths = walk(standardRoot);
const monoPaths = walk(monoRoot);
const launcher = process.platform === "win32" ? "godot.cmd" : "godot";
for (const paths of [standardPaths, monoPaths]) {
  if (!paths.includes(join(paths === standardPaths ? standardRoot : monoRoot, "bin", launcher))) {
    throw new Error(`Missing ${launcher}`);
  }
}
if (standardPaths.some((path) => path.includes("GodotSharp"))) {
  throw new Error("Standard installation unexpectedly contains GodotSharp");
}
if (!monoPaths.some((path) => path.endsWith(join("GodotSharp", "Api")))) {
  throw new Error("Mono installation is missing GodotSharp/Api");
}
if (!monoPaths.some((path) => path.endsWith(join("GodotSharp", "Tools")))) {
  throw new Error("Mono installation is missing GodotSharp/Tools");
}
if (process.platform === "win32") {
  for (const paths of [standardPaths, monoPaths]) {
    if (!paths.some((path) => path.endsWith("_console.exe"))) {
      throw new Error("Windows installation is missing the console executable");
    }
    if (!paths.some((path) => /Godot_v.*\.exe$/.test(path) && !path.endsWith("_console.exe"))) {
      throw new Error("Windows installation is missing the GUI executable");
    }
  }
}
if (process.platform === "darwin" && !monoPaths.some((path) => path.includes("Godot_mono.app"))) {
  throw new Error("Mono macOS application bundle was not preserved");
}

runGodot(STANDARD, false);
runGodot(MONO, true);
mise("uninstall", "--yes", `godot@${MONO}`);
runGodot(STANDARD, false);
mise("install", `godot@${MONO}`);
runGodot(MONO, true);
