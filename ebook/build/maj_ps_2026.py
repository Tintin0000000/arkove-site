# -*- coding: utf-8 -*-
"""Relèvement des prélèvements sociaux au 1er janvier 2026 : 17,2 % -> 18,6 %.

Appliqué aux plus-values mobilières, dividendes, intérêts et PEA, pour lesquels
la hausse est établie. L'assurance-vie reste à 17,2 % : la majorité des sources
la donne hors du champ de l'article 12 de la LFSS 2026, et le point est signalé
au lecteur plutôt que tranché en silence.
"""
import pathlib, sys

ALERTE = """::: {.alerte}
**Ce qui a changé au 1ᵉʳ janvier 2026.** La CSG sur les revenus du patrimoine est
passée de 9,2 % à 10,6 %. Les prélèvements sociaux passent donc de 17,2 % à
**18,6 %**, et la flat tax de 30 % à **31,4 %**. Les tableaux qui suivent
appliquent ce nouveau taux aux plus-values mobilières, aux dividendes, aux
intérêts et au PEA.

Le champ exact du relèvement reste discuté pour l'assurance-vie, les revenus
fonciers et les SCPI, que plusieurs sources maintiennent à 17,2 % — c'est le taux
retenu ici pour l'assurance-vie. Le taux applicable est celui en vigueur **à la
date du fait générateur**, c'est-à-dire du rachat ou de la cession :
vérifiez-le pour votre support au jour de votre opération.
:::

"""

LONG = [
 ("**PFU (flat tax)** — Prélèvement forfaitaire unique de 30 % sur les revenus du capital (12,8 % d'impôt + 17,2 % de prélèvements sociaux)",
  "**PFU (flat tax)** — Prélèvement forfaitaire unique de 31,4 % sur les revenus du capital (12,8 % d'impôt + 18,6 % de prélèvements sociaux depuis le 1ᵉʳ janvier 2026)"),
 ("**Prélèvements sociaux** — Contributions sociales sur les revenus du capital, au taux global de 17,2 %.",
  "**Prélèvements sociaux** — Contributions sociales sur les revenus du capital, au taux global de 18,6 % depuis le 1ᵉʳ janvier 2026, contre 17,2 % auparavant — taux qui reste appliqué à l'assurance-vie."),
 ("| Imposition des gains | Exonérés d'IR après 5 ans ; PS 17,2 % |",
  "| Imposition des gains | Exonérés d'IR après 5 ans ; PS 18,6 % |"),
 ("### B.3 — Fiscalité des revenus du capital\n\n", "### B.3 — Fiscalité des revenus du capital\n\n" + ALERTE),
 ("| Prélèvement forfaitaire unique (PFU) | 30 % (12,8 % d'IR + 17,2 % de PS) |\n| Prélèvements sociaux seuls | 17,2 % |",
  "| Prélèvement forfaitaire unique (PFU) | 31,4 % (12,8 % d'IR + 18,6 % de PS) |\n| Prélèvements sociaux seuls | 18,6 % |"),
 ("| Rachat avant 8 ans | 12,8 % + 17,2 % de PS sur la part de gains |",
  "| Taux de prélèvements sociaux retenu | 17,2 % — l'assurance-vie paraît hors du relèvement de 2026, à confirmer |\n| Rachat avant 8 ans | 12,8 % + 17,2 % de PS sur la part de gains |"),
 ("Un placement à 5 % brut, avec 1,5 % de frais, 17,2 % de prélèvements sociaux sur les gains et 2 % d'inflation, délivre un rendement réel proche de **0,9 %**. Le même placement à 5 % brut dans un PEA mature, avec 0,2 % de frais, délivre environ **2,2 % réel**",
  "Un placement à 5 % brut, avec 1,5 % de frais, 18,6 % de prélèvements sociaux sur les gains et 2 % d'inflation, délivre un rendement réel proche de **0,8 %**. Le même placement à 5 % brut dans un PEA mature, avec 0,2 % de frais, délivre environ **1,9 % réel**"),
]

COURT = [
 ("**Prélèvements sociaux** — 17,2 % sur les revenus du capital.",
  "**Prélèvements sociaux** — 18,6 % sur les revenus du capital depuis le 1ᵉʳ janvier 2026, contre 17,2 % auparavant — taux qui reste appliqué à l'assurance-vie."),
 ("| Gains | Exonérés d'IR après 5 ans ; PS 17,2 % |",
  "| Gains | Exonérés d'IR après 5 ans ; PS 18,6 % |"),
 ("### Revenus du capital\n\n", "### Revenus du capital\n\n" + ALERTE),
 ("| PFU | 30 % (12,8 % IR + 17,2 % PS) |\n| Prélèvements sociaux seuls | 17,2 % |",
  "| PFU | 31,4 % (12,8 % IR + 18,6 % PS) |\n| Prélèvements sociaux seuls | 18,6 % |"),
 ("| Rachat avant 8 ans | 12,8 % + 17,2 % sur la part de gains |",
  "| Taux de PS retenu | 17,2 % — l'assurance-vie paraît hors du relèvement de 2026, à confirmer |\n| Rachat avant 8 ans | 12,8 % + 17,2 % sur la part de gains |"),
 ("Un placement à 5 % brut avec 1,5 % de frais, 17,2 % de prélèvements sociaux et 2 % d'inflation délivre environ **0,9 % réel**. Le même actif à 0,2 % de frais dans un PEA mature délivre environ **2,2 % réel**",
  "Un placement à 5 % brut avec 1,5 % de frais, 18,6 % de prélèvements sociaux et 2 % d'inflation délivre environ **0,8 % réel**. Le même actif à 0,2 % de frais dans un PEA mature délivre environ **1,9 % réel**"),
]

# Le compte-titres, dans les deux éditions
PFU = [("prélèvement forfaitaire unique de **30 %** (12,8 % + 17,2 %)",
        "prélèvement forfaitaire unique de **31,4 %** (12,8 % + 18,6 %)")]

for fichiers, reps in [
    (("content/07-annexes.md", "content/02-comprendre.md"), LONG),
    (("content-court/07-annexes.md", "content-court/02-comprendre.md"), COURT),
    (("content/03-enveloppes.md", "content-court/03-enveloppes.md"), PFU),
]:
    for old, new in reps:
        fait = False
        for f in fichiers:
            p = pathlib.Path(f); t = p.read_text(encoding="utf-8")
            if old in t:
                p.write_text(t.replace(old, new, 1), encoding="utf-8"); fait = True; break
        if not fait: sys.exit(f"INTROUVABLE : {old[:70]}")
print("prélèvements sociaux mis à jour")
