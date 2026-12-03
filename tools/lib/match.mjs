// Deterministic job-description matching. No network, no randomness, no model calls.
// Everything about the candidate comes from the evidence-backed catalog (data/*.json);
// everything about the job comes from the text. Generic vocabularies live in data/lexicons.json.
//
// Score = 30% required capabilities (+ required technologies) covered
//       + 25% professional accomplishments + 20% independent projects
//       + 10% seniority + 10% domain + 5% preferred technologies/capabilities.
// Hard constraints (location, degree, clearance, ...) are reported separately and never scored.
// A component that cannot be evaluated from the text (no domain mentioned, nothing "preferred")
// is marked n/a and the remaining weights are renormalised, which is shown in the output.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const WEIGHTS = { required: 30, professional: 25, independent: 20, seniority: 10, domain: 10, preferred: 5 };
const STRENGTH = { core: 1, supporting: 0.6, minor: 0.3 };
const STATUS = { production: 1, 'released-library': 0.95, 'working-prototype': 0.8, experimental: 0.6, historical: 0.5, archived: 0.3, entertainment: 0.4 };
const CONFIDENCE = { 'verified-by-execution': 1, 'verified-in-source': 0.9, inferred: 0.5, 'readme-only': 0.4 };
const COVERED = 0.3; // minimum evidence score for a capability to count as demonstrated

const rx = term => new RegExp(`(?<![\\w])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`, 'i');
const uniq = a => [...new Set(a)];
const readJson = p => JSON.parse(readFileSync(p, 'utf8'));

export function loadModel(root, { privateDir = null, includePrivate = false } = {}) {
  const taxonomy = readJson(join(root, 'data/capabilities.json')).capabilities;
  const exp = readJson(join(root, 'data/experience.json'));
  const lex = readJson(join(root, 'data/lexicons.json'));
  let projects = readJson(join(root, 'data/projects.json')).projects;
  if (includePrivate && privateDir && existsSync(join(privateDir, 'catalog/projects.private.json'))) {
    projects = projects.concat(readJson(join(privateDir, 'catalog/projects.private.json')).projects);
  }
  const roles = exp.roles.filter(r => r.display !== false);
  const model = { taxonomy, projects, roles, exp, lex, today: new Date() };
  // What the candidate demonstrably has, in canonical lexicon terms.
  const techText = p => [...(p.technologies || []), ...(p.languages || []), ...(p.keywords || [])].join(' | ');
  model.techOf = new Map(projects.map(p => [p.id, techSet(techText(p), lex)]));
  model.roleTech = new Map(roles.map(r => [r.id, techSet((r.keywords || []).join(' | '), lex)]));
  model.candTech = new Set([...model.techOf.values()].flatMap(s => [...s]).concat([...model.roleTech.values()].flatMap(s => [...s])));
  // Only declared industries and keywords count as domain evidence, not free-text summaries.
  const domText = x => [...(x.industries || []), ...(x.keywords || [])].join(' | ');
  model.candDomains = new Set([...projects.map(domText), ...roles.map(domText)].flatMap(t => domainSet(t, lex)));
  model.years = roles.length ? (model.today - new Date(roles.map(r => r.start).sort()[0] + '-01')) / (365.25 * 864e5) : 0;
  return model;
}

function techSet(text, lex) {
  const out = new Set();
  for (const [canon, ...syn] of lex.tech) {
    const special = lex.special?.[canon];
    if (special ? new RegExp(special).test(text) : [canon, ...syn].some(t => rx(t).test(text))) out.add(canon);
  }
  return out;
}
function domainSet(text, lex) {
  return Object.entries(lex.domains).filter(([, syn]) => syn.some(t => rx(t).test(text))).map(([id]) => id);
}

// ---------- reading the job description ----------
const REQ_H = /^(requirements?|qualifications?|what you('|’)ll (bring|need)|location & requirements|what we('|’)re looking for|you have|you('|’)ll need|must[- ]have|minimum|skills|about you|who you are|your background|experience)\b/i;
const PREF_H = /^(nice[- ]to[- ]have|preferred|bonus|bonus points|plus|pluses|ideal|it('|’)s a plus|great to have|extra credit)/i;
const RESP_H = /^(responsibilities|key responsibilities|what you('|’)ll (do|be doing|own)|about the role|the role|in this role|your role|what you will do|day[- ]to[- ]day|the job|you will)/i;
const OTHER_H = /^(what you('|’)ll get|what we offer|benefits|perks|compensation|salary|about us|about the company|who we are|our (mission|values)|why join|how we work|interview|equal opportunity)/i;

// Collection headers ("Company: ... Notes: ..." then a rule or blank line) are metadata, not job text.
export function stripHeader(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  if (!/^(company|title|url|retrieved|notes?|source):/i.test(lines[0] || '')) return { body: lines.join('\n'), title: null };
  let i = 0, title = null;
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^title:\s*(.*)/i);
    if (m && title == null) title = m[1].trim();
    if (/^={5,}\s*$/.test(lines[i]) || (i > 0 && !lines[i].trim() && !/^(company|title|url|retrieved|notes?|source|location):/i.test(lines[i + 1] || ''))) { i++; break; }
  }
  return { body: lines.slice(i).join('\n'), title };
}

export function parseJD(text) {
  if (/\bNOT_FOUND\b/.test(text.slice(0, 400))) throw new Error('job description file is a NOT_FOUND placeholder, nothing to match');
  const stripped = stripHeader(text);
  const lines = stripped.body.split('\n');
  let section = 'intro';
  const parts = { intro: [], required: [], preferred: [], responsibilities: [], other: [] };
  const header = lines.find(l => /^title:/i.test(l));
  const title = stripped.title ?? (header ? header.replace(/^title:\s*/i, '').trim() : (lines.find(l => l.trim() && !/^(company|url|retrieved|notes|source):/i.test(l)) || '').trim());
  for (const raw of lines) {
    const l = raw.trim().replace(/^[#*_\s>-]+|[*_:\s]+$/g, '');
    const isHeading = l.length > 0 && l.length < 70 && !/[.!?]$/.test(raw.trim()) && !/^[-•*]\s/.test(raw.trim());
    if (isHeading) {
      if (OTHER_H.test(l)) { section = 'other'; continue; }
      if (PREF_H.test(l)) { section = 'preferred'; continue; }
      if (REQ_H.test(l)) { section = 'required'; continue; }
      if (RESP_H.test(l)) { section = 'responsibilities'; continue; }
    }
    // inline cues: "Nice to have: ..." / "Preferred: ..."
    if (/^[-•*\s]*(nice to have|preferred|bonus)\b[:\s]/i.test(raw)) { parts.preferred.push(raw); continue; }
    parts[section].push(raw);
  }
  const hasSections = parts.required.length + parts.preferred.length + parts.responsibilities.length > 0;
  let need = (hasSections ? [...parts.required, ...parts.responsibilities] : [...parts.intro, ...parts.other]).join('\n');
  let fellBack = false;
  if (hasSections && need.trim().length < 120) { need = [...parts.intro, ...parts.other, ...parts.required, ...parts.responsibilities].join('\n'); fellBack = true; }
  const want = parts.preferred.join('\n');
  const all = lines.join('\n');
  return { title, need, want, all, hasSections, fellBack };
}

function detectCapabilities(jd, model) {
  const rows = [];
  for (const c of model.taxonomy) {
    const terms = uniq([c.name, ...(c.keywords || [])]);
    const hits = (text) => terms.filter(t => rx(t).test(text));
    const reqHits = hits(jd.need), prefHits = hits(jd.want);
    const titleHit = hits(jd.title).length > 0;
    // Capabilities whose keywords are ambiguous (e.g. "hardware") need several distinct hits unless the title or name matches.
    const strong = titleHit || rx(c.name).test(jd.need) || reqHits.length >= (c.minHits || 1);
    if (reqHits.length && strong) rows.push({ id: c.id, kind: 'required', weight: Math.min(3, reqHits.length + (titleHit ? 1 : 0)), terms: reqHits });
    else if (prefHits.length >= (c.minHits || 1)) rows.push({ id: c.id, kind: 'preferred', weight: 1, terms: prefHits });
  }
  return rows;
}

function detectTech(jd, model) {
  const found = (text) => {
    const out = [...techSet(text, model.lex)];
    // CamelCase / dotted tokens outside the lexicon (e.g. "FastAPI", "Node-RED") are reported as unknown tech.
    for (const m of text.matchAll(/\b([A-Z][a-z]+[A-Z][A-Za-z0-9]+|[A-Za-z]+\.js)\b/g)) out.push(m[1].toLowerCase());
    return uniq(out);
  };
  const need = found(jd.need), want = found(jd.want).filter(t => !need.includes(t));
  return { need, want };
}

function detectSeniority(jd) {
  const head = `${jd.title}\n${jd.all.slice(0, 600)}`;
  const levels = [['cto', 7, /\b(cto|chief technology)/i], ['vp', 6, /\b(vp|vice president|head of engineering)/i], ['principal', 5, /\bprincipal/i], ['director', 5, /\bdirector/i], ['staff', 4, /\bstaff\b/i], ['senior', 3, /\b(senior|sr\.?)\b/i], ['lead', 3, /\b(tech(nical)? lead|team lead|lead engineer)/i], ['mid', 2, /\b(mid[- ]level|intermediate)/i], ['junior', 1, /\b(junior|entry[- ]level|new grad|associate)/i]];
  const hit = levels.find(([, , r]) => r.test(jd.title)) || levels.find(([, , r]) => r.test(head));
  // A range such as "15-30 yrs" or "15–25 years" asks for the lower bound.
  const years = [...jd.all.matchAll(/(\d{1,2})\s*\+?\s*(?:[-–—]\s*\d+\s*)?(?:years|yrs)/gi)].map(m => Number(m[1])).filter(n => n >= 2 && n <= 30);
  const below = (hit && hit[1] <= 2) || /\b(administrator|technician|intern|coordinator|assistant|support engineer)\b/i.test(jd.title);
  return { below, level: hit ? hit[0] : null, rank: hit ? hit[1] : null, years: years.length ? Math.max(...years) : null, managerial: /\b(manage|managing|direct reports|people management|hire and (lead|manage))/i.test(jd.need) };
}

function detectConstraints(jd, model) {
  const t = jd.all, out = [];
  const snippet = (re) => { const m = t.match(re); return m ? m[0].replace(/\s+/g, ' ').trim().slice(0, 120) : null; };
  let s;
  if ((s = snippet(/[^.\n]*\b(on-?site|in[- ]office|in[- ]person|hybrid)\b[^.\n]*/i))) {
    const ok = /san francisco|bay area|\bSF\b|remote/i.test(s);
    out.push({ id: 'location', status: ok ? 'met' : 'unknown', text: s, note: ok ? 'Mentions San Francisco, the Bay Area or remote.' : 'Candidate is in San Francisco, CA; verify the office location.' });
  } else if (/\bremote\b/i.test(t)) out.push({ id: 'location', status: 'met', text: snippet(/[^.\n]*\bremote\b[^.\n]*/i), note: 'Remote is mentioned.' });
  if ((s = snippet(/[^.\n]*\b(bachelor|b\.?s\.?c?\.?|master|m\.?s\.?|ph\.?d)\b[^.\n]*(degree|required|equivalent)[^.\n]*/i))) {
    const equiv = /equivalent|or related experience|or comparable|or relevant experience/i.test(s);
    const required = /required|must/i.test(s) && !equiv;
    out.push({ id: 'degree', status: equiv ? 'met' : required ? 'unmet' : 'unknown', text: s, note: equiv ? 'Equivalent experience is accepted; the education record lists coursework only.' : 'The education record lists coursework only, with no completed degree.' });
  }
  if ((s = snippet(/[^.\n]*\b(security clearance|ts\/sci|secret clearance|public trust)\b[^.\n]*/i))) out.push({ id: 'clearance', status: 'unknown', text: s, note: 'No clearance recorded in the data.' });
  if ((s = snippet(/[^.\n]*\b(authorized to work|work authorization|visa sponsorship|u\.?s\.? citizen|right to work)\b[^.\n]*/i))) out.push({ id: 'work-authorization', status: 'unknown', text: s, note: 'Not recorded in the data; confirm.' });
  if ((s = snippet(/[^.\n]*\btravel\b[^.\n]*\d+\s*%[^.\n]*/i))) out.push({ id: 'travel', status: 'info', text: s, note: 'Informational.' });
  if ((s = snippet(/[^.\n]*\bon[- ]call\b[^.\n]*/i))) out.push({ id: 'on-call', status: 'info', text: s, note: 'Informational.' });
  const sen = detectSeniority(jd);
  if (sen.years) out.push({ id: 'years', status: model.years >= sen.years ? 'met' : 'unmet', text: `${sen.years}+ years requested`, note: `Career data spans about ${model.years.toFixed(0)} years.` });
  return out;
}

// ---------- scoring ----------
function strengthScore(p, capId) {
  const c = (p.capabilities || []).find(x => x.id === capId);
  if (!c) return 0;
  const conf = (c.evidence || []).map(e => (p.evidence || []).find(x => x.id === e)).filter(Boolean).map(e => CONFIDENCE[e.confidence] ?? 0.5);
  const confF = conf.length ? conf.reduce((a, b) => a + b, 0) / conf.length : 0.5;
  return STRENGTH[c.strength] * (STATUS[p.status] ?? 0.5) * confF;
}
function professionalScore(model, capId) {
  let best = 0, via = null;
  for (const r of model.roles) {
    if (!(r.capabilities || []).includes(capId)) continue;
    const recency = r.end && (model.today.getFullYear() - Number(r.end.slice(0, 4))) > 12 ? 0.8 : 1;
    const s = (r.outcomes?.length ? 1 : 0.7) * recency;
    if (s > best) { best = s; via = r.id; }
  }
  for (const p of model.projects.filter(p => p.workType !== 'independent')) {
    const s = strengthScore(p, capId) * 1.0;
    if (s > best) { best = s; via = p.id; }
  }
  return { score: best, via };
}
function independentScore(model, capId) {
  let best = 0, via = null;
  for (const p of model.projects.filter(p => p.workType === 'independent')) {
    const s = strengthScore(p, capId);
    if (s > best) { best = s; via = p.id; }
  }
  return { score: best, via };
}

export function analyze(text, model) {
  const jd = parseJD(text);
  const caps = detectCapabilities(jd, model);
  const tech = detectTech(jd, model);
  const sen = detectSeniority(jd);
  const domains = Object.entries(model.lex.domains).map(([id, syn]) => {
    const hits = syn.filter(t => rx(t).test(jd.all));
    return { id, hits: hits.length };
  }).filter(d => d.hits).sort((a, b) => b.hits - a.hits).slice(0, 3);
  const warnings = [];
  const reqCaps = caps.filter(c => c.kind === 'required');
  if (!reqCaps.length) warnings.push('No required capabilities were recognised in the text; the score is not meaningful.');
  if (!jd.hasSections) warnings.push('No requirements/preferred sections were found; the whole text was treated as required.');
  if (jd.fellBack) warnings.push('Requirements sections were too short to use; the whole description was treated as required.');
  if (sen.below) warnings.push('The role looks below principal level (title or level wording); capability coverage does not imply it is a good fit.');
  if (sen.rank == null && !sen.below) warnings.push('No seniority level stated in the posting.');

  // Required items: capabilities (weighted) + required technologies (weight 1).
  const items = [
    ...reqCaps.map(c => ({ kind: 'capability', id: c.id, name: model.taxonomy.find(t => t.id === c.id).name, weight: c.weight, terms: c.terms,
      prof: professionalScore(model, c.id), indep: independentScore(model, c.id) })),
    ...tech.need.map(t => ({ kind: 'technology', id: t, name: t, weight: 1, terms: [t], have: model.candTech.has(t) })),
  ];
  const wsum = items.reduce((a, i) => a + i.weight, 0);
  const covered = i => (i.kind === 'technology' ? i.have : Math.max(i.prof.score, i.indep.score) >= COVERED);
  const capItems = items.filter(i => i.kind === 'capability');
  const capW = capItems.reduce((a, i) => a + i.weight, 0);
  const comp = {};
  comp.required = wsum ? items.reduce((a, i) => a + (covered(i) ? i.weight : 0), 0) / wsum : 0;
  comp.professional = capW ? capItems.reduce((a, i) => a + i.weight * Math.min(1, i.prof.score), 0) / capW : 0;
  comp.independent = capW ? capItems.reduce((a, i) => a + i.weight * Math.min(1, i.indep.score), 0) / capW : 0;

  // Seniority: level fit x years fit.
  const levelFit = sen.rank == null ? null : sen.rank >= 6 ? (model.roles.some(r => /\b(cto|vp|chief|director)/i.test(r.title)) ? 1 : 0.7) : sen.rank >= 3 ? 1 : 0.7;
  const yearsFit = sen.years == null ? null : model.years >= sen.years ? 1 : Math.max(0.4, model.years / sen.years);
  comp.seniority = levelFit == null && yearsFit == null && !sen.below ? null : (sen.below ? 0.5 : (levelFit ?? 1)) * (yearsFit ?? 1);

  // Domain: share of the JD's recognised domains that the candidate has evidence for.
  comp.domain = domains.length ? domains.reduce((a, d) => a + (model.candDomains.has(d.id) ? d.hits : 0), 0) / domains.reduce((a, d) => a + d.hits, 0) : null;

  // Preferred: capabilities and technologies marked as preferred.
  const prefCaps = caps.filter(c => c.kind === 'preferred');
  const prefItems = [
    ...prefCaps.map(c => ({ kind: 'capability', id: c.id, name: model.taxonomy.find(t => t.id === c.id).name, have: Math.max(professionalScore(model, c.id).score, independentScore(model, c.id).score) >= COVERED })),
    ...tech.want.map(t => ({ kind: 'technology', id: t, name: t, have: model.candTech.has(t) })),
  ];
  comp.preferred = prefItems.length ? prefItems.filter(i => i.have).length / prefItems.length : null;

  // Renormalise over components that could be evaluated.
  const active = Object.keys(WEIGHTS).filter(k => comp[k] != null);
  const wTotal = active.reduce((a, k) => a + WEIGHTS[k], 0);
  const total = wTotal ? active.reduce((a, k) => a + comp[k] * WEIGHTS[k], 0) / wTotal * 100 : 0;
  const label = !reqCaps.length ? 'insufficient signal' : total >= 75 ? 'strong' : total >= 60 ? 'good' : total >= 45 ? 'partial' : 'weak';

  const gaps = [...items.filter(i => !covered(i)).map(i => `${i.kind === 'technology' ? 'Technology' : 'Capability'} required but not evidenced: ${i.name}`),
    ...items.filter(i => i.kind === 'capability' && covered(i) && i.indep.score < COVERED).map(i => `No independent project evidence for: ${i.name} (professional experience only)`),
    ...items.filter(i => i.kind === 'capability' && covered(i) && i.prof.score < COVERED).map(i => `No professional-role evidence for: ${i.name} (independent projects only)`)];
  const projects = rankProjects(model, items);
  return {
    title: jd.title, seniority: sen,
    score: Math.round(total * 10) / 10, label,
    components: Object.fromEntries(Object.keys(WEIGHTS).map(k => [k, comp[k] == null ? { weight: WEIGHTS[k], value: null, note: 'n/a' } : { weight: WEIGHTS[k], value: Math.round(comp[k] * 1000) / 1000 }])),
    weightsUsed: Object.fromEntries(active.map(k => [k, Math.round(WEIGHTS[k] / wTotal * 1000) / 10])),
    required: items.map(i => ({ kind: i.kind, id: i.id, name: i.name, weight: i.weight, covered: covered(i), via: i.kind === 'capability' ? { professional: i.prof.via, independent: i.indep.via } : undefined, jdTerms: i.terms })),
    preferred: prefItems, domains: domains.map(d => ({ ...d, candidateHasEvidence: model.candDomains.has(d.id) })),
    constraints: detectConstraints(jd, model), gaps, warnings, recommendedProjects: projects,
    _items: items,
  };
}

// Greedy selection: each pick maximises newly covered weighted capability evidence.
export function rankProjects(model, items, max = 4) {
  const caps = items.filter(i => i.kind === 'capability');
  const techNeed = items.filter(i => i.kind === 'technology').map(i => i.id);
  const chosen = [], have = new Map(caps.map(c => [c.id, 0]));
  const pool = model.projects.filter(p => p.visibility === 'public');
  const gain = p => {
    let g = 0;
    for (const c of caps) g += c.weight * Math.max(0, strengthScore(p, c.id) - have.get(c.id));
    const t = model.techOf.get(p.id) || new Set();
    g += 0.15 * techNeed.filter(x => t.has(x)).length;
    return g + p.portfolioPriority / 10000;
  };
  while (chosen.length < max) {
    let best = null, bg = 0;
    for (const p of pool) { if (chosen.includes(p)) continue; const g = gain(p); if (g > bg) { bg = g; best = p; } }
    if (!best || bg < 0.05) break;
    chosen.push(best);
    for (const c of caps) have.set(c.id, Math.max(have.get(c.id), strengthScore(best, c.id)));
  }
  return chosen.map(p => ({
    id: p.id, name: p.name, status: p.status,
    covers: caps.filter(c => strengthScore(p, c.id) >= COVERED).map(c => c.name),
    techMatched: techNeed.filter(x => (model.techOf.get(p.id) || new Set()).has(x)),
    caveats: p.verification.productionVerified ? [] : ['not verified in production'],
  }));
}

export function formatReport(r) {
  const L = [];
  L.push(`# Match: ${r.title || '(untitled)'}`, '', `**Score ${r.score} / 100 — ${r.label}** (deterministic baseline; weights used: ${Object.entries(r.weightsUsed).map(([k, v]) => `${k} ${v}%`).join(', ')})`, '');
  L.push('| Component | Weight | Value |', '|---|---:|---:|');
  for (const [k, c] of Object.entries(r.components)) L.push(`| ${k} | ${c.weight}% | ${c.value == null ? 'n/a' : c.value} |`);
  if (r.warnings.length) L.push('', '## Warnings', ...r.warnings.map(w => `- ${w}`));
  L.push('', '## Required capabilities and technologies');
  for (const i of r.required) L.push(`- [${i.covered ? 'x' : ' '}] ${i.name} (${i.kind}, weight ${i.weight})${i.via ? ` — professional: ${i.via.professional || 'none'}; independent: ${i.via.independent || 'none'}` : ''}`);
  if (r.preferred.length) { L.push('', '## Preferred'); for (const i of r.preferred) L.push(`- [${i.have ? 'x' : ' '}] ${i.name} (${i.kind})`); }
  if (r.domains.length) { L.push('', '## Domain'); for (const d of r.domains) L.push(`- ${d.id}: ${d.candidateHasEvidence ? 'evidence in catalog' : 'no evidence in catalog'}`); }
  L.push('', '## Hard constraints (not scored)');
  if (!r.constraints.length) L.push('- none detected');
  for (const c of r.constraints) L.push(`- **${c.id}: ${c.status}** — "${c.text}" (${c.note})`);
  L.push('', '## Gaps');
  if (!r.gaps.length) L.push('- none detected'); else r.gaps.forEach(g => L.push(`- ${g}`));
  L.push('', '## Recommended projects');
  for (const p of r.recommendedProjects) L.push(`- ${p.name} [${p.status}] covers: ${p.covers.join(', ') || '—'}${p.techMatched.length ? `; tech: ${p.techMatched.join(', ')}` : ''}${p.caveats.length ? ` (${p.caveats.join('; ')})` : ''}`);
  return L.join('\n') + '\n';
}
