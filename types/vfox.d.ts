interface PluginMetadata {
  name: string;
  version: string;
  homepage: string;
  license: string;
  description: string;
  minRuntimeVersion?: string;
}

interface AvailableContext {}

interface PreInstallContext {
  version: string;
}

interface PreInstallResult {
  version: string;
  url: string;
  sha512: string;
}

interface PostInstallContext {
  rootPath: string;
  runtimeVersion: string;
}

interface EnvKeysContext {
  path: string;
}

interface EnvKey {
  key: string;
  value: string;
}

interface VfoxPlugin extends PluginMetadata {
  Available?(ctx: AvailableContext): import("../src/lib/releases").AvailableVersion[];
  PreInstall?(ctx: PreInstallContext): PreInstallResult;
  PostInstall?(ctx: PostInstallContext): void;
  EnvKeys?(ctx: EnvKeysContext): EnvKey[];
}

interface LuaFileHandle {
  write(content: string): void;
  close(): void;
}

declare let PLUGIN: VfoxPlugin;
declare const RUNTIME: {
  osType: string;
  archType: string;
};
declare namespace io {
  /** @noSelf */
  function open(path: string, mode: "w"): LuaFileHandle | undefined;
}

/** @noSelf */
declare function error(message: string): never;
