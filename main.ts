import { cpSync, existsSync, lstatSync, mkdirSync, openSync, closeSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function inspectPackage() {
  const errors: string[] = [];
  let count = 0;
  let bytes = 0;
  let page = false;
  function walk(directory: string, prefix = '') {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const relative = prefix + entry.name;
      const path = join(directory, entry.name);
      count++;
      if (Buffer.byteLength(relative) > caps.game_path_max_bytes) errors.push(`game/${relative}: path exceeds 1000 bytes`);
      if (entry.isDirectory()) walk(path, relative + '/');
      else if (entry.isFile()) {
        const size = lstatSync(path).size;
        bytes += size;
        if (relative === 'index.html') {
          page = true;
          if (size > 1048576) errors.push('game/index.html exceeds 1 MiB');
        }
      } else errors.push(`game/${relative}: expected a regular file or directory`);
    }
  }
  walk(join(output, 'game'));
  if (!page) errors.push('game/index.html is missing or is not a regular file');
  if (count > caps.game_max_files) errors.push(`game/ contains ${count} entries, limit 993`);
  if (bytes > caps.game_max_bytes) errors.push(`game/ contains ${bytes} bytes, limit 50331648`);
  const directory = join(output, 'screenshots');
  const shots = readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isFile() && !entry.name.startsWith('.'));
  if (!shots.length) errors.push('screenshots/ contains no images');
  if (shots.length > caps.screenshots.max) errors.push(`screenshots/ contains ${shots.length} images, limit 4`);
  for (const { name } of shots) {
    const path = join(directory, name);
    if (!/^[\w][\w.-]{0,127}$/.test(name)) errors.push(`${name}: invalid screenshot filename`);
    const size = lstatSync(path).size;
    if (size > caps.screenshots.max_bytes) errors.push(`${name}: ${size} bytes, limit 262144`);
    const header = Buffer.alloc(8);
    const file = openSync(path, 'r');
    try { readSync(file, header); } finally { closeSync(file); }
    if (!header.toString('hex').startsWith('ffd8ff') && header.toString('hex') !== '89504e470d0a1a0a') {
      errors.push(`${name}: expected JPEG or PNG magic bytes`);
    }
  }
  return errors;
}

mkdirSync(output, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const source = fileURLToPath(new URL('./' + folder, import.meta.url));
  const destination = join(output, folder);
  if (folder === 'screenshots' && !existsSync(source)) mkdirSync(destination, { recursive: true });
  else cpSync(source, destination, { recursive: true });
}
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error('Dossier refused');
  for (const refusal of inspectPackage()) console.error(' - ' + refusal);
  console.error(error.message);
  process.exitCode = 1;
}
