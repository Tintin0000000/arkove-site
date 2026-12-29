# -*- coding: utf-8 -*-
"""Extrait les figures SVG de l'édition essentielle et prépare leur page de rendu."""
import pathlib, re, json

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent

src = "".join(p.read_text(encoding="utf-8") for p in sorted((ROOT / "content-court").glob("*.md")))
figs = re.findall(r'<figure class="figure">\s*(<svg.*?</svg>)\s*<figcaption>(.*?)</figcaption>\s*</figure>', src, re.S)
if len(figs) != 5:
    raise SystemExit(f"{len(figs)} figures trouvées au lieu de 5")
(HERE / "figs.json").write_text(json.dumps([{"svg": s, "cap": c} for s, c in figs], ensure_ascii=False), encoding="utf-8")

html = ['<!doctype html><html><head><meta charset="utf-8">',
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap">',
        '<style>',
        ':root{--ink:#1E1A14;--gold:#A4761F;--gold-soft:#D8BD8A;--ink-mute:#7D7466;--rule:#E5DFD2;}',
        'body{margin:0;background:#fff;font-family:Inter,Arial,sans-serif;}',
        '.box{width:900px;background:#fff;padding:12px 0;}',
        'svg{width:100%;height:auto;display:block;}',
        '</style></head><body>']
for i, (s, _) in enumerate(figs):
    html.append(f'<div class="box" id="f{i}">{s}</div>')
html.append('</body></html>')
(HERE / "figs.html").write_text("\n".join(html), encoding="utf-8")
print(f"{len(figs)} figures extraites, page de rendu prête")
