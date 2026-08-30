import { cp, mkdir, rm } from "node:fs/promises";

await mkdir("hooks", { recursive: true });
await mkdir("lib", { recursive: true });
await rm("hooks", { recursive: true, force: true });
await rm("lib", { recursive: true, force: true });
await cp("dist/hooks", "hooks", { recursive: true });
await cp("dist/lib", "lib", { recursive: true });
await cp("dist/metadata.lua", "metadata.lua");
