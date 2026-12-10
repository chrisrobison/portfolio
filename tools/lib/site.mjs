// Static site generator for the portfolio. Zero dependencies; Node >= 18.
// Reads data/*.json and content/*.md, returns a Map of relative output path -> file content.
// Pages are plain semantic HTML. The only client script is assets/explorer.js (a Web Component).
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, basename, extname } from 'node:path';
import { svg, capIcon, iconFor, hueFor } from './icons.mjs';

const readJson = (root, p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

// Where the card/gallery thumbnail for a catalogued screenshot lives (made by `tools/portfolio thumbs`).
export const thumbPath = (id, path) => `assets/thumbs/${id}/${basename(path, extname(path))}.webp`;

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STATUS = {
  production: 'Production', 'released-library': 'Released library', 'working-prototype': 'Working prototype',
  experimental: 'Experimental', historical: 'Historical', archived: 'Archived', entertainment: 'Entertainment',
};
const WORK = { independent: 'Independent', professional: 'Professional', historical: 'Historical commercial' };
const CONF = {
  'verified-by-execution': 'Verified by running it',
  'verified-in-source': 'Verified in source',
  'readme-only': 'Stated in README only',
  inferred: 'Inferred',
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtMonth = ym => (ym ? `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}` : 'Present');

// ---- minimal Markdown (headings, paragraphs, lists, bold/italic/code/links) ----
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[^)\s]+)\)/g, '<a href="$2">$1</a>');
}
export function markdown(md) {
  const out = [];
  let list = null, para = [];
  const flushP = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<ul>${list.map(i => `<li>${inline(i)}</li>`).join('')}</ul>`); list = null; } };
  for (const line of md.split('\n')) {
    let m;
    if (!line.trim()) { flushP(); flushL(); }
    else if ((m = line.match(/^(#{1,4})\s+(.*)/))) { flushP(); flushL(); const n = Math.min(m[1].length + 0, 4); out.push(`<h${n}>${inline(m[2])}</h${n}>`); }
    else if ((m = line.match(/^[-*]\s+(.*)/))) { flushP(); (list ||= []).push(m[1]); }
    else { flushL(); para.push(line.trim()); }
  }
  flushP(); flushL();
  return out.join('\n');
}

export function buildSite(root) {
  const site = readJson(root, 'data/site.json');
  const projects = readJson(root, 'data/projects.json').projects;
  const taxonomy = readJson(root, 'data/capabilities.json').capabilities;
  const exp = readJson(root, 'data/experience.json');
  const cs = readJson(root, 'data/case-studies.json').caseStudies;
  const capName = Object.fromEntries(taxonomy.map(c => [c.id, c.name]));
  const byId = Object.fromEntries(projects.map(p => [p.id, p]));
  const files = new Map();
  // Content-hash query strings on CSS/JS so a browser holding a stale cached copy refetches when it changes.
  const ver = f => `?v=${createHash('sha1').update(readFileSync(join(root, 'assets', f))).digest('hex').slice(0, 8)}`;
  const NAV = [['projects/', 'Projects'], ['case-studies/', 'Case studies'], ['career/', 'Career'], ['philosophy/', 'Philosophy'], ['about/', 'About']];
  const lastUpdated = readJson(root, 'data/projects.json').lastUpdated;
  const thumbFor = p => (p.screenshots || []).map(s => ({ ...s, thumb: existsSync(join(root, thumbPath(p.id, s.path))) ? thumbPath(p.id, s.path) : s.path }));
  // One accent hue per project, taken from its strongest capability, so cards and pages feel related to the work.
  const primaryCap = p => (p.capabilities.find(c => c.strength === 'core') || p.capabilities[0] || {}).id;
  const hueOf = p => hueFor(primaryCap(p));
  const hashHue = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

  function page({ path, title, description, body, current = '', hero = '', scripts = [], ogImage = 'assets/og.png' }) {
    const depth = path.split('/').length - 1;
    const up = depth ? '../'.repeat(depth) : './';
    const canonical = new URL(path.replace(/index\.html$/, ''), site.baseUrl).href;
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title === site.name ? title : `${title} · ${site.name}`)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0b1220">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" href="${up}assets/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${esc(new URL(ogImage, site.baseUrl).href)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}assets/site.css${ver('site.css')}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap">
<a class="brand" href="${up}"><span class="logo" aria-hidden="true">${esc(site.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2))}</span><span>${esc(site.name)}</span></a>
<nav aria-label="Primary">${NAV.map(([h, t]) => `<a href="${up}${h}"${current === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="nav-gh" href="${esc(site.github)}">${svg('branch', { size: 16 })}GitHub</a></nav>
</div></header>
<main id="main">
${hero}<div class="wrap main-inner">
${body}
</div></main>
<footer class="site"><div class="wrap">
<p>Every claim on this site is backed by an entry in a <a href="${up}data/projects.json">public catalog</a> that records what was read, run and verified. Source: <a href="${esc(site.repo)}">${esc(site.repo.replace('https://github.com/', ''))}</a>. Catalog last updated ${esc(lastUpdated)}.</p>
</div></footer>
${scripts.map(s => `<script type="module" src="${up}assets/${s}${ver(s)}"></script>`).join('\n')}
</body>
</html>
`;
    files.set(path, html);
  }

  // Page-title band used by every inner page: mono kicker, serif title, lede, optional extras.
  const band = ({ kicker, title, lede = '', extra = '', side = '', hue = 200 }) => `<section class="band" style="--h:${hue}"><div class="wrap band-grid${side ? ' has-side' : ''}"><div class="band-copy">
${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1>${esc(title)}</h1>
${lede ? `<p class="lede">${esc(lede)}</p>` : ''}${extra}</div>${side}</div></section>
`;
  const sectionHead = (kicker, title, more = '') => `<div class="sec-head"><div><p class="kicker">${esc(kicker)}</p><h2>${esc(title)}</h2></div>${more}</div>`;
  const frame = ({ src, alt, href, label, eager = false, cls = '', lightbox = false }) =>
    `<figure class="frame${cls ? ` ${cls}` : ''}"><div class="frame-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(label || '')}</span></div>${href ? `<a href="${esc(href)}"${lightbox ? ' data-lightbox' : ''}>` : ''}<img src="${esc(src)}" alt="${esc(alt)}" width="960" height="600"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>${href ? '</a>' : ''}</figure>`;

  const badge = (t, cls = '') => `<li class="badge ${cls}">${esc(t)}</li>`;
  const pill = (t, cls = '') => `<span class="badge ${cls}">${esc(t)}</span>`; // for use outside a <ul class="badges">
  const statusCls = s => (s === 'production' || s === 'released-library' ? 'ok' : s === 'archived' || s === 'historical' ? 'warn' : '');
  const lastActivity = p => p.lastActivity || p.repositories.map(r => r.lastPush).filter(Boolean).sort().pop() || '';

  function card(p, rel) {
    const caps = p.capabilities.map(c => c.id);
    const text = [p.name, p.headline, p.summary, ...(p.languages || []), ...(p.technologies || []), ...(p.keywords || []), ...caps.map(c => capName[c] || c)].join(' ').toLowerCase();
    const shots = thumbFor(p);
    const icon = iconFor(primaryCap(p));
    const media = shots.length
      ? `<div class="card-media"><img src="${rel}${esc(shots[0].thumb)}" alt="" width="960" height="600" loading="lazy" decoding="async">${shots.length > 1 ? `<span class="shot-count">${svg('image', { size: 14 })}${shots.length}</span>` : ''}<span class="chip">${svg(icon)}</span></div>`
      : `<div class="card-media ph" aria-hidden="true"><span class="ph-ico">${svg(icon)}</span><span class="ph-lang">${esc((p.languages || [])[0] || '')}</span><span class="chip">${svg(icon)}</span></div>`;
    return `<li class="card" style="--h:${hueOf(p)}" data-name="${esc(p.name)}" data-priority="${p.portfolioPriority}" data-last="${esc(lastActivity(p))}" data-status="${p.status}" data-work="${p.workType}" data-caps="${caps.join(' ')}" data-verified="${p.verification.testsExecuted ? 1 : 0}" data-text="${esc(text)}">
${media}<div class="card-body">
<h3><a href="${rel}projects/${p.id}/">${esc(p.name)}</a></h3>
<ul class="badges">${badge(STATUS[p.status], statusCls(p.status))}${badge(WORK[p.workType])}${p.verification.testsExecuted ? badge('Tests run', 'ok') : ''}</ul>
<p>${esc(p.headline)}</p>
<p class="tags">${esc((p.languages || []).slice(0, 4).map(l => l.replace(/\s*\(.*$/, '')).join(' · '))}</p>
</div></li>`;
  }

  // ---------- Home ----------
  const featured = projects.filter(p => p.featured).sort((a, b) => b.portfolioPriority - a.portfolioPriority);
  const coreCount = {};
  for (const p of projects) for (const c of p.capabilities) if (c.strength === 'core') coreCount[c.id] = (coreCount[c.id] || 0) + 1;
  const topCaps = Object.entries(coreCount).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const shownRoles = exp.roles.filter(r => r.display !== false);
  const since = Math.min(...shownRoles.map(r => Number(r.start.slice(0, 4))));
  const shotCount = projects.reduce((n, p) => n + (p.screenshots || []).length, 0);
  const testedCount = projects.filter(p => p.verification.testsExecuted).length;
  const langCount = {};
  for (const p of projects) for (const l of p.languages || []) { const k = l.replace(/\s*\(.*$/, ''); langCount[k] = (langCount[k] || 0) + 1; }
  const topLangs = Object.entries(langCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  // Hero collage: first screenshot of a few flagship projects that have real screenshots.
  const heroPicks = ['panic-backstage', 'mindgraph', 'curtv', 'u2os', 'plantrace'].map(id => byId[id]).filter(p => p && thumbFor(p).length).slice(0, 3);
  const heroShots = heroPicks.map((p, i) => {
    const s = thumbFor(p)[0];
    return frame({ src: s.thumb, alt: s.alt, href: `projects/${p.id}/`, label: p.name, eager: i === 0, cls: `f${i + 1}` });
  });
  page({
    path: 'index.html', title: site.name, current: '',
    description: `${site.name}: ${site.tagline}`,
    hero: `<section class="hero-band"><div class="wrap">
<div class="hero-grid">
<div class="hero-copy">
<p class="kicker">Principal engineer · ${esc(site.location)}</p>
<h1>${esc(site.name)}</h1>
<p class="lede">${esc(site.tagline)}</p>
<p>${esc(shownRoles.length)} roles since ${since}, from web architecture and rich-media ad serving to running the technology of a transportation company. Independent work focuses on agent runtimes with explicit permission boundaries, local-first systems, and standards-based front ends.</p>
<div class="cta"><a class="btn primary" href="projects/">Explore ${projects.length} projects ${svg('arrow', { size: 18 })}</a><a class="btn" href="career/">Career history</a><a class="btn" href="${esc(site.github)}">GitHub</a></div>
</div>
<div class="hero-shots">${heroShots.join('')}</div>
</div>
<ul class="stats">
<li><strong>${projects.length}</strong><span>projects catalogued</span></li>
<li><strong>${shotCount}</strong><span>screenshots from running apps</span></li>
<li><strong>${testedCount}</strong><span>test suites run in review</span></li>
<li><strong>${since}</strong><span>building for the web since</span></li>
</ul>
</div></section>
`,
    body: `${sectionHead('Selected work', 'Featured projects', `<a class="more" href="projects/">All ${projects.length} projects ${svg('arrow', { size: 16 })}</a>`)}
<ul class="grid cards">${featured.map(p => card(p, './')).join('\n')}</ul>
${sectionHead('Focus areas', 'What I work on')}
<ul class="grid tiles">${topCaps.map(([id, n]) => `<li class="tile" style="--h:${hueFor(id)}"><span class="chip lg">${capIcon(id)}</span><h3><a href="projects/?cap=${id}">${esc(capName[id])}</a></h3><p>${esc(taxonomy.find(c => c.id === id).description)}</p><p class="tags">Core to ${n} project${n > 1 ? 's' : ''}</p></li>`).join('')}</ul>
${sectionHead('Toolbox', 'Languages across the catalog')}
<ul class="stack">${topLangs.map(([l, n]) => `<li><span>${esc(l)}</span><b>${n}</b></li>`).join('')}</ul>
${sectionHead('Honest labelling', 'How to read this site')}
<div class="callout"><span class="chip">${svg('shield')}</span><p>Project status is assigned from evidence, not from README claims. <strong>Production</strong> is reserved for systems whose deployment was verified. Most independent work here is labelled <strong>Working prototype</strong> or <strong>Experimental</strong>, and each page lists what was read, what was run and what remains unverified.</p></div>
<ul class="legend">
<li>${pill('Tests run', 'ok')}<span>The project's test suite was executed during the review (results are on each project page).</span></li>
<li>${pill('Working prototype')}<span>Source reviewed and it does real work; not shown to run in production.</span></li>
<li>${pill('Released library', 'ok')}<span>Published package or library with its own consumers.</span></li>
</ul>`,
  });

  // ---------- Explorer ----------
  const capsUsed = [...new Set(projects.flatMap(p => p.capabilities.map(c => c.id)))].sort((a, b) => capName[a].localeCompare(capName[b]));
  const statuses = [...new Set(projects.map(p => p.status))];
  const works = [...new Set(projects.map(p => p.workType))];
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
  page({
    path: 'projects/index.html', title: 'Projects', current: 'projects/',
    description: `${projects.length} engineering projects with evidence-backed capability claims, status and limitations.`,
    hero: band({ kicker: 'Catalog', title: 'Projects', lede: `${projects.length} public projects. Filter by capability, status or how it was verified. Every project page lists limitations as well as strengths.`, hue: 200 }),
    body: `<project-explorer>
<form class="filters" data-controls hidden role="search" aria-label="Filter projects">
<label>Search<input type="search" name="q" autocomplete="off" placeholder="e.g. Rust, SSE, policy"></label>
<label>Capability<select name="cap"><option value="">Any</option>${capsUsed.map(c => opt(c, capName[c])).join('')}</select></label>
<label>Status<select name="status"><option value="">Any</option>${statuses.map(s => opt(s, STATUS[s])).join('')}</select></label>
<label>Work type<select name="work"><option value="">Any</option>${works.map(s => opt(s, WORK[s])).join('')}</select></label>
<label>Sort<select name="sort"><option value="priority">Portfolio priority</option><option value="recent">Most recent activity</option><option value="name">Name</option></select></label>
<label class="check"><input type="checkbox" name="verified"> Tests executed in review</label>
<button type="reset" class="btn">Reset</button>
</form>
<p data-status role="status" aria-live="polite" class="muted small"></p>
<ul class="grid cards" data-list>${[...projects].sort((a, b) => b.portfolioPriority - a.portfolioPriority).map(p => card(p, '../')).join('\n')}</ul>
</project-explorer>`,
    scripts: ['explorer.js'],
  });

  // ---------- Project detail pages ----------
  const list = (items, cls = '') => (items?.length ? `<ul${cls ? ` class="${cls}"` : ''}>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '');
  for (const p of projects) {
    const v = p.verification;
    const primary = p.repositories.find(r => r.role === 'primary') || p.repositories[0];
    const blob = ref => (primary?.visibility === 'public' && ref && /^[\w./@#-]+$/.test(ref) ? `${primary.url}/blob/HEAD/${ref.replace(/#.*/, '')}${ref.includes('#') ? ref.slice(ref.indexOf('#')) : ''}` : '');
    const y = b => (b ? 'Yes' : 'No');
    const a = p.architecture;
    const related = (p.relatedProjects || []).filter(r => byId[r]);
    const shots = thumbFor(p);
    const hue = hueOf(p);
    const icon = iconFor(primaryCap(p));
    const links = [
      ...p.repositories.filter(r => r.visibility === 'public').map(r => `<a class="btn" href="${esc(r.url)}">${svg('branch', { size: 16 })}${esc(r.url.replace('https://github.com/', ''))}</a>`),
      ...(p.website ? [`<a class="btn" href="${esc(p.website)}">${svg('external', { size: 16 })}Website</a>`] : []),
      ...(p.demoUrl ? [`<a class="btn primary" href="${esc(p.demoUrl)}">${svg('external', { size: 16 })}Demo</a>`] : []),
    ];
    const side = shots.length
      ? `<div class="band-media">${frame({ src: `../../${shots[0].thumb}`, alt: shots[0].alt, href: `../../${shots[0].path}`, label: p.name, eager: true, lightbox: true })}${shots.length > 1 ? `<a class="more" href="#screenshots">${svg('image', { size: 16 })}${shots.length} screenshots</a>` : ''}</div>`
      : `<div class="band-media"><div class="ph-big" aria-hidden="true">${svg(icon)}</div></div>`;
    page({
      path: `projects/${p.id}/index.html`, title: p.name, current: 'projects/',
      description: p.headline,
      hero: band({
        kicker: `<a href="../">Projects</a> / ${esc(STATUS[p.status])}`, title: p.name, lede: p.headline, hue, side,
        extra: `<ul class="badges">${badge(STATUS[p.status], statusCls(p.status))}${badge(WORK[p.workType])}${p.verification.testsExecuted ? badge('Tests run', 'ok') : badge('Tests not run')}${(p.languages || []).map(l => badge(l)).join('')}</ul>${links.length ? `<div class="cta">${links.join('')}</div>` : ''}`,
      }),
      scripts: shots.length ? ['lightbox.js'] : [],
      body: `<p class="lead-sum">${esc(p.summary)}</p>
${p.description ? `<h2>Overview</h2><p>${esc(p.description)}</p>` : ''}
${p.problem ? `<h2>Problem</h2><p>${esc(p.problem)}</p>` : ''}
${p.highlights?.length ? `<h2>Highlights</h2>${list(p.highlights, 'ticks')}` : ''}
${shots.length ? `<h2 id="screenshots">Screenshots</h2><p class="muted small">Captured from the running application. Select an image to enlarge it.</p><div class="gallery">${shots.map(s => `<figure class="shot"><a href="../../${esc(s.path)}" data-lightbox><img src="../../${esc(s.thumb)}" alt="${esc(s.alt)}" width="960" height="600" loading="lazy" decoding="async"><span class="zoom">${svg('expand', { size: 16 })}</span></a><figcaption class="small muted">${esc(s.alt)}</figcaption></figure>`).join('')}</div>` : ''}
${a?.summary ? `<h2>Architecture</h2><p>${esc(a.summary)}</p>${a.components?.length ? `<h3>Components</h3>${list(a.components)}` : ''}${a.designDecisions?.length ? `<h3>Design decisions</h3>${list(a.designDecisions)}` : ''}${a.tradeoffs?.length ? `<h3>Tradeoffs</h3>${list(a.tradeoffs)}` : ''}${a.diagramMermaid ? `<details><summary>Diagram source (Mermaid)</summary><pre><code>${esc(a.diagramMermaid)}</code></pre></details>` : ''}` : ''}
${p.challenges?.length ? `<h2>Engineering challenges</h2>${list(p.challenges)}` : ''}
<h2>Capabilities</h2>
<div class="table-wrap"><table><thead><tr><th>Capability</th><th>Role</th><th>Evidence</th></tr></thead><tbody>
${p.capabilities.map(c => `<tr><td><span class="cap-ico" style="--h:${hueFor(c.id)}">${capIcon(c.id)}</span><a href="../?cap=${c.id}">${esc(capName[c.id] || c.id)}</a></td><td>${esc(c.strength)}</td><td>${c.evidence.map(e => `<a href="#ev-${esc(e)}">${esc(e)}</a>`).join(', ')}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>Verification</h2>
<dl class="facts">
<dt>Source reviewed</dt><dd>${y(v.sourceReviewed)}</dd>
<dt>Tests executed</dt><dd>${y(v.testsExecuted)}${v.testsStatus ? ` — ${esc(v.testsStatus)}` : ''}</dd>
<dt>Demo verified</dt><dd>${y(v.demoVerified)}</dd>
<dt>Production verified</dt><dd>${y(v.productionVerified)}</dd>
<dt>Last reviewed</dt><dd>${esc(v.lastReviewed || 'n/a')}</dd>
</dl>
${v.notes ? `<p class="muted">${esc(v.notes)}</p>` : ''}
${p.limitations?.length ? `<h2>Limitations</h2>${list(p.limitations)}` : ''}
${p.securityNotes?.length ? `<h2>Security notes</h2>${list(p.securityNotes)}` : ''}
<h2>Evidence</h2>
<div class="table-wrap"><table><thead><tr><th>Claim</th><th>Source</th><th>Confidence</th></tr></thead><tbody>
${(p.evidence || []).map(e => `<tr id="ev-${esc(e.id)}"><td>${esc(e.claim)}</td><td>${e.ref ? (blob(e.ref) ? `<a class="mono" href="${esc(blob(e.ref))}">${esc(e.ref)}</a>` : `<span class="mono">${esc(e.ref)}</span>`) : ''}</td><td>${esc(CONF[e.confidence] || e.confidence)}</td></tr>`).join('\n')}
</tbody></table></div>
${related.length ? `<h2>Related</h2><ul class="related">${related.map(r => `<li style="--h:${hueOf(byId[r])}"><span class="cap-ico">${capIcon(primaryCap(byId[r]))}</span><a href="../${r}/">${esc(byId[r].name)}</a></li>`).join('')}</ul>` : ''}`,
    });
  }

  // ---------- Case studies ----------
  page({
    path: 'case-studies/index.html', title: 'Case studies', current: 'case-studies/',
    description: 'Sanitized write-ups of professional systems whose source is private.',
    hero: band({ kicker: 'Private systems, public lessons', title: 'Case studies', lede: 'Some of the largest systems I worked on are private. These write-ups describe the problem, structure and lessons without customer data, credentials or code, and label anything that is self-reported.', hue: 32 }),
    body: `<ul class="grid tiles wide">${cs.map(c => `<li class="tile" style="--h:${hueFor(c.capabilities[0])}"><span class="chip lg">${capIcon(c.capabilities[0])}</span><h3><a href="${c.id}/">${esc(c.title)}</a></h3><p class="tags">${c.capabilities.map(x => esc(capName[x] || x)).join(' · ')}</p></li>`).join('')}</ul>`,
  });
  for (const c of cs) {
    page({
      path: `case-studies/${c.id}/index.html`, title: c.title, current: 'case-studies/',
      description: `Sanitized case study: ${c.title}`,
      body: `<p class="small"><a href="../">Case studies</a> / ${esc(c.id)}</p><article class="prose">${markdown(readFileSync(join(root, c.file), 'utf8'))}</article>`,
    });
  }

  // ---------- Career ----------
  const csByEmployer = Object.fromEntries(cs.map(c => [c.employer, c]));
  const initials = n => n.replace(/\(.*$/, '').replace(/[^A-Za-z0-9@& ]/g, '').split(/\s+/).filter(w => w && !/^(inc|llc|the|of)$/i.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  page({
    path: 'career/index.html', title: 'Career', current: 'career/',
    description: 'Career history from web architecture to engineering leadership.',
    hero: band({ kicker: `${since} – present`, title: 'Career', lede: 'Hands-on engineering and leadership roles, most recent first. Outcomes are as reported by me unless a project page shows evidence.', hue: 262 }),
    body: `<ol class="timeline">${shownRoles.map(r => {
      const projs = (r.projects || []).filter(id => byId[id]);
      const study = csByEmployer[r.id];
      return `<li style="--h:${hashHue(r.employer)}"><span class="mono-badge" aria-hidden="true">${esc(initials(r.employer))}</span><div class="role">
<h3>${esc(r.title)}</h3>
<p class="role-meta"><strong>${esc(r.employer)}</strong><span>${svg('calendar', { size: 14 })}${fmtMonth(r.start)} – ${fmtMonth(r.end)}</span>${r.location ? `<span>${esc(r.location)}</span>` : ''}</p>
<p>${esc(r.summary)}</p>
${r.outcomes?.length ? `<ul class="ticks">${r.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
${study ? `<p><a class="more" href="../case-studies/${study.id}/">Read the case study ${svg('arrow', { size: 16 })}</a></p>` : ''}
${projs.length ? `<p class="small">Related projects: ${projs.map(id => `<a href="../projects/${id}/">${esc(byId[id].name)}</a>`).join(', ')}</p>` : ''}
</div></li>`;
    }).join('\n')}</ol>
<h2>Education</h2>
<ul>${exp.education.map(e => `<li>${esc(e.institution)} — ${esc(e.area)} (${esc(e.type.toLowerCase())}, ${esc(e.years)})</li>`).join('')}</ul>
${exp.awards?.length ? `<h2>Awards</h2><ul>${exp.awards.map(a => `<li><strong>${esc(a.title)}</strong>, ${esc(a.awarder)} (${esc(a.date.slice(0, 4))}). ${esc(a.summary)}</li>`).join('')}</ul>` : ''}`,
  });

  // ---------- Philosophy ----------
  const pl = id => `<a href="../projects/${id}/">${esc(byId[id]?.name || id)}</a>`;
  const principle = (icon, hue, title, text) => `<section class="principle" style="--h:${hue}"><span class="chip lg">${svg(icon)}</span><h2>${esc(title)}</h2><p>${text}</p></section>`;
  page({
    path: 'philosophy/index.html', title: 'Engineering philosophy', current: 'philosophy/',
    description: 'How I approach systems design, with examples from public projects.',
    hero: band({ kicker: 'Principles', title: 'Engineering philosophy', lede: 'Principles that show up repeatedly in the work, each tied to a project where you can check it.', hue: 176 }),
    body: `<div class="principles">
${principle('globe', 176, 'Prefer the platform to the framework', `Browsers now ship components, modules and a capable DOM. ${pl('larc-pan')} builds on those directly, and ${pl('panic-backstage')} runs a multi-tenant ticketing and operations system on static HTML, native Web Components and PHP with no build step and no Composer runtime dependencies. Fewer layers means fewer things to upgrade and a system one person can still hold in their head.`)}
${principle('shield', 268, 'Keep authority outside the model', `An agent that can act should not be able to grant itself permission. In ${pl('u2os')} a policy engine outside the model decides whether each proposed action is automatic, needs approval or is blocked, and a durable queue records what happened, including outcomes that are uncertain.`)}
${principle('home', 160, 'Own your data, locally first', `${pl('u2os')} treats a Markdown vault the owner controls as the source of truth, with a database as an index. ${pl('textweb')} approaches browser automation the same way: render pages into compact text that an agent can read and act on.`)}
${principle('workflow', 215, 'Make workflows explicit', `Business processes are mostly state, waiting and retries. ${pl('panic-backstage')} encodes them as data with idempotent conditional updates for resuming waits, and the D. Harris Tours <a href="../case-studies/d-harris-tours/">case study</a> describes running dispatch, quoting and invoicing on software built in-house.`)}
${principle('check', 150, 'Say what is verified', 'A portfolio should not be a list of adjectives. This site is generated from a catalog in which every capability claim cites evidence, each project records whether its source was read, its tests were run and its production use was verified, and every page lists limitations.')}
${principle('server', 30, 'Operate what you build', 'As CTO of a transportation company I designed and built dispatch, GPS tracking, invoicing and the customer portal, and the company ran on them every day. That is where the habit of favoring observability, idempotency and plain deployments comes from.')}
</div>
<p class="muted small">Draft written from the catalog's evidence; edit freely, this is your voice to refine.</p>`,
  });

  // ---------- About ----------
  page({
    path: 'about/index.html', title: 'About', current: 'about/',
    description: `About ${site.name}.`,
    hero: band({ kicker: esc(site.location), title: 'About', lede: `${site.name} is a principal engineer based in ${site.location}.`, hue: 345 }),
    body: `<p>My work has ranged from web architecture in the late 1990s, to architecting rich-media ad serving that delivered many millions of impressions a day, to serving as VP Engineering and CTO. Currently I am CTO of D. Harris Tours, an accessible-transportation and charter bus company, where I designed and built the operating platform. Outside of work I build open-source agent infrastructure, real-time systems and tools for live-event teams.</p>
${sectionHead('Links', 'Where to find the work')}
<ul class="grid tiles wide">
<li class="tile" style="--h:250"><span class="chip lg">${svg('branch')}</span><h3><a href="${esc(site.github)}">GitHub: ${esc(site.githubUser)}</a></h3><p>Source for the public projects.</p></li>
<li class="tile" style="--h:200"><span class="chip lg">${svg('layers')}</span><h3><a href="../projects/">Project catalog</a></h3><p>Filterable, with a <a href="../data/projects.json">machine-readable JSON</a> version.</p></li>
<li class="tile" style="--h:262"><span class="chip lg">${svg('calendar')}</span><h3><a href="../career/">Career history</a></h3><p>Roles since ${since}.</p></li>
</ul>
${exp.volunteer?.length ? `<h2>Beyond engineering</h2><ul>${exp.volunteer.map(v => `<li>${esc(v.organization)} — ${esc(v.position)} (${esc(v.years)})</li>`).join('')}</ul>` : ''}
<h2>Contact</h2>
<p>The quickest way to reach me is a message through <a href="${esc(site.github)}">GitHub</a>.</p>`,
  });

  // ---------- GitHub profile README (generated; publishing to chrisrobison/chrisrobison needs approval) ----------
  const top = featured.slice(0, 8);
  const mdRow = p => `| [${p.name}](${p.repositories[0].url}) | ${STATUS[p.status]} | ${p.headline.replace(/\|/g, '\\|')} |`;
  files.set('generated/profile-README.md', `# ${site.name}

${site.tagline}

Based in ${site.location}. CTO of D. Harris Tours; before that, rich-media ad-serving architecture at Conversant (formerly ValueClick / Mediaplex), web architecture at Mindjet, and VP Engineering roles in the 2000s.

**Portfolio and project catalog:** ${new URL('', site.baseUrl).href}

## Selected projects

| Project | Status | What it is |
|---|---|---|
${top.map(mdRow).join('\n')}

Status labels come from a [public catalog](${site.repo}) that records what was read, run and verified for each project. "Working prototype" means the source does real work but production use was not verified.

## What I work on

${topCaps.slice(0, 6).map(([id]) => `- ${capName[id]}`).join('\n')}
`);

  // ---------- sitemap / robots ----------
  const urls = [...files.keys()].filter(k => k.endsWith('index.html')).map(k => new URL(k.replace(/index\.html$/, ''), site.baseUrl).href);
  files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
  files.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', site.baseUrl).href}\n`);
  return files;
}
