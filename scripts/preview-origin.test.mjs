import assert from 'node:assert/strict';
import test from 'node:test';
import { previewOrigin } from './preview-origin.ts';

const preview = 'https://writer-paper-git-develop-shavindra.vercel.app';

test('accepts this project’s deployment and branch URLs', () => {
  for (const id of ['git-develop', 'git-feat-smoke', 'h0h97u8nl']) {
    const origin = 'https://writer-paper-' + id + '-shavindra.vercel.app';
    assert.equal(previewOrigin(origin), origin);
    assert.equal(previewOrigin(origin + '/'), origin);
  }
});

test('rejects production, other projects and URLs with extra components', () => {
  for (const url of [
    '', 'https://writer-paper.vercel.app', 'https://other.vercel.app',
    preview.replace('writer-paper', 'writer-pdf'), preview.replace('shavindra', 'other'),
    preview.replace('https:', 'http:'), preview.replace('https://', 'https://user@'),
    preview + ':8080', preview + '.example.org', preview + '/path', preview + '?q=1',
    preview + '#fragment', preview + '\n', preview.replace('git-develop', 'nested.host'),
  ]) {
    assert.throws(() => previewOrigin(url), /preview origin/);
  }
});
