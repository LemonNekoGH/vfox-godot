import * as http from "http";
import * as json from "json";
import {
  discoverReleases,
  releasePageUrl,
  type GitHubRelease,
} from "../lib/releases";

PLUGIN.Available = function (this: VfoxPlugin, _ctx: AvailableContext) {
  return discoverReleases((page) => {
    const url = releasePageUrl(page);
    const response = http.get({
      url,
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "vfox-godot",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (response.status_code !== 200) {
      error(`GitHub Releases request failed with HTTP ${response.status_code}: ${url}`);
    }
    return json.decode<GitHubRelease[]>(response.body);
  });
};
