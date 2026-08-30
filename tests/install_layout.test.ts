import { describe, expect, it } from "vitest";
import { buildInstallPlan } from "../src/lib/install_layout";
import { parseVersion } from "../src/lib/versions";

describe("installation layouts", () => {
  it("keeps Linux Mono files together", () => {
    const plan = buildInstallPlan(parseVersion("4.7.2-stable_mono"), "linux", "amd64");
    expect(plan.required).toEqual([
      ["Godot_v4.7.2-stable_mono_linux_x86_64", "Godot_v4.7.2-stable_mono_linux.x86_64"],
      ["Godot_v4.7.2-stable_mono_linux_x86_64", "GodotSharp"],
    ]);
    expect(plan.moves).toHaveLength(1);
  });

  it("keeps the Windows Standard GUI/console pair", () => {
    const plan = buildInstallPlan(parseVersion("4.7.2-stable"), "windows", "amd64");
    expect(plan.required).toEqual([
      ["Godot_v4.7.2-stable_win64.exe"],
      ["Godot_v4.7.2-stable_win64_console.exe"],
    ]);
    expect(plan.launcherTarget).toEqual(["Godot_v4.7.2-stable_win64_console.exe"]);
    expect(plan.launcherName).toBe("godot.cmd");
  });

  it.each([
    ["4.7.2-stable", "Godot.app"],
    ["4.7.2-stable_mono", "Godot_mono.app"],
  ])("preserves the macOS bundle for %s", (version, app) => {
    const plan = buildInstallPlan(parseVersion(version), "darwin", "arm64");
    expect(plan.moves).toEqual([{ source: [app], destination: ["payload", app] }]);
    expect(plan.launcherTarget).toEqual([app, "Contents", "MacOS", "Godot"]);
  });

  it("requires GodotSharp in a Mono macOS bundle", () => {
    const plan = buildInstallPlan(parseVersion("4.7.2-stable_mono"), "darwin", "amd64");
    expect(plan.required).toContainEqual([
      "Godot_mono.app", "Contents", "Resources", "GodotSharp",
    ]);
  });
});
