#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const scrape = JSON.parse(readFileSync(join(root, 'data/dorcci-scrape.json'), 'utf8'));
const outDir = join(root, 'assets/images/Artists/Dorcci/Single');
mkdirSync(outDir, { recursive: true });

const ymlSlugs = new Set([
  'gonah', 'be-koja-residi', 'h2co3', 'yellow', 'bad-freestyle', 'bad-mast',
  'red', 'too-late', 'divoone', 'addi', 'young-morvarid', 'boy',
]);

function coverFileName(title) {
  return `${title.replace(/[/\\?%*:|"<>]/g, '-')}.jpg`;
}

const manifest = {};

for (const t of scrape) {
  if (t.error || !t.thumbnail) continue;
  if (ymlSlugs.has(t.slug) && t.slug !== 'young-morvarid') {
    manifest[t.slug] = './assets/images/Artists/Dorcci/tracks/Young Morvarid.jpg';
    continue;
  }
  const fileName = coverFileName(t.title);
  const dest = join(outDir, fileName);
  const rel = `./assets/images/Artists/Dorcci/Single/${fileName}`;
  if (!existsSync(dest)) {
    const res = await fetch(t.thumbnail);
    if (!res.ok) {
      console.error('download fail', t.slug, res.status);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(dest, buf);
    console.log('saved', fileName);
  } else {
    console.log('exists', fileName);
  }
  manifest[t.slug] = rel;
}

manifest['young-morvarid-album'] = './assets/images/Artists/Dorcci/tracks/Young Morvarid.jpg';
writeFileSync(join(root, 'data/dorcci-cover-manifest.json'), JSON.stringify(manifest, null, 2));
