# -*- coding: utf-8 -*-
"""Produit VOIX-VIDEOS.md : le texte à dire sur chaque vidéo, minuté sur
l'animation, avec contrôle que chaque réplique tient dans son créneau.

Les créneaux viennent des constantes d'animation de video/scene.html. Si la
timeline bouge là-bas, elle doit bouger ici.
"""
import json, pathlib, sys

# créneaux de scene.html : accroche, démonstration, règle
CRENEAUX = [("0:00 – 0:05", 4.8, "accroche"), ("0:05 – 0:16", 10.8, "démonstration"),
            ("0:16 – 0:20", 3.5, "règle")]
# la première vidéo est une scène écrite à la main, de 27 s et à la minuterie propre
CRENEAUX_01 = [("0:00 – 0:04", 4.0, "accroche"), ("0:04 – 0:21", 17.0, "démonstration"),
               ("0:21 – 0:27", 5.0, "règle")]
SCENE_01 = {"id": "01", "kick": "Le coût d'attendre"}
MOTS_SEC = 2.6          # débit posé en français
MARGE    = 0.95         # on ne remplit pas le créneau à ras bord

TEXTES = {
 "01": [
  "Attendre dix ans, ça coûte deux cent quatre-vingt-seize mille euros.",
  "Deux personnes versent trois cents euros par mois jusqu'à soixante-cinq ans, à six pour cent. La première commence à vingt-cinq ans, la seconde à trente-cinq. À l'arrivée, presque trois cent mille euros d'écart — pour trente-six mille euros versés en plus.",
  "Le temps perdu ne se rachète pas. C'est le seul paramètre irrattrapable."],
 "02-frais": [
  "Deux placements identiques. Le même marché, la même durée.",
  "Le premier prélève zéro virgule deux pour cent de frais, le second un virgule cinq. Au bout de trente ans, cinquante-six mille huit cents euros d'écart.",
  "Invisibles, les frais. Et ils coûtent des années."],
 "03-petit-montant": [
  "« Je n'ai pas assez pour investir. » La phrase numéro un.",
  "Cent soixante et un euros par mois, pendant vingt-cinq ans, à sept pour cent. Ça fait cent trente mille euros, dont quarante-huit mille versés par vous.",
  "Pas le montant. La durée."],
 "04-livret-a": [
  "Votre livret A vous fait perdre de l'argent. Je vous montre comment.",
  "Dix mille euros à un virgule sept pour cent pendant dix ans, avec deux pour cent d'inflation. Sur le papier vous gagnez. En pouvoir d'achat, vous reculez.",
  "Moins que l'inflation, c'est perdre."],
 "05-precaution": [
  "Avant d'investir un seul euro, il faut ce matelas-là.",
  "Deux mille trois cents euros de dépenses, un CDI avec enfants : quatre mois et demi, soit dix mille trois cent cinquante euros.",
  "Pas un montant rond. Vos dépenses réelles."],
 "06-pea-cto": [
  "Même placement, même gain de dix mille euros. Et pourtant.",
  "Dans un PEA de plus de cinq ans, il reste huit mille cent quarante euros. Sur un compte-titres, six mille huit cent soixante.",
  "L'enveloppe change tout."],
 "07-locatif": [
  "Sept cent cinquante euros de loyer, mille vingt-neuf de crédit.",
  "Avec la vacance locative, la gestion et les charges, il rentre sept cent vingt euros et il en sort mille trois cent douze. Chaque mois, vous complétez.",
  "Un locatif se finance. Calculez avant."],
 "08-endettement": [
  "Avant même de visiter, vous pouvez savoir combien la banque vous prêtera.",
  "Trois mille euros de revenus nets, règle des trente-cinq pour cent : mille cinquante euros de mensualité maximale, assurance emprunteur comprise.",
  "Trente-cinq pour cent. Pas un euro de plus."],
 "09-temps": [
  "Deux personnes épargnent. Laquelle finit devant ?",
  "La première verse cent soixante et un euros pendant vingt-cinq ans. La seconde, quatre cents pendant douze ans. La première gagne.",
  "Deux fois moins versé, et devant."],
 "10-donation": [
  "Donner cent mille euros à votre enfant, sans un euro d'impôt.",
  "Cent mille euros d'abattement par parent et par enfant, renouvelable tous les quinze ans. Pour un couple avec deux enfants, cela fait quatre cent mille euros.",
  "Sans droits. À condition d'anticiper."],
 "11-perte": [
  "« Soixante pour cent d'actions. » Ça veut dire quoi, concrètement ?",
  "Sur un portefeuille de cent mille euros, lors d'une baisse comme en deux mille huit, cela veut dire voir vingt-sept mille euros disparaître temporairement.",
  "Si ce chiffre vous gêne, baissez la voilure."],
 "12-assurance-vie": [
  "Ouvrez une assurance-vie aujourd'hui, même avec cinquante euros.",
  "Après huit ans, un couple retire jusqu'à neuf mille deux cents euros de gains par an, sans impôt sur le revenu.",
  "L'horloge tourne. Elle démarre à l'ouverture."],
}

scenes = json.loads(pathlib.Path("video/scenes.json").read_text(encoding="utf-8"))
lignes, alertes, serres = [], [], []

for s in [SCENE_01] + scenes:
    creneaux = CRENEAUX_01 if s["id"] == "01" else CRENEAUX
    txt = TEXTES.get(s["id"])
    if not txt: sys.exit(f"texte manquant pour {s['id']}")
    nom = "video-01" if s["id"] == "01" else f"video-{s['id']}"
    lignes.append(f"\n## `{nom}` — {s['kick']}\n")
    lignes.append("| Quand | À dire | Durée |")
    lignes.append("|---|---|---|")
    for (creneau, budget, _), phrase in zip(creneaux, txt):
        mots = len(phrase.split())
        besoin = mots / MOTS_SEC
        if besoin > budget:                      # ne tient pas : à corriger
            alertes.append(f"{s['id']} · {creneau} : {besoin:.1f} s pour {budget} s — DÉBORDE")
            marque = " ⚠"
        elif besoin > budget * MARGE:            # tient, mais sans réserve
            serres.append(f"{s['id']} · {creneau} : {besoin:.1f} s pour {budget} s")
            marque = " ·"
        else:
            marque = ""
        lignes.append(f"| {creneau} | {phrase} | {besoin:.1f} s{marque} |")

entete = f"""# Ce qu'il faut dire sur chaque vidéo

Les vidéos sont muettes. Voici le texte à dire par-dessus, minuté sur
l'animation : chaque réplique démarre quand l'élément correspondant apparaît.

**Enregistre-les avec ta voix, pas avec une voix de synthèse.** Une voix
artificielle se repère en deux secondes et coûte cher en crédibilité sur un
sujet d'argent. Le micro de ton téléphone suffit : une pièce avec des rideaux,
le téléphone à vingt centimètres, et tu refais la prise jusqu'à ce qu'elle
coule.

**Débit visé : {MOTS_SEC} mots par seconde.** C'est un débit posé. Les durées de la
dernière colonne sont calculées à ce rythme — si tu parles plus vite, tu auras
du silence en fin de plan, ce qui n'est pas grave. L'inverse l'est.

**Alternative sans voix :** ajoute un son depuis la bibliothèque de TikTok au
moment de publier. C'est licencié, c'est gratuit, et un son qui tourne donne un
coup de pouce à la distribution — ce qu'un fichier musical incrusté ne fera
jamais. N'incruste pas de musique dans le fichier : elle entrerait en conflit
avec le son TikTok, et une piste protégée se fait couper.
"""

p = pathlib.Path("VOIX-VIDEOS.md")
p.write_text(entete + "\n".join(lignes) + "\n", encoding="utf-8")
print(f"{p} : {len(scenes)+1} scripts")
if alertes:
    print("RÉPLIQUES QUI DÉBORDENT — à raccourcir :")
    for a in alertes: print("  " + a)
    raise SystemExit(1)
print("toutes les répliques tiennent dans leur créneau")
if serres:
    print(f"dont {len(serres)} sans réserve (marquées · dans le document) :")
    for a in serres: print("  " + a)
