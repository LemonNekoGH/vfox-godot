# vfox-godot

`vfox-godot` is a small traditional vfox Tool Plugin that installs official Godot 4 desktop editors through mise's vfox-compatible backend. It supports Standard and .NET (upstream “Mono”) editors on Linux, macOS, and Windows.

The maintained TypeScript source is compiled with TypeScriptToLua. Generated `metadata.lua`, `hooks/*.lua`, and `lib/*.lua` are committed because mise installs a Git plugin by checking out the repository and loading the runnable files at its root; it does not run this project's Node.js build.

## Versions

Versions use one exact canonical spelling:

```text
4.7-stable
4.7.2-stable
4.8-dev4
4.8-beta1
4.8-rc1
4.7.2-stable_mono
```

`_mono` is part of the version identity, so Standard and .NET editors for the same upstream release are separate mise installations. A leading `v`, aliases such as `-mono` or `_dotnet`, explicit patch zero, alpha releases, and padded numeric fields are not normalized or aliased; they do not resolve to a canonical official release.

Supported channels are stable, dev, beta, and release candidate. Exact versions are the portable contract; fuzzy selectors such as `latest` are not documented because version-list handling has differed between vfox hosts.

## Installation with mise

Pin the plugin to a reviewed commit:

```toml
[plugins]
godot = "https://github.com/LemonNekoGH/vfox-godot.git#<pinned-plugin-commit>"

[tools]
godot = "4.7.2-stable_mono"
```

For a C# project, select the .NET SDK independently:

```toml
[tools]
godot = "4.7.2-stable_mono"
dotnet = "<project-selected-version>"
```

This project currently targets and tests the current mise vfox backend. The repository keeps the traditional vfox plugin layout, but standalone vfox compatibility is not currently tested or guaranteed.

## Artifact resolution

Available versions come from every page of the [`godotengine/godot-builds` GitHub Releases API](https://docs.github.com/en/rest/releases/releases). Drafts, invalid channel/prerelease combinations, Godot 3, alpha, and unknown tags are excluded.

For installation, the plugin:

1. Constructs the one exact filename for the selected OS, architecture, and variant.
2. Reads the release's [tag-pinned official manifest](https://github.com/godotengine/godot-builds/blob/4.7.2-stable/releases/godot-4.7.2-stable.json).
3. Requires exact filename equality and passes the manifest's SHA-512 checksum to mise/vfox for verification.
4. Downloads only from the corresponding [`godotengine/godot-builds` GitHub Release](https://github.com/godotengine/godot-builds).

There is no fuzzy asset matching, alternate mirror, fallback repository, or manifest read from `main`. A historical release fails clearly when it did not publish the exact host artifact.

Post-installation keeps the upstream payload intact: Mono's `GodotSharp`, the Windows GUI/console pair, and macOS application bundles remain together. Only `bin/` is added to `PATH`, exposing the lowercase `godot` launcher. On Windows the launcher invokes the console executable so command output can be captured.

The plugin does not install .NET, export templates, project configuration, or a separate headless binary. Godot's normal editor supports `--headless`. Uninstall affects only mise's installation tree and does not touch projects, user data, caches, or separately installed SDKs.

## Development

The project uses Node.js and pnpm through mise/Corepack. Maintenance scripts are TypeScript files executed directly by Node.js type stripping:

```sh
mise install
corepack pnpm install
corepack pnpm check
corepack pnpm build
```

Edit only `src/**/*.ts`; never hand-edit root Lua. `pnpm check` runs type checking, unit tests, and a byte-for-byte generated-output check. `pnpm pack:plugin` writes `artifacts/vfox-godot.zip` containing only the runnable plugin and required documentation.

Every push runs source checks plus real Standard and Mono installation/invocation through mise on Ubuntu, Windows, and macOS. Local integration installation is intentionally not part of the development workflow.

The hook ABI and module layout follow the [vfox plugin guide](https://vfox.dev/plugins/create/howto.html), while runtime filesystem and command behavior follows [mise's Lua modules](https://mise.jdx.dev/plugin-lua-modules.html). Godot platform names are based on the official [download configuration](https://github.com/godotengine/godot-website/blob/master/_data/download_configs.yml) and [release packaging script](https://github.com/godotengine/godot-build-scripts/blob/main/build-release.sh).
