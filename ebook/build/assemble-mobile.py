import pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content-court"
BUILD = ROOT / "build"

TITLE = "Argent Maîtrisé"
SUBTITLE = ("Du premier euro épargné au patrimoine qui travaille.<br>"
            "L’essentiel de la gestion de son argent, sans remplissage — débutant et intermédiaire.")

files = sorted(CONTENT.glob("*.md"))
if len(files) != 8:
    sys.exit(f"attendu 8 fichiers de contenu, trouvé {len(files)}")

book_md = "\n\n".join(f.read_text(encoding="utf-8").strip() for f in files)
(BUILD / "book-mobile.md").write_text(book_md, encoding="utf-8")

subprocess.run([
    "pandoc", str(BUILD / "book-mobile.md"),
    "-f", "markdown+fenced_divs+task_lists+pipe_tables+smart",
    "-t", "html5", "--standalone", "--section-divs",
    "--toc", "--toc-depth=2",
    "--template", str(BUILD / "template-mobile.html"),
    "--metadata", f"title={TITLE}",
    "-o", str(BUILD / "body-mobile.html"),
], check=True)

titlepage = f"""<div class="titlepage">
  <div class="tp-mark">Guide pratique · Édition mobile</div>
  <h1 class="tp-title">{TITLE}</h1>
  <div class="tp-sub">{SUBTITLE}</div>
  <div class="tp-meta">
    Édition {__import__("datetime").date.today().year}<br>
    Document pédagogique — ne constitue pas un conseil en investissement personnalisé
  </div>
</div>"""

html = (BUILD / "body-mobile.html").read_text(encoding="utf-8")
assert "<!--TITLEPAGE-->" in html
(BUILD / "body-mobile.html").write_text(html.replace("<!--TITLEPAGE-->", titlepage), encoding="utf-8")

cover = f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>{TITLE}</title>
<style>
  @page {{ size:4.5in 8in; margin:0; }}
  html,body {{ margin:0; padding:0; -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
  .cover {{
    width:4.5in; height:8in; background:#FBF8F1; color:#1E1A14;
    display:flex; flex-direction:column; justify-content:space-between;
    padding:0.7in 0.55in; position:relative; overflow:hidden;
    font-family:"Inter Display","Inter","Liberation Sans",sans-serif;
  }}
  .band {{
    position:absolute; left:0; right:0; top:0; height:0.34in; background:#A4761F;
  }}
  .top, .mid, .bot {{ position:relative; z-index:2; }}
  .mark {{ font-size:9pt; letter-spacing:0.32em; text-transform:uppercase; color:#A4761F; }}
  .rule {{ width:48px; height:3px; background:#A4761F; margin:0.28in 0 0.3in; }}
  h1 {{
    font-size:36pt; line-height:0.96; font-weight:800; letter-spacing:-0.038em;
    margin:0 0 0.26in; color:#1E1A14;
  }}
  h1 span {{ display:block; color:#A4761F; }}
  .sub {{ font-size:10.5pt; line-height:1.5; color:#4A4236; max-width:3in; font-weight:400; }}
  .bot {{ font-size:8.6pt; line-height:1.75; color:#7D7466; letter-spacing:0.02em; }}
  .bot .chips {{ display:flex; gap:0.14in; margin-bottom:0.26in; flex-wrap:wrap; }}
  .chip {{
    border:1px solid #D8BD8A; border-radius:999px;
    padding:0.055in 0.15in; font-size:8pt; color:#A4761F; letter-spacing:0.07em;
    text-transform:uppercase;
  }}
  .bot .line {{ height:1px; background:#E5DFD2; margin-bottom:0.2in; }}
  .bot .by {{ margin-top:0.22in; font-size:8.4pt; letter-spacing:0.26em;
    text-transform:uppercase; color:#A4761F; font-weight:700; }}
</style></head>
<body><div class="cover">
  <div class="band"></div>
  <div class="top"><div class="mark">Guide pratique · Édition mobile</div><div class="rule"></div></div>
  <div class="mid">
    <h1>Argent<span>Maîtrisé</span></h1>
    <div class="sub">Du premier euro épargné au patrimoine qui travaille pour vous.</div>
  </div>
  <div class="bot">
    <div class="chips">
      <span class="chip">Débutant</span><span class="chip">Intermédiaire</span>
      <span class="chip">32 chapitres</span><span class="chip">Plan 90 jours</span>
    </div>
    <div class="line">
    <div class="by">Épargne Malin</div>
  </div>
    Budget · Épargne · Investissement · PEA, assurance-vie, PER · Immobilier · Fiscalité · Transmission
  </div>
</div></body></html>"""
(BUILD / "cover-mobile.html").write_text(cover, encoding="utf-8")
print("assemblé :", (BUILD / "body-mobile.html").stat().st_size, "octets de HTML")
