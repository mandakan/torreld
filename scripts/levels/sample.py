"""Which shooters to fetch, in groups of 12. Step 2 of docs/levels/README.md.

    python3 -I scripts/levels/sample.py ROSTER.json

Prints competitor ids for compare_competitors. Do not commit what it prints.
"""
import json, random, sys
from pathlib import Path
from collections import Counter
sys.path.insert(0, str(Path(__file__).resolve().parent))
from roster import outside

STRONGEST = "26645"
ALL_PO = "25653"        # where all of Production Optics was added
MINOR = ("Production Optics", "Optics Minor", "Production")
MAJOR = ("Open Major", "Standard Major")

random.seed(7)
R = json.loads(outside(sys.argv[1]).read_text())
R = {k: [c for c in v if c["s"] and "Carbine" not in (c["d"] or "")] for k, v in R.items()}
matches = Counter(c["s"] for v in R.values() for c in v)
order = {s: random.random() for s in matches}
for k, v in R.items():
    # Half of the 48 tie the matches together: they were at three or more of them.
    link = sorted((c for c in v if matches[c["s"]] >= 3), key=lambda c: (-matches[c["s"]], order[c["s"]]))[:24]
    ids = {c["id"] for c in link}
    rest = [c for c in v if c["id"] not in ids]
    random.shuffle(rest)
    pick = [c["id"] for c in link + rest[:48 - len(link)]]
    pick += [c["id"] for c in v if c["id"] not in pick and (c["d"] in MAJOR or (k == STRONGEST and c["d"] in MINOR)
                                                      or (k == ALL_PO and c["d"] == "Production Optics"))]
    for i in range(0, len(pick), 12):
        print(k, pick[i:i + 12])
