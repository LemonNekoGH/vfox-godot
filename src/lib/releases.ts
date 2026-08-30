import { compareNumericVersion, parseVersion, type CanonicalVersion } from "./versions";

export interface GitHubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
}

export interface AvailableVersion {
  version: string;
  note?: string;
}

interface EligibleRelease {
  release: GitHubRelease;
  version: CanonicalVersion;
}

function parseReleaseTag(tag: string): CanonicalVersion | undefined {
  try {
    return parseVersion(tag, false);
  } catch (_reason) {
    return undefined;
  }
}

export function releasePageUrl(page: number): string {
  return `https://api.github.com/repos/godotengine/godot-builds/releases?per_page=100&page=${page}`;
}

export function discoverReleases(fetchPage: (page: number) => GitHubRelease[]): AvailableVersion[] {
  const releases: GitHubRelease[] = [];
  for (let page = 1; ; page += 1) {
    const current = fetchPage(page);
    if (current.length === 0) {
      break;
    }
    for (const release of current) {
      releases.push(release);
    }
  }

  const seen: Record<string, boolean> = {};
  const stable: EligibleRelease[] = [];
  const previews: EligibleRelease[] = [];

  for (const release of releases) {
    if (release.draft || seen[release.tag_name]) {
      continue;
    }

    const version = parseReleaseTag(release.tag_name);
    if (!version) {
      continue;
    }

    const isStable = version.channel === "stable";
    if (release.prerelease === isStable) {
      continue;
    }

    seen[release.tag_name] = true;
    const eligible = { release, version };
    if (isStable) {
      stable.push(eligible);
    } else {
      previews.push(eligible);
    }
  }

  stable.sort((left, right) => compareNumericVersion(left.version, right.version));
  previews.sort((left, right) => {
    if (left.release.published_at !== right.release.published_at) {
      return left.release.published_at > right.release.published_at ? -1 : 1;
    }
    if (left.release.tag_name === right.release.tag_name) {
      return 0;
    }
    return left.release.tag_name > right.release.tag_name ? -1 : 1;
  });

  const result: AvailableVersion[] = [];
  for (const item of [...stable, ...previews]) {
    result.push({ version: item.version.tag });
    result.push({ version: `${item.version.tag}_mono`, note: ".NET" });
  }
  return result;
}
