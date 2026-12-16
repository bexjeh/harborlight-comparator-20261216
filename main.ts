// Harborlight Comparator entrypoint (Node 22, standard library only).
// The playable game lives in game/ as static files with no network requests;
// this program copies game/ and screenshots/ to the output directory and
// writes dossier.json through the vendored make.fun library, exactly the
// hand-in shape the kit starter uses. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const entryRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const harborCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputRoot, { recursive: true });
cpSync(join(entryRoot, "game"), join(outputRoot, "game"), { recursive: true });
mkdirSync(join(outputRoot, "screenshots"), { recursive: true });
if (existsSync(join(entryRoot, "screenshots"))) {
  cpSync(join(entryRoot, "screenshots"), join(outputRoot, "screenshots"), { recursive: true });
}
try {
  writeFileSync(join(outputRoot, "dossier.json"), buildDossier(outputRoot, harborCaps));
  console.log("Harborlight Comparator dossier written: Dawn Harbor, Alpine Village, Desert Bazaar, Rainforest Observatory — 48 differences, magnifier lens, 4 screenshots.");
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error("dossier refused: " + err.message);
  process.exitCode = 1;
}
