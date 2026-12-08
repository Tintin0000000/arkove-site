#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Calcule le contraste de chaque couple de couleurs réellement employé.

    python3 outils/contrastes.py

Les ratios sont calculés selon la formule de luminance relative WCAG 2.1,
pas estimés. Sortie en Markdown, pour LIVRAISON.md.
"""

P = {
    "creme": "#FBF6EE", "creme-ombre": "#F4EDE1", "blanc": "#FFFFFF",
    "noir-piece": "#0D0C0A", "brun-piece": "#1F1B15",
    "encre": "#2B2A28", "encre-douce": "#5A564F",
    "or": "#E0B265", "or-sombre": "#7F653A",
    "terracotta": "#C8643B", "terracotta-texte": "#A45230",
    "sauge": "#8FA98B", "sauge-texte": "#647661", "sauge-pale": "#EEF2ED",
    "ocre": "#E0A84A", "ocre-texte": "#8D6A2F",
    "rose": "#EBC6B5", "rose-pale": "#FBF0EA",
    # teintes locales du site
    "ambre-fond": "#FBE9C8", "ambre-texte": "#6B4F1F",
    "terracotta-survol": "#984C2D", "lien-survol": "#8F4729",
    "pied-texte": "#CFC7B8", "pied-fort": "#E8E0D2", "pied-note": "#C3BBAD",
    "bord-champ": "#8E8980",
    "sombre-texte": "#E4DCCE", "sombre-titre": "#F3EDE2", "sombre-note": "#D8D0C2",
}


def lum(hexa):
    r, g, b = (int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5))
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


# (texte, fond, où, seuil exigé)
# seuil 4.5 : texte courant — seuil 3.0 : texte ≥ 24 px ou gras ≥ 18,66 px,
# et éléments non textuels (filets, bordures, icônes).
COUPLES = [
    ("encre", "creme", "Texte courant, page", 4.5),
    ("encre", "creme-ombre", "Texte courant, sections alternées", 4.5),
    ("encre", "blanc", "Texte dans les cartes", 4.5),
    ("encre-douce", "creme", "Légendes, notes, avertissement", 4.5),
    ("encre-douce", "creme-ombre", "Légendes en section alternée", 4.5),
    ("encre-douce", "blanc", "Notes dans les cartes", 4.5),
    ("encre", "sauge-pale", "Texte des encadrés « exemple »", 4.5),
    ("encre", "rose-pale", "Texte des encadrés doux", 4.5),
    ("or-sombre", "creme", "Sur-titres, numéros, chevrons", 4.5),
    ("or-sombre", "blanc", "Sur-titres dans les cartes", 4.5),
    ("or-sombre", "creme-ombre", "Sur-titres en section alternée", 4.5),
    ("or-sombre", "sauge-pale", "Sur-titres dans les encadrés sauge", 4.5),
    ("or-sombre", "ambre-fond", "Sur-titres près d'un [À COMPLÉTER]", 4.5),
    ("terracotta-texte", "creme", "Liens et texte accentué", 4.5),
    ("terracotta-texte", "blanc", "Liens dans les cartes", 4.5),
    ("terracotta-texte", "creme-ombre", "Liens en section alternée", 4.5),
    ("terracotta-texte", "sauge-pale", "Liens dans les encadrés sauge", 4.5),
    ("terracotta-texte", "rose-pale", "Liens dans les encadrés doux", 4.5),
    ("terracotta-texte", "ambre-fond", "Liens près d'un [À COMPLÉTER]", 4.5),
    ("lien-survol", "creme", "Lien survolé", 4.5),
    ("encre", "sauge-pale", "Titre du bloc garantie", 4.5),
    ("ambre-texte", "ambre-fond", "Marqueur [À COMPLÉTER]", 4.5),
    ("blanc", "terracotta-texte", "BOUTON D'ACHAT — libellé sur fond", 4.5),
    ("blanc", "terracotta-survol", "Bouton d'achat survolé", 4.5),
    ("terracotta", "creme", "Titres h2 (≥ 24 px)", 3.0),
    ("terracotta", "blanc", "Prix 14,90 € (≥ 40 px)", 3.0),
    ("or", "noir-piece", "Titres et prix des sections sombres", 4.5),
    ("or", "brun-piece", "Idem, bas du dégradé sombre", 4.5),
    ("sombre-texte", "noir-piece", "Texte courant, sections sombres", 4.5),
    ("sombre-texte", "brun-piece", "Idem, bas du dégradé", 4.5),
    ("sombre-titre", "brun-piece", "Nom de marque, pied de page", 4.5),
    ("sombre-note", "noir-piece", "Avertissement sur fond sombre", 4.5),
    ("pied-texte", "noir-piece", "Texte du pied de page", 4.5),
    ("pied-fort", "noir-piece", "Liens du pied de page", 4.5),
    ("pied-note", "noir-piece", "Avertissement du pied de page", 4.5),
    ("sauge-texte", "creme", "Icônes au trait porteuses de sens", 3.0),
    # Schéma des quatre enveloppes (fourni par Quentin), posé à même le fond
    # sombre. Les libellés descendent à ~12 px sur téléphone : seuil 4,5 partout,
    # jamais le seuil « grand texte ». Les quatre aplats portent le sens du
    # schéma — WCAG 1.4.11 leur demande 3:1 contre le fond. Sur un fond crème,
    # trois des quatre tombaient sous ce seuil : le dessin appelle le fond sombre.
    ("encre", "sauge", "Schéma — libellé « Quotidien »", 4.5),
    ("noir-piece", "terracotta", "Schéma — libellé « Plaisir » (corrigé)", 4.5),
    ("encre", "ocre", "Schéma — libellé « Projets »", 4.5),
    ("sombre-texte", "noir-piece", "Schéma — « imprévus » et prose en HTML", 4.5),
    ("sombre-texte", "noir-piece", "Schéma — trait du cadre (corrigé)", 3.0),
    ("sauge", "noir-piece", "Schéma — aplat de l'enveloppe quotidien", 3.0),
    ("terracotta", "noir-piece", "Schéma — aplat de l'enveloppe plaisir", 3.0),
    ("ocre", "noir-piece", "Schéma — aplat de l'enveloppe projets", 3.0),
    ("rose", "noir-piece", "Schéma — aplat de l'enveloppe imprévus", 3.0),
    ("bord-champ", "creme", "Bordure des champs et des cases à cocher", 3.0),
    ("bord-champ", "blanc", "Idem, sur fond de carte", 3.0),
    ("or-sombre", "creme", "Contour de focus au clavier", 3.0),
    # Purement décoratifs : WCAG 1.4.11 exclut la décoration de son champ.
    # Aucune information du site ne dépend de leur perception.
    ("or", "creme", "Pointillé doré sous les titres", None),
    ("sauge", "creme", "Filet gauche des encadrés", None),
    ("ocre", "creme", "Filet ocre", None),
    ("or", "noir-piece", "Cercle des puces numérotées", None),
]


def main():
    print("| Texte / élément | Fond | Emploi | Ratio | Seuil | Verdict |")
    print("|---|---|---|---:|---:|---|")
    echecs = 0
    for t, f, ou, seuil in COUPLES:
        r = ratio(P[t], P[f])
        if seuil is None:
            print(f"| `--{t}` {P[t]} | `--{f}` {P[f]} | {ou} | "
                  f"{r:.2f}:1 | — | décoratif, hors champ |")
            continue
        ok = r >= seuil
        echecs += not ok
        print(f"| `--{t}` {P[t]} | `--{f}` {P[f]} | {ou} | "
              f"**{r:.2f}:1** | {seuil:.1f} | {'✅' if ok else '❌'} |")

    print()
    print("Couples volontairement **absents** du site, parce qu'ils échouent :")
    for t, f, raison in [
        ("or", "creme", "1,82:1 — l'or n'est jamais du texte sur fond clair"),
        ("blanc", "terracotta", "3,93:1 — c'est pourquoi le fond du bouton est une teinte plus sombre"),
        ("rose", "creme", "aucune variante texte du rose n'existe"),
        ("sauge", "creme", "le texte sauge passe par --sauge-texte"),
        ("ocre", "creme", "le texte ocre passe par --ocre-texte"),
        ("sauge-texte", "sauge-pale", "4,31:1 — --sauge-texte vaut 4,53:1 sur crème, "
                                      "pas sur --sauge-pale : le titre du bloc garantie "
                                      "est donc en --encre"),
    ]:
        print(f"- `--{t}` sur `--{f}` : **{ratio(P[t], P[f]):.2f}:1** — {raison}")

    if echecs:
        raise SystemExit(f"\n{echecs} couple(s) sous le seuil.")
    print("\nTous les couples employés atteignent leur seuil.")


if __name__ == "__main__":
    main()
