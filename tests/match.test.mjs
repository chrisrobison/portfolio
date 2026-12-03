// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadModel, analyze, WEIGHTS } from '../tools/lib/match.mjs';
import { exportResume } from '../tools/lib/resume.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const model = loadModel(root);
const jd = n => readFileSync(join(root, 'tests/fixtures', n), 'utf8');

test('weights sum to 100', () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0), 100);
});

test('scoring is deterministic', () => {
  const a = analyze(jd('jd-agent-platform.txt'), model), b = analyze(jd('jd-agent-platform.txt'), model);
  delete a._items; delete b._items;
  assert.deepEqual(a, b);
});

test('agent-platform JD scores high and recommends agent-runtime projects', () => {
  const r = analyze(jd('jd-agent-platform.txt'), model);
  assert.ok(r.score >= 70, `score ${r.score}`);
  assert.ok(r.recommendedProjects.some(p => p.id === 'u2os'));
  assert.ok(r.preferred.some(i => i.id === 'kubernetes' && !i.have), 'kubernetes is a preferred gap');
});

test('firmware JD scores low, reports unmet hard constraints and does not score them', () => {
  const r = analyze(jd('jd-embedded-firmware.txt'), model);
  assert.ok(r.score < 50, `score ${r.score}`);
  assert.equal(r.constraints.find(c => c.id === 'degree').status, 'unmet');
  assert.equal(r.constraints.find(c => c.id === 'clearance').status, 'unknown');
  assert.ok(r.gaps.some(g => /bluetooth/.test(g)));
});

test('text with no recognisable requirements yields a warning, not a confident score', () => {
  const r = analyze('Title: Barista\nMake coffee. Smile.', model);
  assert.equal(r.label, 'insufficient signal');
  assert.ok(r.warnings.length > 0);
});

test('unevaluable components are renormalised, not given free points', () => {
  const r = analyze(jd('jd-embedded-firmware.txt'), model);
  assert.equal(r.components.preferred.value, null);
  assert.ok(!('preferred' in r.weightsUsed));
});

test('exported resume carries no contact details without a private master, and strips self-reported tags', () => {
  const { resume, warnings } = exportResume(model, jd('jd-agent-platform.txt'), { privateDir: '/nonexistent' });
  assert.ok(!resume.basics.email && !resume.basics.phone);
  assert.ok(warnings.some(w => /master resume/i.test(w)));
  assert.ok(!JSON.stringify(resume).includes('self-reported'));
  assert.ok(resume.projects.length >= 1);
  assert.ok(resume.work.every(w => w.highlights.length <= 5));
});

test('public catalog entries never include private projects in recommendations', () => {
  const r = analyze(jd('jd-agent-platform.txt'), model);
  for (const p of r.recommendedProjects) assert.notEqual(model.projects.find(x => x.id === p.id).visibility, 'private');
});

test('collection headers are not treated as job text, and NOT_FOUND placeholders are refused', () => {
  const withHeader = 'Company: Acme\nTitle: Staff Engineer\nURL: https://example.org/x\nNotes: contains Kubernetes Rust Temporal in notes only\n\n======\n\nRequirements\n- distributed systems experience\n';
  const r = analyze(withHeader, model);
  assert.equal(r.title, 'Staff Engineer');
  assert.ok(!r.required.some(i => i.id === 'kubernetes'));
  assert.throws(() => analyze('Company: X\nTitle: none\nNOT_FOUND: nothing posted', model), /NOT_FOUND/);
});

test('roles below principal level are flagged and lower the seniority component', () => {
  const r = analyze('Title: Systems Administrator\n\nRequirements\n- Linux, automation scripting, infrastructure automation\n', model);
  assert.ok(r.warnings.some(w => /below principal/.test(w)));
  assert.ok(r.components.seniority.value <= 0.5);
});
