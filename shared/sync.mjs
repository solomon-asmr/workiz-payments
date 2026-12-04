// Copies shared/validation.ts into the server and the mobile app.
// Run from the repo root: node shared/sync.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "shared", "validation.ts");
const header =
  "// GENERATED FILE. Do not edit here: edit /shared/validation.ts and run `node shared/sync.mjs`\n\n";
const content = header + readFileSync(source, "utf8");

for (const target of ["server/src/shared", "mobile/src/shared"]) {
  const dir = join(root, target);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "validation.ts"), content);
  console.log(`Copied to ${target}/validation.ts`);
}
