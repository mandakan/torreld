"""The figures behind the four levels. Step 3 of docs/levels/README.md.

    python3 -I scripts/levels/levels.py RAW_DIR ROSTER.json docs/levels/figures.json

Reads saved compare_competitors answers and writes totals by group and level.
No name, no id and no single result is written, and nothing about a level with
fewer than MIN_SHOOTERS shooters but that it was too small.
"""
import glob, json, sys
from collections import defaultdict
from math import exp, log
from pathlib import Path
from statistics import mean, median
sys.path.insert(0, str(Path(__file__).resolve().parent))
from roster import outside

MIN_SHOOTERS = 5
MIN_STAGES = 7            # a shooter needs this many stages in the group
NEAR = 5                  # share points: who a major result is set against
MIN_NEAR = 4              # and at least this many of them on the stage
MEDIUM = range(13, 25)    # rounds on the stages the points and times come from
CUTS = [("new", 0, 40), ("club", 40, 60), ("strong", 60, 75), ("pro", 75, 1000)]
GROUPS = {"minor": ("Production", "Production Optics", "Optics Minor"),
          "open": ("Open Major",), "standard": ("Standard Major",)}


def level(share):
    return next(n for n, lo, hi in CUTS if lo <= share < hi)


def load(raw, roster):
    who = {(m, c["id"]): c for m, v in roster.items() for c in v}
    runs = {}
    for f in glob.glob(str(raw / "*compare_competitors*")):
        j = json.loads(Path(f).read_text())
        m = str(j["match_id"])
        for st in j["stages"]:
            for i, c in st["competitors"].items():
                div = str(c["divisionKey"])
                if c["dnf"] or c["dq"] or not c["hit_factor"] or not c["div_percent"] or c["zeroed"] or "Carbine" in div:
                    continue
                e = who.get((m, int(i)), {})
                w = (e.get("s") or ("only here", m, i), div)
                runs[(w, m, st["stage_id"])] = dict(
                    hf=c["hit_factor"], time=c["time"], share=c["div_percent"], rounds=st["min_rounds"],
                    max=st["max_points"], div=e.get("d"),
                    hits=[c[k] or 0 for k in ("a_hits", "c_hits", "d_hits", "miss_count")])
    return runs


def strengths(runs):
    """How good the best in each division was at each match, against the strongest.

    log(hit factor) = shooter + stage, by medians in turn. The best's hit factor
    is a result's hit factor divided by its share."""
    by_w, by_st = defaultdict(list), defaultdict(list)
    for (w, _, st), x in runs.items():
        by_w[w].append((st, log(x["hf"])))
        by_st[st].append((w, log(x["hf"])))
    shooter, stage = dict.fromkeys(by_w, 0.0), dict.fromkeys(by_st, 1.0)
    for _ in range(300):
        for st in by_st:
            stage[st] = median(l - shooter[w] for w, l in by_st[st])
        for w in by_w:
            shooter[w] = median(l - stage[st] for st, l in by_w[w])
    best = defaultdict(dict)
    for (w, m, st), x in runs.items():
        best[(w[1], m)][st] = log(x["hf"] / (x["share"] / 100)) - stage[st]
    best = {k: mean(v.values()) for k, v in best.items()}
    top = defaultdict(lambda: -99)
    for (d, m), b in best.items():
        top[d] = max(top[d], b)
    return {k: exp(b - top[k[0]]) for k, b in best.items()}


def shooters(runs, strength):
    """Each shooter in each group: (group, share against the strongest match, runs)."""
    mine = defaultdict(list)
    for (w, m, st), x in runs.items():
        mine[w].append((m, st, x))
    out = []
    for (s, div), v in mine.items():
        for g, divs in GROUPS.items():
            r = [t for t in v if t[2]["div"] in divs]
            if len(r) >= MIN_STAGES and len(r) * 2 > len(v):
                out.append((g, s, mean(x["share"] * strength[(div, m)] for m, _, x in r), r))
    return out


def quantile(values, q):
    v = sorted(values)
    return v[round(q * (len(v) - 1))]


def describe(rows):
    runs = [x for *_, r in rows for _, _, x in r]
    med = [x for x in runs if x["rounds"] in MEDIUM]
    hits = [sum(x["hits"][i] for x in runs) for i in range(4)]
    return dict(
        shooters=len(rows), results=len(runs), middle_share=round(median(r[2] for r in rows)),
        hit_factor=round(median(x["hf"] for x in med), 2),
        seconds_a_round=round(median(x["time"] / x["rounds"] for x in med), 2),
        points_share=round(median(x["hf"] * x["time"] / x["max"] for x in med), 2),
        slow=round(median(quantile([x["hf"] for *_, x in r[3]], .1) for r in rows), 1),
        fast=round(median(quantile([x["hf"] for *_, x in r[3]], .9) for r in rows), 1),
        hits_percent=dict(zip("ACDM", (round(100 * h / sum(hits), 1) for h in hits))))


def against_minor(rows, base):
    """Each result against the median of minor shooters of about the same share on the same stage."""
    q = []
    for _, _, share, r in rows:
        for _, st, x in r:
            near = [y for a, y in base[st] if abs(a - share) <= NEAR]
            if x["rounds"] in MEDIUM and len(near) >= MIN_NEAR:
                q.append((x["hf"] / median(y["hf"] for y in near), x["time"] / median(y["time"] for y in near),
                          x["hf"] * x["time"] / median(y["hf"] * y["time"] for y in near)))
    return dict(results=len(q), **{k: round(median(v[i] for v in q), 2) for i, k in enumerate(("hit_factor", "time", "points"))})


def main():
    raw, roster = outside(sys.argv[1]), json.loads(outside(sys.argv[2]).read_text())
    runs = load(raw, roster)
    strength = strengths(runs)
    rows = shooters(runs, strength)
    base = defaultdict(list)
    for g, _, share, r in rows:
        if g == "minor":
            for _, st, x in r:
                base[st].append((share, x))
    out = dict(matches=len(roster), groups={})
    for g in GROUPS:
        mine = [r for r in rows if r[0] == g]
        o = out["groups"][g] = dict(
            shooters=len({r[1] for r in mine}), results=sum(len(r[3]) for r in mine), levels={})
        if g != "minor":
            o["against_minor"] = against_minor(mine, base)
        for n, *_ in CUTS:
            at = [r for r in mine if level(r[2]) == n]
            if len(at) < MIN_SHOOTERS:
                o["levels"][n] = "fewer than %d shooters" % MIN_SHOOTERS if at else "no shooters"
                continue
            o["levels"][n] = describe(at)
            if g != "minor":
                o["levels"][n]["against_minor"] = against_minor(at, base)
    Path(sys.argv[3]).write_text(json.dumps(out, indent=1) + "\n")


if __name__ == "__main__":
    main()
