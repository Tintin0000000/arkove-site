# -*- coding: utf-8 -*-
"""Banc d'essai : les cinq simulateurs sur une seule page, pour les tester d'un coup.
Réutilise exactement la feuille de style et le script de l'édition web."""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BUILD = ROOT / "build"
css = (BUILD / "web.css").read_text(encoding="utf-8")
js = (BUILD / "web.js").read_text(encoding="utf-8")

SIMS = [
    ("precaution", "Chapitre 4", "L'épargne de précaution"),
    ("compound",   "Chapitre 6", "Les intérêts composés"),
    ("fees",       "Chapitre 6", "L'impact des frais"),
    ("risk",       "Chapitre 19", "La part actions, en euros"),
    ("cashflow",   "Chapitre 26", "Le cash-flow locatif"),
]
blocks = "\n".join(
    f'    <div class="bancitem">\n'
    f'      <div class="bancref">{ref} · {nom}</div>\n'
    f'      <div class="widget" data-widget="{k}"></div>\n'
    f'    </div>' for k, ref, nom in SIMS)

page = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Simulateurs Argent Maîtrisé</title>
<meta name="claude:search" content="Les cinq calculateurs du guide de finances personnelles Argent Maitrise, rassemblés sur une page : épargne de précaution, intérêts composés, impact des frais, part actions convertie en euros de perte, et cash-flow d-un investissement locatif. Chacun se règle avec des curseurs et recalcule aussitôt. Autres noms : banc d-essai, simulateurs, calculateurs financiers.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap">
<style>
{css}

/* ---- Banc d'essai : une colonne, les cinq simulateurs à la suite ---- */
main.banc{{ margin-left:0; padding-block:0 90px; }}
.banc .reader{{ max-width:44rem; }}
.banchead{{ padding:52px 0 8px; }}
.banchead .mk{{
  font-family:var(--font-d); font-size:11px; letter-spacing:.26em;
  text-transform:uppercase; color:var(--gold); margin-bottom:16px;
}}
.banchead h1{{
  font-family:var(--font-d); font-size:clamp(32px,6vw,46px); line-height:1.02;
  font-weight:800; letter-spacing:-.035em; margin:0 0 16px; text-wrap:balance;
}}
.banchead h1 em{{ font-style:normal; color:var(--gold); }}
.banchead p{{ font-size:18px; line-height:1.55; color:var(--ink-2); max-width:33rem; margin:0 0 10px; }}
.banchead .rule{{ height:1px; background:var(--line); margin-top:30px; }}
.bancitem{{ margin-top:38px; }}
.bancref{{
  font-family:var(--font-d); font-size:11.5px; font-weight:700; letter-spacing:.13em;
  text-transform:uppercase; color:var(--ink-3); margin-bottom:10px;
}}
.bancfoot{{
  margin-top:56px; padding-top:22px; border-top:1px solid var(--line);
  font-family:var(--font-d); font-size:12.5px; line-height:1.65; color:var(--ink-3);
}}
</style>
</head>
<body>

<main class="banc">
  <div class="reader">
    <header class="banchead">
      <div class="mk">Argent Maîtrisé · Banc d'essai</div>
      <h1>Les cinq simulateurs, <em>sur une page</em>.</h1>
      <p>Les mêmes calculateurs que dans le guide, rassemblés ici pour les essayer d'un coup. Bougez les curseurs : tout se recalcule aussitôt.</p>
      <div class="rule"></div>
    </header>
{blocks}
    <div class="bancfoot">
      Ces calculateurs produisent des ordres de grandeur à partir des hypothèses que vous saisissez, non des projections. Document pédagogique : ne constitue pas un conseil en investissement personnalisé. Tout investissement en actifs non garantis comporte un risque de perte en capital.
    </div>
  </div>
</main>

<script>
{js}
</script>
</body>
</html>
"""
out = ROOT / "web" / "simulateurs.html"
out.write_text(page, encoding="utf-8")
print(f"banc d'essai : {out.name}, {len(page)//1024} Ko, {len(SIMS)} simulateurs")
