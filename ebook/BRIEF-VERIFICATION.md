# Brief — vérification réglementaire d'Argent Maîtrisé

Ce document s'adresse à une session qui démarre sans contexte. Lis-le en entier
avant de toucher un fichier.

## Ce qu'est le produit

Un guide de finances personnelles en français, 32 chapitres, destiné à être
**vendu** (17 €) à des particuliers débutants. Il existe en cinq formats produits
depuis une source unique en Markdown. Tout est dans `ebook/`.

L'auteur est alternant en assurance. Il n'a pas encore vendu un exemplaire.

## Ta mission

`VERIFICATION-ANNEXE-B.md` liste **47 valeurs réglementaires** que le guide
annonce — plafonds, taux, abattements, barèmes, délais. Confronte chacune à sa
source officielle et corrige les écarts.

C'est le dernier risque sérieux avant la mise en vente : un acheteur qui repère
un plafond périmé demande un remboursement, et le dit publiquement.

**Sources, dans cet ordre :** `impots.gouv.fr`, `service-public.fr`,
`legifrance.gouv.fr` (pour un texte de loi), `bofip.impots.gouv.fr`. Un site de
cabinet ou un blog ne vaut que comme indice, jamais comme preuve.

## Le point ouvert, à traiter en premier

Les prélèvements sociaux sur les revenus du capital sont passés de **17,2 % à
18,6 %** au 1ᵉʳ janvier 2026 (CSG de 9,2 % à 10,6 %, article 12 de la LFSS 2026).
La flat tax passe donc de 30 % à **31,4 %**.

Le guide applique ce taux aux plus-values mobilières, dividendes, intérêts et
PEA. **Il maintient 17,2 % pour l'assurance-vie**, parce que les sources
secondaires se contredisent franchement sur ce point et qu'aucune source
officielle n'a pu être consultée depuis la session précédente, dont le réseau
bloquait impots.gouv.fr.

**Tranche ce point sur la source officielle.** Si l'assurance-vie est bien à
18,6 %, il faut corriger `content*/07-annexes.md` (tableaux assurance-vie),
`content*/03-enveloppes.md`, et réécrire l'encadré daté de l'annexe B qui
annonce aujourd'hui l'incertitude. Si elle reste à 17,2 %, remplace l'encadré
par une affirmation nette, avec sa source.

Vérifie aussi si l'exonération temporaire des dons d'argent pour l'immobilier
(100 000 € par donateur, 300 000 € par donataire), qui courait jusqu'au
31/12/2026, a été prolongée. Elle a été volontairement laissée hors du guide.

## Où vivent les chiffres

- `content/` — édition complète (149 p.)
- `content-court/` — édition essentielle, **celle qui est vendue** (68 p.)

Les deux doivent rester cohérentes : l'audit le vérifie. Un chiffre corrigé dans
l'une doit l'être dans l'autre, avec la formulation propre à chacune.

Les figures sont des SVG **en ligne dans le Markdown** : un chiffre peut être
dessiné dans une figure, pas seulement écrit. Cherche-le aussi là.

## Reconstruire, obligatoire après toute correction

```bash
cd ebook
for s in "assemble-court topdf-court" "assemble topdf" \
         "assemble-mobile topdf-mobile" "assemble-extrait topdf-extrait"; do
  set -- $s; python3 -I build/$1.py && node build/$2.js || exit 1
done
python3 -I build/webbuild.py && python3 -I build/bancbuild.py
python3 -I build/fiche_verif.py
```

Puis fusionner couverture et corps en PDF (voir `README.md`), reconstruire
l'EPUB, et refaire le dossier de livraison :

```bash
python3 -I build/epub/extract_figs.py && node build/epub/render.js
python3 -I build/epub/build_epub.py
python3 -I build/pack.py
```

## Les garde-fous, qui doivent tous rester au vert

```bash
node build/checktables.js        # aucune coupure de tableau, édition essentielle
node build/checktables-long.js   # idem, édition complète
node build/checkmobile.js        # idem, édition mobile
python3 -I build/audit.py        # cohérence inter-éditions : "problemes": []
```

**Aucun tableau ne doit commencer sur une page et finir sur la suivante.** C'est
une exigence explicite de l'auteur, pas une préférence.

## Deux pièges déjà rencontrés

**La pagination se propage.** Si l'édition essentielle change de nombre de pages,
il faut le répercuter dans `web/vente.html` (4 endroits), `COLLECTE-AVIS.md` et
`README.md`. `audit.py` le détecte et échoue — écoute-le.

**Ne touche pas `web/simulateurs.html`.** L'auteur a explicitement demandé que
cette page reste telle quelle. Elle se régénère depuis `build/web.css` et
`build/web.js` ; si tu modifies l'un des deux, vérifie que le fichier produit est
bien identique avant de republier quoi que ce soit.

## Ce qui n'est pas ta mission

Ne réécris pas le style, ne reformule pas des chapitres, n'ajoute pas de contenu.
Corrige les chiffres faux et, là où une correction change le raisonnement
alentour, ajuste la phrase qui le porte. Rien de plus.

## En terminant

Mets à jour `VERIFICATION-ANNEXE-B.md` en cochant ce que tu as confirmé, et
signale explicitement toute valeur que tu n'as **pas** pu vérifier plutôt que de
la laisser passer pour validée.

Commits en français, sur la branche `claude/sleepy-fermat-k6gg33`. Ne crée pas de
pull request sans qu'on te le demande.
