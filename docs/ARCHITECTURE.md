# Architecture

How TORRELD assembles, boots, and renders. Read [`../CLAUDE.md`](../CLAUDE.md) first for the high-level context.

---

## Boot sequence

`dist/index.html` is assembled from `src/` at build time. Inside the single `<script>` at runtime, the layers initialize in this order:

1. **Pack registry bootstrap** - `window.TORRELD = { packs: [], activeId: null }` and the `registerPack(p)` helper.
2. **Packs** (`src/packs/*.js`) - each file calls `registerPack({ id, name, documentTitle, kind?, trains?, symptom?, share?, data })`. The `share` block holds `{ title, tagline, description }`. The build uses it to generate per-pack OG images and share stubs; at runtime the landing picker reads `share.tagline` and `share.description` for each pack card. `data` is the PROGRAM object (see "Data model" below). `kind` ("protocol" | "overlay" | "supplement", default protocol) groups the pack on the landing picker; `symptom` is the one-sentence "run this if" line on its landing card.
3. **Framework** (`src/framework/progress.js`, `log.js`, `timer.js`, `renderer.js`, `switcher.js`, in that load order) - attach `TORRELD.progress`, `TORRELD.storage`, `TORRELD.log`, `TORRELD.timer`, `TORRELD.render`, `TORRELD.renderLanding`, `TORRELD.openPack`, `TORRELD.goHome`, and `TORRELD.boot`.
4. **Boot** - `TORRELD.boot()` picks the initial view from the address: a valid `?pack=<id>` (or `/p/<id>/` on the site) enters that pack, a view's own parameter enters that view, and anything else shows the **top level** at the tab the address names (Train when it names none). It then wires the timer.

The timer **console markup is static HTML** in the shell (`#console`), not rendered from pack data - it's shared UI, not content. On the landing view it is hidden via `body.is-landing`.

Page section order (pack view): top bar (brand-home and the section tabs) → hero → program → drills → diagnosis → evidence → references → footer → colophon (source + support links) → fixed timer console. On the landing view, `#hero` is a masthead and `#app` is the pack-card grid; the section nav and console are empty/hidden.

### The top level and pack navigation

There is no in-topbar pack switcher. With no pack active the page shows the **top level** (`renderer.renderLanding(tab)`), three views with a tab each: on a phone a bar fixed at the bottom (`#tabs`, outside the top bar because the top bar's backdrop filter would hold a fixed child), on a wide screen the same three links in the top bar (`#topnav`, where a pack puts its section tabs).

- **Train** (the bare address) answers what to do now. First a card: the next session of the program run last (`TORRELD.log.last()`, first session not yet run; when that program is done, the fundamental after it) with a Run button that opens the program and presses that session's own Run; on a first visit, Start here; nothing when a test or a guess has named a program. Under it a link, "All programs", to the Programs tab. Then "Find your fault" or its last result, the dry-fire safety routine in full, and Sync and Install.
- **Programs** (`?tab=programs`) lists every registered pack as a row: name, what it trains (`trains`), its `symptom` line after "Run this if:", and how many sessions are run. Rows are grouped by `kind` in fixed order - Fundamentals, Fault programs (`protocol`), Overlays, Supplements - each group with a mono heading and a one-line hint; empty groups render nothing. Within a group, packs sort by their optional `order` (lower first), then by registration order.
- **Match** (`?tab=match`) holds what is read at a match (Plan a stage, Stage math, Deep dive), the drill for the minute before the start, and the programs that train for a match. The drill and the programs are named by id in `renderer.js` (`MATCH_DRILL`, `MATCH_PACKS`).

No pack is remembered between visits: a bare visit always shows Train, and Train's card is how a program under way is taken up again. Deep links, bookmarks, and the per-pack share stubs all name the pack in the address, which always enters the pack directly.

### History: Back and Forward

`switcher.js` owns the history model; every entry's state is `{v, pack, fromLanding, sheet, y}`, and a top-level entry also has `{tab, fromTrain}`, and every history call is guarded so the page still works without history (it only loses Back between views).

- **Push:** a program row, Run on Train, and the "Next: <pack>" link after a pack's last session. The new pack opens at the top; the entry left behind keeps its scroll (`y`).
- **Tabs:** from Train a tab is a new entry (`fromTrain`), so Back returns to Train. Between Programs and Match the entry is replaced, and the Train tab goes back to the Train entry when there is one, so Back never walks through tabs. The tab already on screen scrolls to its top.
- **Up:** the brand link goes back to the top-level entry below the pack when there is one (`fromLanding`), which is the tab the pack was opened from; otherwise it pushes a new Train entry. It never replaces.
- **No entry:** the section tabs scroll to their section and replace the hash. Other in-page anchors (session items, Go to, Source) keep the browser default, so Back returns to the place the reader jumped from. `?sound=` is a preference and replaces, keeping the entry's state.
- **Sheet:** on a phone each opening of the timer sheet pushes an entry on the same URL (`sheet:true`, see `timer.js`). Back closes the sheet first; closing it any other way steps off that entry. Forward into an old sheet entry does not reopen it.
- **popstate** renders the view the URL names (landing or pack) at that entry's scroll and lets the timer match the sheet to the entry. Leaving a pack, by Up, Back or a pack link, stops the timer and ends a running session without recording it (`TORRELD.timer.leave`).
- **Arrivals:** a shared `?pack=` link only adds state to its entry, so Back leaves to where the link was followed from.

### Scroll is ours

`history.scrollRestoration` is `manual`. The browser's own restoring moved the page whenever a history step only closed the timer sheet (the entry under the sheet remembered where Run was pressed). Each entry's `y` is saved as the reader scrolls; `onPop` restores it on a change of view and on Back from a link inside the page, goes to the place a hash names on Forward, and leaves the page alone when the hash did not change, which is every step that only opens or closes the sheet. A reload returns to the saved place. `scripts/a11y.mjs` check 2c watches the scroll position through a whole session and fails any movement nobody asked for, and any asked-for movement that jumps.

### Pack page: train first

The pack view leads with what you do and ends with why:

- **Section tabs.** `renderer.js` owns four tabs (Plan, Drills, Why, Sources) shown in the top bar at every width. Evidence sits under Why. An `IntersectionObserver` marks the tab of the section on screen with `aria-current`.
- **Run a session.** A session item whose text equals a drill's `title` links to that drill's card, and a session with at least one such item gets a Run button. Run queues the session's drills: the renderer arms the first card and calls `TORRELD.timer.setSession({ text, short, next, onNext })`, which shows "Session 01 - drill 1 of 2" in the sheet's header, a Next drill button beside Start (and "Drill 1/2" in the compact bar). An item `{ dot, irons }` names one drill for each sight: the card lists both and gets two Run buttons, and either run counts as the session. Next arms the following card; on the last drill it reads End session. Arming any card by hand ends the session.
- **Drill cards open short.** Steps sit in a collapsed "How to run it" block, like "Reading the result". Arming a card opens its steps and scrolls the card to the top of the page's window. On a phone the timer sheet stays shut, so the drill can be read; Start in the bar opens it with the set running, and Next drill closes it and moves to the next card. End session closes it and brings the result under the plan into view. `beforeprint` opens every block.
- **Safety routine.** `renderSafety()` is framework copy, shown above the drill cards in every pack (unless the pack sets `noGun: true`) and on the landing.

---

## Build pipeline

`build.py` reads `src/framework/shell.html` and substitutes four tokens:

| Token | Replaced with |
|-------|---------------|
| `<!-- INJECT:HEAD -->`      | favicon `data:` URI + site-wide meta and OG tags |
| `<!-- INJECT:STYLES -->`    | `src/framework/styles.css` |
| `<!-- INJECT:PACKS -->`     | concatenation of every `src/packs/*.js`, sorted by filename |
| `<!-- INJECT:FRAMEWORK -->` | `progress.js + log.js + timer.js + renderer.js + switcher.js` (in that order) |

The output (`dist/index.html`) is byte-self-contained. Same sources → same artifact.

Pack load order matters for the default-pack fallback (`packs[0]`). Default sort is alphabetical by filename. Prefix with `00-`, `10-`, etc. if you need explicit ordering.

### Addresses and share images

On the site a program lives at `/p/<id>/` and a drill at `/p/<id>/<drill>/`. A copy of the file anywhere else (`file://`, a preview) knows only `?pack=<id>`; `T.share.served` in `share.js` tells the two apart. `?pack=<id>` still opens on the site and is rewritten.

1. `extract_pack_meta` reads each pack's `name`, `documentTitle`, `symptom` and optional `share` block by first-match regex, and `extract_drills` finds every drill by its `timer` and `label`. `scripts/share-check.mjs` compares what they found with what the packs register.
2. `dist/p/<id>/index.html` is the app with that program's head. It is not a redirect, so a reload keeps its history entry and place, and an address copied from the bar has the right preview.
3. `dist/p/<id>/<drill>/index.html` (`render_stub`) holds the drill's preview and goes on to `/p/<id>/#drill-<drill>`. A server never sees the part after `#`, which is why a drill needs an address of its own. The card it lands on links to the safety steps above it.
4. `og_default`, `og_pack` and `og_drill` draw the body of `src/framework/og-template.svg`: a drill shows its par as the timer does, a program its `symptom`. Many chat apps show only the middle square (630 of the 1200 wide), so everything is centred inside it; a test holds every picture to that and to rows that do not touch. `rsvg-convert` turns each into a 1200x630 PNG when present. The address ends in `?v=` and a hash of the drawing, so an app that kept an older picture fetches the new one.
5. `src/share-links.txt` lists every address that has been live. `check_links` stops the build when one would break.

The Share button (`share.js`) opens the phone's own share sheet, and copies the link on a computer. TV mode hides it.

The same flame SVG used for the favicon (a `linearGradient` masked by the T shape) is embedded in the OG template as the card's accent element.

PNGs are live-site-only assets. They are referenced by absolute URL and are not fetched at runtime or for `file://` use. See [BUILD.md](BUILD.md) for the rasterizer install command and the test runner.

See [BUILD.md](BUILD.md) for how to run the build.

---

## Data model (pack `data` field)

Top-level pack fields registered with `registerPack()`:

```
id:            string   // stable; used in ?pack=<id> URLs and as the stem for OG/stub paths
name:          string   // short label shown on the landing card and brand-home wordmark
kind?:         string   // "fundamental" | "protocol" | "overlay" | "supplement"; landing group (default protocol)
order?:        number   // sort position within its landing group, lower first (default 50)
noGun?:        boolean  // true for a pack trained without a gun; hides the safety routine
trains?:       string   // one sentence on the program row, a verb first: what the shooter does in the program
symptom?:      string   // one sentence after "Run this if:" on the program row; the user's fault, not the pack.
                        // Also the pack's statement in the guess, answered rarely, sometimes or often
matchOnly?:    boolean  // the symptom shows only in a match: not asked of a shooter who shoots none
documentTitle: string   // applied to <title> when this pack is active
share?:        {        // used at build time (OG/stubs) and at runtime (landing cards)
  title:       string,  // pack headline for the OG card (plain ASCII, one line)
  tagline:     string,  // subtitle line, <= 48 chars; also the landing-card tagline (plain ASCII, one line)
  description: string,  // meta description; also the landing-card description (plain ASCII, one line)
}
data:          object   // PROGRAM object (shape below)
```

The `data` object:

```
brand:       { pre, post }                       // "TORR" + "ELD" in the masthead
nav?:        [ { id, label } ]                   // ignored; the framework owns the section tabs (renderer NAV)
hero:        { eyebrow, title:[line1,line2], lede, readout:{num,label} }
diagnosis:   { lane, title, intro,
               chain:[ { root?, tag, title, body } ],   // rendered with arrows between nodes
               notes:{ can:{title,body}, cant:{title,body} } }
program:     { lane, title,
               sessions:[ { n, primary?, focus,
                            items:[ title | { dot, irons } ] } ],  // two titles: one drill a sight
               note }
drills:      { lane, title, intro,
               items:[ {
                 primary?, span?,                 // span: full-width card
                 chips:[ { cls, label } ],        // cls: "prim" | "par" | "cyc" | ""
                 title, why, steps:[...],
                 read:{                           // optional: corrective "reading the result" block
                   gate:{ sign, cause, fix, regressTo?, ref? },   // consistency check, rendered first
                   biases:[ { sign, cause, fix, ref? } ]          // 1-3 directional reads
                 },
                 timer:{ mode, par, dmin, dmax, reps, rest },  // mode: "par" | "circuit"
                 label                            // shown in the timer when armed
               } ] }
evidence:    { lane, title, intro,
               items:[ { map, h, body } ],        // map = which drill/feature this grounds
               caveat }                           // honest limits, rendered red-bordered
references:  { lane, title,
               tiers:[ { tier, items:[ { src, grade, body, links:[ {label,url} ] } ] } ] }
footer:      string
```

Strings may contain HTML and entities - content is author-trusted (see the constraint in [`../CLAUDE.md`](../CLAUDE.md)). Section ids referenced by `nav` are hard-coded in the renderer (`diagnosis`, `program`, `drills`, `evidence`, `references`); adding a brand-new *section type* means adding a render function in `renderer.js`, not just data.

**The optional `read` block** is a per-drill corrective diagnostic, rendered by `renderRead()` as a collapsed native `<details>` between the steps and the timer spec (zero JS, works from `file://`). It is a between-session tool: consult it when a result keeps coming out wrong, not after every rep. Shape is gate-then-biases - the `gate` is the consistency check (scatter -> regress to a more-foundational drill named in `regressTo`), rendered first and boxed; the `biases` are the directional reads that only mean something once the rep repeats. Every `fix` is external-focus, and the pack's base drill has a `gate` with no `regressTo` (its fix is "slow down"). Authoring rules live in the `new-pack` skill.

A row's optional `ref` holds the exact `src` string of a references entry; `readRow()` renders it as a tail link, "Source: `<src>`", jumping to that entry in the in-page References section. Only rows grounded in one nameable source get it - no new external links, no new CREDITS.md surface.

`gate.regressTo` renders as a working jump: `readRow()` emits `<a class="read-jump" href="#drill-<slug>">Go to <regressTo> &rarr;</a>` after the gate's rows. `renderDrills()` gives every drill card `id="drill-<slug(label)>"` and `renderReferences()` gives every references entry `id="ref-<slug(src)>"`, both derived from the one shared `slug()` function in `renderer.js` so the two id spaces always agree. Arrival at either target is a CSS-only `:target` flash (see `styles.css`) - no JS wiring, works from `file://`.

Where a fix genuinely lives in another program, the fix string carries a plain `<a href="?pack=<id>">` anchor - no new data field, used sparingly (one or two cross-pack pointers across all packs).

---

## Timer engine contract

Two modes:
- **par** - random delay (`dmin`-`dmax` s) → start beep → countdown to `par` → par beep. One rep.
- **circuit** - same, then a `rest` countdown, looped `reps` times.

Arming a drill calls `TORRELD.timer.arm(spec)` with the timer + label from the drill's data. The renderer wires this; no `data-*` attributes are leaked into the DOM beyond the arm button itself.

**Audio:** Web Audio, two switchable profiles selected by the Sound toggle in the console panel:

- **Match** (default) - a piercing, sustained IPSC-range-timer-style buzzer. Sawtooth + square fundamental layered with odd-harmonic sines through a `WaveShaper` (tanh soft-clip), flat envelope, snap release. Loud - start 2700 Hz · 400 ms; par 1500 Hz · 260 ms.
- **Quiet** - a single `triangle` tone with fast attack and exponential decay. Start 880 Hz · 130 ms; par 1318 Hz · 200 ms. For shared living spaces.

The choice persists via `?sound=quiet` (`?sound=match` is the implicit default and is stripped from the URL on selection). Toggling the switch previews the active profile so the user can pick by ear. `AudioContext` is created/resumed on the first **Start** click or **Sound** toggle - a browser gesture requirement, not a bug. The first beep of a session may lag slightly while audio wakes.

**State machine:** `idle → waiting → running → (rest →) ... → done`. All timeouts/rAF are tracked and cleared in `clearTimers()`; reuse it, don't spawn untracked timers.

---

## Console UX (mobile sheet, desktop strip)

The fixed timer console renders two layouts off the same DOM, switched by a `min-width: 860px` media query:

- **Phone (default):** a compact ~80 px bar at the bottom (drill label, mini readout, Start/Stop). Tapping or dragging the grip or the bar opens a bottom sheet sized to its content. Top to bottom: the header (the grip: session line and drill name), the readout block (readout, status, par line), the result prompt after a finished set, the Edit timer disclosure (mode, sound, the five fields, Reset par, Reset, Reset progression), and the action row (Start/Stop, and Next drill in a session) pinned at the foot. Only the middle scrolls, so the header and the action row stay on screen; at 360 x 640 the armed sheet is about 340 px tall with Edit timer closed. A scrim dims the page behind the sheet; scrim-tap, ESC, the grip, a drag down, or the system Back closes it. Arming a drill auto-expands the sheet. State is driven by `aria-expanded` on `#console`; the panel gets the `inert` attribute when collapsed so focus and screen readers skip it. Body gets `console-open` to lock scroll while the sheet is up.
- **Drag (phone):** pointer events on the grip and the bar (not on Start, not on the sheet body, which scrolls). Under 8 px a press is a tap. The sheet follows the finger, with a 24 px rubber band past open; a release at 0.5 px/ms or more goes the fling's way, a slower one toggles past 25% of the travel or 80 px, whichever is less, else snaps back (200 ms; instant with reduced motion). The grip button's tap, Enter and Space do the same, which is the single-pointer alternative WCAG 2.5.7 asks for.
- **Phone landscape (height <= 480 px):** two columns, the readout block on the left, the action row, result prompt and Edit timer on the right.
- **Desktop (>= 860 px):** a collapsible non-modal dock, open by default, laid out as one grid: mode and sound / readout, status and par line, result prompt / fields, actions, and the resets (Reset par, Reset, Reset progression). Edit timer is always open there. A chevron grip that names the drill toggles between the panel and the slim compact bar; the scrim stays hidden. `timer.js` sets `--console-h` to the dock's real height, so the page's last lines are never under it. The dock opens at boot (which also clears the panel's `inert`), and resizing across the breakpoint resets to that side's default.
- **Reset progression** asks first, in place: Reset all par times or Cancel.

The bar and panel share state via three pairs of synced elements (`#readout`/`#readoutMini`, `#armedLabel`/`#armedLabelFull`, `#go`/`#goMini`). `timer.js` updates all of them in lockstep via `setReadoutText`, `setReadoutClass`, `setGo`, `setLabel` - never poke one without the other.

The currently armed drill is also marked with `.card.armed` in the renderer's click handler, so users can see which drill the timer is set up for without expanding the sheet.

---

See also: [BUILD.md](BUILD.md) · [DESIGN.md](DESIGN.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [`../CLAUDE.md`](../CLAUDE.md)

## The test: find your largest leak

Design and reasons: `docs/superpowers/specs/2026-12-21-fault-test-design.md`.

- `src/framework/assess-core.js` is the rules, pure: the five tests (first par, step, floor), the ladder (`ladder`, `rep`: four clean of five pass a rung, two not clean fail it, a failed first rung walks up to three rungs slower, "over" when none holds), and the reading (`rows`, `pick`, `change`). The table of targets and how often each element comes up in a stage is here and nowhere else. `tests/assess-core.test.mjs` covers it.
- `src/framework/assess.js` is the view and the stored list (`torreld.tests.v1`, a list that only grows). The view has its own address (`?test=1`) and history entry, owned by `switcher.js`; it is drawn into `#hero` and `#app` with the timer console hidden, like the landing. Its steps: set-up, a test's card with the rep display, the par found, the result. A run lives in memory only, so Back, the brand link or a reload drop a test under way and nothing partial is stored.
- A rep is `TORRELD.timer.rep({par, dmin, dmax, onGo, onTick, onPar})`: the timer's beeps and random delay, drawn by the test's own readout. The drill timer and its sheet are not used, and a test changes no drill's par.
- Train shows "Find your fault" with the two ways in (Test it, Guess it), the last guess when no test has been run, or the last test result with a link to the program it names. A test result goes before a guess.
- Sync: the blob carries `tests`, joined by the union on id (see "Sync between devices").

`scripts/assess-check.mjs` runs two short tests by taps at 360 x 640 in Chromium and WebKit.

## The guess: questions in place of the test

Design and reasons: `docs/superpowers/specs/2026-12-22-guess-design.md`.

- `src/framework/guess-core.js` is the rules, pure. `statements(packs, matches)` are the packs' own `symptom` lines, the more basic skill first; a pack marked `matchOnly` is left out for a shooter who shoots no matches, and Start here is never a statement. `ranked(packs, entry)` is up to three programs: often before sometimes, a tie to the more basic skill, Start here first for a shooter new to dry fire. `tests/guess-core.test.mjs` covers it and fails when a pack other than Start here has no `symptom`.
- `src/framework/guess.js` is the view and the stored answers (`torreld.guess.v1`, the latest only). The view has its own address (`?guess=1`) and history entry, owned by `switcher.js`, and is drawn like the test's. Leaving the questions before "See the guess" stores nothing.
- Nothing is measured and the page says so on the answer and on the landing.
- Sync: the blob's schema is 3 and carries `guess`; the one answered last is kept.

`scripts/guess-check.mjs` runs the flow by taps at 360 x 640 in Chromium and WebKit.

## Stage math: what a choice on a stage is worth

For the walk-through at a match: is a make-up shot, or a target that may be left, worth its time on this stage.

- `src/framework/calc-core.js` is the rule and the points, pure. A choice that gains `g` points raises the hit factor while it costs less than `g / hitFactor` seconds (`worthUnder`), and a shot that does not always hit gains its points times its chance. `paper` scores one paper target (best two hits, a miss for each hit short), so the gain of a make-up is computed, not typed in. The points are those of the IPSC Handgun Competition Rules, January 2026 edition, and are written here and nowhere else. `tests/calc-core.test.mjs` covers it, and checks across a spread of stages that the hit factor rises under the limit and falls over it.
- `paysUnder` is the same limit with the time known: the hit factor a choice pays under.
- `src/framework/level-core.js` is the four levels both lessons count with, by share of the division's best hit factor, in three groups (`GROUPS`: minor, Open major, Standard major), and the one picked (`now`). `LEVELS` is minor; the major groups move its points, times and range by measured factors. A level carries its power factor (`pf`). A level's points, times, range of stages and seconds are written here and nowhere else, with where each comes from in the file's head and on the pages ("Where the times come from"). The method, the figures as totals and the scripts are in `docs/levels/` and `scripts/levels/`, with no personal data. `tests/level-core.test.mjs` holds the numbers to those figures and what the lesson says about the levels to the numbers.
- `src/framework/stage.js` is a lesson, at `?calc=1`. It answers in seconds: how long a make-up may take at each level, against how long it takes from where the shooter stands, so nobody needs a hit factor to use it. Four scenes put a choice and show what it gave once it is made; the choices live in memory. Then two tables, a target that may be left, and the rules of thumb, with a link to them at the top. "Why the seconds differ" comes after the rules: the hit factor, what a slow and a fast stage do to the seconds, and how to guess it before the start. A new level redraws `#stBody` and keeps the choices. Every number is computed from `calc-core.js` and `level-core.js`, on a stage worth 120 points (`levelCore.paces`), a common size at the eight matches. `answer` in `calc-core.js` calls a choice even when the printed seconds are within 6%. The writing rule is in CLAUDE.md, "Copy".
- `src/framework/calc.js` is the deep dive, at `?numbers=1`, opened from the end of the lesson. A level and a slow, usual or fast stage fill in the points and the time, and a scenario fills in what the choice gains and takes; all four can be typed instead, with a comma too, and typing lets go of what was picked. It shows the hit factor before and after, the time each choice may take on the stage, a bar chart of the make-ups by hit factor (green pays, grey does not) with the stage marked, and the hit factor under which a disappearing target pays. The charts are inline SVG, each with its numbers in text.
- Both have their own history entry, owned by `switcher.js`. Nothing is stored. Match links to both, under "In the walk-through".
- Not counted: a no-shoot beside the target, and a make-up that lands in a worse zone than an A (the chance covers it as no gain).

`scripts/calc-check.mjs` checks the limits, the numbers, Back and a reload by taps at 360 x 640 in Chromium and WebKit; `scripts/tv-check.mjs` checks arrows reach every field.

## Plan a stage: one stage, five choices

The lesson beside Stage math: where to shoot a target two positions can see, whether a position can be left out, where to reload, how to remember the plan, and what to do with a late change.

- `src/framework/plan-core.js` is the stage and what each plan comes to, pure: eight paper targets, three positions. The points of a hit come from `calc-core.js` and the levels from `level-core.js`. `tests/plan-core.test.mjs` holds the text's arithmetic to the hit factors at every level.
- `src/framework/plan.js` is the view, at `?plan=1`, with its own history entry owned by `switcher.js`. The sketch is inline SVG, drawn from the plan it shows. The level and the choices live in memory; a new level redraws `#plBody` and keeps the choices.
- `src/framework/lesson.js` holds what the two lessons share: the choice and its answer, the level picker, tables, rules of thumb and SVG helpers.
- It is opened from Match and from the Stage planning program, and ends with a link to that program.

`scripts/plan-check.mjs` runs it by taps at 360 x 640 in Chromium and WebKit.

## The site as an app

On a phone the site can be put on the home screen and then opens full screen, with or without a network.

- `build.py` writes `dist/manifest.webmanifest` (`manifest()`), draws `icon-192.png` and `icon-512.png` from `ICON_SVG` (the flame inside the middle a launcher may crop to), and copies `src/framework/sw.js` to `dist/sw.js`. None of them is inlined: the one HTML file works without them.
- `src/framework/pwa.js` adds the manifest link and registers the service worker, only where the site is served (`share.served`) over https or on localhost. A page opened as a file does neither. The policy `build.py` writes allows a manifest and a worker from the site's own address.
- `src/framework/sw.js` asks the network first for a page, so a deploy shows at once, and keeps each answer. With no answer in 3 s, or no network, the kept page is shown. Every program's address serves the same app, so an address never opened gets the kept front page, and a drill's address is sent to its program. The share images and other hosts never pass through it.
- Nothing a shooter entered is in that cache. Sessions, par times and sync are as before.

`scripts/pwa-check.mjs` serves `dist/` on localhost, takes the network away and opens the front page, a lesson, two programs and a drill's address, in Chromium and WebKit.

## TV: a remote's arrows, and a big timer

`src/framework/tv.js`. On when the browser's user agent says TV (Tizen, webOS, Android TV and the like) or after a visit with `?tv=1`, which is kept in `torreld.tv`; `?tv=0` turns it off, also on a TV. Off everywhere else, so a desktop keeps its scrolling arrow keys.

- **Size.** The page is zoomed as if the screen were 1280 px wide (1.5 on a 1080p set), so the desktop layout is read from across a room.
- **Arrows.** Focus moves to the nearest control in that direction, a control in line beating a nearer one to the side. With none within about a screen, Up and Down scroll, so the text between controls can be read. A control inside a closed row is skipped.
- **Zones.** The top bar and the timer dock are fixed over the page, so each is a zone and arrows stay inside one. Up from the top of the page enters the bar, Down from the end of the page enters the dock at Start, and leaving either returns to where the page was left. Arming a drill or running a session puts the focus on Start.
- **Back.** The remote's Back (Tizen 10009, webOS 461, `GoBack`, `BrowserBack`) stops a running timer, else closes an open dialog, else goes back in history. Escape stops a running timer too.
- **Big timer.** While a set runs, `.tv-big` covers the screen with the drill's name, the readout and the status. It mirrors `#readout` and `#status` through a MutationObserver and holds no state; it is hidden from assistive tech because the timer's live region already speaks. OK or Back stops.

`scripts/tv-check.mjs` drives all of it with keys only at 1920x1080 in Chromium and WebKit, and walks the focus graph to fail any control arrows cannot reach. It has not been run on a TV.

## Progress: sessions, the week and the streak

`log.js` keeps one list under `torreld.log.v1`: an entry (`id`, `pack`, `session`, `at`) for every session run to its end with Run and End session. Arming a card by hand, or leaving a session early, adds nothing. The list only grows and each entry has its own id, so two devices' lists can be joined by a union on id if sync is added later.

Everything shown is derived from the list: sessions done per pack (distinct sessions), this week's count (Monday to Sunday, local time), and the streak (weeks in a row with three or more sessions; a week still under way does not break it). A session counts when it was run, not by how many reps were clean: the page cannot see the sights. "Reset progression" in the timer resets par times only and leaves the log alone. With storage blocked the log lives in memory and is gone on reload.

## Sync between devices

Design and reasons: `docs/superpowers/specs/2026-12-21-sync-design.md`. The service is gelopard-sync; its client is vendored unchanged in `src/vendor/sync/` and inlined by `build.py` as `TORRELD.vendor.sync`, each file in its own function with `export` removed.

- **`sync-blob.js`** is the only place that knows what a save holds: the session log, the par times, the finished tests and the latest guess (schema 3; it reads schemas 1 and 2, and a page on an older schema refuses a later save and asks for a reload). Joining two saves is the union of the log on id, the union of the tests on id, the guess answered last and, per drill, the par entry that changed last (`at`). A reset is an entry with no par, so it is not undone by another device.
- **`sync.js`** makes the engine, schedules it and owns the sheet. Pull on open and when the page comes back to the front (not while a set runs); push three seconds after the log or a par time changes, and when the page is hidden.
- **Sealed.** The save is encrypted on the device; the key travels in the link code (36 characters, shown as a QR code and a link) and never reaches the service.
- **Linking joins.** The engine takes the other device's save as it is; `sync.js` reads this device's save first and merges it back in, so linking removes nothing.
- **Unlink** forgets the link, the player id and the key on this device. Linking again starts a new record.
- **Storage keys:** `torreld.player`, `torreld.sync`, `torreld.seal`, next to `torreld.log.v1`, `torreld.progress.v1` and `torreld.tests.v1`.
- **Where:** `https://torreld.urdr.dev` talks to `sync.gelopard.com`; `localhost` talks to staging. Anywhere else, or with storage or Web Crypto missing, `TORRELD.sync.available()` is false and nothing is shown.
- **Content-Security-Policy:** written by `build.py` with the hash of the one script block. A second `<script>` block, or an inline event handler, will not run.
