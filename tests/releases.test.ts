import { describe, expect, it } from "vitest";
import { discoverReleases, type GitHubRelease } from "../src/lib/releases";

function release(
  tag_name: string,
  prerelease = false,
  published_at = "2026-01-01T00:00:00Z",
  draft = false,
): GitHubRelease {
  return { tag_name, prerelease, published_at, draft };
}

describe("release discovery", () => {
  it("paginates, filters, deduplicates, and orders", () => {
    const pages = [
      [
        release("4.9-stable"),
        release("4.10-stable"),
        release("4.11-beta1", true, "2026-03-01T00:00:00Z"),
        release("4.11-dev2", true, "2026-02-01T00:00:00Z"),
      ],
      [
        release("4.10-stable"),
        release("4.12-rc1", false),
        release("4.12-stable", true),
        release("4.12-alpha1", true),
        release("4.8-stable", false, "2026-01-01T00:00:00Z", true),
      ],
      [],
    ];
    const requested: number[] = [];
    const result = discoverReleases((page) => {
      requested.push(page);
      return pages[page - 1];
    });

    expect(requested).toEqual([1, 2, 3]);
    expect(result).toEqual([
      { version: "4.9-stable" },
      { version: "4.9-stable_mono", note: ".NET" },
      { version: "4.10-stable" },
      { version: "4.10-stable_mono", note: ".NET" },
      { version: "4.11-beta1" },
      { version: "4.11-beta1_mono", note: ".NET" },
      { version: "4.11-dev2" },
      { version: "4.11-dev2_mono", note: ".NET" },
    ]);
  });

  it("uses the tag as a deterministic preview tie-breaker", () => {
    const result = discoverReleases((page) => page === 1
      ? [release("4.9-beta2", true), release("4.9-beta10", true)]
      : []);
    expect(result.map((item) => item.version)).toEqual([
      "4.9-beta2",
      "4.9-beta2_mono",
      "4.9-beta10",
      "4.9-beta10_mono",
    ]);
  });
});
