# -*- coding: utf-8 -*-
"""Assemble le dossier de livraison au client, et son archive.

Le nombre de pages et le LISEZ-MOI sont dérivés des fichiers construits, pas
retapés : le dossier ne peut pas annoncer une pagination que le PDF dément.
"""
import pathlib, shutil, subprocess, pypdf

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIV, ZIP = ROOT / "livraison", ROOT / "Argent-Maitrise-pack.zip"
pages = len(pypdf.PdfReader(ROOT / "Argent-Maitrise-essentiel.pdf").pages)

FICHIERS = [
 ("Argent-Maitrise-essentiel.pdf",            f"1 - Guide - Argent Maitrise ({pages} pages).pdf"),
 ("Argent-Maitrise-mobile.pdf",               "2 - Guide - format telephone.pdf"),
 ("classeur/Argent-Maitrise-classeur.xlsx",   "3 - Classeur de calcul.xlsx"),
 ("web/argent-maitrise.html",                 "4 - Version web interactive.html"),
 ("web/simulateurs.html",                     "5 - Les cinq simulateurs.html"),
]

LISEZMOI = f"""ARGENT MAITRISE
Merci pour votre achat. Voici ce que contient ce dossier.


1 - GUIDE - ARGENT MAITRISE ({pages} PAGES).pdf
Le guide complet : 32 chapitres, 5 annexes, sommaire cliquable.
Mis en page pour la lecture a l'ecran comme pour l'impression.

2 - GUIDE - FORMAT TELEPHONE.pdf
Le meme texte, en pages au format d'un ecran de telephone.
Grands caracteres, aucun zoom necessaire.

3 - CLASSEUR DE CALCUL.xlsx
Sept feuilles, formules deja ecrites : entrees et sorties, bilan
patrimonial, suivi trimestriel, allocation, cash-flow locatif,
plan 90 jours. Les cellules en bleu sur fond creme sont les seules
a remplir, le reste se calcule.
S'ouvre avec Excel, LibreOffice ou Google Sheets.
Commencez par l'onglet "Mode d'emploi".

4 - VERSION WEB INTERACTIVE.html
Le texte integral, plus long que le PDF, avec les cinq simulateurs
et les checklists cochables.
Double-cliquez sur le fichier : il s'ouvre dans votre navigateur.
Aucune installation, aucun compte, aucune connexion requise.

5 - LES CINQ SIMULATEURS.html
Les memes calculateurs, rassembles sur une seule page, si vous
voulez juste faire vos calculs sans relire le guide.
Double-cliquez egalement.


PAR OU COMMENCER

Le chapitre 1 et l'onglet 1 du classeur, ensemble, avec vos trois
derniers releves bancaires sous les yeux. Comptez une heure.
Tout le reste du guide depend du chiffre que vous allez obtenir.


UNE QUESTION, UN PROBLEME DE FICHIER

epargnemalin.contact@gmail.com


AVERTISSEMENT

Document pedagogique et informatif. Ne constitue ni un conseil en
investissement personnalise, ni un conseil fiscal ou juridique
adapte a une situation individuelle. Tout investissement en actifs
non garantis comporte un risque de perte en capital. Les taux,
plafonds et baremes cites sont susceptibles de modification :
verifiez-les a leur source officielle avant toute decision.
"""

if LIV.exists(): shutil.rmtree(LIV)
LIV.mkdir()
for src, dst in FICHIERS:
    s = ROOT / src
    assert s.exists(), f"manquant : {src}"
    shutil.copy2(s, LIV / dst)
(LIV / "LISEZ-MOI.txt").write_text(LISEZMOI, encoding="utf-8")

ZIP.unlink(missing_ok=True)
subprocess.run(["zip", "-q", "-r", str(ZIP), "."], cwd=LIV, check=True)
total = sum(f.stat().st_size for f in LIV.iterdir())
print(f"livraison : {len(FICHIERS)+1} fichiers, {total//1024} Ko — guide a {pages} pages")
print(f"archive   : {ZIP.name}, {ZIP.stat().st_size//1024} Ko")
