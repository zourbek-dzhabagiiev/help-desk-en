import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FORBIDDEN = ['hadi@campus.ru', 'bers@campus.ru', 'jabrail@campus.ru', 'Bootcamp2026'];
const root = fileURLToPath(new URL('../dist/', import.meta.url));

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (/\.(js|css|html)$/.test(entry.name)) yield path;
  }
}

const leaks = [];
for (const file of files(root)) {
  const text = readFileSync(file, 'utf8');
  for (const marker of FORBIDDEN) if (text.includes(marker)) leaks.push(`${file}: ${marker}`);
}

if (leaks.length > 0) {
  console.error(`В dist/ попали демо-данные:\n${leaks.join('\n')}`);
  process.exit(1);
}
console.log('dist/ не содержит демо-аккаунтов');
