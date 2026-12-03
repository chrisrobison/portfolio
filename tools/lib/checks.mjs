// Delivery checks: internal/external link checking and a private-data leak scan. Zero dependencies.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

// Files that are served to visitors (generated pages, assets, data), excluding tooling.
export function publishedFiles(root, { includeTooling = false } = {}) {
  let tracked;
  try { tracked = execFileSync('git', ['-C', root, 'ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean); }
  catch { tracked = walk(root).map(f => relative(root, f)); }
  return includeTooling ? tracked : tracked.filter(f => !/^(tools|tests|node_modules|\.git)\//.test(f));
}
function walk(dir) {
  return readdirSync(dir).flatMap(n => {
    if (n === '.git' || n === 'node_modules') return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// ---------- links ----------
export async function checkLinks(root, { external = false } = {}) {
  const site = existsSync(join(root, 'data/site.json')) ? JSON.parse(readFileSync(join(root, 'data/site.json'), 'utf8')) : {};
  const pages = publishedFiles(root).filter(f => f.endsWith('.html'));
  const errors = [], ext = new Map();
  const idCache = new Map();
  const ids = f => {
    if (!idCache.has(f)) idCache.set(f, new Set([...readFileSync(join(root, f), 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
    return idCache.get(f);
  };
  for (const page of pages) {
    const html = readFileSync(join(root, page), 'utf8');
    for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const raw = m[1];
      if (!raw || raw.startsWith('mailto:') || raw.startsWith('data:')) continue;
      // Canonical/sitemap URLs point at the not-yet-deployed final address, so they are not checked.
      if (/^https?:\/\//.test(raw)) { if (!(site.baseUrl && raw.startsWith(site.baseUrl)) && !ext.has(raw)) ext.set(raw, page); continue; }
      const [pathNoFrag, frag] = raw.split('#');
      const pathPart = pathNoFrag.split('?')[0];
      let target = pathPart ? resolve(dirname(join(root, page)), pathPart) : join(root, page);
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      const rel = relative(root, target);
      if (!existsSync(target) || rel.startsWith('..')) { errors.push(`${page}: broken link ${raw}`); continue; }
      if (frag && target.endsWith('.html') && !ids(rel).has(frag)) errors.push(`${page}: missing anchor #${frag} in ${rel}`);
    }
  }
  const externalResults = [], rateLimited = [];
  if (external) {
    const queue = [...ext.entries()];
    const run = async () => {
      while (queue.length) {
        const [url, page] = queue.shift();
        try {
          const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
          let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal });
          if (res.status === 405 || res.status === 403) res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctl.signal });
          for (let n = 0; res.status === 429 && n < 3; n++) { await new Promise(r => setTimeout(r, 3000 * (n + 1))); res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal }); }
          clearTimeout(t);
          externalResults.push({ url, status: res.status });
          if (res.status === 429) rateLimited.push(url);
          else if (res.status >= 400) errors.push(`${page}: external ${res.status} ${url}`);
        } catch (e) { externalResults.push({ url, status: 0 }); errors.push(`${page}: external unreachable ${url} (${e.name})`); }
      }
    };
    await Promise.all(Array.from({ length: 3 }, run));
  }
  return { pages: pages.length, internalErrors: errors.filter(e => !e.includes('external')).length, externalChecked: externalResults.length, rateLimited: rateLimited.length, externalUnique: ext.size, errors };
}

// ---------- leak scan ----------
// Looks for contact details, private repo names and secret-shaped strings in every tracked file
// (the GitHub repository is public, so tooling and docs count, not just the web root).
export function leakScan(root, privateDir) {
  const findings = [];
  const allowFile = join(root, 'data/scan-allow.json');
  const allow = existsSync(allowFile) ? Object.keys(JSON.parse(readFileSync(allowFile, 'utf8')).privateRepoNames || {}) : [];
  // Bare words like "builder" or "frontend" would false-positive everywhere, so bare names must be distinctive.
  const bareOk = n => (n.length >= 9 || /[-\d]/.test(n)) && !allow.includes(n);
  const files = publishedFiles(root, { includeTooling: true }).filter(f => !/\.(png|jpg|jpeg|gif|webp|ico|woff2?)$/i.test(f));
  const privNames = new Set();
  const dir = join(privateDir, 'audit');
  if (existsSync(dir)) {
    for (const n of readdirSync(dir).filter(n => /^github-repos.*\.json$/.test(n))) {
      try {
        const repos = JSON.parse(readFileSync(join(dir, n), 'utf8'));
        const pub = new Set(repos.filter(r => !r.isPrivate).map(r => (r.name || r.nameWithOwner || '').split('/').pop().toLowerCase()));
        for (const r of repos.filter(r => r.isPrivate)) {
          const name = (r.name || r.nameWithOwner || '').split('/').pop().toLowerCase();
          if (bareOk(name) && !pub.has(name)) privNames.add(name);
        }
      } catch { /* ignore unreadable audit file */ }
    }
  }
  const privCat = join(privateDir, 'catalog/projects.private.json');
  if (existsSync(privCat)) for (const p of JSON.parse(readFileSync(privCat, 'utf8')).projects) for (const r of p.repositories || []) { const n = r.url.split('/').pop().toLowerCase(); if (bareOk(n)) privNames.add(n); }
  const patterns = [
    ['email', /[A-Za-z0-9._%+-]+@(?!example\.(com|org)|users\.noreply)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
    ['phone', /(?<!\d)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?!\d)/g],
    ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
    ['aws-key', /\bAKIA[0-9A-Z]{16}\b/g],
    ['token', /\b(?:ghp|gho|ghs|github_pat|xox[abp]|sk-[A-Za-z0-9]{20,})[A-Za-z0-9_-]{16,}\b/g],
    ['google-key', /\bAIza[0-9A-Za-z_-]{35}\b/g],
    ['home-path', /\/home\/[a-z0-9_-]+\//g],
  ];
  for (const f of files) {
    let text; try { text = readFileSync(join(root, f), 'utf8'); } catch { continue; }
    for (const [name, re] of patterns) { re.lastIndex = 0; if (re.test(text)) findings.push({ file: f, kind: name }); }
    const lower = text.toLowerCase();
    for (const n of privNames) if (new RegExp(`(?<![a-z0-9-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9-]|\\.[a-z])`).test(lower)) findings.push({ file: f, kind: 'private-repo-name' });
  }
  return { filesScanned: files.length, privateNamesChecked: privNames.size, findings };
}
