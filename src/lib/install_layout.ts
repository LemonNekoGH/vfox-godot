import { resolvePlatform, type Platform } from "./platforms";
import type { VersionIdentity } from "./versions";

export interface MoveOperation {
  source: string[];
  destination: string[];
}

export interface InstallPlan {
  platform: Platform;
  required: string[][];
  moves: MoveOperation[];
  launcherTarget: string[];
  launcherName: "godot" | "godot.cmd";
}

function windowsStem(version: VersionIdentity, assetArch: string): string {
  return `Godot_v${version.canonical}_${assetArch}`;
}

export function buildInstallPlan(version: VersionIdentity, os: string, arch: string): InstallPlan {
  const platform = resolvePlatform(os, arch);

  if (platform.os === "darwin") {
    const app = version.variant === "mono" ? "Godot_mono.app" : "Godot.app";
    const executable = ["Contents", "MacOS", "Godot"];
    const required = [executable];
    if (version.variant === "mono") {
      required.push(["Contents", "Resources", "GodotSharp"]);
    }
    return {
      platform,
      required,
      moves: [{ source: ["Contents"], destination: ["payload", app, "Contents"] }],
      launcherTarget: [app, "Contents", "MacOS", "Godot"],
      launcherName: "godot",
    };
  }

  if (platform.os === "linux") {
    const executable = `Godot_v${version.canonical}_linux.${platform.assetArch}`;
    if (version.variant === "standard") {
      return {
        platform,
        required: [[executable]],
        moves: [{ source: [executable], destination: ["payload", executable] }],
        launcherTarget: [executable],
        launcherName: "godot",
      };
    }

    return {
      platform,
      required: [[executable], ["GodotSharp"]],
      moves: [
        { source: [executable], destination: ["payload", executable] },
        { source: ["GodotSharp"], destination: ["payload", "GodotSharp"] },
      ],
      launcherTarget: [executable],
      launcherName: "godot",
    };
  }

  const stem = windowsStem(version, platform.assetArch);
  const gui = `${stem}.exe`;
  const consoleExecutable = `${stem}_console.exe`;
  if (version.variant === "standard") {
    return {
      platform,
      required: [[gui], [consoleExecutable]],
      moves: [
        { source: [gui], destination: ["payload", gui] },
        { source: [consoleExecutable], destination: ["payload", consoleExecutable] },
      ],
      launcherTarget: [consoleExecutable],
      launcherName: "godot.cmd",
    };
  }

  return {
    platform,
    required: [[gui], [consoleExecutable], ["GodotSharp"]],
    moves: [
      { source: [gui], destination: ["payload", gui] },
      { source: [consoleExecutable], destination: ["payload", consoleExecutable] },
      { source: ["GodotSharp"], destination: ["payload", "GodotSharp"] },
    ],
    launcherTarget: [consoleExecutable],
    launcherName: "godot.cmd",
  };
}
