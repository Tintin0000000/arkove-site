# Argent Maîtrisé — e-book

Guide de finances personnelles (français), niveaux débutant et intermédiaire.
32 chapitres, décliné en trois éditions.

| Édition | Source | Sortie | Volume |
|---|---|---|---|
| **Essentielle** (PDF vendu) | `content-court/` | `Argent-Maitrise-essentiel.pdf` | 68 p., 16 200 mots |
| **Complète** (PDF long) | `content/` | `Argent-Maitrise-ebook.pdf` | 149 p., 26 200 mots |
| **Web interactive** | `content/` | `web/argent-maitrise.html` | texte long + 5 simulateurs |
| **Page de vente** | écrite à la main | `web/vente.html` | page autonome à déposer sur le domaine |
| **Banc d'essai** | `build/web.css` + `build/web.js` | `web/simulateurs.html` | les 5 simulateurs sur une page |
| **Classeur compagnon** | `classeur/build_classeur.py` | `classeur/Argent-Maitrise-classeur.xlsx` | 7 feuilles, 97 formules |
| **EPUB Kindle** | `content-court/` via `build/epub/` | `Argent-Maitrise-kindle.epub` | pour Amazon KDP |
| **Mobile** (vente TikTok) | `content-court/` | `Argent-Maitrise-mobile.pdf` | 98 p., format 4,5 × 8 po |
| **Extrait gratuit** | `content-court/` ch. 1 | `Argent-Maitrise-extrait.pdf` | 8 p., appât à e-mails |

L'édition essentielle couvre les mêmes 32 chapitres, resserrés : développements
coupés, moins d'exemples, un encadré « L'essentiel » par partie au lieu d'un par
chapitre, annexes allégées. La mise en page est aussi plus dense — pas de saut de
page à chaque chapitre, marges et interligne réduits, tableaux sécables.

**Deux arborescences de contenu distinctes.** `content-court/` a été réécrit à la
main : ce n'est pas une génération automatique depuis `content/`. Une correction
de fond doit donc être reportée dans les deux, ou l'une des deux abandonnée.

## Règle commune

**Ne modifiez jamais le PDF ou le HTML directement** : modifiez le Markdown et
relancez la chaîne.

| Fichier | Contenu |
|---|---|
| `content/00-front.md` | Avant-propos, mode d'emploi, avertissement |
| `content/01-fondations.md` | Partie I — chapitres 1 à 5 |
| `content/02-comprendre.md` | Partie II — chapitres 6 à 9 |
| `content/03-enveloppes.md` | Partie III — chapitres 10 à 16 |
| `content/04-portefeuille.md` | Partie IV — chapitres 17 à 23 |
| `content/05-optimiser.md` | Partie V — chapitres 24 à 28 |
| `content/06-action.md` | Partie VI — chapitres 29 à 31 |
| `content/07-annexes.md` | Annexes A à F |

Conventions de balisage, en plus du Markdown standard :

- `::: {.encadre}` — encadré « L'essentiel du chapitre N »
- `::: {.alerte}` — avertissement ou point de vigilance
- `::: {.action}` — passage à l'action
- `::: {.exemple}` — exemple chiffré
- `::: {.formule}` — formule de calcul
- `::: {.widget data-widget="xxx"}` — simulateur : **invisible dans le PDF**,
  rendu en interactif sur le web (`precaution`, `compound`, `fees`, `risk`, `cashflow`)
- `<figure class="figure">` — illustration SVG en HTML brut, rendue dans les
  deux formats. Les couleurs viennent des tokens avec repli
  (`var(--gold-soft, var(--gold-2, …))`), car les feuilles print et web ne
  nomment pas les nuances secondaires de la même façon.

## Édition Kindle

```bash
python3 build/epub/extract_figs.py  # extrait les 5 figures du contenu
node build/epub/render.js      # les 5 figures SVG -> PNG
node build/epub/shotcover.js   # la couverture 1600x2560
python3 build/epub/build_epub.py
```

Trois différences volontaires avec le PDF, toutes dans `build_epub.py` :

1. Les simulateurs (`::: {.widget}`) sont retirés — ils n'existent que sur le web.
2. Le paragraphe qui annonce le classeur est remplacé : **l'acheteur Amazon ne le
   reçoit pas**, et le guide ne doit rien promettre qu'il ne livre pas. Le script
   s'arrête si ce paragraphe a changé, pour éviter de publier une promesse fausse.
3. Les SVG deviennent des PNG : Kindle les rend mal.

Le nom d'auteur est la variable `AUTEUR` en haut de `build_epub.py`. La fiche de
publication (titre, description, mots-clés, catégories, prix) est dans
`FICHE-KDP.md`.

## Édition mobile

Destinée à la vente via TikTok, où l'acheteur lit sur téléphone. Page de
4,5 × 8 pouces (ratio 1,78), une page par écran, corps à 11,6 pt.

```bash
python3 build/assemble-mobile.py
node build/topdf-mobile.js
node build/checkmobile.js     # débordements en largeur ET en hauteur
```

`checkmobile.js` compare `scrollWidth` à `clientWidth` de chaque tableau et
formule : sur une page étroite, un tableau peut déborder horizontalement sans
dépasser en hauteur. Les deux listes doivent rester vides.

## Vidéos TikTok

Animations 9:16 rendues en HTML/Canvas, capturées image par image par Chromium,
encodées en H.264 par ffmpeg. Aucune dépendance externe.

## Extrait gratuit

```bash
python3 build/assemble-extrait.py
node build/topdf-extrait.js
```

Reprend le chapitre 1 de `content-court/` **sans le recopier** : il est extrait
du fichier source à chaque build, donc jamais désynchronisé. L'adresse de la page
de vente est à renseigner en bas de `build/assemble-extrait.py`.

## Marque

Le produit est signé **Épargne Malin**, contact
`epargnemalin.contact@gmail.com`. La marque figure sur les couvertures, dans les
métadonnées des PDF et de l'EPUB, dans le LISEZ-MOI du pack et en signature des
e-mails.

**Elle ne dispense pas des mentions légales.** Une vente en ligne en France
exige le nom réel du vendeur et son SIRET : un nom de marque n'y suffit pas. Le
bloc `[Éditeur : …]` de la page de vente attend ces informations.

## Vidéos TikTok

```bash
node video/build.js             # les 11 vidéos décrites dans video/scenes.json
node video/build.js 02-frais    # une seule
node video/build.js 02-frais --planche   # 6 images clés, pour vérifier sans encoder
```

`video/scenes.json` décrit chaque vidéo : accroche, hypothèse, une ou deux
valeurs, règle finale. `video/scene.html` est le moteur — deux mises en page,
`duel` (deux cartes et deux barres comparées) et `seuil` (un chiffre unique).
Ajouter une vidéo, c'est ajouter un objet au fichier JSON, pas écrire du code.

Format 1080 × 1920, 24 im/s, 20 s. La colonne de droite et le bas de l'image
sont laissés libres : TikTok y superpose son interface.

La première vidéo, `scene1.html`, reste une scène écrite à la main avec son
graphique animé ; elle se rend avec `capture.js`.

**Les vidéos sont muettes**, et c'est voulu : une musique incrustée entre en
conflit avec le son ajouté dans TikTok, et une piste protégée se fait couper.
Le son s'ajoute au moment de publier — soit une voix enregistrée, soit un son
de la bibliothèque TikTok, qui est licencié et aide à la distribution.

```bash
python3 build/voix.py
```

Produit `VOIX-VIDEOS.md` : le texte à dire sur chaque vidéo, découpé selon les
créneaux d'animation de `scene.html`. Le script **vérifie que chaque réplique
tient dans son créneau** à un débit de 2,6 mots par seconde, et échoue si une
seule déborde. Les créneaux y sont recopiés des constantes d'animation : si la
minuterie change dans `scene.html`, elle doit changer dans `voix.py`.

```bash
cd video
node capture.js <dossier-images>     # 648 images à 24 i/s sur 27 s
ffmpeg -framerate 24 -i <dossier>/%04d.jpg -c:v libx264 -preset medium \
  -crf 20 -pix_fmt yuv420p -movflags +faststart sortie.mp4
```

`scene1.html` expose `window.render(t)` : l'animation est pilotée par le temps
en secondes, pas par une horloge CSS, donc le rendu est **déterministe** — deux
captures successives donnent exactement les mêmes images.

Contraintes de cadrage : TikTok recouvre environ les 300 derniers pixels du bas
et 200 pixels à droite. La zone de contenu s'arrête avant.

Les vidéos sont **muettes**. La voix et le visage sont à ajouter au montage :
c'est ce qui convertit sur un compte finance.

## Livraison au client

```bash
python3 build/pack.py
```

Le nombre de pages et le LISEZ-MOI sont **dérivés du PDF construit**, jamais
retapés : le dossier ne peut pas annoncer une pagination que le fichier dément.

Le dossier `livraison/` est **ce que reçoit l'acheteur**, et rien d'autre :

| Fichier | Ce que c'est |
|---|---|
| `1 - Guide ... (68 pages).pdf` | l'édition essentielle |
| `2 - Guide - format telephone.pdf` | la même, en pages d'écran de téléphone |
| `3 - Classeur de calcul.xlsx` | les 7 feuilles |
| `4 - Version web interactive.html` | le texte long + les 5 simulateurs |
| `5 - Les cinq simulateurs.html` | le banc d'essai seul |
| `LISEZ-MOI.txt` | par où commencer, et l'avertissement |

**Les deux fichiers HTML sont autonomes.** Ils n'ont besoin ni d'hébergement, ni
de connexion, ni de compte : l'acheteur double-clique, ça s'ouvre dans son
navigateur. Vérifié polices Google coupées — le rendu tient sur les polices de
secours et les cinq simulateurs calculent.

C'est ce qui rend la promesse « version web interactive » tenable sans serveur.
Ne la remplacez pas par un lien vers un artefact claude.ai : ceux-ci sont privés
et vos clients ne pourraient pas les ouvrir.

L'adresse de contact dans `LISEZ-MOI.txt` est à renseigner avant la mise en vente.

## Banc d'essai des simulateurs

```bash
python3 build/bancbuild.py
```

Rassemble les cinq simulateurs sur une page autonome, en réutilisant **la même
feuille de style et le même script** que l'édition web : si un calcul change
dans `build/web.js`, le banc le reflète au prochain build. Sert à vérifier les
cinq calculateurs d'un coup, sans parcourir 32 chapitres.

Dans le guide, ils sont aux chapitres 4 (précaution), 6 (intérêts composés et
frais), 19 (part actions) et 26 (cash-flow locatif).

## Charte : or sur fonds chauds

Accent `#A4761F`, encre `#1E1A14`, papier `#FBF8F1`. Sur fond sombre, l'accent
passe à `#DFB15E` pour rester lisible.

La charte vit dans quatre feuilles (`book.css`, `book-court.css`,
`book-mobile.css`, `web.css`), dans les couvertures des trois `assemble*.py`,
dans `classeur/build_classeur.py`, dans `build/epub/style.css` et
`build/epub/cover.html`, dans `video/scene1.html`, et dans les figures SVG au
sein du Markdown. **Un changement de couleur doit passer partout**, sinon les
visuels du produit jurent avec la page de vente. `build/vers_or.py` garde la
trace de la dernière bascule.

## Fiche de vérification réglementaire

```bash
python3 build/fiche_verif.py
```

Produit `VERIFICATION-ANNEXE-B.md` : les 47 valeurs réglementaires de l'annexe B,
chacune avec sa valeur annoncée, la source officielle où la confronter et une
case à cocher. Générée depuis le contenu réel, donc jamais en retard sur le livre.

C'est le dernier risque sérieux du produit : un plafond périmé repéré par un
acheteur, c'est un remboursement et un commentaire public.

## Audit de cohérence

Les trois éditions, le classeur et la page de vente doivent raconter la même
chose. Un script le vérifie :

```bash
python3 build/audit.py
```

Il contrôle la numérotation des chapitres, l'identité des titres entre les deux
éditions, la validité des renvois internes, le nombre de figures et de
simulateurs, les décomptes annoncés dans les gabarits et la page de vente, la
conformité du sommaire commercial aux titres réels, le nombre de pages du PDF
vendu, et la non-réapparition des chiffres déjà corrigés. Il sort en erreur
si quoi que ce soit diverge.

**Les titres de chapitres sont ceux de `content/`** : l'édition essentielle les
reprend à l'identique. Ne les raccourcissez pas d'un côté seulement.

## Règle de pagination

**Aucun tableau, encadré ou figure ne doit se couper entre deux pages.** Tous
sont en `break-inside: avoid`, ce qui ne suffit pas si un élément dépasse la
hauteur utile d'une page : le navigateur le coupe quand même. Après toute
modification de contenu, vérifiez avec :

```bash
node build/checktables.js       # édition essentielle
node build/checktables-long.js  # édition complète
```

Le tableau `over` doit rester vide. S'il ne l'est pas, scindez l'élément — c'est
ainsi que l'exemple du chapitre 1 a été sorti de son encadré.

## Régénérer

```bash
cd ebook

# 1. Édition essentielle — 60 pages
python3 build/assemble-court.py
node build/topdf-court.js
python3 - <<'PY'
import pypdf
w = pypdf.PdfWriter()
w.append("build/part-cover-court.pdf"); w.append("build/part-body-court.pdf")
with open("Argent-Maitrise-essentiel.pdf","wb") as f: w.write(f)
PY

# 2. Édition complète — 135 pages
python3 build/assemble.py
node build/topdf.js
python3 - <<'PY'
import pypdf
w = pypdf.PdfWriter()
w.append("build/part-cover.pdf"); w.append("build/part-body.pdf")
with open("Argent-Maitrise-ebook.pdf","wb") as f: w.write(f)
PY

# 3. Édition web interactive (depuis content/)
python3 build/webbuild.py
```

Dépendances : `pandoc`, `python3` + `pypdf`, `node` + `playwright` (Chromium).

## Identité visuelle — distincte d'Arkove

Ce produit ne porte **pas** la charte d'Arkove et ne doit pas la reprendre.
Arkove est sombre et doré (`#141210` / `#CE9B4C`, titres Didot) ; « Argent
Maîtrisé » est clair et vert sapin. Les deux marques doivent rester
reconnaissables séparément.

| | Valeur | Rôle |
|---|---|---|
| Encre | `#16202A` | Texte, titres, en-têtes de tableaux |
| Accent | `#0E6B5C` | Filets, étiquettes, chiffres mis en avant |
| Accent clair | `#7FB9AC` | Bordures, états secondaires |
| Fond couverture | `#F7F8F6` | Couverture claire, bandeau vert en tête |
| Teinte « action » | `#E9F4F0` | Encadrés d'action |
| Alerte | `#C0392B` | Avertissements et points de vigilance |

Typographie : Inter Display (titres) + Bitstream Charter (corps) pour le PDF,
Bricolage Grotesque + Source Serif 4 pour le web. Aucun serif didone, pour
éviter l'écho avec Arkove.

## Classeur compagnon

Généré par `classeur/build_classeur.py` (openpyxl). Sept feuilles — mode
d'emploi, entrées-sorties, bilan, suivi trimestriel, allocation, cash-flow
locatif, plan 90 jours — pré-remplies avec les exemples chiffrés du guide.

Les valeurs par défaut **doivent rester cohérentes avec le livre** : le lecteur
compare. Après toute modification :

```bash
cd classeur
python3 build_classeur.py
python3 /root/.claude/skills/.../xlsx/scripts/recalc.py Argent-Maitrise-classeur.xlsx
```

Le recalcul doit rapporter `"total_errors": 0`. Un recalcul propre prouve que
les formules s'évaluent, pas qu'elles sont justes : vérifiez aussi que la
feuille Locatif retombe sur 1 028 € de mensualité et −591 € de cash-flow,
comme le chapitre 26.

## Fichiers de mise en forme

- `build/book.css` — style d'impression, édition complète (format 6×9 pouces)
- `build/book-court.css` — style d'impression, édition essentielle (plus dense)
- `build/web.css` — feuille de style de l'édition web
- `build/web.js` — navigation, suivi de lecture, cases à cocher, 5 simulateurs
- `build/template.html` — gabarit pandoc du PDF

## À vérifier avant toute diffusion

1. **Les chiffres réglementaires** (Annexe B) : taux, plafonds, barèmes,
   abattements. Ils changent chaque année. Sources : `impots.gouv.fr`,
   `service-public.fr`, `service-public.fr` pour les livrets réglementés.
2. **La mention d'auteur** : les couvertures et pages de titre n'en portent
   aucune. À ajouter dans `build/assemble.py` et `build/assemble-court.py`
   (variables en haut de chaque fichier).
3. **Les mentions légales** (dernière annexe) : à faire relire si l'e-book est vendu.
4. **Les neuf placeholders de `web/vente.html`** — repérables à leur fond jaune
   dans la page, et en cherchant `class="todo"` dans le fichier : nom et bio de
   l'auteur, lien de paiement, garantie éventuelle, mentions légales, CGV,
   politique de confidentialité, adresse de contact, et le bloc éditeur avec le
   SIRET. **La page ne doit pas être mise en ligne tant qu'il en reste un.**
