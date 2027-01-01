// Serves dist/. In dev mode it rebuilds when src/ changes; with --dist it serves what was built.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const dist = path.join(root, 'dist');
const port = Number(process.env.WASL_WEB_PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.yaml': 'text/yaml; charset=utf-8', '.webmanifest': 'application/manifest+json'
};

function build() {
  try {
    execFileSync(process.execPath, [path.join(here, 'build.mjs')], { stdio: 'inherit' });
  } catch {
    console.error('[wasl-web] The build failed; still serving the last one.');
  }
}

if (!process.argv.includes('--dist')) {
  build();
  let timer;
  fs.watch(path.join(root, 'src'), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  });
}

http.createServer((req, res) => {
  const address = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = path.join(dist, path.normalize(address));
  if (!file.startsWith(dist)) file = dist;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  const found = fs.existsSync(file);
  if (!found) file = path.join(dist, '404.html');
  res.writeHead(found ? 200 : 404, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`[wasl-web] http://localhost:${port}`));
