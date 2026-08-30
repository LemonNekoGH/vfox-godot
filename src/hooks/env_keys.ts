import * as file from "file";

PLUGIN.EnvKeys = function (this: VfoxPlugin, ctx: EnvKeysContext) {
  return [{ key: "PATH", value: file.join_path(ctx.path, "bin") }];
};
