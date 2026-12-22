# The guess: questions in place of the test

Status: approved by the owner 2026-12-22 (beside the test as a choice, three programs in order), built the same day.

## Why

The test takes 5 or 15 minutes with a gun and names one of four programs. A shooter who opens the page for the first time has no quick way to a likely program, and seven programs can only be reached by reading every card's "Run this if".

The fault test's design turned down "questions about symptoms" because the shooter still diagnoses themselves. That is still true. The guess is kept for two things the test cannot do: an answer in a minute with no gun, and reach to every program.

## Goals

- A minute of taps ends with up to three programs, most likely first, and the reason for each.
- The page never passes the guess off as a measurement.
- A new pack joins the questions with no change to the framework.

Not goals: a history of guesses, a score, questions of its own that a pack does not already state.

## The questions

Two about the shooter, then one statement a program.

| Question | Answers | Effect |
|---|---|---|
| Dry fire | New to it / Done it | New puts Start here first |
| Matches | I shoot them / I don't | "I don't" hides the statements of packs marked `matchOnly` |

The statements are the packs' own `symptom` lines, the ones the landing cards show under "Run this if". A pack says once what it is for. Each is answered Rarely, Sometimes or Often, and starts at Rarely, so the shooter taps only what happens to them. Start here has no statement: "New to it" stands for it. Order on screen: fundamentals by their `order`, then fault programs, overlays, supplements.

`matchOnly: true` is set on Movement, One hand, Stage planning and Non-standard starts, whose lines speak of stages and positions.

## Reading the answers

- Often goes before Sometimes. Rarely names nothing.
- A tie goes to the more basic skill: the order the statements are shown in.
- At most three programs. New to dry fire takes the first place for Start here.
- Nothing marked, and not new: no program is named and the answer points at the test.

Each program in the answer shows its reason: the statement and how often, or "You are new to dry fire."

## Where it shows

- **Landing, nothing done:** "Find your fault" with two buttons, Test it and Guess it, each with a line on what it costs.
- **Landing, a guess and no test:** "Your guess", the programs in order, Open the first, Test it, See the guess, and "Not measured".
- **Landing, a test result:** as before. A test result always goes before a guess. A link to the guess sits beside See the test.
- **The view** has its own address (`?guess=1`) and history entry, like the test. It shows the answer when there is one, otherwise the questions. Answer again starts from the last answers.

## Storage and sync

`torreld.guess.v1` holds the latest answers only: `{ at, v:1, fresh, matches, answers:{ <pack id>: 1|2 } }`. It is kept apart from the list of tests and holds no number. Leaving the questions before "See the guess" stores nothing.

The sync blob's schema is 3 and carries `guess`; of two devices' guesses the one answered last is kept. Schema 3 reads schemas 1 and 2, and a page still on schema 2 refuses a schema 3 save and asks for a reload.

## Files

- `src/framework/guess-core.js`: the rules, pure (`statements`, `ranked`, `clean`, `later`). `tests/guess-core.test.mjs` covers them, and fails when a pack other than Start here has no `symptom`.
- `src/framework/guess.js`: the view and the stored answers.
- `scripts/guess-check.mjs`: the whole flow by taps at 360 x 640 in Chromium and WebKit. `scripts/tv-check.mjs` walks both screens by arrows.

## Weak points, known

- The answers are the shooter's own view of themselves. A shooter who cannot see a fault will not mark it; the answer says so and offers the test.
- One statement a program is coarse. A pack whose `symptom` names two things ("late, or you fix your grip") is marked for either.
- With several statements at the same level the order of skills decides, so Trigger control wins ties often.
