import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

// Keep the installed PWA's icon URLs stable and precache only the pencil artwork.
export function webIconDirectory() {
  const prefix = 'pencil-';
  const source = dirname(createRequire(import.meta.url).resolve(`@dopamindlabs/writer-ui/icons/web/${prefix}icon.svg`));
  const publicDir = resolve('node_modules', '.cache', 'web-icons');
  mkdirSync(publicDir, { recursive: true });
  for (const file of readdirSync(source)) {
    if (file.startsWith(prefix)) {
      copyFileSync(join(source, file), join(publicDir, file.slice(prefix.length)));
    }
  }
  return publicDir;
}
