# -*- coding: utf-8 -*-
"""Enrichit l'annexe B et le chapitre 29 avec les barèmes de transmission."""
import pathlib, sys

ABATTEMENTS = """| Lien de parenté | En donation | En succession |
|---|---|---|
| Parent → enfant | 100 000 € | 100 000 € |
| Grand-parent → petit-enfant | 31 865 € | 1 594 € |
| Arrière-grand-parent → arrière-petit-enfant | 5 310 € | 1 594 € |
| Époux ou partenaire de PACS | 80 724 € | Succession exonérée |
| Frère ou sœur | 15 932 € | 15 932 € |
| Neveu ou nièce | 7 967 € | 7 967 € |
| Personne handicapée | 159 325 €, cumulable avec l'abattement ci-dessus | Idem |

Les abattements se renouvellent **tous les 15 ans**. S'y ajoute le **don familial
de sommes d'argent** de 31 865 €, si le donateur a moins de 80 ans et le
donataire est majeur."""

BAREME_DIRECT = """| Fraction taxable, après abattement | Taux |
|---|---|
| Jusqu'à 8 072 € | 5 % |
| 8 072 à 12 109 € | 10 % |
| 12 109 à 15 932 € | 15 % |
| 15 932 à 552 324 € | 20 % |
| 552 324 à 902 838 € | 30 % |
| 902 838 à 1 805 677 € | 40 % |
| Au-delà de 1 805 677 € | 45 % |

**Les autres liens** ne suivent pas ce barème : frères et sœurs, 35 % jusqu'à
24 430 € puis 45 % ; neveux, nièces et parents jusqu'au 4ᵉ degré, 55 % ;
au-delà du 4ᵉ degré et entre non-parents, 60 %."""

USUFRUIT = """| Âge révolu de l'usufruitier | Usufruit | Nue-propriété |
|---|---|---|
| Moins de 21 ans | 90 % | 10 % |
| Moins de 31 ans | 80 % | 20 % |
| Moins de 41 ans | 70 % | 30 % |
| Moins de 51 ans | 60 % | 40 % |
| Moins de 61 ans | 50 % | 50 % |
| Moins de 71 ans | 40 % | 60 % |
| Moins de 81 ans | 30 % | 70 % |
| Moins de 91 ans | 20 % | 80 % |
| 91 ans et plus | 10 % | 90 % |

C'est ce barème qui rend la donation avec réserve d'usufruit si efficace : à
62 ans, vous donnez une nue-propriété taxée sur 60 % de la valeur du bien, et au
décès le nu-propriétaire récupère la pleine propriété sans droit supplémentaire."""

RESERVE = """| Héritiers réservataires | Réserve héréditaire | Quotité disponible |
|---|---|---|
| 1 enfant | 1/2 | 1/2 |
| 2 enfants | 2/3 | 1/3 |
| 3 enfants et plus | 3/4 | 1/4 |
| Conjoint, en l'absence de descendant | 1/4 | 3/4 |

La **réserve** revient obligatoirement à ces héritiers : vous ne pouvez pas en
disposer. La **quotité disponible** est la part dont vous faites ce que vous
voulez. Une libéralité qui déborde sur la réserve est réduite, et les plus
récentes sont réduites les premières."""

DELAIS = """La **déclaration de succession** se dépose dans les **6 mois** suivant le décès.
En sont dispensés les héritiers en ligne directe, le conjoint et le partenaire de
PACS si l'actif brut est inférieur à 50 000 €, et les autres héritiers s'il est
inférieur à 3 000 €. Une **donation** se déclare par le formulaire 2735 ou en
ligne, même quand aucun droit n'est dû : c'est ce qui lui donne date certaine, et
donc ce qui fait courir le délai de 15 ans."""

LONG = {
 "### B.5 — Repères de transmission\n\n| Élément | Valeur indiquée |\n|---|---|\n| Abattement donation parent → enfant | 100 000 €, renouvelable tous les 15 ans |\n| Don familial de sommes d'argent | 31 865 €, sous conditions d'âge, cumulable |\n| Abattement donation grand-parent → petit-enfant | 31 865 € |\n| Transmission d'entreprise (régime de faveur sous conditions) | Abattement de 75 % sur la valeur des titres |\n| Seuil de l'IFI | 1 300 000 € de patrimoine immobilier net taxable |":
 f"""### B.5 — Abattements de transmission

{ABATTEMENTS}

### B.6 — Barème des droits en ligne directe

{BAREME_DIRECT}

### B.7 — Valeur de l'usufruit et de la nue-propriété

{USUFRUIT}

### B.8 — Délais et formalités

{DELAIS}

### B.9 — Autres repères de transmission

| Élément | Valeur indiquée |
|---|---|
| Transmission d'entreprise (régime de faveur sous conditions) | Abattement de 75 % sur la valeur des titres |
| Seuil de l'IFI | 1 300 000 € de patrimoine immobilier net taxable |""",
 "### B.6 — Repères immobiliers": "### B.10 — Repères immobiliers",
}

COURT = {
 "| Élément | Valeur indiquée |\n|---|---|\n| Donation parent → enfant | 100 000 €, renouvelable tous les 15 ans |\n| Don familial de sommes d'argent | 31 865 €, sous conditions, cumulable |\n| Donation grand-parent → petit-enfant | 31 865 € |\n| Transmission d'entreprise (sous conditions) | Abattement de 75 % |\n| Seuil de l'IFI | 1 300 000 € de patrimoine immobilier net |":
 f"""**Abattements**

{ABATTEMENTS}

**Barème des droits en ligne directe**

{BAREME_DIRECT}

**Valeur de l'usufruit selon l'âge**

{USUFRUIT}

**Délais**

{DELAIS}

**Autres repères**

| Élément | Valeur indiquée |
|---|---|
| Transmission d'entreprise (sous conditions) | Abattement de 75 % |
| Seuil de l'IFI | 1 300 000 € de patrimoine immobilier net |""",
}

for f, reps in (("content/07-annexes.md", LONG), ("content-court/07-annexes.md", COURT)):
    p = pathlib.Path(f); t = p.read_text(encoding="utf-8")
    for old, new in reps.items():
        if old not in t: sys.exit(f"INTROUVABLE dans {f} :\n{old[:90]}")
        t = t.replace(old, new, 1)
    p.write_text(t, encoding="utf-8"); print(f"{f} : annexe enrichie")

# Chapitre 29 : la réserve héréditaire, qui manquait
ANCRE = "**La donation en ligne directe.**"
BLOC = f"""### Ce dont vous pouvez disposer, et ce qui ne vous appartient plus

Avant tout montage, une limite : la loi réserve une part de votre patrimoine à
vos enfants, et à défaut à votre conjoint.

{RESERVE}

{ANCRE}"""
for f in ("content/05-optimiser.md", "content-court/05-optimiser.md"):
    p = pathlib.Path(f); t = p.read_text(encoding="utf-8")
    if ANCRE not in t: sys.exit(f"ancre introuvable dans {f}")
    t = t.replace(ANCRE, BLOC, 1)
    p.write_text(t, encoding="utf-8"); print(f"{f} : réserve héréditaire ajoutée")
