import { cpSync, existsSync, lstatSync, mkdirSync, openSync, closeSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} satisfies DossierCaps;

mkdirSync(output, { recursive: true });
cpSync(join(source, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(source, 'screenshots'))) {
  cpSync(join(source, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(error));
  process.exitCode = 1;
}

// Inspect the copied entry to surface additional problems behind the builder's first refusal.
function refusalReport(error: Error): string {
  const problems: string[] = [];
  function entries(relative: string) {
    try {
      return readdirSync(join(output, relative), { withFileTypes: true });
    } catch {
      problems.push('dossier: cannot list ' + relative);
      return [];
    }
  }
  const over = (path: string, amount: number, max: number, unit: string) => {
    if (amount > max) problems.push('dossier cap: ' + path + ' has ' + amount + ' ' + unit + ' (max ' + max + ')');
  };
  try {
    let total = 0;
    let count = 0;
    let hasIndex = false;
    const pending = ['game'];
    while (pending.length) {
      const dir = pending.pop()!;
      for (const entry of entries(dir)) {
        const path = dir + '/' + entry.name;
        count++;
        over(path, Buffer.byteLength(path.slice(5)), caps.game_path_max_bytes, 'path bytes');
        if (entry.isDirectory()) pending.push(path);
        else if (entry.isFile()) {
          const bytes = lstatSync(join(output, path)).size;
          total += bytes;
          if (path === 'game/index.html') {
            hasIndex = true;
            over(path, bytes, INDEX_HTML_MAX_BYTES, 'bytes');
          }
        } else problems.push('dossier: expected a plain file or directory at ' + path);
      }
    }
    if (!hasIndex) problems.push('dossier: game/index.html must be a plain file');
    over('game/', count, caps.game_max_files, 'entries');
    over('game/', total, caps.game_max_bytes, 'bytes');

    const images = entries('screenshots').filter(entry => entry.isFile() && !entry.name.startsWith('.'));
    if (!images.length) problems.push('dossier: screenshots/ needs a PNG or JPEG cover image');
    over('screenshots/', images.length, caps.screenshots.max, 'images');
    for (const { name } of images) {
      const path = 'screenshots/' + name;
      const file = join(output, path);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push('dossier: invalid image name at ' + path);
      over(path, lstatSync(file).size, caps.screenshots.max_bytes, 'bytes');
      const head = Buffer.alloc(8);
      const descriptor = openSync(file, 'r');
      try {
        readSync(descriptor, head, 0, head.length, 0);
      } finally {
        closeSync(descriptor);
      }
      if (head.toString('hex') !== '89504e470d0a1a0a' && head.subarray(0, 3).toString('hex') !== 'ffd8ff') {
        problems.push('dossier: expected PNG or JPEG data at ' + path);
      }
    }
  } catch {
    problems.push('dossier: inspection could not read all copied files');
  }
  return ['main.ts: dossier.json was not written', ...problems, 'buildDossier: ' + error.message].join('\n');
}
