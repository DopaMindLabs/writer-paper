#!/usr/bin/env bash
set -euo pipefail

# Use the checkout's exact commit, including unmerged pull request commits.
source_url=${1:-"git+file://$(git rev-parse --show-toplevel)#$(git rev-parse HEAD)"}
consumer=$(mktemp -d)
trap 'rm -rf -- "$consumer"' EXIT
cd "$consumer"
echo '{"type":"module","private":true}' > package.json
npm install --no-audit --no-fund "$source_url" react@19 react-dom@19
node --input-type=module <<'JS'
import { access } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { createDocument } from '@dopamindlabs/writer-paper/core';

const name = '@dopamindlabs/writer-paper';
for (const suffix of ['', '/core', '/brushes', '/export', '/react', '/drawing', '/drawing/export']) {
  await import(name + suffix);
  await access(new URL(import.meta.resolve(name + suffix).replace(/\.js$/, '.d.ts')));
}
await access(new URL(import.meta.resolve(name + '/styles.css')));
assert.equal(createDocument().version, 1);
JS
