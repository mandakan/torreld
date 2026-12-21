# Sync between devices: design

Status: proposed 2026-12-21, waiting for the owner's yes. Nothing here is built.

## Why

Plan and read on a computer, train with the phone. Today each browser keeps its own session log and its own par times, so the streak and the progression split in two.

## Goals

- The session log and the par times are the same on every linked device.
- No account. A device is linked with a code shown on another device.
- Torreld stays one file that works offline. A device that never links never talks to anything.
- The service cannot read the save.

Not goals: sharing with another person, a server-side history, syncing which program was last open, sync from a copy opened as a file.

Would make it a failure: a session or a par time lost in a merge; a network request before the shooter asked for one; a link flow that needs typing 36 characters on a phone.

## Approaches

1. **gelopard-sync with the shared client (chosen).** The service already does account-less linking, erasure and retention, allow-lists Torreld since 0.5.0, and its client (`gelopard/tools`, `sync/`) is tested in three titles. Torreld writes only its merge rules and its sheet. Cost: Torreld's "no network at runtime" rule becomes "no network until you link".
2. **Export and import by hand.** A button makes a file or a QR code of the save, the other device reads it. No service and no rule change, but it is a chore every time and the two logs drift between imports.
3. **Torreld's own small client against the same service.** Fewer vendored lines, but it rewrites code that is already tested and has to follow the contract by hand.

## What syncs

One blob, schema version 1, two parts.

**The session log** (`torreld.log.v1`). The list only grows and every entry has an id. Merge: the union on id. Nothing else is needed.

**The par times** (`torreld.progress.v1`). Today an entry is `{ par, streak }` with no time, so two devices cannot be merged. Change: every write stamps `at` (ms). Merge per drill: the entry with the later `at` wins; an entry without `at` loses to one with. "Reset par" and "Reset progression" write `{ at }` with no par, which means "the pack's starting par" and wins the same way, so a reset on one device is not undone by the other.

The last program opened stays per device.

**Size.** A log entry is about 80 bytes. The service allows Torreld 64 kB a save, and a sealed save is a third larger than its content, so the room is about 500 sessions: three years at three a week. The ceiling is a setting in the service (up to 256 kB), raised there when a save passes half. The sheet says so if a push is refused for size; nothing is ever dropped to make room.

## Sealed

The save says something about the person (they train with a pistol, how often, how fast), so it is sealed: encrypted on the device with a key that travels in the link code and never reaches the service. Consequences, all accepted:

- The link code is 36 characters. The sheet leads with a QR code and a link to copy; typing is the fallback.
- Sealing needs `https`. Sync is offered only on `https://torreld.urdr.dev` (and `localhost`, which talks to staging). Opened as a file or from another host, the Sync button is not shown.
- Lose every linked device and the save is gone. Nobody can recover it.
- It has to be decided before the first linked user: there is no mixed mode.

## When it talks to the service

Never before the shooter presses "Show a code" or "Link". After that:

- on open and when the page comes back to the front: pull;
- when a session ends, a par time changes or a reset is made: push, a few seconds later;
- when the page is hidden: push what is waiting.

Offline or refused, it says so in the sheet and tries again at the next of those moments. Training never waits for the network.

A Content-Security-Policy in the file allows connections to the sync host and nothing else, and scripts only by the hash `build.py` computes for the one inlined script. The page cannot be made to call anywhere else.

## What the shooter sees

A "Sync" button in the landing page's head, next to the week count (no feature behind a small link). It opens a sheet.

```
Not linked                          Linked
-----------------------------       -----------------------------
SYNC                                SYNC
Same log and par times on           Linked. Synced 12:03.
your devices.
                                    [ Add a device ]
[ Show a code ]                     [ Unlink this device ]
[ Enter a code ]                    [ Erase everything stored ]
```

- **Show a code**: a QR code, "Copy link", and the code as text. Valid for the time the service gives it; the sheet counts it down.
- On the other device the link opens Torreld with the code filled in. The shooter presses **Link**. It never links by itself: linking replaces nothing, but it joins this device's log to the other's, and that is the shooter's call.
- **Unlink this device** keeps the save here and stops syncing. **Erase everything stored** deletes the record at the service for all devices; local saves stay.
- One line under the buttons: "Stored encrypted at sync.gelopard.com, in the EU. Erased after 12 months without use."

## How it is built

- Vendor `sync-client.js`, `sync-engine.js`, `sync-player-id.js`, `sync-link.js` and `sync-seal.js` from `gelopard/tools` into `src/vendor/sync/`, unchanged, with the commit they came from in a header. `build.py` inlines them inside one function with `export` removed and fails the build if two files declare the same top-level name. Fixes go upstream, never into the copy.
- `src/framework/sync-blob.js`: `encode`, `read`, `merge`, `apply`, `empty` for the blob above. Pure, tested in node.
- `src/framework/sync.js`: wires the engine to `TORRELD.storage()`, schedules pulls and pushes, owns the sheet.
- `progress.js` stamps `at` and writes resets as entries; `log.js` is unchanged.
- Keys in `localStorage`: `torreld.player`, `torreld.sync`, `torreld.seal`. With storage blocked there is no Sync button.
- CLAUDE.md: "No external network at runtime" becomes "No network until the shooter links; then only the sync host", and the storage rule names the new keys.

## Checks it must pass

- Node tests for the merge: union of two logs; later `at` wins both ways; a reset beats an older par and loses to a newer one; an old entry without `at` loses; merge is the same in either order and when repeated.
- The engine's loop against a fake server that follows the service spec (as bosslady's `test/sync.test.js`): link, redeem, pull, push, conflict, erase, a locked payload.
- A test that the built file makes no request before a code is asked for, in both engines.
- The sheet through `scripts/a11y.mjs` in Chromium and WebKit, and one real run against staging from `localhost`: two browsers, a session on each, both logs complete on both.

## Left to the builder

Debounce length, the exact sheet layout within the design system, the wording of errors (within the copy rule), and where the vendored commit is recorded.

## Known weak points

- The service knows a record exists, its size, when it changed and how many devices it has.
- Whoever can change the page at `torreld.urdr.dev` can read the save. The Content-Security-Policy limits where a changed page could send it, not whether it could read it.
- A device that stays offline for a year comes back to a record the service has deleted; it then offers to link again and nothing local is lost.
- Clocks: par times merge on device time. A phone with a wrong clock can win or lose a merge it should not. The log does not depend on clocks.
