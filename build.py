#!/usr/bin/env python3
"""TORRELD build - inline every source file into a single dist/index.html.

Reads src/framework/shell.html and substitutes:
  <!-- INJECT:STYLES    -->  -> src/framework/styles.css
  <!-- INJECT:PACKS     -->  -> concatenated src/packs/*.js, sorted by filename
  <!-- INJECT:FRAMEWORK -->  -> src/framework/{timer,renderer,switcher}.js (in load order)

The output is byte-self-contained and runs from file:// with no server.
"""

from __future__ import annotations
import base64
import glob
import hashlib
import html
import json
import pathlib
import re
import shutil
import subprocess
import sys
import textwrap
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
SHELL = SRC / "framework" / "shell.html"
STYLES = SRC / "framework" / "styles.css"
FRAMEWORK_ORDER = ["progress.js", "log.js", "assess-core.js", "guess-core.js",
                   "calc-core.js", "level-core.js", "plan-core.js", "sync-blob.js", "timer.js", "share.js", "pwa.js", "renderer.js",
                   "assess.js", "guess.js", "lesson.js", "stage.js", "calc.js", "plan.js",
                   "switcher.js", "sync.js", "tv.js"]
VENDOR_SYNC = ["sync-client.js", "sync-engine.js", "sync-player-id.js",
               "sync-link.js", "sync-seal.js"]
SYNC_HOSTS = "https://sync.gelopard.com https://sync-staging.gelopard.com"
PACK_GLOB = str(SRC / "packs" / "*.js")

SITE_ORIGIN = "https://torreld.urdr.dev"
SITE_DESCRIPTION = (
    "Dry-fire programs for practical shooting, with a shot timer. Free, no account."
)
LINKS = SRC / "share-links.txt"

FAVICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
    '<defs>'
    '<linearGradient id="f" x1="0" y1="1" x2="0" y2="0">'
    '<stop offset="0" stop-color="#ff5a12"/>'
    '<stop offset=".5" stop-color="#ffb02e"/>'
    '<stop offset="1" stop-color="#ffe0a0"/>'
    '</linearGradient>'
    '<mask id="t">'
    '<path d="M50 6 C57 22 64 31 68 47 C72 62 67 82 53 91 C49 94 45 94 41 91 C27 82 22 62 27 47 C31 36 40 40 43 30 C45 40 49 38 49 30 C49 18 47 16 50 6 Z" fill="#fff"/>'
    '<path d="M33 52 H67 V62 H56 V86 H44 V62 H33 Z" fill="#000"/>'
    '</mask>'
    '</defs>'
    '<rect width="100" height="100" fill="url(#f)" mask="url(#t)"/>'
    '</svg>'
)


# The app icon: the flame on the page's ground, inside the middle a launcher
# may crop to (a circle 80% wide).
ICON_GROUND = "#0a0d0e"
ICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
    '<rect width="100" height="100" fill="' + ICON_GROUND + '"/>'
    '<g transform="translate(16.75 15) scale(.7)">'
    + FAVICON_SVG[FAVICON_SVG.index("<defs>"):-len("</svg>")] +
    '</g></svg>'
)
ICON_SIZES = (192, 512)


def manifest() -> str:
    """What a phone needs to put the site on its home screen as an app."""
    icons = [{"src": f"/icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": p}
             for n in ICON_SIZES for p in ("any", "maskable")]
    return json.dumps({
        "name": "TORRELD",
        "short_name": "TORRELD",
        "description": SITE_DESCRIPTION,
        "lang": "en",
        "id": "/",
        "start_url": "/",
        "scope": "/",
        "display": "standalone",
        "background_color": ICON_GROUND,
        "theme_color": ICON_GROUND,
        "icons": icons,
    }, indent=2) + "\n"


def escape_xml(s: str) -> str:
    return (
        s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def truncate(s: str, n: int) -> str:
    if len(s) <= n:
        return s
    return s[: max(0, n - 3)].rstrip() + "..."


def _field(text: str, key: str):
    """Value of a single-line `key: "value"` pair, or None."""
    m = re.search(r'\b' + re.escape(key) + r'\s*:\s*"((?:[^"\\]|\\.)*)"', text)
    return m.group(1) if m else None


def _share_block(text: str) -> str:
    """Inner text of the top-level `share: { ... }` object, or ''.

    The regex matches non-greedily to the first `}`, so share field values
    must not contain a literal `}`.
    """
    m = re.search(r'\bshare\s*:\s*\{(.*?)\}', text, re.S)
    return m.group(1) if m else ""


def extract_pack_meta(text: str, stem: str) -> dict:
    name = _field(text, "name") or stem
    block = _share_block(text)
    s_title = _field(block, "title") if block else None
    s_tagline = _field(block, "tagline") if block else None
    s_desc = _field(block, "description") if block else None
    return {
        "id": stem,
        "name": name,
        "title": s_title or name,
        "tagline": s_tagline or "",
        "symptom": plain_text(_field(text, "symptom") or ""),
        "description": s_desc or SITE_DESCRIPTION,
        "document_title": _field(text, "documentTitle") or (name + " - TORRELD"),
    }


def plain_text(s: str) -> str:
    """Pack copy as text: string escapes, tags and entities resolved."""
    s = s.replace('\\"', '"')
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def slug(s: str) -> str:
    """The same slug as renderer.js, so an address and a card id agree."""
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def extract_drills(text: str) -> list:
    """Every drill of a pack: its label, slug, title, why and timer."""
    drills, start = [], 0
    for m in re.finditer(r'\btimer:\s*\{([^}]*)\}\s*,\s*label:\s*"((?:[^"\\]|\\.)*)"', text):
        chunk = text[start:m.start()]
        start = m.end()
        titles = re.findall(r'\btitle:\s*"((?:[^"\\]|\\.)*)"', chunk)
        why = _field(chunk[chunk.rfind("title:"):], "why") if titles else None
        drills.append({
            "label": m.group(2),
            "slug": slug(m.group(2)),
            "title": plain_text(titles[-1] if titles else m.group(2)),
            "why": plain_text(why or ""),
            "timer": dict(re.findall(r'(\w+):\s*"([^"]*)"', m.group(1))),
        })
    return drills


# ---- Share images. Many chat apps cut the middle square out of the 1200x630
# picture, so everything sits centred inside it (SAFE wide). Sizes are estimates
# of the DejaVu faces the build machine draws with; tests hold them to the square.
_SANS = 'font-family="DejaVu Sans, Helvetica, sans-serif"'
_MONO = 'font-family="DejaVu Sans Mono, monospace"'
_MID = 600
SAFE = 580


def _text(y, s, size, fill, family=_SANS, weight=400, extra="") -> str:
    return (f'<text x="{_MID}" y="{y}" text-anchor="middle" {family} font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}"{extra}>{escape_xml(s)}</text>')


def _rows(s: str, size: int, factor: float) -> list:
    return textwrap.wrap(s, int(SAFE / (size * factor)), break_on_hyphens=False,
                         break_long_words=False)


def _title(s: str, middle: int, one: int, two: int) -> str:
    """Centred around the height `middle`: one row while it stays large (up to
    `one`), otherwise two rows of even length (up to `two`)."""
    rows = [s]
    size = min(one, int(SAFE / (len(s) * 0.7)))
    if size < 56 and " " in s:
        words = s.split(" ")
        rows = min(([" ".join(words[:i]), " ".join(words[i:])] for i in range(1, len(words))),
                   key=lambda r: max(map(len, r)))
        size = min(two, int(SAFE / (max(map(len, rows)) * 0.7)))
    first = middle + size * 0.36 - (len(rows) - 1) * size * 0.56
    return "".join(_text(round(first + i * size * 1.12), r, size, "#dce3e5", weight=700)
                   for i, r in enumerate(rows))


def _paragraph(y, s, size, fill) -> str:
    return "".join(_text(round(y + i * size * 1.3), r, size, fill)
                   for i, r in enumerate(_rows(s, size, 0.58)))


def _flame(y, scale) -> str:
    return (f'<g transform="translate({_MID - 48 * scale} {y}) scale({scale})">'
            '<rect width="100" height="100" fill="url(#f)" mask="url(#t)"/></g>')


def _wordmark(y, size) -> str:
    """Letter by letter: rsvg-convert drops the letter spacing where the colour changes."""
    step = size * 0.842
    return "".join(
        f'<text x="{_MID + (i - 3) * step:.1f}" y="{y}" text-anchor="middle" {_MONO} '
        f'font-size="{size}" font-weight="700" fill="{"#ffb02e" if i < 4 else "#dce3e5"}">{c}</text>'
        for i, c in enumerate("TORRELD"))


def _eyebrow(y, s) -> str:
    return _text(y, s.upper(), 26, "#ffb02e", _MONO, 700, ' letter-spacing="4"')


def og_default() -> str:
    return (_flame(50, 3.2) + _wordmark(462, 84)
            + _text(540, "Dry fire with a shot timer", 38, "#b9c3c6"))


def og_pack(name: str, symptom: str) -> str:
    return (_flame(36, 1.3) + _title(name, 254, 92, 64)
            + _eyebrow(368, "Run this if")
            + _paragraph(424, symptom, 38, "#b9c3c6"))


def og_drill(pack_name: str, title: str, timer: dict) -> str:
    """The par as the timer shows it, with the reps when the drill has a set."""
    par = f"{float(timer['par']):.2f}"
    size = min(220, int(SAFE / (0.602 * len(par))))
    read = _text(494, par, size, "#ffb02e", _MONO, 700)
    glow = read.replace("<text", '<text filter="url(#g)" opacity=".55"', 1)
    under = "seconds par"
    if timer.get("mode") == "circuit":
        under += ", " + timer["reps"] + " reps"
    return (_flame(24, 0.8) + _eyebrow(146, pack_name) + _title(title, 236, 84, 60)
            + glow + read + _text(572, under, 34, "#b9c3c6", _MONO))


def favicon_data_uri(svg: str) -> str:
    return "data:image/svg+xml," + urllib.parse.quote(svg, safe="")


def _social(title: str, desc: str, url: str, img: str) -> str:
    """The tags a link preview reads. Every value is escaped by the caller."""
    return (
        '<meta name="description" content="' + desc + '">\n'
        '<link rel="canonical" href="' + url + '">\n'
        '<meta property="og:type" content="website">\n'
        '<meta property="og:site_name" content="TORRELD">\n'
        '<meta property="og:title" content="' + title + '">\n'
        '<meta property="og:description" content="' + desc + '">\n'
        '<meta property="og:url" content="' + url + '">\n'
        '<meta property="og:image" content="' + img + '">\n'
        '<meta property="og:image:width" content="1200">\n'
        '<meta property="og:image:height" content="630">\n'
        '<meta property="og:image:alt" content="' + title + '">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        '<meta name="twitter:title" content="' + title + '">\n'
        '<meta name="twitter:description" content="' + desc + '">\n'
        '<meta name="twitter:image" content="' + img + '">'
    )


def image_url(origin: str, path: str, svg: str) -> str:
    """The version makes a chat app that kept an older picture fetch the new one."""
    return origin + "/og/" + path + ".png?v=" + hashlib.sha256(svg.encode()).hexdigest()[:8]


def render_head(favicon_uri: str, origin: str, img: str, meta: "dict | None" = None) -> str:
    """Head of the app: the site's own, or a program's when meta is given."""
    icons = (
        '<link rel="icon" type="image/svg+xml" href="' + favicon_uri + '">\n'
        # apple-touch-icon is a live-site-only asset (site-relative path); it will
        # not load under file://, which is harmless -- the inline data: favicon
        # covers offline use.
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n'
    )
    if meta is None:
        return icons + _social("TORRELD - dry-fire training", escape_xml(SITE_DESCRIPTION),
                               origin + "/", img)
    pid = escape_xml(meta["id"])
    return icons + _social(escape_xml(meta["title"]), escape_xml(meta["description"]),
                           origin + "/p/" + pid + "/", img)


def render_stub(pack_id: str, pack_name: str, drill: dict, origin: str, img: str) -> str:
    """A drill's address: its own preview, then on to its card in the program."""
    path = pack_id + "/" + drill["slug"]
    title = escape_xml(drill["title"] + " - " + pack_name)
    to = "/p/" + pack_id + "/"
    anchor = "#drill-" + drill["slug"]
    return (
        '<!doctype html>\n'
        '<html lang="en">\n'
        '<head>\n'
        '<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>' + title + ' - TORRELD</title>\n'
        '<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n'
        + _social(title, escape_xml(drill["why"]), origin + "/p/" + path + "/",
                  img) + '\n'
        # Ids and slugs are [a-z0-9-] only, so they are safe inside the string.
        '<script>location.replace("' + to + '" + location.search + "' + anchor + '");</script>\n'
        '</head>\n'
        '<body>\n'
        '<noscript><meta http-equiv="refresh" content="0;url=' + to + anchor + '">'
        '<p><a href="' + to + anchor + '">' + title + '</a></p></noscript>\n'
        '</body>\n'
        '</html>\n'
    )


# ---- Addresses that have been out in the world. A drill that is renamed or
# removed keeps its old address by pointing it at another one.
LINKS_NOTE = """# Every address of a program or a drill that has been live, one per line.
# `python3 build.py --add-links` adds new ones. Never delete a line: when a
# drill is renamed or removed, point the old address at another drill:
#   program/old-name -> program/new-name
"""


def parse_links(text: str) -> dict:
    """{address: None, or the address it now points to}"""
    links = {}
    for line in text.splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            old, _, new = line.partition("->")
            links[old.strip()] = new.strip() or None
    return links


def check_links(links: dict, current: set) -> list:
    """What is wrong with the list of addresses, as messages."""
    errors = []
    for path in sorted(current - set(links)):
        errors.append(f"{path} is new: run `python3 build.py --add-links`")
    for old, new in links.items():
        if new is None and old not in current:
            errors.append(f"{old} is gone and people may have its link: "
                          f"write `{old} -> program/drill` in src/share-links.txt")
        elif new is not None and old in current:
            errors.append(f"{old} exists but src/share-links.txt points it at {new}")
        elif new is not None and ("/" not in old or "/" not in new or new not in current):
            errors.append(f"{old} -> {new}: both must be program/drill, and the second must exist")
    return errors


_SLUG_RE = re.compile(r'^[a-z0-9][a-z0-9-]*$')


def validate_pack_id(js_id: str, stem: str) -> "str | None":
    """Return an error message if js_id is invalid, or None if it's fine.

    Valid: js_id matches stem AND stem is a [a-z0-9][a-z0-9-]* slug.
    """
    if not _SLUG_RE.match(stem):
        return f"pack id {stem!r} is not a valid slug (must match [a-z0-9][a-z0-9-]*)"
    if js_id != stem:
        return (
            f"pack id mismatch: JS registers {js_id!r} but filename stem is {stem!r} "
            f"(they must match)"
        )
    return None


def rasterize(svg_path, png_path, width: int, height: int, background=None) -> bool:
    """SVG -> PNG via rsvg-convert. Returns False (no-op) if the tool is absent."""
    exe = shutil.which("rsvg-convert")
    if not exe:
        return False
    cmd = [exe, "-w", str(width), "-h", str(height)]
    if background:
        cmd += ["-b", background]
    cmd += ["-o", str(png_path), str(svg_path)]
    subprocess.run(cmd, check=True)
    return True


def vendor_bundle() -> str:
    """The vendored ES modules as one classic script. Each file keeps its own
    scope (they share names like ALPHABET), loses `export`, and hands its
    exported names to TORRELD.vendor.sync."""
    parts = ["window.TORRELD.vendor = { sync: {} };"]
    for name in VENDOR_SYNC:
        src = read(SRC / "vendor" / "sync" / name)
        if re.search(r"^\s*import\s", src, re.M):
            raise SystemExit(f"{name}: a vendored module may not import")
        names = re.findall(r"^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)", src, re.M)
        body = re.sub(r"^export\s+", "", src, flags=re.M)
        if re.search(r"^\s*export\b", body, re.M):
            raise SystemExit(f"{name}: an export form the build does not read")
        give = "".join(f"\n  window.TORRELD.vendor.sync.{n} = {n};" for n in names)
        parts.append(f"/* vendored: {name} */\n(function(){{\n{body}{give}\n}})();")
    return "\n\n".join(parts)


def csp(script: str) -> str:
    """Scripts only by the hash of the one inlined block; connections only to
    the sync hosts. Styles stay inline: the file is one document. The manifest
    and the service worker are the site's own (pwa.js)."""
    digest = base64.b64encode(hashlib.sha256(script.encode("utf-8")).digest()).decode()
    return ("default-src 'none'; script-src 'sha256-" + digest + "'; "
            "style-src 'unsafe-inline'; img-src 'self' data:; "
            "connect-src " + SYNC_HOSTS + "; manifest-src 'self'; worker-src 'self'; "
            "base-uri 'none'; form-action 'none'")


def read(p: pathlib.Path) -> str:
    return p.read_text(encoding="utf-8")


def main() -> int:
    if not SHELL.exists():
        print(f"missing {SHELL}", file=sys.stderr)
        return 1

    shell = read(SHELL)
    styles = read(STYLES)
    framework = vendor_bundle() + "\n\n" + "\n\n".join(
        read(SRC / "framework" / name) for name in FRAMEWORK_ORDER
    )

    pack_files = sorted(glob.glob(PACK_GLOB))
    if not pack_files:
        print("no packs in src/packs/ - at least one is required", file=sys.stderr)
        return 1

    drills = {pathlib.Path(p).stem: extract_drills(read(pathlib.Path(p))) for p in pack_files}
    current = set(drills) | {f"{pid}/{d['slug']}" for pid, ds in drills.items() for d in ds}
    links = parse_links(read(LINKS)) if LINKS.exists() else {}
    if "--add-links" in sys.argv:
        links.update({path: None for path in current - set(links)})
        LINKS.write_text(LINKS_NOTE + "".join(
            path + (f" -> {links[path]}" if links[path] else "") + "\n" for path in sorted(links)),
            encoding="utf-8")
    errors = check_links(links, current)
    if errors:
        print("\n".join("::error:: " + e for e in errors), file=sys.stderr)
        return 1

    # Validate each pack's JS-registered id against its filename stem.
    for p in pack_files:
        stem = pathlib.Path(p).stem
        text = read(pathlib.Path(p))
        js_id = _field(text, "id")
        err = validate_pack_id(js_id or "", stem)
        if err:
            print(f"::error:: {p}: {err}", file=sys.stderr)
            return 1

    packs = "\n\n".join(read(pathlib.Path(p)) for p in pack_files)

    base = (
        shell.replace("<!-- INJECT:STYLES -->", styles)
        .replace("<!-- INJECT:PACKS -->", packs)
        .replace("<!-- INJECT:FRAMEWORK -->", framework)
    )
    icon = favicon_data_uri(FAVICON_SVG)

    og_template = read(SRC / "framework" / "og-template.svg")
    images = {}

    def picture(path: str, body: str) -> str:
        images[path] = og_template.replace("{{BODY}}", body)
        return image_url(SITE_ORIGIN, path, images[path])

    out = base.replace("<!-- INJECT:HEAD -->", render_head(icon, SITE_ORIGIN, picture("default", og_default())))

    blocks = re.findall(r"<script>(.*?)</script>", out, re.S)
    if len(blocks) != 1 or "<script" in out.replace("<script>", "", 1):
        print("expected exactly one plain <script> block", file=sys.stderr)
        return 1
    policy = '<meta http-equiv="Content-Security-Policy" content="' + csp(blocks[0]) + '">'

    def with_policy(page: str) -> str:
        return page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + policy, 1)

    out = with_policy(out)

    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(out, encoding="utf-8")

    # ---- favicon + OG + per-pack share stubs ----
    og_dir = DIST / "og"
    for old in (og_dir, DIST / "p"):   # no page left behind by a renamed drill
        shutil.rmtree(old, ignore_errors=True)

    (DIST / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")
    rasterized = rasterize(DIST / "favicon.svg", DIST / "favicon.png", 32, 32)
    rasterize(DIST / "favicon.svg", DIST / "apple-touch-icon.png", 180, 180,
              background="#0a0d0e")

    # ---- the site as an app: manifest, icons and the service worker ----
    (DIST / "manifest.webmanifest").write_text(manifest(), encoding="utf-8")
    shutil.copyfile(SRC / "framework" / "sw.js", DIST / "sw.js")
    (DIST / "icon.svg").write_text(ICON_SVG, encoding="utf-8")
    for n in ICON_SIZES:
        rasterize(DIST / "icon.svg", DIST / f"icon-{n}.png", n, n)

    title_tag = re.search(r"<title>.*?</title>", base).group(0)

    def emit(path: str, page: str):
        folder = DIST / "p" / path
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(page, encoding="utf-8")

    by_path = {}
    for p in pack_files:
        stem = pathlib.Path(p).stem
        meta = extract_pack_meta(read(pathlib.Path(p)), stem)
        name = plain_text(meta["name"])
        img = picture(stem, og_pack(name, meta["symptom"]))
        # A program's address serves the app itself: a reload stays in place
        # and a copied address carries the program's own preview.
        emit(stem, with_policy(
            base.replace("<!-- INJECT:HEAD -->", render_head(icon, SITE_ORIGIN, img, meta))
            .replace(title_tag, "<title>" + meta["document_title"] + "</title>", 1)))
        for d in drills[stem]:
            path = stem + "/" + d["slug"]
            img = picture(path, og_drill(name, d["title"], d["timer"]))
            by_path[path] = render_stub(stem, name, d, SITE_ORIGIN, img)
            emit(path, by_path[path])
    for old, new in links.items():
        if new:
            emit(old, by_path[new])

    def draw(item):
        svg_path = og_dir / (item[0] + ".svg")
        svg_path.parent.mkdir(parents=True, exist_ok=True)
        svg_path.write_text(item[1], encoding="utf-8")
        rasterize(svg_path, svg_path.with_suffix(".png"), 1200, 630)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(draw, images.items()))

    pack_names = [pathlib.Path(p).stem for p in pack_files]
    print(
        f"built {DIST/'index.html'}  ({len(out):,} bytes, "
        f"{len(pack_files)} pack(s): {', '.join(pack_names)}; {len(by_path)} drill addresses)"
    )
    if not rasterized:
        print("note: rsvg-convert not found - wrote SVGs only, skipped PNGs "
              "(install librsvg2-bin for OG/favicon PNGs)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
