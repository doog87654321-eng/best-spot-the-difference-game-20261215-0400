// Lantern & Lark — Twin Pictures: entrypoint for the make.fun grader.
//
// Copies game/ and screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR,
// or /output when unset) and writes dossier.json there using buildDossier from
// vendor/makefun-game.ts. Deterministic: same repository in, same bytes out.
// Node 22 standard library only; run with `node main.ts`.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Caps from the competition gate: 3-4 screenshots of at most 256 KiB each,
// dossier text of at most 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
for (const dir of ["game", "screenshots"]) {
  const dest = join(out, dir);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(root, dir), dest, { recursive: true });
}

const dossier = buildDossier(root, caps);
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`wrote ${join(out, "dossier.json")} (${dossier.length} bytes)`);
