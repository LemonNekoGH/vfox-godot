import { describe, expect, it } from "vitest";
import { buildFilename, resolvePlatform } from "../src/lib/platforms";
import { resolveVersion } from "../src/lib/versions";

const CASES = [
  ["linux", "amd64", "4.7.2-stable", "Godot_v4.7.2-stable_linux.x86_64.zip"],
  ["linux", "386", "4.7.2-stable", "Godot_v4.7.2-stable_linux.x86_32.zip"],
  ["linux", "arm64", "4.7.2-stable", "Godot_v4.7.2-stable_linux.arm64.zip"],
  ["linux", "arm", "4.7.2-stable", "Godot_v4.7.2-stable_linux.arm32.zip"],
  ["linux", "amd64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_linux_x86_64.zip"],
  ["linux", "386", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_linux_x86_32.zip"],
  ["linux", "arm64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_linux_arm64.zip"],
  ["linux", "arm", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_linux_arm32.zip"],
  ["darwin", "amd64", "4.7.2-stable", "Godot_v4.7.2-stable_macos.universal.zip"],
  ["darwin", "arm64", "4.7.2-stable", "Godot_v4.7.2-stable_macos.universal.zip"],
  ["darwin", "amd64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_macos.universal.zip"],
  ["darwin", "arm64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_macos.universal.zip"],
  ["windows", "amd64", "4.7.2-stable", "Godot_v4.7.2-stable_win64.exe.zip"],
  ["windows", "386", "4.7.2-stable", "Godot_v4.7.2-stable_win32.exe.zip"],
  ["windows", "arm64", "4.7.2-stable", "Godot_v4.7.2-stable_windows_arm64.exe.zip"],
  ["windows", "amd64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_win64.zip"],
  ["windows", "386", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_win32.zip"],
  ["windows", "arm64", "4.7.2-stable_mono", "Godot_v4.7.2-stable_mono_windows_arm64.zip"],
] as const;

describe("platform filenames", () => {
  it.each(CASES)("maps %s/%s %s", (os, arch, version, filename) => {
    expect(buildFilename(resolveVersion(version), resolvePlatform(os, arch))).toBe(filename);
  });

  it("rejects unsupported hosts", () => {
    expect(() => resolvePlatform("freebsd", "amd64")).toThrow("unsupported-platform");
    expect(() => resolvePlatform("darwin", "386")).toThrow("unsupported-architecture");
  });
});
