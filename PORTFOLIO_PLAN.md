# Portfolio plan and progress

Branch: `portfolio-modernization` (local only; no remote configured). Last updated 2026-12-02.

Private material (security audit, private catalog, raw scan output) lives outside the web root in `~/.portfolio-private/` and is intentionally not part of this repository.

## Principles applied
No framework, no bundler, no runtime dependencies. Tools are Node ≥ 18 ES modules (`tools/portfolio`). Every claim in the catalog must cite evidence; "verified" means read in source or executed, and README-only claims are marked as such.

### Dependency log
| Dependency | Justification |
|---|---|
| none | JSON Schema subset validator written in ~100 lines (`tools/lib/validate.mjs`) because the schema uses about a dozen keywords. |
| gitleaks (dev-time, not shipped) | Established secret scanner; used locally only, SHA-256 verified. |

## Phase 1 — Discovery and inventory
- [x] Enumerate repositories: 385 across the user account and 10 orgs (353 in the user account, 222 of them forks)
- [x] Clone and review ~110 original repos (read-only; 3 priority repos only partly covered, see below)
- [x] Project catalog schema (`schema/project-catalog.schema.json`)
- [x] Capability taxonomy, 26 capabilities (`data/capabilities.json`)
- [x] Public catalog, 36 projects (`data/projects.json`); private catalog, 6 projects (outside web root)
- [x] Career history with discrepancy log (`data/experience.json`)
- [x] Validator (`portfolio validate`) and audit (`portfolio audit`)
- [x] Secret scan with triage and security audit (private)
- [ ] **Not yet reviewed:** `larcjs/{examples,apps,site}`, `thegivehub/{api,app,app2,sdk-*,developer,project}`, `docchainnotary/{backend,app,site,project}` (not cloned), `openscad-chess`; a few private repositories were only sampled or not read (listed in the private audit)
- [ ] Map capabilities to experience entries with evidence (experience data has first-pass mappings only)

## Phase 2 — Professional presentation
- [ ] Portfolio website (homepage, explorer, detail pages, career, philosophy, about)
- [ ] GitHub profile README (needs your approval before any push to `chrisrobison/chrisrobison`)
- [ ] Case studies for featured projects

## Phase 3 — Repository improvements
- [ ] Priority READMEs (blocked by decisions below: several repos need claim corrections and security fixes first)
- [ ] Screenshots captured from running apps
- [ ] Architecture diagrams

## Phase 4 — Career intelligence
- [ ] Master resume update (blocked: resume date discrepancies)
- [ ] `portfolio match`, `select-projects`, `export-resume`
- [ ] Validate against the twelve employer scenarios from evidence only

## Phase 5 — Testing and delivery
- [ ] `portfolio check-links`; accessibility and mobile checks; private-data leak check; final report

## Decisions needed from Christopher
1. Resume date and title conflicts: see `data/experience.json` → `discrepancies` (8 items).
2. Where to push this repository (none configured), and whether the website replaces `/site/` or lives at `/portfolio/`.
3. Security items in the private audit (several are in public repos and may need credential rotation before anything is featured).
4. Whether featured repos with unsupported claims (pan/larc badges, Give Hub "audited") get README corrections now.
5. Whether a sanitized public D. Harris Tours / Clonesoft case study should be written.
