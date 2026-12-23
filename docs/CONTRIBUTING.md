# Contributing

How to make a change to TORRELD and get it shipped. Read [`../CLAUDE.md`](../CLAUDE.md) for context first.

---

## Branching

- Default branch is `main`. Direct pushes are not used - everything goes through a PR.
- Feature branches:
  - `claude/<short-kebab-description>` for agent work
  - `<topic>` for human contributors
- One branch per logical change. If a previous PR has been squash-merged, reset the branch to `origin/main` before starting fresh work on top:
  ```sh
  git fetch origin main
  git reset --hard origin/main
  ```

---

## Commits

- Imperative subject (≤ 72 chars): "Add pack switcher", "Fix wrangler version".
- Body explains **why** and any trade-offs. Don't recap the diff - `git show` already does that.
- Co-author trailer when an agent wrote the commit.

---

## Pull requests

- Title mirrors the commit subject.
- Body: Summary + (optional) Design notes + Verification. No template required; keep it tight.
- Squash-merge into `main`. Keep history linear.
- If the change touches build, deploy, console UX, or the data model, **update the relevant doc in the same PR**. Stale docs are worse than no docs.

---

## Adding a new pack

The whole point of the framework is that adding a training program is a content change, not a code change.

1. Copy `src/packs/grip-first.js` → `src/packs/<your-pack>.js`.
2. Edit `id`, `name`, `documentTitle`, and the `data` object. See [ARCHITECTURE.md → Data model](ARCHITECTURE.md#data-model-pack-data-field) for the shape.
3. `make build` and reload `dist/index.html`. With ≥ 2 packs, the switcher chip row appears in the top bar automatically.
4. Verify per [BUILD.md → Verify](BUILD.md#verify-local).
5. Commit, open a PR, merge → auto-deploys.

**Licensing and attribution.** Pack content ships under CC BY-SA 4.0 (code is MIT) on a public repo - see [CREDITS.md](../CREDITS.md) and [LICENSE-CONTENT.md](../LICENSE-CONTENT.md). Write every line in your own words: techniques are free to reuse but their wording, diagrams, and images are not. Never copy a source's text or embed its images (packs are text/CSS only). Credit each borrowed technique in the pack's `references` and in `CREDITS.md` in the same PR. Build the drill list, the week and the progression yourself, never from one source's layout, and name drills for what the shooter does. Run `node scripts/source-overlap.mjs <pack-id>` and read what it lists. Full rule in [CLAUDE.md → Licensing and attribution](../CLAUDE.md).

**Name a pack for the skill, not the occasion.** The `id`, filename, `name`, `documentTitle`, `share.title` and the hero eyebrow must describe the *skill or fault the pack trains* in generic terms - `non-standard-starts`, `reloads`, `stage-planning` - never a specific match, person, or event. A match-prep taper is still allowed; the match just belongs in the body copy as the worked example (diagnosis intro, drills, evidence, `references`, and `CREDITS.md`), not in the title. Keep `id` and filename identical - the build derives the `?pack=` slug and share-stub path from the filename stem, and the switcher matches it against the `id:` field at runtime.

**Default-pack ordering:** packs load alphabetically by filename. Prefix with `00-`, `10-`, etc. if you need the default-pack fallback (`packs[0]`) to land on a specific one.

**Drill labels must stay quote-free.** A drill's `label` is the adaptive-par key and flows into a CSS attribute selector (`.now[data-label="..."]`) for the per-card par indicator. A `"` in a label would break that selector. Use plain text - the existing labels (`Move-and-regrip`, `Grip under load`) are the model. Optional per-drill `floor` (string seconds, e.g. `floor: "1.2"`) on a `timer` spec sets the lowest par adaptive tightening can reach; omit it to use the 0.6s default.

**Optional `share` block** - add a top-level `share: { title, tagline, description }` object to give the pack a tailored link preview. All three fields are plain single-line ASCII strings; use a straight single quote if the copy needs an apostrophe. When the block is present the build uses it for the preview of `/p/<id>/`; when absent it falls back to the pack `name` for title, an empty tagline, and the site description. Keep `tagline` at 48 characters or under.

**Addresses last.** A drill's address comes from its `label`. After adding a drill run `python3 build.py --add-links`; after renaming or removing one, point its old line in `src/share-links.txt` at another drill. The build stops until it is right.

**Metadata ordering contract** - the build extracts `name`, `documentTitle`, and `share` by first-match regex. These top-level keys must appear in the JS source before any nested arrays (e.g., the `drills` array inside `data`) that could contain the same key names. All current packs follow the convention: metadata first, then `data`.

---

## Auto-deploy

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds and ships via wrangler. Full pipeline + failure handling are in [BUILD.md → Deploy](BUILD.md#deploy).

In practice:
- Merge a PR → watch the run in the Actions tab → the new artifact is live at `https://torreld.urdr.dev/` ~30 s later.
- A failed deploy leaves the previous version live and surfaces in the Actions tab.

---

## Where to put things

| Change type | Goes in |
|---|---|
| Pack content (text, drills, references) | `src/packs/<pack>.js` |
| Visual design / layout | `src/framework/styles.css` |
| New framework capability | `src/framework/{shell.html, renderer.js, timer.js, switcher.js}` |
| Build behavior | `build.py`, `Makefile` |
| Deploy behavior | `.github/workflows/deploy.yml`, `wrangler.jsonc` |
| Docs | `CLAUDE.md` (orientation), `docs/*.md` (deep dives) |

---

See also: [ARCHITECTURE.md](ARCHITECTURE.md) · [BUILD.md](BUILD.md) · [DESIGN.md](DESIGN.md) · [`../CLAUDE.md`](../CLAUDE.md)
