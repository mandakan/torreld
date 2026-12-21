"""Motion is designed: every length and curve comes from the tokens in
styles.css (docs/DESIGN.md, "Motion"). A raw duration or easing fails."""
import re
import unittest
from pathlib import Path

CSS = (Path(__file__).resolve().parent.parent / "src" / "framework" / "styles.css").read_text()
BODY = re.sub(r"/\*.*?\*/", "", CSS, flags=re.S)
DECL = re.compile(r"(?<![-\w])(transition|animation)\s*:\s*([^;}]+)")
RAW_TIME = re.compile(r"(?<![\w-])\d*\.?\d+m?s\b")
RAW_EASE = re.compile(r"\b(ease|ease-in|ease-out|ease-in-out|linear)\b|cubic-bezier")


class MotionTokens(unittest.TestCase):
    def test_every_motion_uses_the_tokens(self):
        bad = []
        for prop, value in DECL.findall(BODY):
            v = value.strip()
            if v.startswith("none"):
                continue
            rest = re.sub(r"var\(--[\w-]+\)", "", v)
            if RAW_TIME.search(rest) or RAW_EASE.search(rest) or "var(--dur-" not in v:
                bad.append(f"{prop}: {v}")
        self.assertEqual(bad, [])

    def test_the_signal_has_no_transition(self):
        for sel in (".readout{", ".bar-readout{", ".status{"):
            start = BODY.find("\n" + sel)
            self.assertGreater(start, -1, sel)
            block = BODY[start:BODY.find("}", start)]
            self.assertNotIn("transition", block, sel)

    def test_reduced_motion_turns_it_all_off(self):
        i = BODY.find("@media(prefers-reduced-motion:reduce)")
        self.assertGreater(i, -1)
        self.assertIn("transition:none !important", BODY[i:i + 600])


if __name__ == "__main__":
    unittest.main()
