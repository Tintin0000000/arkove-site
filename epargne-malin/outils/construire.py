#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Assemble les pages du site Épargne Malin.

    python3 outils/construire.py

Lit les fragments de source/ et écrit les fichiers HTML à la racine du site.
Le but est qu'un élément imposé — l'avertissement § 2, le pied de page, les
six liens légaux — n'existe qu'à un seul endroit et soit donc rigoureusement
identique sur les onze pages.
"""
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
SOURCE = RACINE / "source"

NBSP = " "  # espace insécable

# ---------------------------------------------------------------------------
# Avertissement § 2 — formulation imposée (brief § 13).
# Version longue, la seule admise sur le site. Ne jamais la raccourcir,
# ne jamais la reformuler.
# ---------------------------------------------------------------------------
AVERTISSEMENT = (
    "<p><strong>Contenu éducatif, pas un conseil en investissement.</strong> "
    "Épargne Malin explique des méthodes de budget et décrit des catégories de "
    "placements réglementées. Aucun produit, fonds, banque ou courtier n'est "
    "recommandé ni nommé. Rien ici ne constitue un conseil adapté à une situation "
    "personnelle. Investir expose à un risque de perte en capital et aucun rendement "
    "n'est garanti. Les chiffres réglementaires cités sont datés et changent"
    + NBSP + ": vérifie-les avant de décider.</p>"
)


def avertissement(classe=""):
    cl = ("avertissement " + classe).strip()
    return (
        f'<div class="{cl}" role="note" aria-label="Avertissement">\n'
        f"      {AVERTISSEMENT}\n"
        f"    </div>"
    )


def ac(texte):
    """Marqueur [À COMPLÉTER] visible. Jamais deviné, jamais rempli au hasard."""
    return f'<span class="a-completer">[À COMPLÉTER{texte}]</span>'


LIENS_LEGAUX = [
    ("mentions-legales.html", "Mentions légales"),
    ("cgv.html", "Conditions générales de vente"),
    ("remboursement.html", "Politique de remboursement"),
    ("confidentialite.html", "Politique de confidentialité"),
    ("cookies.html", "Cookies et traceurs"),
    ("avertissement.html", "Avertissement"),
]

# ---------------------------------------------------------------------------

ENTETE = """<header class="entete">
    <div class="enveloppe">
      <a class="marque" href="index.html">
        <img src="assets/img/logo-256.webp" width="34" height="34" alt="" loading="eager" decoding="async">
        <span>Épargne Malin</span>
      </a>
      <nav aria-label="Navigation principale">
        <a href="index.html#le-livre">Le livre</a>
      </nav>
    </div>
  </header>"""


def pied():
    liens = "\n".join(
        f'            <li><a href="{h}">{t}</a></li>' for h, t in LIENS_LEGAUX
    )
    return f"""<footer class="pied">
    <div class="enveloppe">
      <div class="pied-grille">
        <div>
          <div class="pied-marque">
            <img src="assets/img/logo-256.webp" width="42" height="42" alt="" loading="lazy" decoding="async">
            <span>Épargne Malin</span>
          </div>
          <p class="petit">Des contenus pédagogiques sur le budget et l'épargne,
             édités par un entrepreneur individuel. Pas de conseil, pas de produit à vendre.</p>
          <p class="petit">Contact{NBSP}: {ac(" : adresse e-mail")}</p>
        </div>
        <div>
          <h2>Informations légales</h2>
          <ul>
{liens}
          </ul>
        </div>
        <div>
          <h2>Médiation de la consommation</h2>
          <p class="petit">En cas de litige non résolu, vous pouvez recourir gratuitement
             à un médiateur de la consommation.</p>
          <p class="petit">Médiateur{NBSP}: {ac("")}<br>
             Adresse{NBSP}: {ac("")}<br>
             Site{NBSP}: {ac("")}</p>
        </div>
      </div>
      <div class="pied-bas">
        {avertissement()}
        <p class="petit" style="margin-top:20px">© {ac(" : année")} Épargne Malin —
           {ac(" : nom et prénom")}, entrepreneur individuel.</p>
      </div>
    </div>
  </footer>"""


GABARIT = """<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre}</title>
<meta name="description" content="{description}">
<meta name="robots" content="{robots}">
<link rel="icon" href="assets/img/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="stylesheet" href="assets/css/site.css">
<script src="assets/js/tete.js"></script>
</head>
<body{attributs_body}>
  <a class="evitement" href="#contenu">Aller au contenu</a>
  {entete}

  <main id="contenu">
{corps}
  </main>

  {pied}
  <script src="assets/js/site.js" defer></script>
</body>
</html>
"""

PAGES = {
    "index.html": dict(
        titre="Plaisir planifié — gère ton argent sans te priver | Épargne Malin",
        description=(
            "Plaisir planifié : la méthode des enveloppes adaptée à la France. "
            "Le livre numérique et ses 7 outils, 14,90 €, téléchargement immédiat."
        ),
        attributs_body=' data-suivi-defilement',
    ),
    "variante-b.html": dict(
        titre="Plaisir planifié — variante B du premier écran | Épargne Malin",
        description="Variante B du premier écran, pour arbitrage.",
        robots="noindex, nofollow",
        attributs_body=' data-suivi-defilement',
    ),
    "extrait.html": dict(
        titre="Le chapitre 3 en entier, gratuitement | Épargne Malin",
        description=(
            "Les abonnements que tu paies sans le savoir : le chapitre 3 de "
            "Plaisir planifié, en entier et gratuitement."
        ),
    ),
    "merci.html": dict(
        titre="C'est envoyé | Épargne Malin",
        description="Confirmation d'inscription.",
        robots="noindex, nofollow",
    ),
    "commande.html": dict(
        titre="Commander Plaisir planifié — 14,90 € | Épargne Malin",
        description="Récapitulatif de commande et paiement sécurisé par Stripe.",
        robots="noindex, nofollow",
    ),
    "telechargement.html": dict(
        titre="Tes fichiers | Épargne Malin",
        description="Liens de téléchargement du livre et des outils.",
        robots="noindex, nofollow",
        attributs_body=' data-evt-charge="achat_confirme"',
    ),
    "mentions-legales.html": dict(titre="Mentions légales | Épargne Malin",
                                  description="Mentions légales du site Épargne Malin."),
    "cgv.html": dict(titre="Conditions générales de vente | Épargne Malin",
                     description="Conditions générales de vente d'Épargne Malin."),
    "remboursement.html": dict(titre="Politique de remboursement | Épargne Malin",
                               description="Garantie commerciale 14 jours et politique de remboursement."),
    "confidentialite.html": dict(titre="Politique de confidentialité | Épargne Malin",
                                 description="Traitement des données personnelles."),
    "cookies.html": dict(titre="Cookies et traceurs | Épargne Malin",
                         description="Ce site ne dépose aucun cookie soumis à consentement."),
    "avertissement.html": dict(titre="Avertissement | Épargne Malin",
                               description="Contenu éducatif, pas un conseil en investissement."),
}


def main():
    ecrites = []
    for nom, meta in PAGES.items():
        if nom == "variante-b.html":
            # Variante B : seul le premier écran change. Le reste de la page de
            # vente est repris de source/index.html, pour qu'il n'y ait jamais
            # deux versions du corps à maintenir.
            tout = (SOURCE / "index.html").read_text(encoding="utf-8")
            marque = "    <!-- ============================================ 10.2"
            if marque not in tout:
                raise SystemExit("repère 10.2 introuvable dans source/index.html")
            suite = tout[tout.index(marque):]
            corps = (SOURCE / "_hero-b.html").read_text(encoding="utf-8").rstrip("\n") + "\n\n" + suite.rstrip("\n")
        else:
            fragment = SOURCE / nom
            if not fragment.exists():
                raise SystemExit(f"fragment manquant : {fragment}")
            corps = fragment.read_text(encoding="utf-8").rstrip("\n")
        # substitutions disponibles dans les fragments
        corps = corps.replace("{{AVERTISSEMENT}}", avertissement())
        corps = corps.replace("{{AVERTISSEMENT_SOMBRE}}", avertissement())
        html = GABARIT.format(
            titre=meta["titre"],
            description=meta["description"],
            robots=meta.get("robots", "index, follow"),
            attributs_body=meta.get("attributs_body", ""),
            entete=ENTETE,
            corps=corps,
            pied=pied(),
        )
        (RACINE / nom).write_text(html, encoding="utf-8")
        ecrites.append(nom)

    # Contrôles de cohérence, exécutés à chaque construction.
    verifier(ecrites)
    print(f"{len(ecrites)} pages écrites.")
    for n in ecrites:
        print("  ", n)


INTERDITS = [
    (r"PDF à champs", "format de fiche inexistant"),
    (r"tableur d'audit", "outil inexistant"),
    (r"conforme (RGAA|WCAG)", "conformité d'accessibilité revendiquée"),
    (r"site accessible", "conformité d'accessibilité revendiquée"),
    (r"au lieu de \d", "ancrage comparatif"),
    (r"revenus passifs", "promesse de gain"),
    (r"liberté financière", "promesse de gain"),
    (r"conseiller financier(?! )", None),  # toléré seulement en négation, vérifié à la main
]


def verifier(noms):
    """Garde-fous mécaniques. Ne remplace pas la relecture de conformité."""
    alertes = []
    for nom in noms:
        texte = (RACINE / nom).read_text(encoding="utf-8")
        for motif, raison in INTERDITS:
            if raison and re.search(motif, texte, re.I):
                alertes.append(f"{nom} : « {motif} » — {raison}")
        # un seul h1 par page
        if texte.count("<h1") != 1:
            alertes.append(f"{nom} : {texte.count('<h1')} <h1> (il en faut exactement 1)")
        # l'avertissement doit être présent
        if "Contenu éducatif, pas un conseil en investissement" not in texte:
            alertes.append(f"{nom} : avertissement § 2 absent")
        # aucun appel à un domaine tiers
        for domaine in ("fonts.googleapis.com", "fonts.gstatic.com", "googletagmanager",
                        "google-analytics", "facebook.net", "connect.facebook"):
            if domaine in texte:
                alertes.append(f"{nom} : appel au domaine tiers {domaine}")
    if alertes:
        print("\n⚠️  CONTRÔLES EN ÉCHEC :")
        for a in alertes:
            print("   -", a)
        raise SystemExit(1)
    print("Contrôles mécaniques : OK")


if __name__ == "__main__":
    main()
