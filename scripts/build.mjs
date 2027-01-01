// Builds src/ into dist/: every page gets the shared header and footer. No dependencies.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, redirects } from './site.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const dist = path.join(root, 'dist');
const read = (...parts) => fs.readFile(path.join(src, ...parts), 'utf8');

/** Keeps one side of <!--if released-->…<!--else-->…<!--end--> and fills in {{docs}} and {{url}}. */
function render(text) {
  return text
    .replace(/<!--if released-->([\s\S]*?)<!--else-->([\s\S]*?)<!--end-->/g, (_, yes, no) => (site.released ? yes : no))
    .replaceAll('{{docs}}', site.docs)
    .replaceAll('{{url}}', site.url)
    .replaceAll('{{year}}', String(new Date().getFullYear()));
}

function redirectPage(target) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>This page has moved</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}"><p>This page has moved to <a href="${target}">${target}</a>.</p></html>\n`;
}

const layout = await read('layout.html');
const pages = (await fs.readdir(path.join(src, 'pages'))).filter((name) => name.endsWith('.html')).sort();

if (site.released && !process.env.WASL_WEB_RELEASED && !pages.includes('terms.html')) {
  throw new Error('The release is on, but src/pages/terms.html is missing. Publish the reviewed license terms first.');
}

// Retries: the dev server may be building at the same moment.
await fs.rm(dist, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
await fs.cp(path.join(src, 'public'), dist, { recursive: true });
for (const name of ['styles.css', 'app.js']) await fs.copyFile(path.join(src, name), path.join(dist, name));
if (site.released) await fs.copyFile(path.join(src, 'compose.yaml'), path.join(dist, 'compose.yaml'));

const listed = [];
for (const name of pages) {
  const source = await read('pages', name);
  const head = source.match(/^<!--\ntitle: (.+)\ndescription: (.+)\n-->\n/);
  if (!head) throw new Error(`${name} must start with its title and description`);
  const address = name === 'index.html' ? '/' : `/${name}`;
  const html = render(layout
    .replaceAll('{{title}}', () => head[1])
    .replaceAll('{{description}}', () => head[2])
    .replaceAll('{{address}}', address)
    .replace('{{content}}', () => source.slice(head[0].length)))
    .replaceAll(`<a href="${address}"`, `<a aria-current="page" href="${address}"`);
  await fs.writeFile(path.join(dist, name), html);
  if (name !== '404.html') listed.push(address);
}

for (const [from, to] of Object.entries(redirects)) {
  await fs.mkdir(path.dirname(path.join(dist, from)), { recursive: true });
  await fs.writeFile(path.join(dist, from), redirectPage(to));
}
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((address) => `  <url><loc>${site.url}${address}</loc></url>`).join('\n')}
</urlset>\n`);
console.log(`[wasl-web] Built ${pages.length} pages (${site.released ? 'released' : 'before the release'}) in ${dist}`);
