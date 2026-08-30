# Repository Instructions

- Use English in source, comments, errors, tests, documentation, and maintenance notes.
- Keep this a small traditional single-tool vfox plugin named `godot`; do not add another backend or variant identity.
- TypeScript under `src/` is authoritative. Root `metadata.lua`, `hooks/*.lua`, and `lib/*.lua` are generated and must never be hand-edited.
- Use underscore hook source filenames such as `pre_install.ts`, `post_install.ts`, and `env_keys.ts`.
- Target the current mise vfox backend. Do not claim standalone vfox support until it is tested.
- Use only official tag-pinned `godotengine/godot-builds` manifests and release assets. Do not add mirrors, fallbacks, aliases, or fuzzy matching.
- Keep Standard and Mono as distinct canonical version strings; Mono uses only the terminal `_mono` suffix.
- Preserve complete upstream payload layouts, especially `GodotSharp`, Windows executable pairs, and macOS bundles.
- Add only the generated launcher directory to `PATH`.
- Run local source checks with `corepack pnpm check`. Do not perform local mise/Godot integration installations; GitHub Actions owns them.
- Every push must keep the Ubuntu, Windows, and macOS integration matrix enabled. Do not add `workflow_dispatch`, schedules, or push filters without an explicit decision.
- Prefer direct, table-driven code. Do not add speculative abstractions or generic `utils`, `helpers`, `common`, or `shared` modules.
- Keep handwritten production code compact (roughly 1,000 lines or less). Generated Lua is distribution output and is not part of that budget.
