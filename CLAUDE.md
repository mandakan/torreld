# CLAUDE.md

Routing entry for TORRELD. Start here, then jump to the focused doc that fits the change. **If you change something the docs claim, update the docs in the same PR.**

---

## Vision

TORRELD is a **dry-fire training pack runner** built on three convictions:

- **Range time is rare; dry fire is cheap.** A well-structured, par-time-driven dry-fire session beats sporadic live fire for most skills (grip, index, presentation, movement).
- **Programs are content.** A "pack" is a self-contained training protocol - diagnosis, weekly plan, drills, evidence, sources. The framework renders any pack. Adding a new program = dropping one JS file in `src/packs/`. No framework changes needed.
- **Mobile-first because that's where reps happen.** Users have a phone propped up on a magazine in the living room - not a desktop. Every UI decision serves that scenario first.

No backend, no accounts, no tracking. A single self-contained HTML file that opens from `file://` and works offline.

The current program is dry fire for dynamic pistol, dot or irons, but the data model is content-agnostic - any "drills + evidence + references" curriculum fits.

Live: **https://torreld.urdr.dev/**

---

## TL;DR routing

| You want to... | Touch | Doc |
|---|---|---|
| Add a new training program | Copy `src/packs/grip-first.js` → `src/packs/<your-pack>.js`, edit `id` / `name` / `data` | [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) |
| Tweak text/data in an existing pack | `src/packs/<pack>.js` | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the data shape |
| Change visuals / layout | `src/framework/styles.css` | [docs/DESIGN.md](docs/DESIGN.md) |
| Add a framework capability | `src/framework/{shell.html, renderer.js, timer.js, switcher.js}` | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Build, verify, deploy | `make build`, etc. | [docs/BUILD.md](docs/BUILD.md) |
| Open a PR, ship to prod | Merge to `main` → auto-deploys | [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) |

---

## Hard constraints (do not break)

These guardrails are non-negotiable. If a change requires breaking one, update this section in the same PR with the rationale.

- **Single self-contained artifact, zero runtime dependencies.** Sources live in `src/`, but the build inlines everything into one `dist/index.html`. The deployed file must open correctly from `file://` with no server, no CDN, no fetch. The offline/`file://` guarantee covers `index.html` and its inlined `data:`-URI favicon. The OG card PNGs under `dist/og/` are live-site-only assets fetched by social crawlers; they are referenced by absolute URL and are not needed for offline use. The same goes for what makes the site an app: `sw.js`, `manifest.webmanifest` and the `icon-*.png` files exist on the site only, and the file works without them.
- **No network until the shooter links.** No CDNs, no web fonts - system font stacks only. It works offline, and a device that has not pressed "Show a code" or "Link" in the Sync sheet asks no other host for anything. After that the page talks to the sync host and nothing else. On the site the page asks its own address for the manifest and the service worker, which keeps the pages so the site opens with no network (`src/framework/pwa.js`, `sw.js`); opened as a file it makes no request at all, and `scripts/pwa-check.mjs` checks both. the Content-Security-Policy `build.py` writes into the file enforces both (scripts by the hash of the one inlined block, connections to the sync hosts only). Sync is offered only on `https://torreld.urdr.dev` and on `localhost`; opened as a file there is no Sync button. `scripts/sync-check.mjs` fails a request made too early. Design: `docs/superpowers/specs/2026-12-21-sync-design.md`.
- **The page moves only when asked, and then it travels.** Opening or closing a layer (the timer sheet, a dialog) never scrolls the page behind it. A control that sends the reader somewhere scrolls there with the page's own motion, never a jump behind a scrim, and what it leads to is in view when it stops. `scripts/a11y.mjs` check 2c watches this through a whole session; a new flow gets its steps added there. The page also arrives whole: until the view is drawn only the empty top bar shows (`body.booting`), and `scripts/load-check.mjs` fails anything that shows early, moves or animates on load; a new kind of view gets its address added there.
- **A TV remote reaches everything.** In TV mode (`src/framework/tv.js`, `?tv=1`) arrows, OK and Back are the only input. A new control must be a real button, link or input and must be reachable by arrows; `scripts/tv-check.mjs` fails one that is not.
- **The test's numbers live in one table.** The five tests, their targets and how often each element comes up in a stage are in `src/framework/assess-core.js` and nowhere else. They are Torreld's own estimates and the page says so; change them there, with a test. A finished test is never rewritten: the stored list only grows.
- **The guess is never shown as a measurement.** The guess (`src/framework/guess-core.js`, `?guess=1`) ranks programs from the shooter's own answers to the packs' `symptom` lines. The page calls it a guess wherever it shows, a test result goes before it on the landing, and it is stored apart from the tests with no number. A new pack needs a `symptom` to be within its reach (`tests/guess-core.test.mjs` fails without one), and `matchOnly: true` when that line only happens in a match.
- **Stage math's points live in one table.** The zone values and penalties Stage math counts with are in `src/framework/calc-core.js` and nowhere else, from the IPSC Handgun Competition Rules (January 2026 edition). A new edition is read before a value changes, and the edition named on the page and in CREDITS.md changes with it. Plan a stage takes its points from there too. What a level scores and how long it takes at each thing (`LEVELS`) is in `level-core.js` for both lessons and nowhere else, each number with its source or called an estimate, there and on the page.
- **The levels can be worked out again, with no personal data.** `docs/levels/README.md` has the method and `docs/levels/figures.json` the match figures as totals. A number in `level-core.js` changes only with them; `tests/level-core.test.mjs` holds the two together. Names, ids, single results and levels with fewer than five shooters never go in the repo, nor do the raw answers or the roster.
- **Vendored code is never edited here.** `src/vendor/sync/` is copied from gelopard/tools; a fix goes upstream and the files are copied again (`src/vendor/sync/README.md`).
- **No `localStorage` / `sessionStorage` / IndexedDB** in the committed source. The deployed file is previewed in a sandbox that forbids browser storage. Persistence is a roadmap item and, when added, must degrade gracefully when storage is unavailable. Preferences that need to survive a reload (pack selection, audio profile) persist via query params + `history.replaceState` - `?pack=<id>`, `?sound=quiet` - never via storage. One sanctioned exception uses feature-detected `localStorage`, degrading to session-only state when storage is unavailable so the committed file still runs in the no-storage preview: adaptive-par progression (`torreld.progress.v1`, see `docs/superpowers/specs/2026-06-30-adaptive-par-design.md`). No pack is remembered between visits: a bare visit shows Train. A second exception is the service worker's cache (`sw.js`, Cache Storage), on the site only: it holds the site's own pages, icons and manifest and nothing a shooter entered. Everything stored feature-detects through the single `TORRELD.storage()` probe; when it returns `null`, storage is simply skipped. Active pack selection rides the URL (`?pack=<id>`), and the top-level tab does too (`?tab=`).
- **Vanilla JS only** (roughly ES5-level, no framework, no transpile). The build step (Python file concatenation) is the only tooling; no bundler, no minifier, no TypeScript.
- **Author-trusted content, rendered via `innerHTML`.** The renderer injects pack data as HTML, so copy may contain tags like `<em>` and HTML entities. **Never** feed untrusted/user input into pack data or into the render path - that would be an XSS hole. If runtime user input is ever needed, switch that path to `textContent`/DOM nodes.

---

## Copy: a hard rule

Every word a shooter reads: pack text, the landing page, the timer, buttons, messages. Models write most of it, and they over-explain. Borrowed from the Gelopard playbook's copy rule; it overrides any urge to clarify.

**Written for any shooter.** Nothing is about one person: no text says what the reader's stages, numbers or habits are, and no gear, division or sight is taken for granted unless the text names it as the case. A figure is for "a shooter at this level", not "your". "You" is for what to do and for the situation in a scene. "Your" is for the reader's body and gun in an instruction, and for results the reader has measured or entered.

**Dot and irons.** Every program works with both. Say "the sights" where the two are used alike. A reading that holds for one starts "With a dot:" or "With iron sights:". Where the sight changes what the shooter does, write one drill for each and give the session `{ dot, irons }`.

- **Say what the reader needs to act.** What to do, what to look at, what counts. One plain sentence for each, no more.
- **Nothing else.** No reassurance, no thanks, no please, no selling. A sentence that restates the heading, the label or the sentence before it goes.
- **Say it once.** What one field says, another does not: the evidence body states the finding, and its `map` label already says where the pack uses it.
- **A button is a verb.**
- **Reasons have their own fields.** A drill's `why` is one or two sentences. Steps instruct; they do not argue.
- **Cut, then read it as the shooter.** Delete what the text survives without, then check they still know what to do. Cutting an instruction is as wrong as padding it. **A safety step is never cut or softened.**
- **A lesson may reason.** Stage math (`src/framework/stage.js`) and Plan a stage (`src/framework/plan.js`) teach, so the rules above on reasons and on instructing do not bind it. These do: begin in a situation with a choice, and show what the choice gave before the rule it leads to. One thought a paragraph, 50 words at most. Change one thing between two examples. No sentence that tells the reader what they just saw, that something is simple, or that they were right or wrong. The rules of thumb come after the examples, with a link to them at the top. A rule of thumb uses only what the reader knows while shooting; what it rests on (the hit factor in Stage math) is explained after it.
- **Every claim is true and sourced as before.** A copy pass changes wording, never what a source is said to have found.

`node scripts/copy-lint.mjs` runs in CI and before deploy: banned padding words and characters fail in every pack and in the views' own strings, and each pack field has a word budget (a ceiling, not a target). A string that holds a safety rule and cannot fit is listed in the script with its own ceiling; that list is for safety rules only. The lint cannot tell whether a sentence is needed, so read the pack against the rule before opening a pull request.

## Writing style (pack copy and these docs)

Plain ASCII, no LLM slop. Applies to all rendered pack copy and to the docs in this repo.

- **ASCII punctuation only.** Use a single hyphen `-` for dashes. No double hyphen `--`, no em-dash character, no `&mdash;` or `&ndash;` entity. Use `...` for an ellipsis and straight quotes `'` `"` - no `&lsquo;`/`&rsquo;` curly-quote entities. The render path is `innerHTML`, so a literal ` - ` displays fine; there is never a reason to reach for a dash entity.
- **No slop phrases or LLM tells.** Avoid delve, leverage, seamless, robust, harness, unlock, paradigm, synergy and the rest. Delete the word rather than swap in another vague intensifier.
- **No reflexive "not X but Y", and no rule-of-three cadence.** State the claim directly. Real lists (names, ordered steps, the diagnosis chain) are fine; antithesis and tricolons used for rhythm read as machine-written. Vary sentence shape.
- **Allowed entities:** `&middot;` (chip and readout separator), `&rarr;` (where an arrow is the meaning), `&nbsp;` (number-and-unit glue), and the symbol entities like `&#10003;`. These are structural, not prose dashes.

---

## Licensing and attribution (content)

The repo is dual-licensed: **code MIT** ([LICENSE](LICENSE)), **pack content CC BY-SA 4.0** ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)). When you write or edit any pack, this is non-negotiable:

- **Original expression only.** Techniques and drills are methods - not copyrightable, free to reuse. Their *wording, diagrams, tables, and images* are not. Write every drill, diagnosis, and evidence line in your own words. Never paste a source's sentences, and never embed a third-party image - packs are text/CSS only, keep it that way.
- **Credit the origin.** Every borrowed technique gets its practitioner/source in the pack's `references` tiers **and** in [CREDITS.md](CREDITS.md). Facts (stage briefings, match details) are free to state but still get a source line. Book/program/match names are used to credit only - no logos, no implied endorsement (nominative use).
- **Cite, don't reproduce.** Link a source; don't quote its body text. Feeling the need for a verbatim quote is the signal to paraphrase instead.
- **Keep CREDITS.md in sync in the same PR.** When a pack adds a source, update [CREDITS.md](CREDITS.md); the in-app References list and CREDITS.md must agree.
- **Build programs ourselves.** One drill is a method and free to use. A source's selection of drills, their order and its ladder of levels are its own work. No pack takes its drill list, its week or its progression from one book, course or article. When three or more drills in a pack trace to one source, lay the pack beside that source and change what follows it.
- **Name drills ourselves.** A drill gets a plain name for what the shooter does. A name a source coined is used to credit ("the wall drill, George Harris"), never as the name of a pack, a program or a feature.
- **Say only what was read.** A sentence about what a book, course or video contains is written from the work itself or from its public description. Never from memory, and never "this page mirrors" a source.
- **Nothing from behind a paywall or a course's terms.** Paid material is credited for the method it made known. Its drill sheets, standards tables, targets and course order stay out.
- **Our own figures and targets.** Any mark, target or diagram is drawn here, never traced from a source's printable.
- **Check the words.** `node scripts/source-overlap.mjs` compares pack text with every page the references link to. Run it before a pull request that adds or rewrites a pack and read what it lists; ten shared words in a row fail. It cannot read a book or a blocked page, so it clears nothing by itself.

CC BY-SA covers TORRELD's own expression - it does not relicense anyone else's work. When monetized (donations), the bar for clean, original content is higher, not lower.

---

## Sub-agents: pick the cheapest model that fits

When you delegate work via `Agent`, `Workflow`, or any other fan-out, **specify `model:` explicitly** - don't let sub-agents inherit the parent's model. Token cost in a fan-out multiplies by the number of agents, so the tier choice is the largest single lever. Default down, not up.

| Tier | Use for |
|---|---|
| `haiku` | Mechanical lookups, single-file extracts, simple summarisation, syntax checks |
| `sonnet` | Routine planning, code reading, multi-file research, structured drafts |
| `opus` | The one synthesiser-of-record stage; hardest design or judgement |
| `fable` | Long-form prose where Fable's voice fits |

Reserve Opus for the synthesis or hardest-judgement step, not the fan-out workers. If you're unsure, start with `sonnet` and only escalate when a sub-agent visibly underperforms. This rule applies to *any* sub-agent spawn in this repo, including the `new-pack` skill's research phases and code-review fan-outs.

---

## Repository layout

```
src/
  framework/
    shell.html       HTML skeleton with <!-- INJECT:* --> tokens
    styles.css       Mobile-first styles, design tokens at :root
    og-template.svg  1200x630 OG card template (tokens filled per pack at build)
    timer.js         Shot-timer engine (par + circuit, Web Audio) + sheet UX
    renderer.js      Builds page sections from a pack's data
    switcher.js      Pack registry, ?pack=<id> URL persistence, boot
  packs/
    grip-first.js    One file per training program; calls registerPack()
scripts/
  design-sync-gen.py Dev tool: emit Claude Design preview cards from styles.css (see docs/DESIGN.md)
tests/
  test_build.py      Unit + integration tests for build.py
build.py             Inlines src/ into dist/index.html and emits favicon/OG/stubs (deterministic)
Makefile             `make build` runs build.py; `make deploy` runs wrangler
wrangler.jsonc       Cloudflare assets-only Worker config (torreld.urdr.dev)
.github/workflows/
  deploy.yml         Push-to-main -> build -> wrangler deploy
CLAUDE.md            This file (orientation + routing)
docs/
  ARCHITECTURE.md    Boot, build pipeline, data model, timer, console UX
  BUILD.md           make build, verify recipes, automated + manual deploy
  CONTRIBUTING.md    Branches, commits, PRs, adding a pack, auto-deploy
  DESIGN.md          Design system, color semantics, quality floor
dist/                Generated artifacts (gitignored)
  index.html         Single self-contained app (favicon inlined as data: URI)
  favicon.svg        Brand mark SVG
  favicon.png        32x32 rasterized (requires rsvg-convert)
  apple-touch-icon.png  180x180 rasterized (requires rsvg-convert)
  og/                OG card images; SVG always written, PNG when rsvg-convert present
  p/<id>/index.html  The app at a program's own address; p/<id>/<drill>/ goes on to a drill
```

---

## Roadmap

- **v2 persistence & logging** (self-host only): record reps and PR par-times per drill. Use `localStorage` *guarded* by feature-detection so the committed file still runs in the no-storage preview.
- **i18n**: the original copy was Swedish; an EN/SV toggle is plausible since content is centralized per pack.
- **Print / export** of a program as a one-pager (print styles already in place).
- **More packs**: any "drills + evidence + references" curriculum fits the model.

### Gotcha for any "split data into JSON" idea
Moving pack data to `.json` and `fetch()`-ing it **breaks `file://` offline use** (CORS). Packs must remain JS files inlined at build time, or accept a server requirement - document the trade-off here if that ever changes.
