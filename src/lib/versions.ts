export type ReleaseChannel = "stable" | "dev" | "beta" | "rc";
export type GodotVariant = "standard" | "mono";

export interface CanonicalVersion {
  canonical: string;
  tag: string;
  variant: GodotVariant;
  channel: ReleaseChannel;
  minor: number;
  patch: number;
  previewIndex: number;
}

function parseDigits(text: string, allowZero: boolean, label: string): number {
  if (text.length === 0 || (text.length > 1 && text.charAt(0) === "0")) {
    error(`invalid-version: ${label} must not contain leading zeroes`);
  }

  for (let index = 0; index < text.length; index += 1) {
    const character = text.charAt(index);
    if (character < "0" || character > "9") {
      error(`invalid-version: ${label} must be numeric`);
    }
  }

  const value = Number(text);
  if (!allowZero && value === 0) {
    error(`invalid-version: ${label} must be positive`);
  }
  return value;
}

function parseChannel(text: string): { channel: ReleaseChannel; previewIndex: number } {
  if (text === "stable") {
    return { channel: "stable", previewIndex: 0 };
  }

  const channels: Array<Exclude<ReleaseChannel, "stable">> = ["dev", "beta", "rc"];
  for (const channel of channels) {
    if (text.startsWith(channel)) {
      return {
        channel,
        previewIndex: parseDigits(text.slice(channel.length), false, "preview index"),
      };
    }
  }

  error(`unsupported-channel: ${text}`);
}

export function parseVersion(input: string, allowMono = true): CanonicalVersion {
  const variant: GodotVariant = input.endsWith("_mono") ? "mono" : "standard";
  if (!allowMono && variant === "mono") {
    error(`invalid-version: release tags cannot contain _mono`);
  }

  const tag = variant === "mono" ? input.slice(0, -"_mono".length) : input;
  const dashParts = tag.split("-");
  if (dashParts.length !== 2) {
    error(`invalid-version: ${input}`);
  }

  const numberParts = dashParts[0].split(".");
  if (numberParts.length !== 2 && numberParts.length !== 3) {
    error(`invalid-version: ${input}`);
  }
  if (numberParts[0] !== "4") {
    error(`invalid-version: only Godot 4 is supported`);
  }

  const minor = parseDigits(numberParts[1], true, "minor version");
  const patch = numberParts.length === 3
    ? parseDigits(numberParts[2], false, "patch version")
    : 0;
  const parsedChannel = parseChannel(dashParts[1]);

  return {
    canonical: input,
    tag,
    variant,
    channel: parsedChannel.channel,
    minor,
    patch,
    previewIndex: parsedChannel.previewIndex,
  };
}

export function compareNumericVersion(left: CanonicalVersion, right: CanonicalVersion): number {
  if (left.minor !== right.minor) {
    return right.minor - left.minor;
  }
  if (left.patch !== right.patch) {
    return right.patch - left.patch;
  }
  return right.previewIndex - left.previewIndex;
}
