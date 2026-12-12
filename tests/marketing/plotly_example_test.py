"""Optional consumer tests. From a directory with both downloads and Plotly installed,
run python -B -m unittest discover -s /path/to/marketing/tests/marketing -p plotly_example_test.py
"""

import importlib
import json
import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import plotly.io as pio

from theme import THEMES


class PlotlyExampleTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.default = pio.templates.default
        cls.templates = set(pio.templates)
        cls.output = StringIO()
        with redirect_stdout(cls.output), patch.object(
            Path, "write_text", side_effect=AssertionError("Report written on import")
        ):
            cls.example = importlib.import_module("plotly_example")

    def report(self, data, mode="light"):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "report.html"
            with patch("socket.socket.connect", side_effect=AssertionError("Network access")):
                self.assertEqual(self.example.generate_report(data, mode, str(path)), path)
            return path.read_text(encoding="utf-8")

    def test_import_and_report_leave_plotly_defaults_alone(self):
        self.assertEqual(self.output.getvalue(), "")
        self.report(self.example.SAMPLE_DATA)
        self.assertEqual(self.default, pio.templates.default)
        self.assertEqual(self.templates, set(pio.templates))

    def test_figure_json_matches_the_export_in_both_modes(self):
        for mode, colors in THEMES.items():
            with self.subTest(mode=mode):
                figure = self.example.create_figure(self.example.SAMPLE_DATA, mode)
                spec = json.loads(figure.to_json())
                theme = spec["layout"]["template"]["layout"]
                self.assertEqual(theme["paper_bgcolor"], colors["background"])
                self.assertEqual(theme["plot_bgcolor"], colors["card"])
                for key in ("title", "legend"):
                    self.assertEqual(theme[key]["font"]["color"], colors["foreground"])
                for key in ("xaxis", "yaxis"):
                    self.assertEqual(theme[key]["gridcolor"], colors["border"])
                    self.assertEqual(theme[key]["linecolor"], colors["border"])
                    self.assertEqual(theme[key]["tickfont"]["color"], colors["muted-foreground"])
                self.assertEqual(theme["hoverlabel"]["bgcolor"], colors["secondary"])
                self.assertEqual(theme["hoverlabel"]["font"]["color"], colors["secondary-foreground"])
                total, valid, rejected = spec["data"]
                self.assertEqual(total["marker"]["color"], colors["primary"])
                self.assertEqual(valid["line"]["color"], colors["success"])
                self.assertEqual(valid["marker"]["symbol"], "circle")
                self.assertEqual(rejected["marker"]["pattern"]["fgcolor"], colors["destructive"])
                self.assertEqual(rejected["marker"]["pattern"]["shape"], "/")
                self.assertEqual(rejected["yaxis"], "y2")
                self.assertLess(spec["layout"]["yaxis2"]["domain"][1],
                                spec["layout"]["yaxis"]["domain"][0])

    def test_standalone_html_and_weighted_totals(self):
        html = self.report(self.example.SAMPLE_DATA, "dark")
        self.assertIn("<title>Data Quality Report</title>", html)
        self.assertIn("Plotly.newPlot", html)
        self.assertNotRegex(html, r"<script[^>]+\bsrc=")
        self.assertEqual(html.count('<th scope="row">'), 6)
        for value in ("186,000", "180,800", "5,200", "97.20%"):
            self.assertIn(f"<dd>{value}</dd>", html)

    def test_single_series_keeps_zero_and_uses_the_main_axis(self):
        data = [self.example.Period("June", rejected=0)]
        figure = self.example.create_figure(data)
        self.assertEqual(len(figure.data), 1)
        self.assertEqual(list(figure.data[0].y), [0])
        self.assertEqual(figure.data[0].yaxis, "y")
        html = self.report(data)
        self.assertIn("Hatched bars show rejections.", html)
        self.assertNotIn("separate scale", html)

    def test_empty_missing_and_zero_counts_are_distinct(self):
        self.assertFalse(self.example.create_figure([]).data)
        self.assertIn("No measurements available", self.report([]))
        data = [self.example.Period("May", 0, 0, 0), self.example.Period("June", 20, None, 2)]
        html = self.report(data)
        self.assertIn("<dd>—</dd>", html)
        self.assertIn("<td>0</td><td>0</td><td>0</td><td>—</td>", html)
        self.assertIn("<td>20</td><td>—</td><td>2</td><td>—</td>", html)
        self.assertIn('class="missing"', html)

    def test_labels_are_data(self):
        label = "Été — 東京 </script><script>alert(1)</script>"
        html = self.report([self.example.Period(label, 1, 1, 0)])
        self.assertNotIn(label, html)
        self.assertIn("Été — 東京 &lt;/script&gt;", html)
        self.assertNotIn('class="missing"', html)

    def test_invalid_mode_counts_and_duplicate_months(self):
        with self.assertRaises(ValueError):
            self.example.create_plotly_template("system")
        period = self.example.Period
        for rows in ([period("June", -1)], [period("June", 1, 5, 0)],
                     [period("June", 2, 1, 0)], [period("May"), period("May")]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                self.example.create_figure(rows)
