# How the four levels were worked out

Stage math and Plan a stage count with four levels (New, Club, Strong, Pro) in
three groups (Minor, Open major, Standard major). This page says where every
number comes from and how to work it out again.

| What | Where |
|---|---|
| The numbers the pages use | `src/framework/level-core.js` |
| The match figures they come from, as totals | `docs/levels/figures.json` |
| The scripts that made the figures | `scripts/levels/` |
| The check that the two agree | `tests/level-core.test.mjs` |

## No personal data

This repo is public. The figures are totals by group and level. These stay out:
names, shooter ids and competitor ids, single results, the best at a given match,
and the figures of a level with fewer than five shooters.

The raw answers and the roster do point at people. They are kept outside the
repo, and the scripts stop if they are given a path inside it. A new figure
added to `figures.json` has to be a total over at least five shooters.

## The matches

Eight level III matches on Shoot'n Score It (content type 22), read in December
2026 through the SSI Scoreboard tools:

| Event | Match |
|---|---|
| 22424 | Copenhagen Open 2025 |
| 23126 | SM Handgun 2025 |
| 24850 | Oden Cup 2026 |
| 26906 | SNO 2026 |
| 26645 | Beretta Gold Cup 2026 |
| 26303 | Porsgrunn 2026 |
| 27524 | Punishment Forest 2026 |
| 25653 | Ockelbo 2026 |

Level IV matches had entry lists there but no results.

## Who is counted

- **Minor** is Production, Production Optics and Optics. 36 to 48 shooters were
  drawn at each match: up to 24 of those who were at three or more of the
  matches, and the rest at random. All of the three divisions were added at the
  strongest match (26645), and all of Production Optics at Ockelbo (25653).
- **Open major and Standard major** is everyone in them at the eight matches.
- Out: carbine, a stage not finished or disqualified, a stage scored zero, and a
  shooter with fewer than seven stages in the group.

The other divisions that were drawn are used to tie the matches together, and
for nothing else.

`sample.py` draws the same people again with two exceptions. 33 more in
Production Optics at Punishment Forest were read in an earlier round and are in
the figures. 18 it draws (11 there, 7 at Ockelbo) were not read.

## The calculation

1. **How strong each match was.** The best in a division is not equally good
   everywhere. `log(hit factor) = shooter + stage`, solved by medians in turn,
   300 rounds. Shooters who were at several matches tie the stages together. The
   best's strength at a match is the mean over its stages of the log of the
   best's hit factor less the stage. The strongest match in each division is 1.
2. **A shooter's share.** The mean over the stages of the share of the division
   best's hit factor, times that match's strength.
3. **The level.** Under 40%, 40 to 60, 60 to 75, and over 75%. The cuts are our
   choice. A shooter in two divisions is counted once in each.
4. **Points and time in minor.** One stage of 16 rounds. `time` is 16 times the
   median seconds a round on stages of 13 to 24 rounds. `points` is that time at
   the median hit factor on the same stages.
   Stage math shows the same shooter on a stage worth 120 points, so both are
   multiplied by 1.5. At the eight matches 98 of 121 stages were worth an even
   ten, most often 60, 120 or 160, and the rest ended in 5.
5. **Slow and fast.** For each shooter, the hit factors at 10% and 90% of their
   stages, and then the median over the level. `slowTime` is about `points / slow`.
6. **Major against minor.** Each major result on a stage of 13 to 24 rounds is
   divided by the median of the minor shooters on the same stage whose share is
   within 5 points, if there are at least four. The median of these is the factor
   for `points` and for `time`. The minor numbers are multiplied by them, and
   `slow` and `fast` by `points / time`.
7. **Too few shooters.** Open under 40%, Standard under 40% and Standard over
   75% have the factors of the level beside them. The pages say so when one of
   them is picked.

The groups' own medians are in `figures.json` too, but should not be set against
each other: the groups were not at the same matches in the same numbers, so
their stages differ.

## The seconds for a shot, a reload and a stop

From a table by Greg Hamilton (Insights, 1990s), as printed by
[Joe Huffman](https://blog.joehuffman.org/2009/08/27/by-the-numbers-the-draw-splits-and-reloads/),
read at 40, 50, 65 and 80%. That is where the middle shooter of each level is.
50 and 65 are on a straight line between the table's 40 and 70.

| Seconds | 40% | 50% | 65% | 80% |
|---|---|---|---|---|
| Two shots on one target (`split`) | 0.80 | 0.70 | 0.55 | 0.40 |
| One shot on each of two targets (`change`) | 0.95 | 0.83 | 0.66 | 0.49 |
| Low ready to one hit (`ready`) | 1.50 | 1.33 | 1.08 | 0.83 |
| One shot, reload, one shot (`reload`) | 4.50 | 4.00 | 3.25 | 2.50 |

| Number | Worked out as | Kind |
|---|---|---|
| `on`, a third shot while still there | `split` | table |
| `pair`, a swing and two shots | `change + split` | table |
| `standing`, a reload standing still | `reload - change` | table |
| `back`, a target already left | `change + 0.25` | partly an estimate |
| `run`, a position already left | `2 x 0.7 + 1.1 + ready` | partly an estimate |
| `stop`, a stop on the way | `1.0 + ready - change` | partly an estimate |
| `far`, two shots at a far target | 1.0, 0.8, 0.6, 0.5 | estimate |
| `moving`, a reload on the run | 0.8, 0.5, 0.3, 0.2 | estimate |

0.7 s is what a turn cost college students in a
[short run](https://doi.org/10.3390/sports7020045). 1.1 s is 4 m of running, 1.0 s
is a stop and a new start, and 0.25 s is a longer swing and finding the hit.
Those three are ours.

## What it does not tell

- The level is a share of the best at these matches, not a class or a grade.
- Shooters at level III matches are not all shooters. New is a person who is new
  among them.
- The table is old, from the range, and the same for all three groups. Nobody we
  found has timed the shots by division.
- The seconds do not come from the match results, which hold one time a stage.

## Doing it again

```sh
RAW=~/somewhere/outside/the/repo
# 1. Save each match's get_match answer in $RAW, one file a match.
python3 -I scripts/levels/roster.py $RAW $RAW-roster.json
# 2. Fetch the printed groups with compare_competitors and save each answer in
#    $RAW with compare_competitors in the file name.
python3 -I scripts/levels/sample.py $RAW-roster.json
# 3. Write the totals.
python3 -I scripts/levels/levels.py $RAW $RAW-roster.json docs/levels/figures.json
node --test tests/level-core.test.mjs
```

The test says which number in `level-core.js` no longer follows. Delete the raw
answers when the work is done.
