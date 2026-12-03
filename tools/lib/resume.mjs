// Resume integration: tailored selection of projects and per-role highlights, emitted as JSON Resume.
// Contact details are never taken from the public data: they come only from a private master resume
// (PORTFOLIO_MASTER_RESUME or ~/.portfolio-private/resume/master.json) when it exists.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { analyze, rankProjects } from './match.mjs';

// Remove internal provenance notes from a claim before it goes on a resume. The warning for
// unverified claims is emitted separately (see flagged), so nothing is silently hidden.
const clean = s => s.replace(/\s*\(([^)]*)\)/g, (m, inner) => {
  if (/not found in|unverified|not verified/i.test(inner)) return '';
  if (!/self-reported|reported/i.test(inner)) return m;
  const t = inner.replace(/[,;]?\s*self-reported\b[^;,)]*/gi, '').replace(/^\s*[,;]\s*/, '').replace(/\b(are|is)\s*$/i, '').trim();
  return t && /\d/.test(t) ? ` (${t})` : '';
}).replace(/\s{2,}/g, ' ').trim();
const flagged = s => /\((?:[^)]*)(not found in|unverified|not verified)[^)]*\)/i.test(s);

export function loadMaster(privateDir) {
  const p = process.env.PORTFOLIO_MASTER_RESUME || join(privateDir || '', 'resume/master.json');
  return p && existsSync(p) ? { path: p, data: JSON.parse(readFileSync(p, 'utf8')) } : null;
}

// Pick projects for the "independent projects" section and highlights per role.
export function selectForJob(model, report, { maxProjects = 4 } = {}) {
  const items = report?._items || [];
  const terms = items.flatMap(i => i.terms || []).map(t => t.toLowerCase());
  const relevance = text => terms.reduce((n, t) => n + (text.toLowerCase().includes(t) ? 1 : 0), 0);
  const projects = items.length ? rankProjects(model, items, maxProjects).map(r => model.projects.find(p => p.id === r.id))
    : [...model.projects].filter(p => p.featured).sort((a, b) => b.portfolioPriority - a.portfolioPriority).slice(0, maxProjects);
  const roles = model.roles.map(r => {
    const recent = !r.end || model.today.getFullYear() - Number(r.end.slice(0, 4)) <= 12;
    const limit = recent ? 5 : 3;
    const ranked = (r.outcomes || []).map((o, i) => ({ o, i, s: relevance(o) })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, limit).sort((a, b) => a.i - b.i);
    return { role: r, highlights: ranked.map(x => x.o), relevance: ranked.reduce((a, x) => a + x.s, 0) };
  });
  return { projects, roles };
}

export function exportResume(model, text, { privateDir = null } = {}) {
  const report = text ? analyze(text, model) : null;
  const sel = selectForJob(model, report);
  const master = loadMaster(privateDir);
  const warnings = [];
  const basics = master?.data.basics ? { ...master.data.basics } : { name: 'Christopher Robison', label: 'Principal Engineer', location: { city: 'San Francisco', region: 'CA' } };
  if (!master) warnings.push('No private master resume found: contact details (email, phone) are omitted. Save your master resume JSON to ~/.portfolio-private/resume/master.json.');
  const work = sel.roles.map(({ role, highlights }) => {
    for (const h of highlights) if (flagged(h)) warnings.push(`${role.employer}: claim carries an unverified note in the data — "${clean(h).slice(0, 90)}…" Check it before sending.`);
    return { name: role.employer, position: role.title, startDate: role.start, ...(role.end ? { endDate: role.end } : {}), summary: role.summary, highlights: highlights.map(clean) };
  });
  const projects = sel.projects.map(p => ({
    name: p.name, description: p.resume.shortDescription, highlights: (p.resume.highlights || []).slice(0, 3),
    keywords: [...(p.languages || []).slice(0, 3), ...(p.technologies || []).slice(0, 5)],
    url: p.repositories.find(r => r.visibility === 'public')?.url, status: p.status,
  }));
  const topCaps = report ? report._items.filter(i => i.kind === 'capability').slice(0, 6) : [];
  const skills = topCaps.map(c => ({ name: c.name, keywords: [...new Set(sel.projects.flatMap(p => (p.capabilities.some(x => x.id === c.id) ? (p.technologies || []).slice(0, 4) : [])))].slice(0, 8) }));
  return {
    resume: { $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json', basics, work, ...(skills.length ? { skills } : {}), projects,
      education: model.exp.education.map(e => ({ institution: e.institution, area: e.area, studyType: e.type })),
      awards: (model.exp.awards || []).map(a => ({ title: a.title, date: a.date, awarder: a.awarder, summary: a.summary })) },
    warnings, report,
  };
}

export function resumeMarkdown(r) {
  const x = r.resume, L = [];
  L.push(`# ${x.basics.name}`, x.basics.label || '', '');
  if (x.basics.summary) L.push(x.basics.summary, '');
  if (x.skills?.length) { L.push('## Skills'); for (const s of x.skills) L.push(`- **${s.name}**${s.keywords.length ? `: ${s.keywords.join(', ')}` : ''}`); L.push(''); }
  L.push('## Experience');
  for (const w of x.work) { L.push(`### ${w.position}, ${w.name} (${w.startDate} – ${w.endDate || 'present'})`, w.summary, ...w.highlights.map(h => `- ${h}`), ''); }
  L.push('## Selected independent projects');
  for (const p of x.projects) L.push(`- **${p.name}** — ${p.description}${p.url ? ` (${p.url})` : ''}`);
  return L.join('\n') + '\n';
}
