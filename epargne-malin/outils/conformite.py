#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Passe la check-list du brief § 19 sur les pages construites.

    python3 outils/conformite.py

Ne remplace pas la relecture de conformité par un juriste : vérifie ce qui est
mécaniquement vérifiable, et dit lesquelles des cases restent à cocher à la main.
"""
import pathlib
import re
import sys
import unicodedata

RACINE = pathlib.Path(__file__).resolve().parent.parent
PAGES = sorted(p for p in RACINE.glob("*.html"))
CSS = (RACINE / "assets/css/site.css").read_text(encoding="utf-8")
VENTE = ["index.html", "variante-b.html"]

ok, ko, manuel = [], [], []


def texte(p):
    """Texte visible d'une page : balises, scripts et commentaires retirés."""
    h = p.read_text(encoding="utf-8")
    h = re.sub(r"<!--.*?-->", " ", h, flags=re.S)
    h = re.sub(r"<(script|style)\b.*?</\1>", " ", h, flags=re.S | re.I)
    h = re.sub(r"<[^>]+>", " ", h)
    h = (h.replace("&nbsp;", " ").replace(" ", " ").replace("&amp;", "&")
          .replace("&lt;", "<").replace("&gt;", ">").replace("&#8217;", "'"))
    return re.sub(r"\s+", " ", h)


TOUT = {p.name: texte(p) for p in PAGES}
BRUT = {p.name: p.read_text(encoding="utf-8") for p in PAGES}


def sans_accents(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def verifier(titre, fautifs):
    (ok if not fautifs else ko).append((titre, fautifs))


# 1 — témoignages, avis, compteurs, urgence
motifs = {
    r"\btémoignage": "témoignage",
    r"\bavis client": "avis client",
    r"\b\d[\d\s]*(?:lecteurs|clients|acheteurs|ventes|personnes ont)": "compteur",
    r"plus que \d": "rareté artificielle",
    r"offre valable": "urgence",
    r"\bil (?:ne )?reste \d": "rareté artificielle",
    r"★|⭐|\b\d[,.]\d\s*/\s*5\b": "notation",
}
f = [f"{n} : « {m} »" for n, t in TOUT.items() for m, _ in motifs.items() if re.search(m, t, re.I)]
verifier("Aucun témoignage, avis, compteur, urgence", f)

# 2 — promesses de gain, titres non détenus
motifs2 = [r"revenus passifs", r"liberté financière", r"deviens riche", r"gagne[rz]? \d",
           r"\bexpert en finance", r"professionnel de la finance"]
f = [f"{n} : « {m} »" for n, t in TOUT.items() for m in motifs2 if re.search(m, t, re.I)]
# « conseiller financier » n'est admis qu'en négation
for n, t in TOUT.items():
    for m in re.finditer(r"conseiller (?:en investissements? )?financiers?|conseiller en investissements", t, re.I):
        avant = t[max(0, m.start() - 70):m.start()].lower()
        if not re.search(r"\b(?:pas|ni|aucun|n'est|n'exerce|non)\b", avant):
            f.append(f"{n} : « {m.group(0)} » hors négation → …{t[max(0,m.start()-60):m.end()+10]}…")
verifier("Aucune promesse de gain, aucun « expert » ni « conseiller »", f)

# 3 — produits financiers nommés, prix de concurrent
marques = ["boursorama", "fortuneo", "revolut", "n26", "trade republic", "degiro", "etoro",
           "bnp", "société générale", "crédit agricole", "lcl", "caisse d'épargne", "linxea",
           "yomoni", "nalo", "amundi", "lyxor", "ishares", "vanguard", "blackrock", "msci world",
           "s&p 500", "cac 40", "bitcoin", "etf "]
f = [f"{n} : « {m} »" for n, t in TOUT.items() for m in marques if m in sans_accents(t).lower()]
f += [f"{n} : « au lieu de … »" for n, t in TOUT.items() if re.search(r"au lieu de \d", t, re.I)]
verifier("Aucun produit financier nommé, aucun prix de concurrent", f)

# 4 — chiffres réglementaires
f = []
for n, t in TOUT.items():
    for m in re.finditer(r"\d+(?:,\d+)?\s*%", t):
        f.append(f"{n} : « {m.group(0)} »")
    for m in re.finditer(r"(?:taux|plafond)\s+(?:de\s+)?\d", t, re.I):
        f.append(f"{n} : « {m.group(0)} »")
verifier("Aucun chiffre réglementaire (taux, plafond, pourcentage)", f)

def regles_css():
    """Rend (sélecteur, corps) pour chaque règle de la feuille de style."""
    sans_commentaire = re.sub(r"/\*.*?\*/", " ", CSS, flags=re.S)
    sans_media = re.sub(r"@media[^{]*\{", " ", sans_commentaire)
    return re.findall(r"([^{}@]+)\{([^{}]*)\}", sans_media)


# 5 — l'or n'est jamais du texte sur fond clair
# Un fond sombre est posé soit par la règle elle-même, soit par le contexte
# dans lequel vit le sélecteur.
CONTEXTES_SOMBRES = (".fond-sombre", ".pied", ".evitement", '.etapes li[aria-current="step"]')
f = []
for sel, corps in regles_css():
    if not re.search(r"color:\s*var\(--or\)", corps):
        continue
    sur_fond_sombre = re.search(r"background[^;]*(--noir-piece|--brun-piece)", corps)
    dans_zone_sombre = any(x in sel for x in CONTEXTES_SOMBRES)
    if not (sur_fond_sombre or dans_zone_sombre):
        f.append(f"{sel.strip()} — fond clair non exclu")
verifier("`--or` n'est jamais une couleur de texte sur fond clair", f)

# 6 — terracotta en texte : seulement à 24 px et plus (1,5 rem à 16 px de racine)
f = []
for sel, corps in regles_css():
    if not re.search(r"color:\s*var\(--terracotta\)(?!-)", corps):
        continue
    taille = re.search(r"font-size:\s*(?:clamp\(\s*([\d.]+)rem|([\d.]+)rem)", corps)
    mini = float(taille.group(1) or taille.group(2)) if taille else None
    if mini is None and sel.strip() in ("h2",):
        mini = None
    if mini is None:
        f.append(f"{sel.strip()} — taille minimale non déterminable, à vérifier à la main")
    elif mini * 16 < 24:
        f.append(f"{sel.strip()} — descend à {mini * 16:.1f} px, sous le seuil de 24 px")
verifier("`--terracotta` en texte seulement à 24 px et plus", f)

# 7 — « 14 jours » : même nombre partout
f = []
for n in ("index.html", "cgv.html", "remboursement.html", "commande.html"):
    nombres = set(re.findall(r"(\d+)\s*jours\b", TOUT[n]))
    hors = nombres - {"14", "30"}     # 30 jours : délai de livraison maximal des CGV § 7
    if hors:
        f.append(f"{n} : délais trouvés {sorted(nombres)}")
verifier("« 14 jours » est le même nombre partout", f)

# 8 — case de renoncement
c = BRUT["commande.html"]
f = []
if 'id="renoncement"' not in c:
    f.append("case absente")
m = re.search(r'<input[^>]*id="renoncement"[^>]*>', c)
if m and "checked" in m.group(0):
    f.append("la case est pré-cochée")
if m and "required" not in m.group(0):
    f.append("la case n'est pas obligatoire")
if "je perds de ce fait mon droit de rétractation de 14" not in TOUT["commande.html"].lower():
    f.append("texte de renoncement incomplet")
if re.search(r"<details[^>]*>(?:(?!</details>).)*renoncement", c, re.S | re.I):
    f.append("le texte est replié dans un accordéon")
if re.search(r"id=\"renoncement\"[^>]*>.{0,400}?j'accepte les (?:CGV|conditions)", c, re.S | re.I):
    f.append("le renoncement est fusionné avec une acceptation des CGV")
verifier("Case de renoncement : présente, non pré-cochée, obligatoire, lisible sans déplier", f)

# 9 — libellé du bouton final
f = [] if re.search(r"Commande avec obligation de paiement", TOUT["commande.html"]) else \
    ["mention absente du bouton final"]
verifier("Le bouton final porte « Commande avec obligation de paiement »", f)

# 10 — trois étapes, dans l'ordre
pos = [TOUT["commande.html"].find(x) for x in
       ("1. Ce que tu commandes", "2. Vérifie et modifie", "3. Confirmation")]
f = [] if all(p > -1 for p in pos) and pos == sorted(pos) else [f"positions {pos}"]
verifier("Les trois étapes de commande sont là, dans l'ordre", f)

# 11 — avertissement § 2 en entier
PHRASE = ("Contenu éducatif, pas un conseil en investissement. Épargne Malin explique des "
          "méthodes de budget et décrit des catégories de placements réglementées. Aucun "
          "produit, fonds, banque ou courtier n'est recommandé ni nommé. Rien ici ne constitue "
          "un conseil adapté à une situation personnelle. Investir expose à un risque de perte "
          "en capital et aucun rendement n'est garanti. Les chiffres réglementaires cités sont "
          "datés et changent : vérifie-les avant de décider.")
f = [n for n, t in TOUT.items() if PHRASE not in t]
verifier("L'avertissement § 2, mot pour mot, est en pied de chaque page", f)

# juste au-dessus de chaque bouton d'achat
DEBUT = "Contenu éducatif, pas un conseil en investissement"
f = []
for n in VENTE + ["commande.html"]:
    h = BRUT[n]
    fin_premier_ecran = h.find("</section>")
    for m in re.finditer(r'(?:href="commande\.html"|type="submit")', h):
        if n in VENTE and m.start() < fin_premier_ecran:
            # premier écran : l'avertissement se lit SOUS les boutons
            aval = h[m.end():m.end() + 2600]
            if DEBUT not in aval:
                f.append(f"{n} : bouton du premier écran sans l'avertissement en dessous")
        else:
            amont = h[max(0, m.start() - 2800):m.start()]
            if DEBUT not in amont:
                f.append(f"{n} : bouton d'achat sans l'avertissement juste au-dessus")
verifier("L'avertissement encadre chaque bouton d'achat "
         "(sous ceux du premier écran, au-dessus des autres)", f)

# 12 — aucun bandeau cookies, aucun appel tiers
f = [n for n, h in BRUT.items()
     if re.search(r"cookie[- ]?(?:banner|bandeau|consent)", h, re.I)
     or re.search(r'src="https?://', h) or re.search(r'href="https?://(?!www\.cnil)', h)]
verifier("Aucun bandeau cookies, aucun script ni police chargés depuis un tiers", f)

# 13 — mouvement réduit
f = [] if "prefers-reduced-motion: reduce" in CSS else ["bloc absent de la feuille de style"]
verifier("`prefers-reduced-motion` est respecté", f)

# 14 — lang et h1 unique
f = [n for n, h in BRUT.items() if '<html lang="fr">' not in h or h.count("<h1") != 1]
verifier("`lang=\"fr\"` et un seul `<h1>` par page", f)

# 15 — formats des outils
f = [f"{n} : « {m} »" for n, t in TOUT.items()
     for m in ("PDF à champs", "tableur d'audit", "PDF à formulaire", "PDF formulaire")
     if m.lower() in t.lower()]
verifier("Aucune mention de « PDF à champs », de formulaire ou de tableur d'audit", f)

# 16 — pas de conformité d'accessibilité revendiquée
f = [f"{n} : « {m} »" for n, t in TOUT.items()
     for m in ("conforme RGAA", "conforme WCAG", "site accessible", "accessibilité conforme",
               "certifié accessible")
     if m.lower() in t.lower()]
verifier("Aucune conformité d'accessibilité revendiquée", f)

# 17 — aucun renvoi vers un service ou un organisme ajouté
f = []
for n, t in TOUT.items():
    if n in ("mentions-legales.html", "cgv.html", "confidentialite.html", "remboursement.html"):
        continue   # médiateur et CNIL y sont obligatoires
    for m in ("banque de france", "cnil", "surendettement", "assistante sociale",
              "crésus", "点"):
        if m in sans_accents(t).lower():
            f.append(f"{n} : « {m} »")
verifier("Aucun renvoi vers un service ou un organisme hors pages légales", f)

# 18 — texte courant ≥ 17 px, interligne 1,62
f = []
if not re.search(r"body\s*\{[^}]*font-size:\s*17px", CSS, re.S):
    f.append("texte courant mobile ≠ 17 px")
if not re.search(r"line-height:\s*1\.62", CSS):
    f.append("interligne ≠ 1,62")
verifier("Texte courant : 17 px sur mobile, 18 px au-delà, interligne 1,62", f)

# ------------------------------------------------------------- à compléter --
marqueurs = {}
for n, h in BRUT.items():
    for m in re.findall(r'<span class="a-completer">\[(.*?)\]</span>', h, re.S):
        m = re.sub(r"<[^>]+>", "", m).replace("&nbsp;", " ").replace(" ", " ")
        m = re.sub(r"\s+", " ", m).strip()
        marqueurs.setdefault(m, set()).add(n)

manuel = [
    "Relecture juridique des six textes par un juriste ou la chambre compétente",
    "Choix de l'outil de mesure d'audience, et démonstration qu'il remplit TOUTES "
    "les conditions d'exemption du § 14",
    "Licence des trois polices à relever sur Google Fonts avant tout auto-hébergement",
    "Aller-retour réel sur Stripe Checkout en mode test, avec une clé sk_test_",
    "Vérification que les visuels fournis sont des représentations fidèles du produit livré "
    "(exigence des CGV § 3.1)",
]

# ------------------------------------------------------------------ sortie --
print("## Check-list du brief § 19\n")
for t, _ in ok:
    print(f"- [x] {t}")
for t, f in ko:
    print(f"- [ ] **{t}**")
    for x in sorted(set(f))[:8]:
        print(f"      - {x}")

print(f"\n{len(ok)} cases cochées mécaniquement, {len(ko)} en échec.\n")

print("## Marqueurs `[À COMPLÉTER]` restants\n")
print(f"{len(marqueurs)} marqueurs distincts, "
      f"{sum(len(v) for v in marqueurs.values())} occurrences.\n")
print("| Information attendue | Pages |")
print("|---|---|")
for m in sorted(marqueurs):
    print(f"| {m} | {', '.join(sorted(marqueurs[m]))} |")

print("\n## Ce qui ne peut pas être vérifié par un script\n")
for m in manuel:
    print(f"- [ ] {m}")

sys.exit(1 if ko else 0)
