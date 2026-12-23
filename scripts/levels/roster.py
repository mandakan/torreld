"""Who was at each match, from saved get_match answers. Step 1 of docs/levels/README.md.

    python3 -I scripts/levels/roster.py RAW_DIR ROSTER.json

The roster has shooter ids, which are personal data. It stays outside the repo.
"""
import glob, json, re, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def outside(path):
    """Refuse a path inside the repo: it is public, and these files point at people."""
    p = Path(path).resolve()
    if p == REPO or REPO in p.parents:
        sys.exit(f"{p} is inside the repo. Keep results and rosters outside it.")
    return p


if __name__ == "__main__":
    raw, out = outside(sys.argv[1]), outside(sys.argv[2])
    roster = {}
    for f in glob.glob(str(raw / "*")):
        try:
            t = Path(f).read_text()
            if '"stages_count"' not in t[:3000]:
                continue
            j = json.loads(t)
        except (OSError, ValueError):
            continue
        match = re.search(r"event/22/(\d+)/", j["ssi_url"]).group(1)
        roster[match] = [dict(id=c["id"], s=c["shooterId"], d=c["division"]) for c in j["competitors"]]
    out.write_text(json.dumps(roster))
    print(len(roster), "matches", sum(map(len, roster.values())), "entries")
