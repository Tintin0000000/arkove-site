# Cartes d'invitation immersives

Générateur de cartes d'invitation animées : une page `index.html` qui **lit sa
configuration dans l'URL**, et un `builder.html` pour fabriquer les cartes sans
toucher au code.

Pas de build, pas de dépendance, pas de serveur : du HTML/CSS/JS statique,
déployable tel quel à côté du site Arkove.

```
invitations/
├─ index.html          la carte (lecteur)
├─ builder.html        le générateur (formulaire + aperçu + liens)
├─ assets/
│  ├─ config.js        thèmes, préréglages, encodage URL  ← source de vérité
│  ├─ audio.js         moteur musical Web Audio (aucun fichier son)
│  ├─ visuals.js       scène canvas : faisceaux, poussière, flash, confettis
│  ├─ invite.js        assemblage de la carte, compte à rebours, .ics, partage
│  ├─ invite.css       design de la carte
│  └─ builder.css/js   l'outil
└─ events/*.json       les préréglages, exportés pour réimport
```

## La page vitrine

`demo.html` liste les six ambiances dans les deux formats, plus le
générateur. C'est le lien unique à envoyer : un collaborateur ou un
prospect ouvre une page et trouve tout, au lieu de recevoir douze liens.
Elle se construit toute seule à partir des préréglages — ajouter une
ambiance l'ajoute à la vitrine, sans rien y écrire.

## Deux formats pour une même soirée

La configuration est unique ; seule la page change.

| Format | Page | Pour quoi |
| --- | --- | --- |
| **Carte** | `index.html` | Le pass plein écran. Court, se lit en dix secondes, se partage en story. |
| **Site** | `soiree.html` | La page longue : chargement, titre géant, infos, compte à rebours, programme, réponse, sondage, mur des invités, playlist, final. |

Dans le générateur (`builder.html`), le menu **Format** bascule le lien et
l'aperçu de l'un à l'autre. Le même `?c=` fonctionne sur les deux pages :
un client qui a déjà son lien de carte peut passer au site en changeant le
nom du fichier.

Le format site ajoute quatre champs optionnels à la configuration, ignorés
par la carte :

- `lineup[].e` et `lineup[].d` — un emoji et une description par étape du
  programme ;
- `quiz` — `[{ q: 'La question', o: ['Choix 1', 'Choix 2'] }]` ;
- `guests` — les prénoms du mur des confirmés ;
- `playlist` — `[{ t: 'Titre — Artiste', by: 'Prénom' }]`.

Quand une liste est vide, sa section disparaît : une invitation sans
sondage n'affiche pas de bloc sondage vide.

### Ce que le format site ne fait pas

Le mur des invités et la playlist sont alimentés par la configuration, pas
par une base de données. Quand un invité répond, son prénom et sa chanson
s'ajoutent **sur son écran à lui**, et sa réponse part à l'hôte par le
canal choisi (mail, WhatsApp, lien). Les autres invités ne les voient pas
tant que l'hôte n'a pas mis la configuration à jour. Rendre le mur
réellement partagé demande un stockage côté serveur : c'est le seul point
du produit qui ne tient pas dans un lien.

La boule à facettes n'apparaît que sur les ambiances qui dansent (boîte de
nuit, warehouse, anniversaire) : au-dessus d'un mariage ou d'un club privé,
elle est déplacée, et le héros se contente de son dégradé.

La boule est dessinée sur un canvas : facettes projetées sur
une sphère, argentées, la couleur du thème n'apparaissant que dans les
éclats. Mesurée à 60 images par seconde en rendu logiciel.

Le lien d'un site complet est plus long que celui d'une carte (environ
2 000 caractères pour le préréglage anniversaire, contre 600). Les
navigateurs l'acceptent, mais certaines messageries tronquent les liens
très longs dans leurs aperçus : pour un site chargé, préférer
`soiree.html?p=<préréglage>` ou le fichier autonome.

## Fabriquer une carte

Ouvrir `builder.html`, remplir, copier le lien. C'est tout — le lien **contient
toute la carte** (titre, date, lieu, programme, thème, réglages), encodée en
base64url dans le paramètre `?c=`. Rien à héberger par événement, rien à
redéployer : un lien = une carte.

Trois paramètres d'URL :

| Paramètre | Rôle |
|---|---|
| `?c=<token>` | la carte complète, encodée (produite par le builder) |
| `?p=<preset>` | un préréglage livré : `nightclub`, `warehouse`, `prive`, `mariage`, `anniversaire` |
| `&g=<nom>` | personnalise la carte au nom de l'invité |
| `&preview=1` | saute l'écran d'entrée et le son (utilisé par l'aperçu du builder) |

Exemple : `invitations/?p=nightclub&g=Marie%20D.`

### Invitations nominatives
Dans le builder, section **Invités** : coller la liste des noms (un par ligne),
cliquer « Générer un lien par invité ». On récupère un CSV `nom,lien` à verser
dans un mailing ou un envoi SMS. Chaque invité voit son nom sur la carte.

### Garder une carte pour plus tard
« Exporter .json » enregistre la config lisible ; « Importer .json » la
recharge dans le builder. Les cartes des clients se reprennent et se modifient
des mois après.

## Carte autonome en un fichier

```bash
node build-standalone.js                    # nightclub -> invitation-nocturne.html
node build-standalone.js mariage
node build-standalone.js ma-carte.json sortie.html
node build-standalone.js --demo demo.html   # + sélecteur d'ambiance
node build-standalone.js --site anniversaire soiree.html   # format site long
node build-standalone.js --site --mix prive ecoute.html    # + menu d'écoute
node build-standalone.js --site --demo --mix demo.html    # 6 ambiances + écoute
```

Produit **un seul fichier HTML** qui contient tout : CSS, JS et config figée.
Il s'ouvre hors ligne, par double-clic, s'envoie en pièce jointe et se dépose
sur n'importe quel hébergement. Aucun paramètre d'URL nécessaire — pratique
quand l'hébergeur ou le client de messagerie coupe la query string.

## Ce que fait la carte

- **Écran d'entrée** « Appuyez pour entrer » — obligatoire : aucun navigateur
  n'autorise le son sans un geste de l'utilisateur. Un second bouton permet
  d'entrer sans musique.
- **Musique synthétisée** en Web Audio, sept styles sur une grille de 16 pas,
  un par ambiance. Aucun fichier audio à héberger, aucun droit musical à
  gérer, ~0 ko de média.

| Style | Ambiance | Ce qu'on entend |
| --- | --- | --- |
| `house` | Boîte de nuit | Kick sur les quatre temps, charleston ouverte sur chaque contretemps, piano syncopé, basse entre les kicks |
| `club` | (au choix) | Kick sur les quatre temps, clap, charleys, basse en contretemps, stabs |
| `acid` | Warehouse | Ligne de saw très résonnante, accents et glissés, kick dur |
| `disco` | Anniversaire | Basse à sauts d'octave, charley ouvert sur le contretemps, cordes |
| `lounge` | Club privé | Rhodes en FM, batterie feutrée, basse rare |
| `sensual` | Club libertin | Demi-temps, basse tenue, nappes larges, écho généreux |
| `ambient` | Mariage | Nappes lentes et cloches, aucune percussion |

  Chaque style a sa **propre grille d'accords** : quatre styles sur la même
  suite finissaient par se ressembler quel que soit le rythme. Le cycle fait
  huit mesures et non quatre, avec une relance aux toms à la dernière, parce
  qu'une boucle de quatre mesures s'entend au bout de trente secondes.

  Quatre réglages de production, qui comptent plus que les notes :

  - **swing** — les doubles-croches impaires arrivent en retard (de 5 ms en
    club à 24 ms en lounge). Une grille qui tombe pile sonne mécanique ;
  - **ducking** — basse, nappes, accords et mélodie passent par un bus qui
    baisse à chaque kick puis remonte, de −6 dB en club à −2 dB en lounge,
    nul en ambient. C'est le pompage des productions dance : sans lui le bas
    du spectre est encombré et le kick n'a pas de place ;
  - **filtre qui respire** — le passe-bas général s'ouvre et se referme sur
    le cycle de huit mesures, au lieu de rester au même timbre. Le balayage
    d'entrée garde la priorité pendant les premières secondes ;
  - **motif mélodique** — une figure de quelques notes par style, plutôt
    qu'un arpège sur les notes de l'accord : un arpège se remarque, un motif
    se retient.

  Pour comparer les sept sur une même invitation : `soiree.html?p=…&mix=1`
  ajoute un menu d'écoute. Il n'apparaît jamais sur une invitation envoyée à
  un invité.
- **Lumières calées sur la musique** : le moteur audio publie ses évènements de
  temps, les faisceaux pulsent dessus. Sans son, une horloge de repli prend le
  relais, les lumières continuent de battre au tempo.
- **Carte 3D** qui suit la souris, ou le gyroscope sur mobile (permission
  demandée au moment du tap d'entrée, comme l'exige iOS).
- **Compte à rebours**, qui bascule sur « Ça se passe maintenant » pendant
  l'événement puis « Cet évènement est passé ».
- **Ajouter au calendrier** : génère un `.ics` côté navigateur, horaires
  convertis en UTC depuis le fuseau du visiteur.
- **Partager** : `navigator.share` sur mobile, copie du lien ailleurs.
- **Confettis** au clic sur le bouton de réponse.

## Thèmes et scènes

Chaque thème a **sa propre animation de fond**, pas seulement ses couleurs :

| Thème | Scène | Ce qui bouge |
|---|---|---|
| `nightclub` | `beams` | projecteurs balayants, boule à facettes, brume montante |
| `warehouse` | `lasers` | lasers qui sautent d'angle à chaque mesure, scanline, néon qui grésille |
| `prive` | `bokeh` | bokeh doré, bulles de champagne, voile de lumière tournant |
| `libertin` | `silk` | plis de satin qui ondulent, bougies qui vacillent, brume chaude |
| `mariage` | `petals` | pétales qui tombent, ciel étoilé scintillant, lune et son halo |
| `anniversaire` | `party` | ballons qui montent, confettis continus, onde de couleur sur la mesure |

Les scènes réagissent à la musique chacune à leur manière : les projecteurs
s'élargissent sur le kick, les lasers claquent sur la mesure, le bokeh respire,
les pétales à peine. Mesuré à moins de 3 ms d'écart entre scènes, rendu
logiciel sans GPU.

Le thème `libertin` vise les clubs libertins et soirées privées pour adultes :
bordeaux profond, serif, musique lente. Il est tenu **suggestif et jamais
explicite** — c'est ce que font les établissements sérieux du milieu, et c'est
la seule version qui passe en lien partagé, en aperçu de messagerie et devant
un public qui n'a pas demandé à voir. Son préréglage porte la mention 18+ et
rappelle les règles de la maison (consentement, téléphones au vestiaire) :
pour ces clubs, ce n'est pas du décor, c'est l'argument de vente. Son flash de
mesure est coupé par défaut.

Un thème porte aussi sa police d'affichage, son tempo, son style musical et une
**intensité** (`intensity`) qui dose toute sa scène d'un seul réglage.

L'animation se force indépendamment du thème, depuis le builder ou via
`fx.scene` : des pétales sur une palette néon, des lasers sur fond or,
`none` pour un fond nu.

### Ajouter un thème
Un bloc dans `THEMES` (`assets/config.js`) : couleurs en variables CSS, palette
de la scène, `scene`, intensité, tempo. Il apparaît aussitôt dans le builder.

### Ajouter une scène
Un objet dans `SCENES` (`assets/visuals.js`) avec `init(stage)` et
`draw(stage, ctx, dt, motion)`, plus un `onBar(stage)` facultatif pour réagir
aux mesures. Le fond, le flash, les confettis et la vignette restent communs,
la scène ne dessine que sa couche. `motion` vaut 0 quand l'utilisateur demande
des animations réduites : s'en servir pour tout déplacement fige la scène sans
la faire disparaître.

## Accessibilité et confort

- `prefers-reduced-motion` est respecté : faisceaux figés, particules et
  confettis désactivés, flash coupé.
- Le flash de mesure est plafonné à 12 % d'opacité, une fois par mesure, et
  reste désactivable depuis le builder **et** depuis la carte (bouton lumière).
  À couper pour un public sensible aux lumières clignotantes.
- Le son ne démarre jamais tout seul, et se coupe d'un bouton.
- L'onglet en arrière-plan coupe le son et arrête la boucle de rendu.
- Le contenu de la carte est du vrai texte (lisible au lecteur d'écran), les
  animations sont `aria-hidden`.

## Changer la carte sans recharger la page

`window.InviteCard.load(config)` rejoue toute la carte à chaud — texte, thème,
lumières, tempo, musique — sans rechargement. C'est ce qui fait marcher le
sélecteur d'ambiance de la démo.

## Limites connues

- `backdrop-filter` (le verre dépoli de la carte) n'est pas rendu par Firefox
  si l'utilisateur ne l'a pas activé : la carte reste lisible, simplement moins
  vitrée.
- Le lien fait 500 à 700 caractères. Court pour un QR code ou un SMS, mais
  à raccourcir (bit.ly et consorts) si on le fait tenir dans un visuel imprimé.
- Les pages portent `noindex` : une invitation n'a rien à faire dans Google.
