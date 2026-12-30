#!/usr/bin/env bash
set -euo pipefail

# Use the checkout's exact commit, including unmerged pull request commits.
source_url=${1:-"git+file://$(git rev-parse --show-toplevel)#$(git rev-parse HEAD)"}
consumer=$(mktemp -d)
trap 'rm -rf -- "$consumer"' EXIT
cd "$consumer"
echo '{"type":"module","private":true}' > package.json
npm install --no-audit --no-fund "$source_url"
node --input-type=module <<'JS'
import { strict as assert } from 'node:assert';
import { brush, createDrawing, newCanvas, paint, parseDrawing, serializeDrawing } from '@dopamindlabs/writer-paper/drawing';
import { exportDrawing } from '@dopamindlabs/writer-paper/drawing/export';
import { DrawingStage } from '@dopamindlabs/writer-paper/drawing/stage';

const editor = createDrawing(newCanvas());
editor.edit((draft) => {
  paint(draft.frames[0].layers[0], [{ x: 8, y: 8 }, { x: 32, y: 24 }], { brush: brush('pen') });
});
const drawing = editor.getDocument();
assert.deepEqual(parseDrawing(serializeDrawing(drawing)), drawing);
const file = await exportDrawing(drawing, { format: 'paper' });
assert.deepEqual(parseDrawing(await file.text()), drawing);
assert.equal(typeof DrawingStage, 'function');
JS
