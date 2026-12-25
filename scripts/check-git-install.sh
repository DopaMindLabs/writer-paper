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
import { strict as assert } from 'node:assert';
import { applyChanges, createDocument, parseDocument, serializeDocument } from '@dopamindlabs/writer-paper/core';
import { defaultBrushes } from '@dopamindlabs/writer-paper/brushes';
import { exportSVG } from '@dopamindlabs/writer-paper/export';

const stroke = {
  id: 'first', order: 0, brush: 'pen', style: { ...defaultBrushes.pen, color: '#a85c44' },
  points: [{ x: 8, y: 8 }, { x: 32, y: 24 }],
};
const page = applyChanges(createDocument(), { put: [stroke], remove: [] });
const reopened = parseDocument(serializeDocument(page));
assert.deepEqual(reopened.strokes, [stroke]);
const image = await exportSVG(reopened);
assert.ok((await image.text()).includes(stroke.style.color));
JS
