import type { CanonicalVersion } from "./versions";
import type { Platform } from "./platforms";

export interface GodotReleaseFile {
  filename: string;
  checksum: string;
}

export interface GodotReleaseManifest {
  files: GodotReleaseFile[];
}

export interface InstallResolution {
  version: string;
  url: string;
  sha512: string;
}

export function manifestUrl(tag: string): string {
  return `https://raw.githubusercontent.com/godotengine/godot-builds/${tag}/releases/godot-${tag}.json`;
}

export function resolveManifestAsset(
  version: CanonicalVersion,
  platform: Platform,
  expectedFilename: string,
  manifest: GodotReleaseManifest,
): InstallResolution {
  const asset = manifest.files.find((file) => file.filename === expectedFilename);
  if (!asset) {
    error(
      `asset-not-found: Godot release ${version.tag} (${version.variant}, `
      + `${platform.os}/${platform.arch}) does not contain ${expectedFilename}`,
    );
  }

  return {
    version: version.canonical,
    url: `https://github.com/godotengine/godot-builds/releases/download/${version.tag}/${expectedFilename}`,
    sha512: asset.checksum,
  };
}
