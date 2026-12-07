import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./game', import.meta.url));
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

createServer(async (request, response) => {
  try {
    const address = new URL(request.url ?? '/', 'http://localhost');
    const path = resolve(root, '.' + decodeURIComponent(address.pathname === '/' ? '/index.html' : address.pathname));
    if (!path.startsWith(root + sep)) {
      response.writeHead(403).end('Outside game directory');
      return;
    }
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Game file unavailable');
  }
}).listen(8080, '127.0.0.1', () => console.log('Comeback Kings → http://localhost:8080'));
