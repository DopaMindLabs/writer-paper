// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const script = fileURLToPath(new URL('../scripts/coverage-ratchet.mjs', import.meta.url));
const floors = {lines:90, statements:90, functions:90, branches:80};

function run(changes: Record<string, unknown>, ci = '') {
  using temp = mkdtempDisposableSync(join(tmpdir(), 'paper-ratchet-'));
  const baseline = join(temp.path, 'coverage-baseline.json');
  writeFileSync(baseline, JSON.stringify({cap:100, e2e:floors}));
  const scores = Object.entries({...floors, ...changes}).map(([key,pct]) => [key, {pct}]);
  mkdirSync(join(temp.path, 'e2e-coverage'));
  writeFileSync(join(temp.path, 'e2e-coverage/coverage-summary.json'), JSON.stringify(Object.fromEntries(scores)));
  const result = spawnSync(process.execPath, [script], {cwd:temp.path, env:{...process.env, CI:ci}});
  return {status:result.status, floors:JSON.parse(readFileSync(baseline, 'utf8')).e2e};
}

it('raises a local floor only after gaining five points plus two points of headroom', () => {
  expect(run({lines:96.99, branches:87})).toEqual({status:0, floors:{...floors, branches:85}});
});

it.each([79.99, null, undefined, '95'])('fails closed on a regression or invalid metric (%s)', branches => {
  expect(run({lines:99, branches})).toEqual({status:1, floors});
});

it('requires improvements to be committed before CI passes', () => {
  expect(run({functions:99}, 'true')).toEqual({status:1, floors});
  expect(run({}, 'true')).toEqual({status:0, floors});
});
