# Portfolio plan and progress

Branch: `portfolio-modernization`, tracking `origin` (github.com/chrisrobison/portfolio, public). Last updated 2026-12-03.

Private material (security audit, remediation report, private catalog, job descriptions, match results) lives outside the web root in `~/.portfolio-private/` and is intentionally not part of this repository. The repository you are reading is public.

## Principles applied
No framework, no bundler, no runtime dependencies. Tools are Node >= 18 ES modules (`tools/portfolio`). Every claim in the catalog cites evidence; "verified" means read in source or executed, and README-only claims are marked as such. Resumes use implied third person.

### Dependency log
| Dependency | Justification |
|---|---|
| none | JSON Schema subset validator (~100 lines), static site generator, markdown renderer, matcher and link checker are all dependency-free. |
| gitleaks (dev-time, not shipped) | Established secret scanner; used locally only, SHA-256 verified. |
| Playwright (dev-time, not shipped, not in repo) | Used only to test the site in a headless browser and to capture screenshots from running apps. |

## Phase 1: Discovery and inventory
- [x] Enumerate repositories: 385 across the user account and 10 orgs
- [x] Review ~110 original repos (read-only)
- [x] Schema, taxonomy (26 capabilities), public catalog (36 projects), private catalog (6)
- [x] Career history with discrepancy log and a record of answers (`data/experience.json`)
- [x] Validator and audit commands
- [x] Secret scan, triage and security audit (private)
- [ ] Not yet reviewed: `larcjs/{examples,apps,site}`, `thegivehub/{api,app,app2,sdk-*,developer,project}`, `docchainnotary/{backend,app,site,project}`, `openscad-chess`; some private repos were only sampled
- [ ] Map capabilities to experience entries with evidence (first-pass mappings only; role capability credit in the matcher is therefore approximate)

## Security remediation
- [x] Non-destructive fixes as pull requests on branch `security/remove-committed-secrets` (seven repos; see the private remediation report). Nothing merged, no history rewritten, no visibility changed, no credential touched.
- [ ] Owner actions: rotate credentials, check the Stellar-format value for funds, notify affected people (see private report)
- [ ] Decisions: merge the PRs, whether to purge history, whether to take `dharristours.com` / `crchat` private, panic-backstage fixtures that look like real third-party data

## Phase 2: Professional presentation
- [x] Static website generated from the catalog: home, project explorer (Web Component), 36 detail pages, case studies, career, philosophy, about, sitemap, robots (`tools/portfolio build`)
- [x] GitHub profile README draft (`generated/profile-README.md`); not published. Publishing to `chrisrobison/chrisrobison` needs approval.
- [x] Case studies: D. Harris Tours and CloneSoft (sanitized)
- [ ] Philosophy and about text are drafts written from catalog evidence; review the wording
- [ ] Set `baseUrl` in `data/site.json` when the final address is decided (currently https://cdr2.com/)

## Phase 3: Repository improvements
- [x] README pull requests (status, screenshots, architecture, quick start, tests, limitations) for 10 repos: u2os, business-os, mindgraph, deepgram-sdk-lab, panic-backstage, panicmic, plantrace, textweb, larc, crvideo. Existing README claims are intentionally not corrected, by owner decision; contradictions are recorded in each project's limitations.
- [x] Real screenshots (25) from running apps integrated into the catalog (`assets/screenshots/`); mindgraph and deepgram-sdk-lab have none (mindgraph's UI is blank at HEAD; deepgram-sdk-lab is a library)
- [ ] Merge the README PRs (yours to do)

## Phase 4: Career intelligence
- [x] `portfolio match`, `select-projects`, `export-resume` with unit tests
- [ ] Save the master resume JSON to `~/.portfolio-private/resume/master.json` (needed for contact details and for using your own wording of highlights)
- [x] Employer scenario run: 11 of 12 postings found and scored; Pond AI had no public posting. Postings and results are private (`~/.portfolio-private/jd`, `~/.portfolio-private/match`).

## Phase 5: Testing and delivery
- [x] `portfolio check-links` (0 internal errors), `portfolio scan` (0 findings), responsive and console checks in headless Chromium, 11 unit tests
- [x] `check-links --external` (277 external links, 0 errors after fixing one dead homepage link), `PORTFOLIO_AUDIT.md` (public catalog health)
- [x] Final report (private: `~/.portfolio-private/FINAL_REPORT.md`)

## Decisions
Resolved: current employment, Simple Software and GSC dates and titles, ValueClick naming (employer was ValueClick, which acquired Mediaplex), new public `portfolio` repo, sanitized case studies, README claims left as-is for now.
Open: Slip.net (hidden on the site; show it?), merge/purge decisions above, whether the site replaces `/site/` or lives at `/portfolio/`, revenue figures in the public case study (self-reported; keep?).
