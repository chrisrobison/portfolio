# Portfolio

[![Live site](https://img.shields.io/badge/live-cdr2.com%2Fportfolio-blue)](https://cdr2.com/portfolio/)
![Node 18+](https://img.shields.io/badge/node-%E2%89%A518-339933)
![Dependencies: none](https://img.shields.io/badge/dependencies-none-brightgreen)

![Portfolio social card](assets/og.png)

The source for **[cdr2.com/portfolio](https://cdr2.com/portfolio/)**, the engineering portfolio of Christopher Robison.

It is a static site, but not a hand-written one. A JSON catalog of projects, capabilities and career history is the single source of truth. The website, the GitHub profile README, resume exports and job-match scoring are all generated from it. Every claim in the catalog cites evidence, so the site says what the code can back up and no more.

## What's in it

- **36 projects** with status, capabilities, limitations, and real screenshots captured from the running apps. No mock-ups.
- **A project explorer** that filters by capability and status.
- **Case studies, career timeline, philosophy and about pages.**
- **Honest status labels.** `production` is only allowed when the validator sees `productionVerified: true`. Most independent work is labelled `working-prototype` or `experimental`.
- **Evidence-backed claims.** Each capability points to an evidence entry marked `verified-by-execution`, `verified-in-source`, `readme-only` or `inferred`.
- **Career tooling:** score a job description against the catalog, pick which projects to lead with, and export a tailored resume.

## Quick start

Requirements: Node 18 or later. There is nothing to install.

```sh
tools/portfolio validate        # schema and cross-reference checks
tools/portfolio build           # regenerate the site and generated/profile-README.md
```

Then serve the repository root with any static server. Pages are written for the `/portfolio/` path, so the simplest check is to serve the parent directory:

```sh
cd .. && python3 -m http.server 8000   # then open http://localhost:8000/portfolio/
```

## Commands

| Command | What it does |
|---|---|
| `tools/portfolio validate [--private] [--warnings]` | Schema and cross-reference checks |
| `tools/portfolio thumbs` | WebP thumbnails for catalogued screenshots (needs ImageMagick) |
| `tools/portfolio build [--dry-run]` | Regenerate the site and the profile README |
| `tools/portfolio check-links [--external]` | Internal links and anchors; `--external` also checks outbound URLs |
| `tools/portfolio scan` | Leak scan over every tracked file |
| `tools/portfolio audit [--out FILE]` | Catalog health report |
| `tools/portfolio match JD.txt [--json]` | Score a job description against the catalog |
| `tools/portfolio select-projects JD.txt` | Which projects and highlights to lead with |
| `tools/portfolio export-resume [JD.txt] [--format md] [--out FILE]` | Tailored resume export |
| `node --test tests/*.test.mjs` | Unit tests |

Before every commit, run: `validate`, `thumbs`, `build`, `check-links`, `scan`, and the tests.

## How it's laid out

```
data/          The catalog: projects, capabilities, case studies, experience, site settings
schema/        JSON Schema for the catalog
content/       Markdown sources for case studies
tools/         The CLI (tools/portfolio) and its libraries: validator, site generator, matcher, resume exporter, link checker
tests/         Unit tests and job-description fixtures
assets/        Stylesheet, small progressive-enhancement scripts, screenshots, thumbnails
generated/     Build output that isn't a web page (the GitHub profile README)

index.html, projects/, case-studies/, career/, about/, philosophy/
               Generated pages. Do not edit by hand; run `tools/portfolio build`.
```

## Design choices

- **No framework, no bundler, no runtime dependencies.** The validator, site generator, markdown renderer, matcher and link checker are all plain Node ES modules.
- **Works without JavaScript.** The lightbox and project explorer are optional enhancements.
- **System fonts, dark mode** through `prefers-color-scheme`, inline SVG icons.
- **Deterministic matching.** The same job description and the same catalog always give the same score. Hard constraints such as location or clearance are reported separately and never scored.

## Adding or updating a project

1. Add an entry to `data/projects.json` (copy a similar one).
2. Cite an `evidence[]` entry with a `confidence` for every capability claim.
3. Set `status` from the evidence, and record `limitations` honestly.
4. Capture screenshots from the running app into `assets/screenshots/<id>/`.
5. Run `validate`, then `thumbs`, then `build`.

The full guide, including private-material handling and how the match score is computed, is in [docs/MAINTENANCE.md](docs/MAINTENANCE.md). Progress and decisions are tracked in [PORTFOLIO_PLAN.md](PORTFOLIO_PLAN.md), and catalog health in [PORTFOLIO_AUDIT.md](PORTFOLIO_AUDIT.md).

## Deployment

Nothing deploys itself. The output is plain static files, so point any static host or Apache at the repository root. `baseUrl` in `data/site.json` (`https://cdr2.com/portfolio/`) drives canonical URLs and the sitemap. The included `.htaccess` blocks tooling, markdown and dotfiles from being served.

## Private material

Private projects, security audits, job descriptions and the master resume live outside this repository, in a mode-700 directory outside the web root. `tools/portfolio scan` checks that no private repository name appears in a tracked file.

## Contact

[github.com/chrisrobison](https://github.com/chrisrobison) · [cdr2.com/portfolio](https://cdr2.com/portfolio/)
