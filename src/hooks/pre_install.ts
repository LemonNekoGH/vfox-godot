import * as http from "http";
import * as json from "json";
import {
  manifestUrl,
  resolveManifestAsset,
  type GodotReleaseManifest,
} from "../lib/manifest";
import { buildFilename, resolvePlatform } from "../lib/platforms";
import { resolveVersion } from "../lib/versions";

PLUGIN.PreInstall = function (this: VfoxPlugin, ctx: PreInstallContext) {
  const version = resolveVersion(ctx.version);
  const platform = resolvePlatform(RUNTIME.osType, RUNTIME.archType);
  const filename = buildFilename(version, platform);
  const url = manifestUrl(version.tag);
  const response = http.get({ url });
  if (response.status_code !== 200) {
    error(`Godot manifest request failed with HTTP ${response.status_code}: ${url}`);
  }

  const manifest = json.decode<GodotReleaseManifest>(response.body);
  return resolveManifestAsset(version, platform, filename, manifest);
};
