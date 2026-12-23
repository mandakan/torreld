import html
import os
import re
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import build  # noqa: E402


class TestEscaping(unittest.TestCase):
    def test_escape_xml_escapes_all_five(self):
        self.assertEqual(
            build.escape_xml('a & b < c > d " e \' f'),
            'a &amp; b &lt; c &gt; d &quot; e &#39; f',
        )

    def test_truncate_short_string_unchanged(self):
        self.assertEqual(build.truncate("hello", 10), "hello")

    def test_truncate_long_string_gets_ascii_ellipsis(self):
        out = build.truncate("abcdefghij", 8)
        self.assertEqual(out, "abcde...")
        self.assertTrue(out.endswith("..."))


class TestExtractPackMeta(unittest.TestCase):
    def test_uses_share_block_when_present(self):
        text = '''
          name: "Reloads",
          documentTitle: "TORRELD - Reloads dry-fire",
          share: {
            title: "Reloads dry-fire",
            tagline: "The mag goes where you look",
            description: "Builds the look-in until the seat happens without thought.",
          },
        '''
        m = build.extract_pack_meta(text, "reloads")
        self.assertEqual(m["id"], "reloads")
        self.assertEqual(m["title"], "Reloads dry-fire")
        self.assertEqual(m["tagline"], "The mag goes where you look")
        self.assertEqual(
            m["description"],
            "Builds the look-in until the seat happens without thought.",
        )

    def test_falls_back_to_name_and_site_defaults(self):
        text = 'name: "Stage planning",\n documentTitle: "TORRELD - Stage planning dry-fire",'
        m = build.extract_pack_meta(text, "stage-planning")
        self.assertEqual(m["title"], "Stage planning")
        self.assertEqual(m["tagline"], "")
        self.assertEqual(m["description"], build.SITE_DESCRIPTION)
        self.assertEqual(m["document_title"], "TORRELD - Stage planning dry-fire")

    def test_id_is_stem_even_if_no_fields(self):
        m = build.extract_pack_meta("", "whatever")
        self.assertEqual(m["id"], "whatever")
        self.assertEqual(m["name"], "whatever")


PACK = '''
  data: {
    hero: { title: ["Stage", "in chunks."] },
    drills: { title: "The drills", items: [
      { title: "Chunk &amp; anchor", why: "A <em>chunk</em> is a &quot;part&quot;.",
        read: { gate: { sign: "x" } },
        timer: { mode: "circuit", par: "10", reps: "8", rest: "5" },
        label: "Chunk-and-anchor" },
      { title: "Second", why: "Why two.",
        timer: { mode: "par", par: "0.8", reps: "1", rest: "0" }, label: "Second" }
    ] }
  }
'''


class TestDrills(unittest.TestCase):
    def test_every_drill_with_its_text_as_plain_text(self):
        one, two = build.extract_drills(PACK)
        self.assertEqual(one["slug"], "chunk-and-anchor")
        self.assertEqual(one["title"], "Chunk & anchor")
        self.assertEqual(one["why"], 'A chunk is a "part".')
        self.assertEqual(one["timer"]["par"], "10")
        self.assertEqual((two["title"], two["why"]), ("Second", "Why two."))


class TestShareImages(unittest.TestCase):
    def test_drill_shows_the_par_as_the_timer_does(self):
        out = build.og_drill("Stage planning", "A & <b>", {"mode": "circuit", "par": "3", "reps": "4"})
        self.assertIn(">3.00<", out)
        self.assertIn(">seconds par, 4 reps<", out)
        self.assertIn("A &amp; &lt;b&gt;", out)

    def test_a_single_rep_is_not_a_set(self):
        out = build.og_drill("Draw", "Draw", {"mode": "par", "par": "1.2", "reps": "1"})
        self.assertNotIn("reps", out)

    def test_every_picture_stays_inside_the_middle_square(self):
        # A chat app shows only that square: x 285 to 915 of 1200.
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        packs = os.path.join(root, "src", "packs")
        pictures = {"default": build.og_default()}
        for name in os.listdir(packs):
            with open(os.path.join(packs, name), encoding="utf-8") as fh:
                text = fh.read()
            meta = build.extract_pack_meta(text, name[:-3])
            pictures[name] = build.og_pack(meta["name"], meta["symptom"])
            for d in build.extract_drills(text):
                pictures[name + d["slug"]] = build.og_drill(meta["name"], d["title"], d["timer"])
        self.assertGreater(len(pictures), 60)
        for name, svg in pictures.items():
            # Rows by height: none may reach into the next, nor into the flame.
            y, scale = re.search(r"translate\([\d.]+ ([\d.]+)\) scale\(([\d.]+)\)", svg).groups()
            below = float(y) + 100 * float(scale)
            rows = {(float(re.search(r' y="([\d.]+)"', t).group(1)),
                     float(re.search(r'font-size="([\d.]+)"', t).group(1)))
                    for t in re.findall(r"<text [^>]*>", svg)}
            for base, size in sorted(rows):
                self.assertGreaterEqual(base - size * 0.76, below, name)
                below = base + size * 0.2
            for attrs, body in re.findall(r"<text ([^>]*)>(.*?)</text>", svg):
                self.assertIn('text-anchor="middle"', attrs)
                size = float(re.search(r'font-size="([\d.]+)"', attrs).group(1))
                space = float((re.search(r'letter-spacing="([\d.]+)"', attrs) or [0, 0])[1])
                n = len(html.unescape(re.sub(r"<[^>]+>", "", body)))
                # Average advance of the faces: mono 0.602, bold 0.67, regular 0.56.
                wide = 0.602 if "Mono" in attrs else 0.67 if 'weight="700"' in attrs else 0.56
                self.assertLessEqual(n * (size * wide + space), 630, name + ": " + body)
                self.assertLess(float(re.search(r' y="([\d.]+)"', attrs).group(1)), 610, name)


class TestDrillPage(unittest.TestCase):
    def setUp(self):
        drill = build.extract_drills(PACK)[0]
        self.html = build.render_stub("stage-planning", "Stage planning", drill, "https://torreld.urdr.dev",
                                      "https://torreld.urdr.dev/og/stage-planning/chunk-and-anchor.png")

    def test_its_own_address_and_image(self):
        for tag in ('<link rel="canonical" href="https://torreld.urdr.dev/p/stage-planning/chunk-and-anchor/">',
                    '<meta property="og:image" content="https://torreld.urdr.dev/og/stage-planning/chunk-and-anchor.png">',
                    '<meta property="og:title" content="Chunk &amp; anchor - Stage planning">',
                    'name="twitter:card" content="summary_large_image"'):
            self.assertIn(tag, self.html)

    def test_goes_on_to_the_card_and_keeps_the_query(self):
        self.assertIn('location.replace("/p/stage-planning/" + location.search + "#drill-chunk-and-anchor")', self.html)
        self.assertIn('content="0;url=/p/stage-planning/#drill-chunk-and-anchor"', self.html)


class TestLinks(unittest.TestCase):
    def errors(self, text, *current):
        return build.check_links(build.parse_links(text), set(current))

    def test_all_listed(self):
        self.assertEqual(self.errors("# note\n\ndraw\ndraw/one\n", "draw", "draw/one"), [])

    def test_new_drill_must_be_listed(self):
        self.assertIn("--add-links", self.errors("draw\n", "draw", "draw/one")[0])

    def test_renamed_drill_must_point_somewhere(self):
        self.assertIn("draw/one is gone", self.errors("draw\ndraw/one\ndraw/two\n", "draw", "draw/two")[0])
        self.assertEqual(self.errors("draw\ndraw/one -> draw/two\ndraw/two\n", "draw", "draw/two"), [])

    def test_old_address_must_point_at_a_drill_that_exists(self):
        self.assertEqual(len(self.errors("draw\ndraw/one -> draw/three\n", "draw")), 1)
        self.assertEqual(len(self.errors("draw\ndraw/one -> draw\n", "draw")), 1)


class TestFaviconAndHead(unittest.TestCase):
    def test_favicon_svg_is_single_line_and_has_mask(self):
        self.assertNotIn("\n", build.FAVICON_SVG)
        self.assertIn("<mask", build.FAVICON_SVG)
        self.assertIn("linearGradient", build.FAVICON_SVG)

    def test_data_uri_prefix_and_encoding(self):
        uri = build.favicon_data_uri("<svg><rect/></svg>")
        self.assertTrue(uri.startswith("data:image/svg+xml,"))
        self.assertNotIn("<", uri)  # angle brackets must be percent-encoded
        self.assertIn("%3C", uri)

    def test_render_head_has_icon_and_default_og(self):
        head = build.render_head("data:image/svg+xml,FAKE", "https://torreld.urdr.dev",
                                 "https://torreld.urdr.dev/og/default.png")
        self.assertIn('rel="icon" type="image/svg+xml" href="data:image/svg+xml,FAKE"', head)
        self.assertIn('<meta property="og:image" content="https://torreld.urdr.dev/og/default.png">', head)
        self.assertIn('name="twitter:card" content="summary_large_image"', head)

    def test_render_head_for_a_program(self):
        head = build.render_head("x", "https://torreld.urdr.dev",
                                 "https://torreld.urdr.dev/og/reloads.png",
                                 {"id": "reloads", "title": "Reloads & more", "description": "d"})
        self.assertIn('<link rel="canonical" href="https://torreld.urdr.dev/p/reloads/">', head)
        self.assertIn('content="https://torreld.urdr.dev/og/reloads.png"', head)
        self.assertIn('<meta property="og:title" content="Reloads &amp; more">', head)


class TestApp(unittest.TestCase):
    def test_manifest_starts_at_the_front_page_and_names_its_icons(self):
        import json
        m = json.loads(build.manifest())
        self.assertEqual((m["start_url"], m["scope"], m["display"]), ("/", "/", "standalone"))
        self.assertEqual(m["background_color"], build.ICON_GROUND)
        got = {(i["src"], i["sizes"], i["purpose"]) for i in m["icons"]}
        for n in build.ICON_SIZES:
            for purpose in ("any", "maskable"):
                self.assertIn((f"/icon-{n}.png", f"{n}x{n}", purpose), got)

    def test_icon_keeps_the_flame_inside_what_a_launcher_may_crop(self):
        # The flame is drawn in a 100 box, from about (22, 6) to (72, 94).
        m = re.search(r'translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)', build.ICON_SVG)
        dx, dy, k = (float(x) for x in m.groups())
        for x, y in ((22, 6), (72, 6), (22, 94), (72, 94)):
            px, py = dx + x * k - 50, dy + y * k - 50
            self.assertLessEqual((px * px + py * py) ** 0.5, 40)
        self.assertEqual(build.ICON_SVG.count("<svg"), 1)

    def test_policy_allows_the_sites_own_manifest_and_worker_only(self):
        policy = build.csp("x")
        self.assertIn("manifest-src 'self'", policy)
        self.assertIn("worker-src 'self'", policy)
        self.assertIn("default-src 'none'", policy)


class TestRasterize(unittest.TestCase):
    def test_returns_false_and_skips_when_tool_missing(self):
        from unittest import mock
        with mock.patch("build.shutil.which", return_value=None):
            with mock.patch("build.subprocess.run") as run:
                ok = build.rasterize("a.svg", "a.png", 32, 32)
        self.assertFalse(ok)
        run.assert_not_called()

    def test_invokes_rsvg_convert_when_present(self):
        from unittest import mock
        with mock.patch("build.shutil.which", return_value="/usr/bin/rsvg-convert"):
            with mock.patch("build.subprocess.run") as run:
                ok = build.rasterize("a.svg", "a.png", 64, 48, background="#0a0d0e")
        self.assertTrue(ok)
        args = run.call_args[0][0]
        self.assertIn("/usr/bin/rsvg-convert", args)
        self.assertIn("-w", args)
        self.assertIn("64", args)
        self.assertIn("-b", args)
        self.assertIn("#0a0d0e", args)


class TestBuildIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import subprocess as sp
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        cls.dist = os.path.join(root, "dist")
        sp.run([sys.executable, "build.py"], cwd=root, check=True)

    def _read(self, *parts):
        with open(os.path.join(self.dist, *parts), encoding="utf-8") as fh:
            return fh.read()

    def test_index_has_inline_favicon_and_no_inject_tokens(self):
        html = self._read("index.html")
        self.assertIn('rel="icon" type="image/svg+xml" href="data:image/svg+xml,', html)
        self.assertNotIn("INJECT:", html)

    def test_favicon_svg_written(self):
        self.assertTrue(os.path.exists(os.path.join(self.dist, "favicon.svg")))

    def test_per_pack_stub_and_og_svg_exist(self):
        for pid in ("grip-first", "reloads", "stage-planning"):
            self.assertTrue(os.path.exists(os.path.join(self.dist, "p", pid, "index.html")), pid)
            self.assertTrue(os.path.exists(os.path.join(self.dist, "og", pid + ".svg")), pid)

    def test_stub_has_absolute_og_image(self):
        html = self._read("p", "reloads", "index.html")
        self.assertIn(
            '<meta property="og:image" content="https://torreld.urdr.dev/og/reloads.png?v=',
            html,
        )

    def test_default_og_svg_exists(self):
        self.assertTrue(os.path.exists(os.path.join(self.dist, "og", "default.svg")))


class TestPackShareCopy(unittest.TestCase):
    def _meta(self, stem):
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        with open(os.path.join(root, "src", "packs", stem + ".js"), encoding="utf-8") as fh:
            return build.extract_pack_meta(fh.read(), stem)

    def test_each_pack_has_nonempty_share_tagline_and_specific_description(self):
        for stem in ("grip-first", "reloads", "stage-planning"):
            m = self._meta(stem)
            self.assertTrue(m["tagline"], stem)
            self.assertNotEqual(m["description"], build.SITE_DESCRIPTION, stem)
            self.assertLessEqual(len(m["tagline"]), 48, stem)


class TestValidatePackId(unittest.TestCase):
    # Fix 3: validate_pack_id(js_id, stem) -> str|None

    def test_valid_slug_matching_stem(self):
        self.assertIsNone(build.validate_pack_id("grip-first", "grip-first"))

    def test_valid_simple_slug(self):
        self.assertIsNone(build.validate_pack_id("reloads", "reloads"))

    def test_id_not_matching_stem_returns_error(self):
        err = build.validate_pack_id("grip-second", "grip-first")
        self.assertIsNotNone(err)
        self.assertIn("grip-first", err)

    def test_bad_slug_uppercase_returns_error(self):
        err = build.validate_pack_id("Foo", "Foo")
        self.assertIsNotNone(err)

    def test_bad_slug_underscore_returns_error(self):
        err = build.validate_pack_id("a_b", "a_b")
        self.assertIsNotNone(err)

    def test_bad_slug_starts_with_dash_returns_error(self):
        err = build.validate_pack_id("-foo", "-foo")
        self.assertIsNotNone(err)


class TestBuildIntegration(unittest.TestCase):
    # Fix 4: build into a temp dir, not the repo's dist/
    @classmethod
    def setUpClass(cls):
        import subprocess as sp
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        cls._tmpdir = tempfile.TemporaryDirectory()
        tmp = cls._tmpdir.name
        shutil.copy2(os.path.join(root, "build.py"), tmp)
        shutil.copytree(os.path.join(root, "src"), os.path.join(tmp, "src"))
        sp.run([sys.executable, "build.py"], cwd=tmp, check=True)
        cls.dist = os.path.join(tmp, "dist")

    @classmethod
    def tearDownClass(cls):
        cls._tmpdir.cleanup()

    def _read(self, *parts):
        with open(os.path.join(self.dist, *parts), encoding="utf-8") as fh:
            return fh.read()

    def test_index_has_inline_favicon_and_no_inject_tokens(self):
        html = self._read("index.html")
        self.assertIn('rel="icon" type="image/svg+xml" href="data:image/svg+xml,', html)
        self.assertNotIn("INJECT:", html)

    def test_favicon_svg_written(self):
        self.assertTrue(os.path.exists(os.path.join(self.dist, "favicon.svg")))

    def test_per_pack_stub_and_og_svg_exist(self):
        for pid in ("grip-first", "reloads", "stage-planning"):
            self.assertTrue(os.path.exists(os.path.join(self.dist, "p", pid, "index.html")), pid)
            self.assertTrue(os.path.exists(os.path.join(self.dist, "og", pid + ".svg")), pid)

    def test_stub_has_absolute_og_image(self):
        html = self._read("p", "reloads", "index.html")
        self.assertIn(
            '<meta property="og:image" content="https://torreld.urdr.dev/og/reloads.png?v=',
            html,
        )

    def test_default_og_svg_exists(self):
        self.assertTrue(os.path.exists(os.path.join(self.dist, "og", "default.svg")))


if __name__ == "__main__":
    unittest.main()
