// Checks the built site: internal links, anchors and images, and, with a docs checkout, every documentation link.
//   node scripts/check.mjs [--docs ../wasl-docs]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './site.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const at = process.argv.indexOf('--docs');
const docs = at > 0 ? path.resolve(process.argv[at + 1]) : null;
const problems = [];
const pages = fs.readdirSync(dist, { recursive: true }).filter((name) => name.endsWith('.html'));
const html = (name) => fs.readFileSync(path.join(dist, name), 'utf8');
let links = 0;

for (const page of pages) {
  const text = html(page);
  if (/\{\{|<!--(if|else|end)/.test(text)) problems.push(`${page}: a placeholder was not filled in`);
  for (const [, target] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    links++;
    if (target.startsWith(site.docs)) {
      const [name] = target.slice(site.docs.length).replace(/^\/|\/$/g, '').split('#');
      if (docs && name && !fs.existsSync(path.join(docs, `${name}.mdx`))) problems.push(`${page}: no such guide ${target}`);
      continue;
    }
    if (/^https?:/.test(target)) continue;
    const [address, anchor] = target.split('#');
    const file = address === '' ? page : address === '/' ? 'index.html' : address.replace(/^\//, '');
    if (!fs.existsSync(path.join(dist, file))) problems.push(`${page}: missing ${target}`);
    else if (anchor && !html(file).includes(`id="${anchor}"`)) problems.push(`${page}: no anchor ${target}`);
  }
}
console.log(problems.length ? problems.join('\n') : `[wasl-web] ${pages.length} pages, ${links} links, no problems${docs ? '' : ' (documentation links not checked)'}`);
process.exitCode = problems.length ? 1 : 0;
