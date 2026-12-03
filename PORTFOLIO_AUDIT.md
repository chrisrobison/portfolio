# Portfolio audit (generated)

Generated from the catalog; 36 public, 0 private. Do not edit by hand.

| Pri | Project | Catalog | Status | Depth | Src | Tests | Demo | Prod | Limitations |
|---:|---|---|---|---:|:-:|:-:|:-:|:-:|---:|
| 93 | U2OS | public | working-prototype | 5 | yes | yes | yes | no | 7 |
| 90 | Panic Backstage | public | working-prototype | 5 | yes | yes | yes | no | 7 |
| 86 | MindGraph AI | public | experimental | 4 | yes | yes | no | no | 8 |
| 84 | TextWeb | public | released-library | 4 | yes | yes | yes | no | 5 |
| 84 | LARC / PAN (Page Area Network) | public | released-library | 4 | yes | yes | yes | no | 10 |
| 82 | CURTV (crvideo) | public | working-prototype | 4 | yes | yes | yes | no | 7 |
| 78 | Deepgram SDK Lab (unofficial) | public | experimental | 4 | yes | yes | no | no | 6 |
| 74 | Business OS (early U2OS) | public | working-prototype | 4 | yes | yes | yes | no | 8 |
| 74 | PlanTrace | public | working-prototype | 4 | yes | yes | yes | no | 7 |
| 72 | PanicMic | public | working-prototype | 4 | yes | yes | yes | no | 5 |
| 55 | DocChain Digital Notary | public | experimental | 3 | yes | no | no | no | 7 |
| 52 | TextWeb Agent | public | experimental | 3 | yes | no | no | no | 5 |
| 52 | Panic Booking | public | working-prototype | 3 | yes | no | no | no | 5 |
| 52 | PTT System | public | working-prototype | 3 | yes | no | no | no | 7 |
| 50 | CurioCast | public | experimental | 3 | yes | no | no | no | 6 |
| 45 | BandBrief | public | working-prototype | 3 | yes | no | no | no | 3 |
| 45 | The Give Hub | public | experimental | 3 | yes | no | no | no | 6 |
| 45 | JobHuntKit / NextRole (resume-tool) | public | working-prototype | 3 | yes | no | no | no | 5 |
| 44 | OpenSCAD parametric objects | public | historical | 2 | yes | no | no | no | 7 |
| 42 | Load-In (Autonomous Fixer for Local Businesses) | public | experimental | 3 | yes | no | no | no | 5 |
| 40 | DNS Admin | public | experimental | 2 | yes | no | no | no | 4 |
| 38 | Agent Orchestrator (Multi-Agent WebLLM) | public | experimental | 2 | yes | no | no | no | 5 |
| 33 | Jarvis | public | experimental | 2 | yes | no | no | no | 3 |
| 30 | textweb-apply | public | experimental | 2 | yes | no | no | no | 4 |
| 30 | Multiplayer Blackjack (bj) | public | working-prototype | 3 | yes | yes | no | no | 4 |
| 30 | Spectrogram / Enscribe | public | experimental | 2 | yes | no | no | no | 5 |
| 25 | CR Casino | public | entertainment | 3 | yes | no | no | no | 4 |
| 25 | CR Chat | public | experimental | 2 | yes | no | no | no | 6 |
| 25 | Simple API | public | experimental | 2 | yes | no | no | no | 5 |
| 18 | Salon OS | public | experimental | 2 | yes | no | no | no | 2 |
| 15 | cv2job | public | experimental | 1 | yes | no | no | no | 4 |
| 10 | jobhunt | public | historical | 2 | yes | no | no | no | 3 |
| 8 | AgentView (TextWeb predecessor) | public | archived | 2 | yes | no | no | no | 3 |
| 8 | D. Harris Tours marketing website | public | historical | 1 | yes | no | no | no | 3 |
| 8 | dbtool2 | public | historical | 1 | yes | no | no | no | 3 |
| 1 | admin (AdminLTE React template copy) | public | archived | 1 | yes | no | no | no | 2 |

## Limitations by project

### U2OS (public)
Tests: npm test (2026-12-03): 1941 tests, 1903 pass, 8 fail, 30 skipped. All 8 failures are in tests/jobs-mcp.test.js ('No Chromium found', environmental). Playwright end-to-end suite and personal-mode npm start were not run.

- README states it is pre-alpha and has not been validated in daily use with real accounts and a real model
- Deterministic planner and connector mocks exist for demo only; real-model behaviour is unproven
- Relies on experimental node:sqlite
- Vault is plain text; protection depends on the user's disk encryption
- Voice similarity is explicitly not authentication
- Test suite could not be executed in this audit (dependencies not installed)
- Environmental test failures: 8 tests need a Chromium binary that was not present in the review environment.

### Panic Backstage (public)
Tests: Hermetic suite: 32 passed, 28 skipped. With RUN_DB_TESTS=1 on a seeded throwaway database (2026-12-03): 58 ok, 1 manual skip, 1 failed (event_owner_guard_db_test.php needs a second non-admin user the seed does not create). Shell, UI and PHPStan suites were not run.

- Deployment and production use are asserted only in repo docs (CLAUDE.md) and were not verified.
- Most DB-backed tests require a MySQL/MariaDB instance and did not run here.
- Promotion adapters, Dropbox Sign, Square, Stripe, Google and FCM integrations were not exercised against live services.
- Internal e-signature is a magic-link flow; the docs state clause text is starter boilerplate, not legal advice.
- Payroll is a CSV export, not payroll processing.
- Contains venue-specific business data and fixtures (see security file).
- After seed.php alone, 48 migrations are pending and public event pages return HTTP 500 until scripts/migrate.php runs (observed 2026-12-03); the README states a fresh database has none pending.

### MindGraph AI (public)
Tests: Ran `node --test tests/*.test.mjs` (no install needed): 231 tests, 231 pass, 0 fail, about 8 seconds. Tests cover planner fixtures, batch runner, graph semantics, migrations, graph store, WebLLM runtime (mocked), PAN bus and run-session model.

- No durable execution: runs, backoff timers and pending approval promises live in tab memory; the IndexedDB approval record survives a reload but nothing resumes the run
- Graph autosave and the workflow library use localStorage; IndexedDB is used only for approval checkpoints
- Both schema migrations are placeholders, so migration logic is untested against real schema changes
- Human-approval checkpoint execution is implemented in the mock runtime only; WebLLM/HTTP runtimes have no checkpoint handling in source
- Planner recomputes in memory; contracts are not full JSON Schema
- No LICENSE file in the repository
- WebLLM loaded from a CDN, so first load needs network access
- At commit 3f54859 the UI renders a blank page: js/runtime/http-agent-runtime.js line 562 mixes ?? and || without parentheses, a SyntaxError in Chromium 149 (observed 2026-12-03). The 231 unit tests still pass because they do not import that file.

### TextWeb (public)
Tests: Seven offline test scripts and packages/app-runtime-prototype (11 and 12 checks) pass (2026-12-03). test-live.js needs network and was not run.

- Core test scripts require Playwright and could not be run in this audit
- README size and speed comparison table is unmeasured
- Retry delay is fixed
- Experimental app-runtime-prototype package is included in the repo but isolated
- The GitHub Pages address listed in the repository metadata returned 404 on 2026-12-03, so it is not linked.

### LARC / PAN (Page Area Network) (public)
Tests: packages/core, Chromium only (2026-12-03): 140 passed, 1 failed (pan-routes 'should match by multiple types'), which passed on rerun and looks flaky. packages/ui, Firefox and WebKit were not run.

- Standalone larcjs/examples, apps and site repositories were not cloned; their copies inside the larc monorepo were only listed, not reviewed in depth
- All clones are depth 1 (one commit each), so history, authorship over time and relationships between repos rest on diffs and manifests
- Playwright suites, benchmarks and CI were not executed; the 300k msg/s, 'zero leaks', size and coverage statements are documentation claims only
- In-page, same-origin design with no delivery guarantees; the spec lists security as a non-goal
- Wildcard matching is single-segment only; CHANGELOGs in pan and the ui package still advertise 'users.**'
- Rate limiting and client identity are caller-supplied
- DevTools extension has no recorded passing run: larcjs/devtools EXTENSION_TEST_RESULTS.md records an attempted automated load as FAILED (tooling limitation), and the README's screenshot.png is not in the repo
- Component registry holds 2 entries (pan-button, pan-card); pan-button has no matching module in packages/ui
- larcjs/core and larcjs/components are stale (v1.1.2) relative to the 3.0.2 monorepo; @larcjs/components 2.0.0 on npm is likewise behind @larcjs/ui 3.0.2
- One test in packages/core (pan-routes 'should match by multiple types') failed once and passed on rerun, which suggests flakiness; the test setup hard-codes port 9323 unless PLAYWRIGHT_BASE_URL is set.

### CURTV (crvideo) (public)
Tests: All six suites re-run 2026-12-03 and pass (PHP: 158, 157, 88, 56, 51 tests; Node: 236 tests).

- Admin/editorial endpoints (series, channel, announcer, explorer) have no authentication by explicit design; must not be internet-exposed.
- Synchronisation is clock-based, not server-coordinated: skew above 2 s is corrected from the Date header only (1 s resolution), and drift tolerance is 3 s.
- Playback relies on third-party providers (YouTube embeds, Internet Archive, Drive cache); content rights and availability are outside the repo's control.
- Repo carries about 100 MB of media (background MP4s, music) and 28 MB of series metadata plus multi-MB generated schedule files; clone is about 280 MB.
- No viewer-side telemetry, CDN, adaptive streaming or DRM; this is a scheduler and player, not a delivery network.
- No production deployment, audience or reliability data was verified.
- Preview tiles could not play video in the sandboxed review (network blocked); the admin scheduler loads without a login and is intended for local use only.

### Deepgram SDK Lab (unofficial) (public)
Tests: Spec validation, parity check, generated-code drift check, PHP offline suite and both Python loopback contract tests pass (2026-12-03). Swift was not run (no toolchain); CI results were not checked.

- Independent and unofficial; not affiliated with, endorsed by or supported by Deepgram
- No capability is verified against the live service; all are experimental or planned
- PHP lacks Speak streaming and Voice Agent; Flux TTS v2 planned in both languages
- Swift Voice Agent is a handshake client only
- No version tag, SwiftPM tag install or Packagist package has been published
- Swift tests and CI were not executed by this audit

### Business OS (early U2OS) (public)
Tests: npm test (2026-12-03): 13 tests pass; SQLite migration smoke test passes, Postgres smoke test skipped.

- core-modules (invoices, payments, products, customers, users) are manifest-only scaffolds; no payment processing exists.
- Of 11 vertical solution definitions in config/solutions, only salon and transportation have backing modules.
- Transportation 'dispatch snapshot' job and event subscribers only log counts/ids; no notifications, GPS telemetry, route optimisation or customer portal.
- Signing is HS256 with a single shared secret; no refresh tokens, revocation list or SSO.
- Event replay window is in-memory per process; no multi-node fan-out.
- Committed per-tenant SQLite files under data/tenants (sample data) should not ship in a template repo.
- The /dashboard/ and /app/ UIs send no Authorization header and show 'Authentication required' in the tested version; only /admin/ has a login form.
- Core entity modules (invoices, payments, products, customers, users) are manifest-only scaffolds; there is no payment processing.

### PlanTrace (public)
Tests: No test suite in the repo (README describes a headless-Chromium QA pass whose scripts are not committed). Executed a zero-install Node script from the scratchpad that imports the real demo-project, dxf-export and svg-export ES modules: createDemoProject produced 3 sheets; the First Floor sheet (36 elements) exported a DXF of 7,762 characters with 85 entities ending in EOF, and an XML-prolog SVG of 10,333 characters. DXF was not opened in any CAD application and no browser or PHP server was run.

- No computer vision: the trace step is a deterministic synthetic provider; 'confidence' values and findings are scripted, not measured from the scan. Real wall/door/window detection is planned only (TraceProvider docs).
- PDF input is not rasterised; only JPG/PNG/WebP.
- DXF export is a minimal hand-rolled writer (no blocks, no dimension entities, no embedded raster); not validated against AutoCAD or other CAD readers in this audit.
- No server-side project storage; documents exist only in the browser's IndexedDB plus manual JSON backup.
- No committed automated tests; README's QA checklist cannot be reproduced from the repo.
- Upload API has no authentication or quota; desktop-first UI with no touch-first design.
- Single-day history (4 commits, 2026-09-05).

### PanicMic (public)
Tests: make lint clean; make test OK (227 tests, 485 assertions); make stan no errors (2026-12-03). Playwright browser tests, the WebSocket daemon, Stripe and other integrations were not run.

- Automated tests were not run in this audit.
- Licensed karaoke provider integrations (KaraFun, Stingray) are stored as URLs only (TODO.md).
- No error tracker or log aggregation (TODO.md).
- Per-tenant CSV song importer not yet written (TODO.md).
- Production use and customer adoption not verified.

### DocChain Digital Notary (public)
Tests: 11 Soroban unit tests exist (src/notary/contracts/notary/src/test.rs) plus 8 inline tests in src/notary-contract.rs; none were run (no soroban-sdk 21 in the local cargo cache, no installs allowed). The only committed test snapshot is a single template-sized file, so there is no evidence the notary tests were ever run. Executed in this review: in-memory Python compile of api.py, api2.py and db_setup.py (all parse); WASM export-section inspection of notary-clean.wasm (exports initialize, create_document, add_version, sign_document, register_authority, add_claim, verify_document, get_user_documents, update_status, get_config, update_config).

- Contract authorization is ineffective as written (no require_auth); anyone could call privileged functions on a deployed instance
- Signatures are not verified on-chain and identity claims are trusted data
- Single-Map instance-storage state will hit Soroban size and cost limits
- Stellar manage_data names and values are limited to 64 bytes; api2.py uses a 'doc:' prefix plus a 64-character hex hash (68 bytes) and an unbounded title value, which would fail on submission (inferred from protocol limits, not executed)
- API v1 treats a user field as a Stellar secret and verifies against its own database rather than the ledger
- No deployed contract id, no running service, no tests executed
- README 'build passing' badge and cost-saving claims are unsupported

### TextWeb Agent (public)
Tests: Five test files (api integration, contracts, cache keys, url-safety, credits) use tsx; dependencies not installed so nothing was run.

- Hackathon-grade: payment settlement is delegated to a vendor middleware and local hooks are stubs
- Default payment provider is dummy with a documented default API key
- /stats and /dashboard routes are unauthenticated
- Rate limiter and LRU cache are per-process memory
- No LICENSE file; compiled SDK dist/ files are committed

### Panic Booking (public)
Tests: No automated tests in repo. Zero-install check run: php -l over all 114 tracked PHP files, 0 syntax errors.

- db/migrations is git-ignored and untracked, so a clean clone has no schema DDL (only the migrations bookkeeping table is created).
- No contract document generation or e-signature: 'contracted' is only a status value.
- No automated tests.
- No reporting module beyond venue scores.
- Superseded for venue operations by panic-backstage.

### PTT System (public)
Tests: No automated tests; package.json has no test script (only a manual TESTING_GUIDE.md). Executed one zero-install check: the ws-worker.js source was loaded in a Node vm sandbox with a mock WebSocket and an unclean close was simulated; no live server, browser or audio was run.

- Auto-reconnect does not actually re-open the socket (see ptt-reconnect-defect); heartbeat-timeout and duplicate-login closes are never retried; reconnect delay is a fixed 3 s with no backoff or jitter.
- No channels or talk groups: 'group broadcasting' is full-mesh all-to-all audio; PTT transmits to every connected peer.
- No TURN server and no explicit handling of offer glare: both peers can send offers when one joins (from reading the code; not reproduced in a browser).
- Username-only authentication with no password or token; GET /api/users is unauthenticated; one active session per username.
- No floor control, talk-over arbitration, recording or push notifications (README lists these as planned).
- getAudioLevel() creates a new AnalyserNode on every call.
- No automated tests; load and latency figures in the docs are unsubstantiated.

### CurioCast (public)
Tests: No tests. Not run: requires npm install (better-sqlite3 native build), which was not permitted.

- Single commit; never executed here; no tests.
- Recommendation is hand-weighted rules, not a trained model; the embeddings table is unused.
- Local LLM only rewrites per-item rationale text, calls are sequential, and an unreachable endpoint will make queue generation throw.
- Randomness uses Math.random (unseeded), and the 'random' bucket is mostly a relabelling of low-fit candidates; 'weird knowledge' detection is a keyword match on title/description.
- 'Curiosity Pool' connector and Watch Later handling are stubs.
- No auth on the local API; binds to default interface.

### BandBrief (public)
Tests: No tests in repo. php -l over tracked PHP files: 0 syntax errors.

- No automated tests.
- Scoring weights are heuristic and not validated against real attendance or booking outcomes.
- Bandcamp scraping may violate site terms or break.

### The Give Hub (public)
Tests: Contracts: 3 unit tests plus 1 integration test written, NOT executed (Cargo.lock pins soroban-sdk 21.7.7, local cargo cache has 21.7.6 and no offline-complete dependency set; installs and builds forbidden). Front end: Vitest suites for Login and Dashboard exist, not run; static check shows App.jsx imports three page modules that do not exist.

- Soroban contracts record campaign, donation and milestone state but never hold or transfer funds: no escrow, token transfer, refund or real disbursement (implemented: gated accounting; aspirational: fund release)
- Cross-border payment handling is not implemented in any reviewed code; only a country profile field exists in the front end
- API, SDKs, developer portal, project tracker and apps were not reviewed; SDK parity unverified
- README claims contracts are audited; no evidence of any audit
- Deploy script targets the wrong artifact and workflow file test.tml has a typo'd extension
- Front end does not build as committed (missing page modules); no evidence of deployment

### JobHuntKit / NextRole (resume-tool) (public)
Tests: Vitest (4 files, 169 cases counted) and Cypress (9 files, 103 cases counted) exist but need npm install; not run. Docs claim '153 passing tests' without a recorded run.

- Tests not executed; documentation claims of 'production ready' and test totals are unsupported by a recorded run
- The jobhuntkit.com submodule is not on disk; the live site, GitHub Pages homepage and any deployed app were not checked; checkout endpoints referenced by the landing page are absent from both repositories
- Pro gating is client-side only
- No evidence of paying users; AI features need user-supplied provider keys or a configured server
- Third-party site parsers and scrapers are brittle and subject to site terms

### OpenSCAD parametric objects (public)
Tests: No tests; OpenSCAD was not run and no STL was rendered.

- openscad-chess was not available; no judgement is made on it.
- Most files have few or no named parameters; the clock's gear ratios are hard-coded and its tooth geometry is imported polygons, not generated.
- Character models (Bender, Vader panel) are derivative fan models of third-party properties.
- No documentation of print settings, tolerances or successful prints; nothing verified by rendering or printing.
- Work dates from 2016; mixed licences (MIT and GPL-3.0).
- baybridge: README says OpenSCAD 2016.03.26 suffices, but rotate_extrude(angle=...) was added to OpenSCAD after 2016 (from memory; not confirmed here), so the source probably needs a newer release; never rendered in this audit. Dimensions are not exposed as variables.
- baybridge and pacman are single-commit repos; pacman is explicitly a throwaway exercise.

### Load-In (Autonomous Fixer for Local Businesses) (public)
Tests: No tests in the repository.

- No LLM or learned component despite the multi-agent framing; stages are rule-based classes
- No tests
- Dashboard API has no authentication
- Impact figures come from assumed constants, not measured outcomes
- No LICENSE file

### DNS Admin (public)
Tests: No automated tests; tests/new_record.php is a request-variable stub. Not run (needs MySQL).

- Database-row editor only: does not serve DNS, generate BIND zone files, validate records, or reload a name server
- update_record handler is missing; record deletion and zone deletion are incomplete or buggy
- No tests; hard-coded organisation-specific nameservers and defaults
- No DNSSEC, ACL, audit log, or multi-user roles

### Agent Orchestrator (Multi-Agent WebLLM) (public)
Tests: No test suite; tools/ holds headless run helpers requiring a browser and server.

- Likely runtime bug in Orchestrator.run (undefined f template tag)
- No tests and no LICENSE file though README refers to one
- Roadmap items (multi-tab model sharing via BroadcastChannel, service-worker weight caching) are not implemented
- Single orchestration flow, no DAG or retry semantics
- Repository commits a Python virtualenv and about 18MB of vendored WebLLM

### Jarvis (public)
Tests: No tests.

- Unauthenticated POST /api/keys and /api/google-app-keys write secrets to .env and the server listens on all interfaces by default (no host argument in listen)
- No tests; single-user prototype
- Core intelligence is provided by Deepgram-brokered Claude, so the repo is integration glue

### textweb-apply (public)
Tests: No tests.

- README install command (npm install -g textweb-apply) does not resolve on the npm registry
- No tests; fill-rate claim unverified
- Personal profile data is embedded in src/apply.js
- Automated submission of job applications raises terms-of-service and accuracy risks

### Multiplayer Blackjack (bj) (public)
Tests: Executed: node --check syntax test on all 14 server JS files. 13 parse; server/tableDefaults.js fails to parse (bare object literal, no module.exports), so it cannot be loaded as written. Jest suite (tests/game.test.js) exists but was not run (no install).

- No crypto payment or provably-fair shuffle despite the repository description
- Balances are in memory and lost on restart
- tableDefaults.js is not valid JavaScript
- Passwords hashed with plain SHA-256 helper (no per-user salt seen in the helper)

### Spectrogram / Enscribe (public)
Tests: No tests; nothing run (needs PHP plus the external enscribe tool and a browser).

- Image-to-audio conversion relies on an external 'enscribe' binary that is not in the repo; the algorithm cannot be credited from this source.
- README features (colour maps, pause/resume, hamburger menu, mic in the main page) are not present in the current pages.
- spectrogram.html posts to enscribe_handler.php, which does not exist in the repo.
- Repository contains about 50 MB of generated audio and uploads (see security file).
- No tests.

### CR Casino (public)
Tests: No automated tests; bj-test.js is a small ad hoc script. Not run.

- Play-money only; bank balance node is client-writable under the committed rules
- Math.random shuffling, not provably fair despite the 'honest games' description
- Deprecated Firebase function config API
- Firebase web API keys committed in HTML (normal for client config, but restrict by referrer)

### CR Chat (public)
Tests: No tests (package.json test script is the npm placeholder). Nothing was run.

- No reconnect despite README (worker never retries; UI shows a misleading status).
- Single global room, no private messaging or channels; history persisted as one JSONL file.
- Hard-coded absolute history path and CORS origin list; legacy upload.php writes client-named files without checks (see security file).
- Tracked repository files include user account records and chat history (see security file).
- No tests.
- Media transfer is plain HTTP upload plus URL in message; no resumable or chunked transfer.

### Simple API (public)
Tests: No tests in the repository (package.json declares jest but there are no test files). Not run.

- Does not run as committed: missing ./services module, missing authMiddleware import and missing UserController
- Only MySQL is implemented; MongoDB, file-system and JSON-file backends in the repository description are not present
- No tests; no relational query generation beyond per-record Clamp lookups and simple equality/LIKE search
- Column names from request bodies and the search criteria are interpolated into SQL (injection risk)
- No login or registration backend although HTML pages for them exist

### Salon OS (public)
Tests: No tests. Not built or run (needs npm install).

- No backend, persistence, real authentication or payments.
- Single commit; no tests.

### cv2job (public)
Tests: One Playwright spec (48 lines); Playwright and dev dependencies not installed so not run.

- Resume parsing, matching and generation are not implemented beyond stubs
- Match score is random in the stub provider
- node_modules is committed to the repository
- WebLLM loaded from a CDN

### jobhunt (public)
Tests: No tests. Not run.

- Superseded by resume-tool/JobHuntKit
- Keyword endpoint not wired to user input; several provider integrations are defunct
- Contains personal resume and cover-letter text and scraped third-party listings

### AgentView (TextWeb predecessor) (public)
Tests: package.json test script points to test/basic.js, which does not exist in the repo.

- Superseded and unmaintained
- No license file (textweb added MIT at the rename)
- Missing referenced test file

### D. Harris Tours marketing website (public)


- Last commit 2021-11-12; site content not verified as current.
- Contains third-party mirrored content, stock-photo files and committed submissions; not suitable to publish as portfolio code.
- No server-side validation or CSRF on the quote form.

### dbtool2 (public)
Tests: No tests. Not run (needs MySQL and a missing .dbconfig).

- Read-only; no schema editing, diagrams or relationships
- Needs a .dbconfig file not in the repository
- No authentication or access control

### admin (AdminLTE React template copy) (public)
Tests: Template includes src/App.test.js; not run.

- Not original work; no custom features identified.
- Upstream demo login documented in README.

