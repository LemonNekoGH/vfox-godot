import { describe, expect, it } from "vitest";
import { resolveManifestAsset, type GodotReleaseManifest } from "../src/lib/manifest";
import { buildFilename, resolvePlatform } from "../src/lib/platforms";
import { resolveVersion } from "../src/lib/versions";

describe("manifest lookup", () => {
  it.each(["4.7.2-stable", "4.7.2-stable_mono"])("finds %s by exact filename", (input) => {
    const version = resolveVersion(input);
    const platform = resolvePlatform("linux", "amd64");
    const filename = buildFilename(version, platform);
    const manifest: GodotReleaseManifest = {
      files: [{ filename, checksum: "official-checksum" }],
    };
    expect(resolveManifestAsset(version, platform, filename, manifest)).toEqual({
      version: input,
      url: `https://github.com/godotengine/godot-builds/releases/download/${version.tag}/${filename}`,
      sha512: "official-checksum",
    });
  });

  it("does not accept a similar filename", () => {
    const version = resolveVersion("4.7.2-stable_mono");
    const platform = resolvePlatform("windows", "amd64");
    const filename = buildFilename(version, platform);
    expect(() => resolveManifestAsset(version, platform, filename, {
      files: [{ filename: filename.replace("_win64.zip", "_win64.exe.zip"), checksum: "x" }],
    })).toThrow(/asset-not-found.*mono.*windows\/amd64.*Godot_v4\.7\.2/);
  });
});
