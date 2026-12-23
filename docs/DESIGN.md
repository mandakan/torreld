# Design system & quality floor

Visual language and non-negotiable UX standards. Read [`../CLAUDE.md`](../CLAUDE.md) for context.

---

## Design system

### Visual language

Dark "range/tactical". The aesthetic borrows from professional shot timers and analytical-coaching dashboards: matte black surfaces, amber as the alert color, mono type for data, generous breathing room.

### Color tokens

All colors are CSS custom properties in `:root`. **Derive new colors from tokens; never hard-code hex values in rules.**

### Color semantics (keep meaningful - this is the signature)

- **amber** - default / standby / armed state. Calm-alert; the page's accent throughout.
- **green (`--go`)** - live run countdown. Only used while the timer is in the `running` state.
- **red (`--hot`)** - par fired, the honest-limits caveat border, and the left edge of the safety routine. Reserved for the moment of impact and for the two things a shooter must not skip.
- **amber-soft** - rest state in circuit mode.

These four states map 1:1 to readout color classes (`.go`, `.par`, `.rest`, default). Don't dilute the meanings.

### Typography

- Heavy uppercase system sans for display (headlines, section titles).
- Monospace for data, labels, the timer readout, and chips.
- The large monospace timer readout is the page's signature element. **Spend visual boldness there; keep everything else quiet.**

### Brand mark

The mark is a flame with a transparent T cut out of it. The name TORRELD is Swedish for "dry fire" (torr = dry, eld = fire), so the flame is the concept and the T is the initial.

Shape: a single flame path filled with a bottom-to-top linear gradient (`#ff5a12` -> `#ffb02e` -> `#ffe0a0`), masked by a compound shape that knocks out a bold T. The T is seated at the flame's waist so the flame licks off the top of the letter - the cutout shows the background rather than a colored stroke.

The locked SVG source lives in two places:
- The `FAVICON_SVG` constant in `build.py` (single-line, inlined as a `data:` URI into `dist/index.html` and written to `dist/favicon.svg`)
- `src/framework/og-template.svg` (the definitions; `build.py` places it, small at the top of program and drill cards, large above the wordmark on the site's own)

OG card color tokens: void background `#0a0d0e`, amber rule `#ffb02e` (8px horizontal bar at the top), type set in DejaVu Sans / DejaVu Sans Mono for deterministic rasterization across environments.

Do not alter the gradient stops or T cutout geometry without updating both source locations.

### Responsive

Mobile-first. Base styles target mobile; `min-width` media queries scale up.

- Breakpoints: 480 / 640 / 720 / 780 / 860 px
- Phone landscape (height up to 480 px, under 860 px wide): the timer sheet goes to two columns
- Touch targets ≥ 44 px (via `--tap` token)
- Number inputs use 16 px font on mobile to prevent iOS focus-zoom
- Safe-area-inset respected for notch + home-indicator (`env(safe-area-inset-*)`)

See [ARCHITECTURE.md → Console UX](ARCHITECTURE.md#console-ux-mobile-sheet-desktop-strip) for the bottom-sheet pattern that drives the mobile experience.

---

### The guess

The guess (`docs/ARCHITECTURE.md`, "The guess") reuses the test's parts. A statement is a line of text with the segmented control under it, Rarely first and pressed, so the list reads down the left edge and a thumb marks only what happens. The answer is a numbered list: the program's name as a link, and under it how often and the statement in muted text. On the landing the two ways in sit one above the other, Test it filled and Guess it outlined, each with a line on what it costs.

### The test

The test view (`docs/ARCHITECTURE.md`, "The test") is laid out for the phone and reuses the timer's parts: the readout and its colours, the status lamp, the green Clean and the outlined Not clean. The rep block keeps one height from Start to judging, with the judge buttons shown dimmed while a rep runs, so nothing moves under a thumb. A result row is the test's name and clean par, the element's cost against its target, and a bar whose middle is the target: green up to it, amber past it. At 860 px and up the earlier tests sit beside the rows.

### TV

TV mode (`docs/ARCHITECTURE.md`, "TV") is the desktop layout zoomed for the room, with a 4 px amber focus ring on every control: focus is the only pointer a remote has. A running timer covers the screen: readout at `min(46vh, 25vw)`, in the same colours as the dock's readout (amber, green on go, red past par, soft amber at rest). It appears with `reveal` and leaves with no transition.

## Motion

Nothing moves by accident. Every transition and animation takes its length and curve from the tokens at the top of `styles.css`, and `tests/test_motion.py` fails a raw value. That test reads only the styles; what moves without one (a page drawn in parts, a jump) is `scripts/load-check.mjs` for the load, `scripts/motion-check.mjs` for every change of view and the sheet, and `scripts/a11y.mjs` check 2c for scrolling. Motion here does three jobs and no others: it answers a touch, it shows where something came from, and it points once at a change the reader did not make.

| Token | Length | Used for |
|---|---|---|
| `--dur-press` | 80 ms | a pressed control giving 3% |
| `--dur-quick` | 140 ms | hover and focus colour, chevrons, the grip bar |
| `--dur-reveal` | 180 ms | content that opens in place |
| `--dur-surface` | 240 ms | the sheet, the scrim, a change of view |
| `--dur-notice` | 700 ms | a one-shot flash (timer armed, par changed; twice as long for a card a link landed on) |
| `--dur-lamp` | 1 s | the status lamp blinking while the timer is live |

One curve, `--ease-enter` (fast start, soft landing): everything that moves here is arriving or settling. Nothing animates out.

| What changes | How it moves | Why |
|---|---|---|
| The timer goes to GO, to DONE, back to READY | Colour changes at once, no transition | It is the signal. A signal that eases is late. |
| The sheet, opened or closed by a tap | Slides from where its top edge was to where it rests, 240 ms, the scrim fading with it | Same movement as a drag, so the two ways feel like one control |
| The sheet, dragged | Follows the finger; on release it travels the rest in proportion (120 ms at least) | Direct manipulation |
| The page loads | The empty top bar, then the whole view at once where it will stay; nothing fades, slides or changes place. `scripts/load-check.mjs` watches every frame | A page that assembles itself in view looks broken |
| Into a program, or Forward; the next page of the test or the guess | The new page is there at once and rises 12 px. It does not fade: the page is dark, and a fade from nothing is a blink | Going deeper |
| Back to the landing, or the brand link | The page is there at once and comes down 12 px | Going up, the way the chevron points |
| A section tab | The page scrolls there; the tab underline does not animate | The scroll is the motion |
| Train, Programs, Match | The view is replaced at once, with no movement | A tab is beside a tab, neither deeper nor up |
| Arm timer, Run, Next drill | The page scrolls to the armed card, which starts under the top bar with its steps open; the bar flashes once. On a phone the sheet stays shut (Next drill closes it) | The drill is there to read before it is run, and the bar is where Start is |
| A choice in Stage math or Plan a stage | What it gave opens in place under the buttons, 180 ms; the page does not move | The answer comes from the button |
| Start in the phone's bar | The sheet slides up with the set already under way | The readout is read from where the shooter stands, and the result prompt has a place |
| End session | The sheet closes and the page scrolls to the result under the plan, which takes the focus | The result is far from the last drill; it must be seen, not only spoken |
| Opening or closing the sheet, by tap, drag, Escape or Back | The page behind does not move | The sheet is a layer over the page, not a place in it |
| Edit timer, on a phone | The sheet's top edge travels to the new height, 240 ms, both ways; Start stands still under the thumb | The sheet is one surface, whatever its height |
| "How to run it", Edit timer, the judge row, the reset confirm | Content fades in and drops 4 px from its control; closing is instant | What was dismissed is gone |
| A press on Start, Next drill, the judge buttons, the switches | Scales to 97% for 80 ms | The touch landed |
| Timer armed from a card, par changed by the progression | One glow or colour flash, 700 ms | The page changed something the reader was not looking at |
| A link lands on a card | The card's border flashes amber once, from outside or from a link in the app | Which card |
| The Sync sheet opens | Fades in over the page and rises 12 px | It is a place, not a notice |

Left still on purpose: the digits (they count, they do not tween), the streak and progression figures, and the Start button during a set.

With `prefers-reduced-motion: reduce` all of it is off; the sheet still follows the finger.

---

## Quality floor (maintain)

These are non-regression standards. A change that breaks one of these should not ship.

- **Mobile-first** - works at any width from 320 px up.
- **Reduced motion** - `prefers-reduced-motion: reduce` cancels all transitions, the pulse/flash, the sheet slide and the snap after a drag (the sheet still follows the finger: that is direct manipulation). Keep any new motion behind this query.
- **Keyboard access**
  - Real `<button>` elements everywhere - never `<div onclick>`.
  - Visible `:focus-visible` outlines on every interactive element.
  - `aria-pressed` on toggles (the timer's mode and sound switches).
  - The section tabs are plain links that scroll without adding history; the one for the section on screen carries `aria-current`.
  - Skip-link at the top of the page so keyboard users can jump past the header.
  - ESC and the system Back dismiss the mobile timer sheet. Dragging the sheet always has the grip button's tap as its single-pointer alternative (WCAG 2.5.7).
  - When the sheet is collapsed, the panel gets `inert` so focus and screen readers skip the hidden controls.
- **Accessibility: WCAG 2.2 AA** - `scripts/a11y.mjs` is the gate and runs on every PR in Chromium and WebKit. It covers:
  - axe's WCAG 2.2 A and AA rules on Train, Programs, Match and every pack, with the timer sheet closed, open, and with Edit timer open.
  - At 360 x 640 the open sheet shows the readout, the status, Start/Stop and Next drill without scrolling, and every sheet control is at least 44 px.
  - Back and Forward (the three top-level tabs, pack, section tabs, the sheet, a session run from Train), a timer stopped when its pack is left, and dragging the sheet.
  - Contrast: body-size text is at least 4.5:1 on every surface. `--muted2` is the dimmest token allowed for text; `--dim` is for decoration and display-size type only.
  - Names: a control's accessible name contains its visible text, and each Arm button names its drill.
  - Timer state is spoken through the `#timerLive` status region (stand by, go, rest, done). The digit readout stays silent.
  - The mobile sheet behaves as a dialog: the page behind it is `inert`, focus moves into the sheet, and closing returns focus to where it was.
  - Reflow: no sideways scroll at 320 px (1280 px at 400% zoom), also with the WCAG text-spacing overrides applied.
  - Targets are at least 24 px; the `--tap` token (44 px) stays the aim on phones.
- **Print** - `@media print` hides the timer, topbar, scrim, and skip-link. The page renders as a flat document on white.
- **Offline** - no runtime network. System font stacks only. No CDNs, no web fonts. (Also a hard constraint; see [`../CLAUDE.md`](../CLAUDE.md).)

---

## Claude Design sync

The design system is mirrored to a [claude.ai/design](https://claude.ai/design) project so the tokens and components can be browsed and extended visually. The mirror is a **one-way snapshot**, not a live link: the repo stays the source of truth, and changes made in the Claude Design project do not flow back automatically.

- **Project ID:** `011f583b-8581-4124-a438-8811c9195e21` ("TORRELD Design System")
- **Generator:** [`../scripts/design-sync-gen.py`](../scripts/design-sync-gen.py) - reads the live `src/framework/styles.css` and emits 21 self-contained preview cards. Dev tool only; not part of `make build`.
- **Bundle output:** `~/.claude-tmp/torreld-ds/bundle/` - disposable upload staging, not tracked.

### Resync after a token or component change

The push uses the `DesignSync` tool, so these are steps a Claude session runs, not shell commands you run directly (except the generator):

1. `python3 scripts/design-sync-gen.py` - regenerate the bundle from current styles.
2. `DesignSync finalize_plan` - `writes: ["**/*.html"]`, `deletes: []`, `localDir` = the bundle dir.
3. `DesignSync write_files` - upload all 21 files (uses the plan's `planId`).
4. `DesignSync register_assets` - **the step that's easy to forget.** Uploaded files do not appear as cards until they are registered. We skip the self-check app that would normally compile a `_ds_manifest.json` (it needs a `package.json`; TORRELD has none), so cards are created by this explicit call instead. Without it the pane shows zero cards.

Card groups: Foundations (4), Navigation (2), Hero (2), Content (4), Drills (2), References (1), Timer (3), Controls (3).

### Pulling refinements back

When something refined in the Claude Design project should ship, read it down with `DesignSync get_file` / `list_files` and translate it into `styles.css` (and a pack, if it is content) by hand. Keeping the round-trip one direction at a time - explore in Design, fold the keepers back here, then resync - avoids drift between the two.

---

See also: [ARCHITECTURE.md](ARCHITECTURE.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [`../CLAUDE.md`](../CLAUDE.md)
