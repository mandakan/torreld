# Fundamentals retake: design

Status: proposed, waiting for the owner's approval. Nothing here is built yet.

## Intent

TORRELD started as the owner's own program: every pack answers a fault found
in one Production Optics shooter. The retake turns it into a tool any dynamic
pistol shooter can open and train with. That means the base skills come first,
the owner's packs stay as the more specific programs, the phone flow gets you
to a rep fast, and the page meets WCAG 2.2 AA.

Decided by the owner (2026-12-21):

- General first: the fundamentals are what is missing.
- The existing packs stay available, shown as more specific packs.
- More research with references is welcome.

Everything else below is a proposal.

## Who it is for

A dynamic pistol shooter (IPSC and its neighbours) in any division, with iron
sights or a dot, who has a holster or trains from a ready position. No prior
structured dry fire assumed. The owner's packs keep their narrower reader: a
shooter who already knows which fault they are fixing.

## Goals

1. A shooter with no diagnosis can open the page and run a sound first week.
2. Each base skill has drills with a reason, a pass or fail check, a starting
   par and a credited source.
3. On a phone, the first rep is at most two taps and one screen away after
   opening a pack.
4. WCAG 2.2 AA: no automated failures in Chromium or WebKit, and the manual
   checks (keyboard, 400% zoom, text spacing, reduced motion, screen reader
   announcements for the timer) pass and are written down.

## Non-goals

- Accounts, a backend, or a rep log beyond the adaptive par that exists.
- Translation. The page stays in English this round; Swedish is its own round.
- Live-fire programs.
- Rewriting the owner's packs. They move and get a label, nothing more.

## Anti-goals

- A funnel or quiz that decides for the shooter. The typed pack map decision
  (2026-07-03) stands: the picker labels the structure and the shooter chooses.
- Fundamentals copy that assumes a dot, a Production gun or a holster.
- Drill text lifted from a book or a class. Methods are credited and written
  in our own words, as CLAUDE.md requires.

## Approaches considered

**A. One large Fundamentals pack.** Every base skill in a single pack with ten
or more drills. One place to start, but the pack page is already 11,000 px
long on a phone with five drills, and a five-session week cannot give seven
skills enough reps.

**B. A Start here pack plus one pack per base skill, built in rounds.**
(Proposed.) A short Start here pack carries the first week across the core
skills. Each skill then has its own pack for the shooter who wants a full week
on it. Uses the pack model as it is, ships value in the first round, and each
later pack gets proper research.

**C. Levels (beginner, intermediate, advanced) across all packs.** Needs a way
to place the shooter and would restructure the owner's packs. The adaptive par
already scales difficulty per drill, so levels add structure without adding
training.

## The pack map

A fourth `kind`, `fundamental`, shown first on the landing:

```
FUNDAMENTALS    the base skills - start here
  [Start here] [Trigger control] [Draw] [Transitions] [Reloads] [Movement] [One hand]
FAULT PROGRAMS  built around one diagnosed fault
  [Grip-first] [Stage planning]
OVERLAYS        short blocks that ride on your base program
  [Non-standard starts]
SUPPLEMENTS     no gun needed - runs alongside a program
  [Grip conditioning]
```

- `protocol` keeps its id; only its landing heading changes to Fault programs.
- Reloads moves to Fundamentals. Its content is already general; the copy that
  names Production Optics is loosened. Grip-first stays a fault program
  because its whole case is one shooter's fault chain.
- A fundamental pack's first section is called Skill, not Diagnosis: what the
  skill is, how it usually breaks, what dry fire can and cannot give. Same
  data shape, different lane label.

## The fundamentals curriculum

Sources named here are where the research starts. Every link is verified when
the pack is written (the new-pack skill's verification step), and CREDITS.md
is updated in the same PR.

| Pack | What it trains | Drill ideas | Starting sources |
|---|---|---|---|
| Start here | One week across the core: press, presentation, transition, reload | Wall press, ready-up to first shot, two-target transition, slow reload, a closing par test | George Harris (wall drill, via pistol-training.com), Stoeger *Dryfire Reloaded*, Anderson *Refinement and Repetition* |
| Trigger control | Pressing at speed without moving the sights | Wall press, press on the beep, doubles on one target, small-target press | Harris; Stoeger and Park (trigger control at speed); lens 3, 4, 7 |
| Draw | Holster or ready position to a first shot on a called aim point | Micro draw (hands to gun), draw to sight picture, full draw on par, turning or hands-up starts | Anderson; Stoeger; Jedlinski for dot presentation; quiet eye (Vickers 1996) |
| Transitions | Eyes lead, gun follows, shot breaks on arrival | Eye-only transitions, near and wide pairs, mixed difficulty, 2-2-2 across three | Stoeger and Kim; quiet eye and gaze-training studies in pistol shooters |
| Reloads | Exists | Exists | Exists |
| Movement | Leaving and entering a position ready to shoot | Exit on the beep, enter with the gun up, short and long moves, position to position | Stoeger and Park; Kim; specificity of practice |
| One hand | Strong hand only and weak hand only | Transfer, single-hand presentation, single-hand press on par | Stoeger; Anderson; existing One-handed steel drill as a relative |

Every drill follows the existing lens: a vision step, external cueing, a
binary pass or fail, a random start delay, a par at the edge of ability, and a
"reading the result" block. Every drill that starts from the holster also
offers a ready-position start. Copy says "sights" and adds a dot or irons note
where they differ.

Starting pars are set generous. The adaptive par tightens them from the
shooter's own results, so one starting value can serve a new shooter and an
experienced one.

## Dry-fire safety

The app has no safety routine today; two packs mention dummy mags in passing.
A general audience needs one. Proposal: a short shared block (framework copy,
not per pack) shown above the drills in every pack and on the landing: unload
and check, no live ammunition in the room, one safe direction, stop for good
when the session ends. A block on the page, not a dialog to dismiss.

## Phone flow

Measured today on a 390 px phone in Grip-first: the page is 11,156 px long,
the first drill is 2,347 px down, the section menu is hidden, and a session in
the week cannot be started.

1. **Train first, read second.** Pack order becomes hero, week, drills, then
   the skill or diagnosis case, evidence and references.
2. **Section tabs on the phone.** The hidden menu becomes a row of tabs under
   the top bar: Week, Drills, Why, Sources.
3. **Run a session.** Each session card in the week gets a Run button. It
   queues that session's drills; the timer bar shows drill 1 of 2 and a Next
   button arms the following drill. Arming a single drill works as today.
4. **Drill cards open short.** Title, why, the timer line and Arm are visible;
   steps and reading the result open on tap. An armed drill stays open.

## WCAG 2.2 AA

Measured failures (axe, both engines) and their fixes ship first, as their own
PR, because none depends on the rest of this design:

- Contrast 3.35:1 on footer text, `code` and the colophon links: raise the
  muted token used there to at least 4.5:1.
- Timer state is never announced: a polite live region says armed, standby,
  go, par and done. The digit readout stays silent.
- Five buttons named "Arm timer": the name includes the drill.
- Accessible names that do not contain the visible text (home link, timer bar).
- Targets under 24 px: the sheet handle and Reset progression.
- The brand bar sits outside any landmark.

Then the manual pass, written into DESIGN.md as part of the quality floor:
keyboard order and focus return for the sheet, 400% zoom at 1280 px, text
spacing, reduced motion, and that every timer state has a cue that is not
only colour and not only sound. CI gains an axe run on the landing and one
pack in both viewports, and fails on any violation.

## Rounds

1. WCAG fixes and the CI check (no approval needed; separate PR).
2. Pack map, safety block, phone flow, and the Start here pack.
3. Trigger control, Draw, Transitions.
4. Movement, One hand, and the Reloads copy pass.

Each round is one or more PRs; main deploys to torreld.urdr.dev on merge.

## Open to the owner

- Is the curriculum the right seven, and is Reloads right to move?
- The name "Fault programs" for the existing packs.
- English only this round.
