import { readFileSync, writeFileSync } from 'node:fs';
import { env } from 'node:process';
import { log } from 'node:console';

const path = 'coverage-baseline.json';
const baseline = JSON.parse(readFileSync(path, 'utf8'));
const summary = JSON.parse(readFileSync('e2e-coverage/coverage-summary.json', 'utf8'));
const misses = [];
const raises = [];
const percent = n => Number.isFinite(n) && n >= 0 && n <= 100;

if (!percent(baseline.cap)) throw new Error('Invalid coverage cap');
for (const metric of ['lines', 'statements', 'functions', 'branches']) {
  const pct = summary[metric]?.pct;
  const floor = baseline.e2e?.[metric];
  if (!percent(pct) || !percent(floor)) throw new Error('Missing or invalid coverage for ' + metric);
  if (pct < floor) misses.push(metric + ' ' + pct + '% is below ' + floor + '%');
  // Writer keeps two points of headroom and raises floors in steps of at least five.
  const next = Math.min(Math.floor(pct - 2), baseline.cap);
  if (next >= floor + 5) {
    raises.push(metric + ' ' + floor + '% → ' + next + '%');
    baseline.e2e[metric] = next;
  }
}
if (misses.length) throw new Error('E2E coverage regressed. ' + misses.join(', '));
if (raises.length) {
  log('Higher E2E floors', raises.join(', '));
  if (env.CI) throw new Error('Run npm run test:e2e:coverage locally and commit coverage-baseline.json');
  writeFileSync(path, JSON.stringify(baseline, null, 2) + '\n');
}
log('E2E coverage meets all floors');
