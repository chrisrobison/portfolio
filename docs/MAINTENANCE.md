# Maintaining the portfolio

The catalog in `data/` is the single source of truth. The website, GitHub profile README, resume exports and job-match results are all generated from it. Edit the data, then rebuild.

Requirements: Node 18 or later. There is nothing to install.

## Everyday commands

```
tools/portfolio validate [--private] [--warnings]   # schema + cross-reference checks
tools/portfolio thumbs                               # WebP thumbnails of catalogued screenshots (needs ImageMagick)
tools/portfolio build [--dry-run]                    # regenerate the site and generated/profile-README.md
tools/portfolio check-links [--external]             # internal links and anchors (external needs network)
tools/portfolio scan                                 # leak scan over every tracked file
tools/portfolio audit [--out FILE]                   # catalog health report (use --out under ~/.portfolio-private)
tools/portfolio match JD.txt [--json] [--private]    # score a job description
tools/portfolio select-projects JD.txt               # which projects and highlights to lead with
tools/portfolio export-resume [JD.txt] [--format md] [--out FILE]
node --test tests/*.test.mjs                         # unit tests
```

Before every commit: `validate`, `thumbs`, `build`, `check-links`, `scan`, tests.

## Adding or updating a project

1. Add an entry to `data/projects.json` (copy a similar one). Required: id, headline, summary, repositories, status, categories, capabilities (each citing evidence ids), verification, portfolioPriority, featured, resume.
2. Every capability claim must cite an `evidence[]` entry with a `confidence`: `verified-by-execution`, `verified-in-source`, `readme-only` or `inferred`. Do not promote a README claim to "verified" without reading or running the code.
3. Set `status` from evidence. `production` requires `verification.productionVerified: true`, which the validator enforces. Most independent work is `working-prototype` or `experimental`.
4. Record `limitations` honestly. They appear on the project page.
5. Screenshots must be captured from the running app and stored under `assets/screenshots/<id>/`. The validator checks the file exists. Never add mock-ups.
6. Run `tools/portfolio validate`, then `thumbs` (cards and galleries use small WebP copies in `assets/thumbs/`; the first screenshot becomes the card image, so list the best one first), then `build`.

## Look and feel

The stylesheet is `assets/site.css` (no build step, system fonts, dark mode via `prefers-color-scheme`). Icons are inline SVG defined in `tools/lib/icons.mjs`, which also maps each capability id to an icon and a hue; a new capability without an entry gets a neutral icon and hue. Projects without screenshots get a generated icon tile instead of an image. `assets/lightbox.js` and `assets/explorer.js` are optional enhancements; every page works without JavaScript. `assets/og.png` is the social-share image and `assets/favicon.svg` the favicon.

## Private material

Keep private projects and notes in `~/.portfolio-private/` (mode 700), which is outside the web root and not part of this repository:

- `catalog/projects.private.json` — same schema, validated with `validate --private`; never copied to the site.
- `audit/` — security audit, scan output, remediation report.
- `jd/` — job descriptions and match results (they reveal a job search; never commit them).
- `resume/master.json` — master resume JSON with contact details. `export-resume` reads it so contact details never come from public data.

`tools/portfolio scan` reads the private repository list to make sure no private repo name appears in a tracked file. Exceptions live in `data/scan-allow.json` and each must say why.

## Career data

`data/experience.json` holds roles, outcomes (marked self-reported where no evidence exists), education, awards and a `resolved` log of answers you gave. Set `"display": false` on a role to hide it from the site while keeping it for resume tooling. Never reconcile conflicting dates silently: add a `discrepancies` entry.

## How the match score works

Score = required capabilities and technologies covered (30) + professional accomplishments (25) + independent projects (20) + seniority (10) + domain (10) + preferred technologies (5). Components the text cannot support (no domain named, no "preferred" section) are marked n/a and the other weights are renormalised, which the report shows. Hard constraints (location, degree, clearance, work authorization) are reported separately and never scored. The scorer is deterministic: same text and same catalog give the same result. Generic vocabularies are in `data/lexicons.json` and contain no employers.

Read a result as "what the evidence supports", not as a prediction. A `weak` score with unmet hard constraints is a reason to skip a posting, not to embellish the catalog.

## Deployment

Nothing here deploys itself. The site is plain static files; point any static host or Apache at the repository root. `.htaccess` blocks tooling, markdown and dotfiles. The site is served from `/portfolio/` (`baseUrl` in `data/site.json` is `https://cdr2.com/portfolio/`; it drives canonical URLs and the sitemap). Search engines read `robots.txt` only from the domain root, so the one in this folder is informational unless the same line is added to the root robots.txt.
