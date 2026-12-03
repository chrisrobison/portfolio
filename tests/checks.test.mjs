import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { leakScan, checkLinks } from '../tools/lib/checks.mjs';

function fixture(files, privRepos = []) {
  const root = mkdtempSync(join(tmpdir(), 'pf-'));
  const priv = mkdtempSync(join(tmpdir(), 'pf-priv-'));
  mkdirSync(join(priv, 'audit'));
  writeFileSync(join(priv, 'audit/github-repos-test.json'), JSON.stringify(privRepos));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(root, f, '..'), { recursive: true }); writeFileSync(join(root, f), c); }
  return { root, priv };
}

test('leak scan flags email, phone, secret shapes and distinctive private repo names', () => {
  const { root, priv } = fixture({
    'a.html': '<p>mail me at someone' + '@corp-mail.test or call 415-555-' + '0134</p>',
    'b.json': '{"k":"AKIA' + 'ABCDEFGHIJKLMNOP"}',
    'c.md': 'see secret-ledger-service for details',
  }, [{ name: 'secret-ledger-service', isPrivate: true }]);
  const kinds = leakScan(root, priv).findings.map(f => `${f.file}:${f.kind}`).sort();
  assert.deepEqual(kinds, ['a.html:email', 'a.html:phone', 'b.json:aws-key', 'c.md:private-repo-name']);
});

test('leak scan ignores generic bare words and clean content', () => {
  const { root, priv } = fixture({ 'a.html': '<p>We built a frontend builder.</p>' }, [{ name: 'frontend', isPrivate: true }, { name: 'builder', isPrivate: true }]);
  assert.equal(leakScan(root, priv).findings.length, 0);
});

test('link checker finds broken links and anchors but accepts query strings', async () => {
  const { root } = fixture({
    'index.html': '<a href="x/?cap=1">ok</a><a href="gone.html">bad</a><a href="x/#nope">badanchor</a><a href="x/#here">ok</a>',
    'x/index.html': '<h1 id="here">x</h1>',
  });
  const r = await checkLinks(root);
  assert.deepEqual(r.errors.sort(), ['index.html: broken link gone.html', 'index.html: missing anchor #nope in x/index.html']);
});
