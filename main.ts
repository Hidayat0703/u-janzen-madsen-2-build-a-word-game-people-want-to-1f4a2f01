// WORDTIDE's deterministic hand-in: static game, four real browser captures, house dossier.
import { cpSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(source, directory), join(output, directory), { recursive: true });
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (dossier.byteLength > 1572864) throw new Error('WORDTIDE dossier exceeds the bounty cap.');
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`WORDTIDE: ${statSync(join(output, 'dossier.json')).size} dossier bytes; five shores ready.`);
