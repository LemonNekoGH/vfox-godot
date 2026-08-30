import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { zipSync } from "fflate";

async function addTree(entries: Record<string, Uint8Array>, root: string): Promise<void> {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      await addTree(entries, path);
    } else {
      entries[path.replaceAll("\\", "/")] = new Uint8Array(await readFile(path));
    }
  }
}

const entries: Record<string, Uint8Array> = {};
for (const path of ["metadata.lua", "README.md", "LICENSE"]) {
  entries[path] = new Uint8Array(await readFile(path));
}
await addTree(entries, "hooks");
await addTree(entries, "lib");
await mkdir("artifacts", { recursive: true });
await writeFile("artifacts/vfox-godot.zip", zipSync(entries, { level: 9 }));
