import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const standalone = '.next/standalone';

if (!existsSync(standalone)) {
  console.log('[postbuild] no standalone output; skipping static copy');
  process.exit(0);
}

const copies = [
  ['.next/static', join(standalone, '.next/static')],
  ['public', join(standalone, 'public')],
];

for (const [from, to] of copies) {
  if (!existsSync(from)) continue;
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log(`[postbuild] copied ${from} -> ${to}`);
}