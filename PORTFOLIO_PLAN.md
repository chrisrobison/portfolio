# Portfolio plan and progress

Branch: `portfolio-modernization`, tracking `origin` (github.com/chrisrobison/portfolio, public). Last updated 2026-12-03 (finalization pass).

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
- [x] Fixes opened as pull requests on `security/remove-committed-secrets` (eight repos), then merged on the owner's authorization (2026-12-03).
- [x] History rewritten and force-pushed for the eight repos on the owner's authorization; verified clean on fresh clones (details in the private purge reports). Private backups of the pre-rewrite mirrors are kept outside the repo.
- [ ] Still needed from the owner: GitHub Support request to purge cached PR refs (`refs/pull/*`) and run gc; forks of three repos keep the old history; local clones must be reset to the rewritten history
- [ ] Owner actions: rotate credentials (a history purge does not make them safe again), check the Stellar-format value for funds, notify affected people (see private report)
- [ ] Decisions: whether to take `dharristours.com` / `crchat` private, panic-backstage fixtures that look like real third-party data

## Phase 2: Professional presentation
- [x] Static website generated from the catalog: home, project explorer (Web Component), 36 detail pages, case studies, career, philosophy, about, sitemap, robots (`tools/portfolio build`)
- [x] GitHub profile README (`generated/profile-README.md`), published to `chrisrobison/chrisrobison` on the owner's approval
- [x] Case studies: D. Harris Tours and CloneSoft (sanitized)
- [ ] Philosophy and about text are drafts written from catalog evidence; review the wording
- [x] `baseUrl` set to https://cdr2.com/portfolio/ (site lives at /portfolio)

## Phase 3: Repository improvements
- [x] README pull requests (status, screenshots, architecture, quick start, tests, limitations) for 10 repos: u2os, business-os, mindgraph, deepgram-sdk-lab, panic-backstage, panicmic, plantrace, textweb, larc, crvideo. Existing README claims are intentionally not corrected, by owner decision; contradictions are recorded in each project's limitations.
- [x] Real screenshots (25) from running apps integrated into the catalog (`assets/screenshots/`); mindgraph's UI was blank at HEAD because of a `??`/`||` syntax error; fixed in mindgraph PR #5 (with a regression test) and a screenshot added; deepgram-sdk-lab is a library and has none
- [x] README PRs merged (10 repos)

## Phase 4: Career intelligence
- [x] `portfolio match`, `select-projects`, `export-resume` with unit tests
- [x] Master resume JSON saved privately (`~/.portfolio-private/resume/master.json`, mode 600); the exporter reads contact details, headline and summary from it. Role highlights still come from the catalog data, not from the master.
- [x] Employer scenario run: 11 of 12 postings found and scored; Pond AI had no public posting. Postings and results are private (`~/.portfolio-private/jd`, `~/.portfolio-private/match`).

## Phase 5: Testing and delivery
- [x] `portfolio check-links` (0 internal errors), `portfolio scan` (0 findings), responsive and console checks in headless Chromium, 11 unit tests
- [x] `check-links --external` (277 external links, 0 errors after fixing one dead homepage link), `PORTFOLIO_AUDIT.md` (public catalog health)
- [x] Final report (private: `~/.portfolio-private/FINAL_REPORT.md`)

## Decisions
Resolved: current employment, Simple Software and GSC dates and titles, ValueClick naming (employer was ValueClick, which acquired Mediaplex), new public `portfolio` repo, sanitized case studies, README claims left as-is for now, merge all PRs, purge history, fix mindgraph, site at /portfolio (https://cdr2.com/portfolio/), show Slip.net, D. Harris Tours revenue figure now $400k to $4M+ this year (owner-held charts; still labelled self-reported until they are added as evidence), publish the profile README.
Open: whether to take `dharristours.com` / `crchat` private, panic-backstage's real-looking fixtures, the Slip.net / Food.com date overlap, philosophy and about wording, a public contact route.
