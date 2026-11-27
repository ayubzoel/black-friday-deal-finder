// DealHound hand-in (Node 22, standard library only): the site lives in
// app/ beside this file and its screenshots in screenshots/. This program
// copies both into the output directory, skipping any dotfile, and writes
// /output/dossier.json with the kit's vendored make.fun library, which the
// scorer rebuilds byte for byte. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy a tree, leaving out anything whose name starts with a dot: the
// scorer refuses dotfiles in the output, so a stray .gitkeep must never
// reach it. Entries are copied in sorted order so the run is deterministic.
function copyTree(sourceDir, targetDir) {
  mkdirSync(targetDir, { recursive: true });
  const names = readdirSync(sourceDir).sort();
  for (const name of names) {
    if (name.startsWith(".")) continue;
    const from = join(sourceDir, name);
    const to = join(targetDir, name);
    if (statSync(from).isDirectory()) {
      copyTree(from, to);
    } else {
      copyFileSync(from, to);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, "app"), join(outputDir, "app"));

const shotsDir = join(repoRoot, "screenshots");
const shotsOut = join(outputDir, "screenshots");
mkdirSync(shotsOut, { recursive: true });
if (existsSync(shotsDir)) copyTree(shotsDir, shotsOut);

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the dossier text; the rest refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; app/ over 993 files and
// directories or 16 MiB in all).
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, dossierCaps),
);
