// Read and write markdown files with YAML front matter.
// Shared by build.js, scripts/check.js and scripts/migrate.js.

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import YAML from 'yaml';

const FM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function parseDoc(text) {
  const m = text.match(FM);
  if (!m) return { data: null, body: text };
  return { data: YAML.parse(m[1]) ?? {}, body: text.slice(m[0].length) };
}

export function stringifyDoc(data, body) {
  const fm = YAML.stringify(data, { lineWidth: 0 }).trimEnd();
  return `---\n${fm}\n---\n\n${body.trim()}\n`;
}

export async function readDoc(file) {
  const doc = parseDoc(await readFile(file, 'utf8'));
  return { ...doc, file, slug: path.basename(file, '.md') };
}

export async function writeDoc(file, data, body) {
  await writeFile(file, stringifyDoc(data, body));
}

// All .md files in a folder, sorted by name.
export async function readDir(dir) {
  const names = (await readdir(dir)).filter(n => n.endsWith('.md')).sort();
  return Promise.all(names.map(n => readDoc(path.join(dir, n))));
}

// Lowercase, & -> and, no punctuation, no leading "the". Used to match titles.
export function normTitle(s) {
  return String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^the /, '');
}

export function slugify(s) {
  return String(s).toLowerCase().replace(/[’']/g, '').replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
