# -*- coding: utf-8 -*-
"""Extrait gratuit : avant-propos court, chapitre 1 complet, sommaire du guide, appel à l'action."""
import pathlib, re, subprocess, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
BUILD = ROOT / "build"
TITLE = "Argent Maîtrisé"

# --- Chapitre 1, repris tel quel de l'édition essentielle ---
src = (ROOT / "content-court" / "01-fondations.md").read_text(encoding="utf-8")
i, j = src.index("## 1. Faire le point"), src.index("## 2. Savoir")
chap1 = src[i:j].rstrip()

# --- Sommaire complet, lu depuis le contenu réel ---
parts = [("Partie I — Les fondations", 1, 6), ("Partie II — Comprendre avant d'investir", 7, 10),
         ("Partie III — Les enveloppes françaises", 11, 17), ("Partie IV — Construire son portefeuille", 18, 24),
         ("Partie V — Optimiser", 25, 29), ("Partie VI — Passer à l'action", 30, 32)]
titles = {}
for p in sorted((ROOT / "content-court").glob("*.md")):
    for m in re.finditer(r"(?m)^## (\d+)\. (.+)$", p.read_text(encoding="utf-8")):
        titles[int(m.group(1))] = m.group(2).strip()
if len(titles) != 32:
    sys.exit(f"{len(titles)} chapitres trouvés au lieu de 32")

somm = ["# Ce que contient le guide complet\n"]
for nom, a, b in parts:
    somm.append(f"\n**{nom}**\n")
    for k in range(a, b + 1):
        somm.append(f"{k}. {titles[k]}")
    somm.append("")
somm.append("\nPlus cinq annexes : lexique, tableaux de référence, checklists, "
            "formules de calcul et mentions légales.\n")

md = f"""# Extrait gratuit

Vous lisez le **chapitre 1** du guide *Argent Maîtrisé*, en entier et sans coupe.

C'est volontairement celui-là : avant de parler de placements, d'enveloppes ou
d'allocation, il faut savoir ce qui entre et ce qui sort chaque mois. Sans ce
chiffre, aucune décision du reste du guide n'est possible.

Appliquez-le ce soir sur vos trois derniers relevés. Si vous en tirez quelque
chose, le guide complet fait la même chose sur trente-deux chapitres.

::: {{.alerte}}
**Avertissement**

Document pédagogique et informatif. Ne constitue ni un conseil en investissement
personnalisé, ni un conseil fiscal ou juridique adapté à une situation
individuelle. Tout investissement en actifs non garantis comporte un risque de
perte en capital. Les taux, plafonds et barèmes cités sont susceptibles de
modification : vérifiez-les à leur source officielle avant toute décision.
:::

{chap1}

{chr(10).join(somm)}

::: {{.action}}
**Pour aller plus loin**

Le guide complet, le classeur de calcul et les cinq simulateurs sont réunis dans
un seul pack : [À COMPLÉTER — adresse de votre page de vente].

Si cet extrait ne vous a rien apporté, n'achetez pas la suite. C'est le même
auteur, le même ton et la même méthode sur trente-deux chapitres.
:::
"""
(BUILD / "book-extrait.md").write_text(md, encoding="utf-8")

subprocess.run([
    "pandoc", str(BUILD / "book-extrait.md"),
    "-f", "markdown+fenced_divs+task_lists+pipe_tables+smart",
    "-t", "html5", "--standalone", "--section-divs", "--wrap=none",
    "--template", str(BUILD / "template-extrait.html"),
    "--metadata", f"title={TITLE}",
    "-o", str(BUILD / "body-extrait.html"),
], check=True)

titlepage = f"""<div class="titlepage">
  <div class="tp-mark">Extrait gratuit · Chapitre 1</div>
  <h1 class="tp-title">{TITLE}</h1>
  <div class="tp-sub">Faire le point sur vos entrées et vos sorties.<br>
  Le premier chapitre du guide, en entier.</div>
  <div class="tp-meta">Édition {datetime.date.today().year}<br>
  Document pédagogique — ne constitue pas un conseil en investissement personnalisé</div>
</div>"""
h = (BUILD / "body-extrait.html").read_text(encoding="utf-8")
assert "<!--TITLEPAGE-->" in h
(BUILD / "body-extrait.html").write_text(h.replace("<!--TITLEPAGE-->", titlepage), encoding="utf-8")

cover = (BUILD / "cover-court.html").read_text(encoding="utf-8")
cover = cover.replace("Guide pratique · Édition essentielle", "Extrait gratuit · Chapitre 1")
cover = cover.replace("Du premier euro épargné au patrimoine qui travaille pour vous.",
                      "Le premier chapitre du guide, en entier.")
cover = re.sub(r'<span class="chip">32 chapitres</span><span class="chip">Plan 90 jours</span>',
               '<span class="chip">Gratuit</span>', cover)
(BUILD / "cover-extrait.html").write_text(cover, encoding="utf-8")
print("extrait assemblé")
