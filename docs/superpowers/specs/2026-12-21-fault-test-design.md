# The test: find your largest leak

Status: approved by the owner 2026-12-21, built the same day ("As built" at the end).

## Why

Torreld is a set of programs built from other people's teaching. The shooter picks one by reading "Run this if" and judges their own sets. Nothing in the page knows the shooter. A coach gives three things the page does not: what to train, whether it worked, what to change. The test is the first of those and the measure for the second.

## Goals

- Fifteen minutes of dry fire end with one named program and a number for why.
- The same test four weeks later shows what changed.
- The result compares the shooter with themselves. No table of other people's times is needed to read it.
- The test, its targets and its scoring are Torreld's own.

Not goals: measuring the click with the microphone, norms from many shooters, match results, a coach's view, a screen as the target. Each is a later step.

Would make it a failure: a result that changes from day to day with nothing changed; a pick the shooter cannot see the reason for; a test so long nobody finishes it.

## Approaches

1. **A ladder for each of five skills, read as differences (chosen).** Each test finds the fastest par the shooter holds clean. Each test adds one element to another, so a subtraction isolates what that element costs.
2. **A checklist at fixed pars.** Faster to run, but it answers only pass or fail, says nothing about how far, and stands or falls with par times taken from someone else.
3. **Questions about symptoms.** No gun needed, but it is "Run this if" in another form: the shooter still diagnoses themselves.

## The five tests

Every test: a small mark at eye height, 3-5 m away in the safe direction. A rep is clean when the sights were on the mark and still at the click, and the click came before the second beep.

| # | Test | Start | Ends with | First par | Step |
|---|---|---|---|---|---|
| 1 | Press | Sights on the mark, finger on the trigger | Click | 0.70 | 0.05 |
| 2 | Ready-up | Gun low at the ready | Click on the mark | 1.50 | 0.10 |
| 3 | Draw | Holstered, hands at sides | Click on the mark | 2.00 | 0.10 |
| 4 | Transition | Sights on mark A, finger on the trigger | Click on mark B, 1 m to the side | 1.20 | 0.10 |
| 5 | Reload | Sights on the mark | Magazine changed, click on the mark | 3.50 | 0.10 |

Without a holster test 3 is skipped and its row says so. The short test is 1, 2 and 4.

## The ladder

- A rung is up to five reps at one par. Four clean pass it; two not clean fail it. The rung ends as soon as either is certain.
- Pass: the next rung is one step faster. Fail: the ladder stops, and the result is the last rung passed.
- If the first rung fails, the ladder goes one step slower at a time until a rung passes (three rungs at most), then stops there. If none passes the result is "over" the slowest par tried, and that test alone points at its program.
- After the par beep the sheet shows two buttons, Clean and Not clean. The next rep starts by itself after the usual random delay.
- A ladder never goes below a floor per test (0.30, 0.60, 0.80, 0.50, 1.50), so a run of generous judging cannot produce an impossible time.

About 15 to 20 reps a test, 15 minutes for five.

## Reading the result

Five clean pars: P, R, D, T, L (press, ready-up, draw, transition, reload). From them, what each element costs:

| Element | Cost | Target | Times in a stage | Program |
|---|---|---|---|---|
| Press | P | 0.40 | 1 | Trigger control |
| Presentation | R - P | 0.40 | 4 | Draw |
| Holster | D - R | 0.20 | 1 | Draw |
| Transition | T - P | 0.20 | 12 | Transitions |
| Reload | L - P | 1.60 | 2 | Reloads |

Leak of an element = (cost - target, never below zero) x times in a stage, in seconds a stage. The largest leak is the pick. With no leak at all the page says so and points at Movement, which the test does not cover.

The targets and the stage (24 rounds, four positions, one reload or two) are Torreld's own starting estimates, written as such on the result page. They decide which leak is called largest, so they are in one table in one file and are the first thing to correct when real results exist. The shooter's own change between two tests does not depend on them.

The press test includes the reaction to the beep. The subtractions take it out of the other four; in the press row it stays, which is why press counts once.

## What the shooter sees

**Landing.** A primary button, "Find your fault", in the hero next to Sync. After a test the hero carries the result instead:

```
YOUR LARGEST LEAK
Transitions: 1.4 s a stage          [ Open Transitions ]
Tested 21 Dec. Test again from 18 Jan.   [ See the test ]
```

**The test** is a view of its own with its own history entry, so Back leaves it.

1. Set-up: the safety block every pack has, what to put on the wall, "Holster?" yes or no, Full (15 min) or Short (5 min). Start.
2. One card per test: three lines on how to run it and the one line on what clean means. The timer sheet shows the par, "Rep 3 of 5", and after the beep Clean and Not clean.
3. Between tests: the clean par just found, then Next.
4. Result.

**Result.** One row per test: the clean par, a bar against its target, the leak in seconds a stage. The pick with its reason in one sentence. From the second test on, each row shows the change since last time. One honest-limit line: the shooter judged the reps, and the targets are estimates.

On a wide screen the rows and the history of earlier tests sit side by side. The test itself is laid out for the phone; a wide screen shows the same thing larger.

Leaving in the middle drops the test. Nothing partial is stored.

## Stored and synced

`torreld.tests.v1 -> { done: [ { id, at, v:1, short:Boolean, results:{ press:{ par, over:Boolean }, ... } } ] }`, one entry a finished test, a skipped test absent from `results`. The list only grows; two devices join it by the union on id, like the session log.

The sync blob gains a `tests` list and its schema version goes to 2. A device still on version 1 refuses a version 2 save and asks for a reload, which the engine already handles; it cannot write over tests it does not know. Version 2 reads version 1.

A test does not change any drill's par time.

## How it is built

- `src/framework/assess-core.js`: the ladder and the scoring, pure, no DOM. The table of tests, targets and weights lives here.
- `src/framework/assess.js`: the view, and the test's use of the timer (one par rep at a time, the judge buttons per rep).
- `timer.js` gains a way to run one rep and report its end; the drill timer is otherwise untouched.
- Copy under the copy rule, motion from the tokens, every new string in English.

## Checks it must pass

- Node tests for the ladder: pass at four clean, fail at two not clean, early end, the walk slower from a failed first rung, "over", the floor.
- Node tests for the scoring: each element isolated, a negative cost reads as no leak, a skipped draw, the short test, no leak at all, a tie goes to the element with more reps in a stage.
- The blob: tests join by id; version 1 saves still read; a version 1 reader refuses version 2.
- A browser run in Chromium and WebKit: a whole short test by taps, the result stored, shown on the landing, and still there after a reload; Back from the middle leaves and stores nothing; axe on every step; everything fits 360 x 640.

## Left to the builder

The exact wording, the bar's drawing, how the per-rep judge sits in the sheet, and whether set-up is one screen or two.

## Known weak points

- **The shooter judges every rep.** The same shooter judging the same way makes two tests comparable; it does not make one test true. The microphone is the fix, and a later step.
- **The targets and the weights are estimates.** A wrong target moves the pick. They are few, in one place, and shown.
- **Not covered:** one hand, movement, grip under load, accuracy at speed on a small mark.
- **The test trains the test.** Some gain between two tests is familiarity with the five reps.
- **Fifteen minutes is long for a first visit.** The short test exists for that, and it cannot tell holster from presentation or say anything about reloads.

## As built

Calls the builder made, 2026-12-21:

- **The rep is shown in the test's own view, not in the timer sheet.** The readout, the status and Clean / Not clean sit under the test's instructions on one screen, and fit 360 x 640 without scrolling. The sheet belongs to the drills and stays out of it. `timer.js` gained `rep()` only.
- **The delay before a rep differs by test** (press 1.5 to 3.5 s, ready-up and transition 2 to 4, draw 3 to 5, reload 5 to 7), so there is time to holster or swap the magazine back.
- **A test that never held a rung outranks every measured leak.** With more than one such test, the larger computed leak decides.
- **Rows are named by test and show the element's cost**: "Ready-up 1.10, presentation 0.60 s, target 0.40".
- **Set-up is one screen.** A reload in the test shows the last result, or set-up when there is none.
- **Sync.** Every save is written as schema 2 once the page is updated, also one with no test in it.
