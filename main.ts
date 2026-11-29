// EMBER CLASH — main.ts
// The program that hands the game in (Node 22, standard library only). It
// copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: the dossier text cap shapes the bytes, the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 entries in game/ or 48 MiB of game files in all).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of refusalLines(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// Every cap buildDossier would refuse on, one line each, found by walking
// the output tree the same way the library does: game/ entries and bytes,
// the index.html size, and the screenshots' count, size and format.
function refusalLines(dir: string): string[] {
  const found: string[] = [];
  const walk = (root: string): { path: string; bytes: number; dir: boolean }[] => {
    const items: { path: string; bytes: number; dir: boolean }[] = [];
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const st = lstatSync(join(root, path));
        if (entry.isDirectory()) {
          items.push({ path, bytes: 0, dir: true });
          stack.push(path);
        } else if (entry.isFile()) {
          items.push({ path, bytes: st.size, dir: false });
        } else {
          found.push(`dossier: ${path} is a symbolic link or special file`);
        }
      }
    }
    return items;
  };
  let gameItems: { path: string; bytes: number; dir: boolean }[] = [];
  try {
    gameItems = walk(join(dir, 'game'));
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  const gameFiles = gameItems.filter((i) => !i.dir);
  if (gameItems.length > 993) found.push(`dossier cap: game/ has ${gameItems.length} files and directories (max 993)`);
  const gameBytes = gameFiles.reduce((sum, f) => sum + f.bytes, 0);
  if (gameBytes > 50331648) found.push(`dossier cap: game/'s files come to ${gameBytes} bytes (max 50331648)`);
  const index = gameFiles.find((f) => f.path === 'index.html');
  if (!index) found.push('dossier: game/index.html is missing');
  else if (index.bytes > 1048576) found.push(`dossier cap: game/index.html is ${index.bytes} bytes (max 1048576)`);
  let shots: { path: string; bytes: number; dir: boolean }[] = [];
  try {
    shots = walk(join(dir, 'screenshots')).filter((i) => !i.dir && !i.path.startsWith('.'));
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
  for (const shot of shots) {
    if (shot.bytes > 262144) found.push(`dossier cap: screenshots/${shot.path} is ${shot.bytes} bytes (max 262144)`);
  }
  return found;
}
