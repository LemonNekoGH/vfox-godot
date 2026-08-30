import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const HOOKS = ["available.lua", "pre_install.lua", "post_install.lua", "env_keys.lua"];

describe("generated plugin", () => {
  it("contains exactly the required hooks", () => {
    expect(readdirSync("hooks").sort()).toEqual([...HOOKS].sort());
    expect(readFileSync("metadata.lua", "utf8")).toContain('name = "godot"');
  });

  it.each([
    ["available.lua", "Available"],
    ["pre_install.lua", "PreInstall"],
    ["post_install.lua", "PostInstall"],
    ["env_keys.lua", "EnvKeys"],
  ])("preserves the implicit receiver in %s", (file, method) => {
    const lua = readFileSync(join("hooks", file), "utf8");
    expect(lua).toContain(`PLUGIN.${method} = function(self,`);
  });

  it("uses root-relative modules without runtime dependency leaks", () => {
    const generated = [
      ...HOOKS.map((file) => readFileSync(join("hooks", file), "utf8")),
      ...readdirSync("lib").map((file) => readFileSync(join("lib", file), "utf8")),
    ].join("\n");
    expect(generated).toContain('require("lib.versions")');
    expect(generated).not.toMatch(/node|factorio/i);
  });
});
