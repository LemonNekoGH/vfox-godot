import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

async function readText(path: string): Promise<string> {
  return (await readFile(path, "utf8")).replaceAll("\r\n", "\n");
}

async function filesUnder(root: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      result.push(...await filesUnder(path));
    } else {
      result.push(path);
    }
  }
  return result.sort();
}

async function compareDirectory(generatedRoot: string, committedRoot: string): Promise<void> {
  const generated = (await filesUnder(generatedRoot))
    .map((path) => path.slice(generatedRoot.length + 1));
  const committed = (await filesUnder(committedRoot))
    .map((path) => path.slice(committedRoot.length + 1));

  if (JSON.stringify(generated) !== JSON.stringify(committed)) {
    throw new Error(`Generated file list differs in ${committedRoot}`);
  }
  for (const relative of generated) {
    const expected = await readText(join(generatedRoot, relative));
    const actual = await readText(join(committedRoot, relative));
    if (expected !== actual) {
      throw new Error(`${join(committedRoot, relative)} is stale; run pnpm build`);
    }
  }
}

if (await readText("dist/metadata.lua") !== await readText("metadata.lua")) {
  throw new Error("metadata.lua is stale; run pnpm build");
}
await compareDirectory("dist/hooks", "hooks");
await compareDirectory("dist/lib", "lib");
