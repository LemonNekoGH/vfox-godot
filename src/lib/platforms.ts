import type { CanonicalVersion, GodotVariant } from "./versions";

export type HostOS = "linux" | "darwin" | "windows";

export interface Platform {
  os: HostOS;
  arch: string;
  assetArch: string;
}

const ARCHITECTURES: Record<HostOS, Record<string, string>> = {
  linux: {
    amd64: "x86_64",
    "386": "x86_32",
    arm64: "arm64",
    arm: "arm32",
  },
  darwin: {
    amd64: "universal",
    arm64: "universal",
  },
  windows: {
    amd64: "win64",
    "386": "win32",
    arm64: "windows_arm64",
  },
};

export function resolvePlatform(os: string, arch: string): Platform {
  if (os !== "linux" && os !== "darwin" && os !== "windows") {
    error(`unsupported-platform: ${os}`);
  }

  const assetArch = ARCHITECTURES[os][arch];
  if (!assetArch) {
    error(`unsupported-architecture: ${os}/${arch}`);
  }
  return { os, arch, assetArch };
}

function platformTail(platform: Platform, variant: GodotVariant): string {
  if (platform.os === "darwin") {
    return "_macos.universal.zip";
  }
  if (platform.os === "linux") {
    const separator = variant === "mono" ? "_" : ".";
    return `_linux${separator}${platform.assetArch}.zip`;
  }

  const executable = variant === "standard" ? ".exe" : "";
  return `_${platform.assetArch}${executable}.zip`;
}

export function buildFilename(version: CanonicalVersion, platform: Platform): string {
  return `Godot_v${version.canonical}${platformTail(platform, version.variant)}`;
}
