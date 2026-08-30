import { describe, expect, it } from "vitest";
import { parseVersion } from "../src/lib/versions";

describe("canonical versions", () => {
  it.each([
    ["4.7-stable", "4.7-stable", "standard", "stable"],
    ["4.7.2-stable", "4.7.2-stable", "standard", "stable"],
    ["4.8-dev4", "4.8-dev4", "standard", "dev"],
    ["4.8-beta1", "4.8-beta1", "standard", "beta"],
    ["4.7.1-rc1", "4.7.1-rc1", "standard", "rc"],
    ["4.7.2-stable_mono", "4.7.2-stable", "mono", "stable"],
  ])("parses %s", (input, tag, variant, channel) => {
    expect(parseVersion(input)).toMatchObject({ canonical: input, tag, variant, channel });
  });

  it.each([
    "v4.7.2-stable",
    "Godot-v4.7.2-stable",
    "4.7.2-stable-mono",
    "4.7.2-stable.mono",
    "4.7.2-stable_dotnet",
    "4.7-alpha1",
    "3.6-stable",
    "4.7.0-stable",
    "4.8-dev0",
    "4.08-stable",
    "4.7.02-stable",
    "4.7-dev01",
    "4.7/stable",
    "4.7-stable/other",
    "4.7-stable\n",
    "4.7-stable_mono_extra",
    " 4.7-stable",
  ])("rejects %s", (input) => {
    expect(() => parseVersion(input)).toThrow();
  });
});
