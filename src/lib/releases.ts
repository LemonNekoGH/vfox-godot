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
  tag: string;
}

function isCanonicalNumber(value: string, allowZero: boolean): boolean {
  if (value.length === 0 || (value.length > 1 && value.charAt(0) === "0")) {
    return false;
  }
  for (let index = 0; index < value.length; index += 1) {
    const character = value.charAt(index);
    if (character < "0" || character > "9") {
      return false;
    }
  }
  return allowZero || value !== "0";
}

function releaseChannel(tag: string): "stable" | "preview" | undefined {
  const parts = tag.split("-");
  if (parts.length !== 2) {
    return undefined;
  }

  const numbers = parts[0].split(".");
  if (
    (numbers.length !== 2 && numbers.length !== 3)
    || numbers[0] !== "4"
    || !isCanonicalNumber(numbers[1], true)
    || (numbers.length === 3 && !isCanonicalNumber(numbers[2], false))
  ) {
    return undefined;
  }

  if (parts[1] === "stable") {
    return "stable";
  }
  for (const preview of ["dev", "beta", "rc"]) {
    if (parts[1].startsWith(preview) && isCanonicalNumber(parts[1].slice(preview.length), false)) {
      return "preview";
    }
  }
  return undefined;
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

    const channel = releaseChannel(release.tag_name);
    if (!channel) {
      continue;
    }

    const isStable = channel === "stable";
    if (release.prerelease === isStable) {
      continue;
    }

    seen[release.tag_name] = true;
    const eligible = { release, tag: release.tag_name };
    if (isStable) {
      stable.push(eligible);
    } else {
      previews.push(eligible);
    }
  }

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
    result.push({ version: item.tag });
    result.push({ version: `${item.tag}_mono`, note: ".NET" });
  }
  return result;
}
