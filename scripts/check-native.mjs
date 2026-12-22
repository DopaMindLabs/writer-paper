import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const files = readdirSync('native-dist', { recursive: true });
assert.ok(files.includes('index.html'));
for (const path of files) {
  assert.doesNotMatch(path, /(?:^|\/)(?:sw\.js|workbox-.*\.js|.*\.webmanifest)$/);
  if (path.endsWith('.html') || path.endsWith('.js')) {
    assert.doesNotMatch(readFileSync('native-dist/' + path, 'utf8'), /serviceWorker\.register\(|manifest\.webmanifest/);
  }
}
