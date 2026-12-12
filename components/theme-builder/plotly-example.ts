import type { ThemeFile } from "./theme-file";

// This companion is identical for every palette. Only theme.py contains user colors.
export const PLOTLY_EXAMPLE: ThemeFile = {
  fileName: "plotly_example.py",
  mediaType: "text/x-python",
  content: String.raw`"""Offline CSV quality report. Save beside theme.py and install plotly."""

import argparse
from html import escape
from pathlib import Path
from typing import NamedTuple, Optional, Sequence

import plotly.graph_objects as go

from theme import THEMES


class Period(NamedTuple):
    """Row counts for one period. None means unavailable, zero is a measurement."""

    month: str
    total: Optional[int] = None
    valid: Optional[int] = None
    rejected: Optional[int] = None


SAMPLE_DATA = (
    Period("January", 12000, 11400, 600),
    Period("February", 18500, 17900, 600),
    Period("March", 24000, 23200, 800),
    Period("April", 31000, 29900, 1100),
    Period("May", 42500, 41500, 1000),
    Period("June", 58000, 56900, 1100),
)


def create_plotly_template(mode: str = "light") -> go.layout.Template:
    """Return a local template without registering it or changing Plotly defaults."""
    if mode not in THEMES:
        raise ValueError("Choose light or dark.")
    c = THEMES[mode]
    axis = dict(
        linecolor=c["border"], gridcolor=c["border"], showline=True,
        tickfont=dict(color=c["muted-foreground"]), zeroline=False,
        title=dict(font=dict(color=c["foreground"])), automargin=True,
    )
    return go.layout.Template(
        layout=dict(
            paper_bgcolor=c["background"], plot_bgcolor=c["card"],
            font=dict(family="Arial, sans-serif", color=c["foreground"], size=13),
            title=dict(font=dict(color=c["foreground"])),
            xaxis=dict(axis, showgrid=False),
            yaxis=dict(axis, rangemode="tozero"),
            colorway=[c["primary"], c["success"], c["destructive"], c["warning"]],
            legend=dict(bgcolor=c["background"], font=dict(color=c["foreground"])),
            hoverlabel=dict(
                bgcolor=c["secondary"], bordercolor=c["border"],
                font=dict(color=c["secondary-foreground"]),
            ),
        ),
        data=dict(scatter=[go.Scatter(marker=dict(size=9, symbol="circle"))]),
    )


def create_figure(data: Sequence[Period], mode: str = "light") -> go.Figure:
    """Show rejections on their own scale so small counts remain visible."""
    template = create_plotly_template(mode)
    c = THEMES[mode]
    fig = go.Figure(layout=dict(template=template))
    months = [escape(row.month) for row in data]
    if len(set(months)) != len(months) or any(not m.strip() for m in months):
        raise ValueError("Give each period a distinct, non-empty label.")
    for row in data:
        if any(n is not None and (type(n) is not int or n < 0) for n in row[1:]):
            raise ValueError("Counts must be non-negative integers or None.")
        if row.total is not None:
            known = sum(n for n in (row.valid, row.rejected) if n is not None)
            if known > row.total or (None not in row[1:] and known != row.total):
                raise ValueError("Valid and rejected counts must match the total.")

    total = [row.total for row in data]
    valid = [row.valid for row in data]
    rejected = [row.rejected for row in data]
    hover = "%{x}<br>%{fullData.name} · %{y:,d}<extra></extra>"
    if any(n is not None for n in total):
        fig.add_bar(name="Total", x=months, y=total, marker_color=c["primary"],
                    hovertemplate=hover)
    if any(n is not None for n in valid):
        fig.add_scatter(
            name="Valid", x=months, y=valid, mode="lines+markers",
            line=dict(width=3, color=c["success"]),
            marker=dict(color=c["success"], symbol="circle", size=10,
                        line=dict(color=c["background"], width=2)),
            hovertemplate=hover,
        )
    if any(n is not None for n in rejected):
        axis = "y2" if fig.data else "y"
        if fig.data:
            fig.update_layout(
                yaxis=dict(domain=[0.38, 1], title="Rows"),
                yaxis2=dict(domain=[0, 0.26], title="Rejected", nticks=3),
                xaxis=dict(anchor="y2"),
            )
        fig.add_bar(
            name="Rejected", x=months, y=rejected, yaxis=axis,
            marker=dict(
                color=c["secondary"], line=dict(color=c["destructive"], width=1),
                pattern=dict(shape="/", fgcolor=c["destructive"], solidity=0.35),
            ),
            hovertemplate=hover,
        )

    fig.update_layout(
        xaxis=dict(type="category"),
        legend=dict(orientation="h", x=0, y=1.04, yanchor="bottom"),
        margin=dict(t=55, r=16, b=36, l=50), bargap=0.52, showlegend=True,
    )
    if not fig.data:
        fig.update_layout(xaxis_visible=False, yaxis_visible=False, height=180)
        fig.add_annotation(text="No measurements available", showarrow=False,
                           xref="paper", yref="paper", x=0.5, y=0.5)
    return fig


def _metrics(row: Period) -> list[str]:
    rate = row.valid / row.total if row.total and row.valid is not None else None
    counts = [f"{n:,}" if n is not None else "—" for n in row[1:]]
    return counts + [f"{rate:.2%}" if rate is not None else "—"]


def _sum(values: list[Optional[int]]) -> Optional[int]:
    # Avoid reporting a partial sum as the total when a measurement is missing.
    if not values:
        return None
    total = 0
    for n in values:
        if n is None:
            return None
        total += n
    return total


def _description(figure: go.Figure) -> str:
    descriptions = {
        "Total": "Solid bars show volume.",
        "Valid": "Circles mark valid rows.",
        "Rejected": "Hatched bars show rejections.",
    }
    return " ".join(
        "Hatched bars use a separate scale for rejections."
        if trace.yaxis == "y2" else descriptions[trace.name]
        for trace in figure.data
    )


_STYLES = """
* { box-sizing: border-box }
body { margin: 0; background: var(--background); color: var(--foreground);
       font: 15px/1.5 system-ui, sans-serif; font-variant-numeric: tabular-nums }
main { width: min(1120px, 94%); margin: 36px auto }
header, dl, section { margin-bottom: 28px }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between }
h1, h2, p, dl, dd { margin-top: 0 }
h1 { margin-bottom: 0; font-size: clamp(26px, 4vw, 36px); letter-spacing: -.04em }
h2, caption { font-size: 19px; font-weight: 650; letter-spacing: -.02em; text-align: left }
h2 { margin-bottom: 4px }
small { color: var(--muted-foreground); font-size: 13px }
small::before { content: ""; display: inline-block; margin-right: 8px; width: 10px;
                height: 10px; border-radius: 2px; background: var(--primary) }
dl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px }
dl div { padding: clamp(12px, 2vw, 20px); border: 1px solid var(--border);
         background: var(--card); border-radius: 8px }
dt, thead, p { color: var(--muted-foreground); font-size: 14px }
dd { font-size: clamp(22px, 3vw, 30px); font-weight: 600; letter-spacing: -.04em;
     margin: 4px 0 0; overflow-wrap: anywhere }
p { margin-bottom: 4px }
.table { overflow-x: auto }
.table:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px }
table { border-collapse: collapse; width: 100%; text-align: right }
caption { padding-bottom: 12px }
th, td { padding: 10px 12px; border-bottom: 1px solid var(--border) }
th { font-weight: 550 }
th:first-child { text-align: left }
thead { background: var(--card) }
.missing { border-left: 4px solid var(--warning); padding-left: 10px }
@media (max-width: 640px) {
  main { margin: 18px auto }
  dl { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px }
  table { font-size: 13px }
  th, td { padding: 8px 6px }
}
"""


def generate_report(data: Sequence[Period], mode: str, output_path) -> Path:
    """Write a standalone HTML document, including the interactive Plotly runtime."""
    figure = create_figure(data, mode)
    chart = figure.to_html(
        full_html=False, include_plotlyjs=True, div_id="quality-chart",
        default_height="420px", config=dict(responsive=True, displayModeBar=False),
    )
    colors = THEMES[mode]
    variables = "".join(f"--{key}:{value};" for key, value in colors.items())
    summary = Period(
        "All", _sum([r.total for r in data]), _sum([r.valid for r in data]),
        _sum([r.rejected for r in data]),
    )
    labels = ("Total rows", "Valid rows", "Rejected rows", "Validation rate")
    cards = "".join(
        f"<div><dt>{label}</dt><dd>{value}</dd></div>"
        for label, value in zip(labels, _metrics(summary))
    )
    rows = []
    missing = False
    for row in data:
        metrics = _metrics(row)
        missing = missing or "—" in metrics
        cells = "".join(f"<td>{value}</td>" for value in metrics)
        rows.append(f'<tr><th scope="row">{escape(row.month)}</th>{cells}</tr>')
    note = ""
    if not rows:
        note = "<p>No measurements available.</p>"
    elif missing:
        note = '<p class="missing">— indicates missing data or an undefined rate.</p>'

    html = f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Data Quality Report</title>
<style>:root {{{variables}}}{_STYLES}</style>
</head><body><main>
<header><h1>Data Quality Report</h1><small>CSV validation · {mode.capitalize()} mode</small></header>
<dl>{cards}</dl>
<section aria-labelledby="trends">
<h2 id="trends">Monthly checks</h2>
<p>{_description(figure)}</p>
<div aria-hidden="true">{chart}</div>
</section>
<div class="table" role="region" aria-label="Monthly results" tabindex="0">
<table>
<caption>Rows by month</caption>
<thead><tr><th scope="col">Month</th><th scope="col">Total</th>
<th scope="col">Valid</th><th scope="col">Rejected</th><th scope="col">Valid (%)</th></tr></thead>
<tbody>{''.join(rows)}</tbody>
</table></div>
{note}
</main></body></html>
"""
    path = Path(output_path)
    path.write_text(html, encoding="utf-8")
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=("light", "dark"), default="light")
    args = parser.parse_args()
    print(generate_report(SAMPLE_DATA, args.mode, f"report-{args.mode}.html"))
`,
};
