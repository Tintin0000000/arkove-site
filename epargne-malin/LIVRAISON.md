# Épargne Malin — rapport de livraison

Site complet, **livré en préproduction**. Onze pages, le tunnel de commande, les
six textes juridiques. Rien n'est déployé, aucune clé réelle n'est configurée,
Stripe est bridé en mode test par le code lui-même.

Tous les rapports ci-dessous sont **reproductibles** : chaque chiffre vient d'un
script de ce dépôt, aucun n'est estimé.

```bash
python3 outils/construire.py     # reconstruit les onze pages
python3 outils/contrastes.py     # calcule les contrastes
python3 outils/conformite.py     # passe la check-list du brief § 19
node     outils/audit.js         # captures, cookies, 360 px, sans JS, clavier
node     outils/test-tunnel.js   # tunnel de commande
```

---

## 1. Ce qui bloque la mise en vente

Les trois conditions du brief § 0 sont **toujours ouvertes**, et aucune ne
dépendait de cette livraison :

1. **L'entreprise n'existe pas.** Pas de SIREN, donc mentions légales et CGV
   incomplètes — et le SIREN est obligatoire dans des CGV de vente à distance.
   Stripe ne passe pas en mode live sans identité légale.
2. **Pas d'adhésion à un médiateur de la consommation.** Obligatoire quelle que
   soit la taille de l'entreprise, payante, et les coordonnées doivent figurer
   sur le site **et** dans les CGV. Elles sont en `[À COMPLÉTER]` aux deux
   endroits.
3. **Les six textes juridiques n'ont pas été relus** par un juriste.

Le serveur refuse de démarrer avec une clé Stripe qui ne commence pas par
`sk_test_`, et le dit. C'est volontaire : la mise en vente ne doit pas pouvoir
se faire par inadvertance.

Le jour où ces trois points sont réglés, il n'y a **rien à refaire** : il reste
à remplir 21 marqueurs (§ 7) et à relancer `outils/construire.py`.

---

## 2. Six points à trancher — ils demandent une décision de Quentin

### 2.1 `tableur.png` manque, et c'est l'outil phare

Le brief l'annonçait : c'est un `.xlsx`, il n'en existe pas de capture
automatique. Elle n'était pas dans le lot fourni.

Conformément à la consigne, **aucune image de substitution n'a été cherchée**
et le tableur n'est pas décrit sans être montré : la carte porte un cadre
pointillé et le marqueur
`[À COMPLÉTER : capture du tableur budget — fichier tableur.png non fourni]`.
C'est la première des trois cartes « outils », donc l'absence se voit.

**Il faut la capture.** Une copie d'écran du tableau de bord du tableur, pleine
largeur, suffit.

### 2.2 Le schéma des quatre enveloppes : reçu, intégré, trois écarts

Le SVG est arrivé et remplace le schéma provisoire en HTML/CSS. **Les quatre
aplats gardent exactement les couleurs de la couverture.** Trois écarts par
rapport au fichier reçu, chacun pour une raison mesurée :

1. **Le libellé « Plaisir »** était en `#FBF6EE` sur `#C8643B`, soit **3,65:1**,
   sous le seuil de 4,5:1 exigé à cette taille. Passé en `#0D0C0A` : **4,97:1**.
   *Autre solution si tu préfères garder le texte clair :* poser ce libellé sur
   `#B05834` au lieu de `#C8643B` donne 4,55:1 — mais cela change une couleur de
   la couverture, ce que j'ai préféré éviter sans ton accord.

2. **Le trait du cadre et le mot « imprévus »** étaient en `#2B2A28` et `#5A564F`,
   dessinés pour un fond clair : sur la section sombre du § 10.3 ils tombaient à
   **1,36:1** et **2,13:1**. Passés en `#E4DCCE`, la couleur de texte des sections
   sombres : **14,36:1**.

   J'ai d'abord essayé l'inverse — poser le dessin sur un panneau crème à
   l'intérieur de la section sombre. Le calcul l'a écarté : contre du crème,
   trois des quatre aplats tombent sous le seuil de 3:1 que WCAG 1.4.11 demande
   aux éléments graphiques porteurs de sens (sauge **2,38:1**, ocre **1,98:1**,
   rose **1,47:1**). Ces couleurs appellent le fond sombre. Sur `#0D0C0A` elles
   valent 7,65 — 4,97 — 9,19 — 12,36:1.

3. **Les deux lignes de prose** — « ton argent libre » et « Le cadre est plein :
   rien ne dépasse, rien ne manque. Ce qui reste en dehors disparaît. » — sont
   sorties du dessin et rendues en **vrai texte HTML**, mot pour mot. Dans
   l'image, elles ne pouvaient pas être lues sur un téléphone : 86 caractères en
   travers de 390 px donnent **8,7 px**, quoi qu'on fasse. En HTML elles font
   15 à 17 px et suivent les tailles du brief § 6. Le `viewBox` est recadré sur
   les enveloppes en conséquence.

Le fichier d'origine, prose comprise, est conservé tel quel dans
`assets/img/schema-quatre-enveloppes.svg` pour un usage hors du site.

**Ce qui reste limité, et que je ne peux pas corriger seul.** Le dessin fait
760 × 164 : un bandeau près de cinq fois plus large que haut. Sur un téléphone,
les noms des enveloppes rendent à **11,4 px** (360 px) et **12,4 px** (390 px) —
mesuré, pas estimé. C'est le maximum : au-delà, « Projets » déborde de son
enveloppe, large de 104 unités seulement. Les valeurs au-delà du mobile sont
confortables : 18,2 px sur tablette, 21,0 px sur grand écran.

Le seul vrai remède serait une **seconde version du schéma, en format portrait**
— quatre enveloppes empilées plutôt qu'alignées — affichée sous 760 px. Le brief
m'interdit de produire une image : c'est donc à toi de décider si tu la dessines.

### 2.3 Contradiction sur la licence des polices

Elle est **dans le brief**, pas dans le site :

- le § 6 interdit de présumer une licence et exige `[À COMPLÉTER]` ;
- la check-list § 19 coche « Aucune licence de police affirmée » ;
- mais le texte des mentions légales, en annexe, **à reprendre mot pour mot**,
  écrit : « Polices de caractères utilisées : Fraunces, Inter et Caveat,
  distribuées sous SIL Open Font License. »

La consigne de reprendre les textes juridiques mot pour mot a primé : la phrase
est **intacte** dans `mentions-legales.html`. Elle est doublement inexacte
aujourd'hui, puisque ces trois polices **ne sont pas chargées** (voir § 2.4).

**Deux sorties possibles** — c'est une décision, pas un choix technique :
soit la licence est vérifiée, les polices sont auto-hébergées et la phrase
devient vraie ; soit la phrase est retirée des mentions légales. Dans les deux
cas, c'est Quentin qui tranche, pas l'agent.

### 2.4 Les polices ne sont pas chargées

Conséquence directe du point précédent, et du § 14 qui interdit tout appel à un
domaine qui trace. Le site tourne sur les **replis prévus au § 6** : Georgia pour
les titres, la police système pour le texte.

Les annotations manuscrites au Caveat ont été **omises**, pas remplacées :
les rendre dans une autre police n'en ferait plus des annotations manuscrites.
Aucune information n'en dépend. Détail et marche à suivre :
`assets/fonts/LISEZMOI.md`.

### 2.5 Aucun outil de mesure d'audience n'a été installé

Le brief est net : si l'on ne peut pas démontrer que l'outil remplit **toutes**
les conditions cumulatives d'exemption, on le signale au lieu de l'installer.
Aucun outil ne pouvait être démontré conforme depuis ici — en particulier sur le
critère qui disqualifie la plupart du marché, la réutilisation des données par le
fournisseur pour son propre compte.

Les **sept événements** du § 17 sont donc instrumentés et mis en file dans
`window.emEvenements`, sans cookie, sans identifiant, sans appel réseau :

| Événement | Où il part |
|---|---|
| `vue_page` | les onze pages |
| `defilement` (paliers 50 % et 90 %) | page de vente et variante B |
| `clic_achat_premier_ecran`, `clic_achat_principal`, `clic_achat_dernier_appel` | chaque bouton d'achat |
| `inscription_email` | formulaire de `/extrait` |
| `debut_checkout` | formulaire de `/commande` |
| `achat_confirme` | `/telechargement` |

Le branchement tient en une fonction : définir `window.emEnvoyer(nom, detail)`.
La **demande de remboursement** se fait par e-mail et non par un formulaire du
site : elle ne peut pas être instrumentée côté navigateur, il faudra la compter
à la réception.

---

### 2.6 Deux couleurs du § 5 ont été assombries de 7 %

`--or-sombre` et `--terracotta-texte` ne tiennent 4,5:1 que **contre le crème**.
Sur les quatre autres fonds clairs du site elles tombent entre 4,07 et 4,37. Le
brief exigeant l'AA partout, elles sont passées à `#7F653A` et `#A45230`, qui
tiennent partout. Le tableau des mesures et l'autre solution possible sont au
§ 5. C'est le seul écart par rapport à la palette.

## 3. Deux variantes du premier écran

| Variante | Fichier | Parti pris |
|---|---|---|
| **A** | `index.html` | Titre à gauche, couverture en volume à droite. Le prix et les deux boutons sont dans le premier tiers ; sur mobile, la couverture passe sous l'avertissement. |
| **B** | `variante-b.html` | Bloc centré, les trois supports en pleine largeur sous les boutons. Montre tout de suite que le livre se lit au téléphone — l'argument de la cible. |

Même contenu, même hiérarchie, mêmes mots. Seule la disposition change. Le reste
de la page est **partagé** : `variante-b.html` reprend le corps de
`source/index.html`, il n'y a donc jamais deux versions d'une même phrase à
maintenir. La variante B est en `noindex`.

Aucune animation sur le premier écran des deux variantes : titre, sous-titre,
prix et bouton s'affichent sans attendre.

---

## 4. Captures réelles

Prises dans Chromium, **pleine page**, à l'échelle 1 : l'image fait exactement
la largeur demandée, c'est ce que voit un visiteur. Format WebP, 7,5 Mo pour
les 24 captures.

| Dossier | Largeur | Contenu |
|---|---|---|
| `captures/390/` | 390 px | les 12 pages |
| `captures/1280/` | 1280 px | les 12 pages |
| `captures/sans-js/` | 390 px | page de vente, commande et extrait, **JavaScript désactivé** |

`captures/audit.json` contient les mesures brutes : hôtes réseau joints, cookies,
débordements, parcours clavier.

---

## 5. Contrastes calculés

Formule de luminance relative WCAG 2.1. **49 couples employés, tous au-dessus de
leur seuil.** Le tableau complet est la sortie de `outils/contrastes.py` ;
les points qui comptent :

| Couple | Emploi | Ratio |
|---|---|---|
| `#FFFFFF` sur `#A45230` | **bouton d'achat** | **5,49:1** |
| `#2B2A28` sur `#FBF6EE` | texte courant | 13,33:1 |
| `#5A564F` sur `#FBF6EE` | avertissement, légendes | 6,78:1 |
| `#C8643B` sur `#FBF6EE` | titres h2, jamais sous 25,9 px | 3,65:1 |
| `#E0B265` sur `#0D0C0A` | or des sections sombres | 9,99:1 |
| `#7F653A` sur `#F4EDE1` | sur-titres, sur le pire fond clair | 4,72:1 |

### Deux couleurs du brief § 5 ont dû être assombries de 7 %

C'est le seul écart par rapport à la palette, et il vient d'une contradiction
interne au brief : les ratios du § 5 sont calculés **contre le crème seul**. Or
le site emploie quatre autres fonds clairs — `--creme-ombre`, `--sauge-pale`,
`--rose-pale`, `--ambre-fond` — et contre ceux-là les deux teintes de texte
échouent :

| Couleur | sur `--creme` | sur `--creme-ombre` | `--sauge-pale` | `--rose-pale` | `--ambre-fond` |
|---|---:|---:|---:|---:|---:|
| `--or-sombre` **#896D3E** (brief) | 4,52 | **4,18** | **4,30** | **4,34** | **4,07** |
| `--terracotta-texte` **#B05834** (brief) | 4,55 | **4,21** | **4,32** | **4,37** | **4,10** |
| `--or-sombre` **#7F653A** (retenu) | 5,10 | 4,72 | 4,85 | 4,90 | 4,60 |
| `--terracotta-texte` **#A45230** (retenu) | 5,10 | 4,71 | 4,85 | 4,90 | 4,60 |

Le brief exige l'AA partout et des contrastes calculés, pas estimés : la règle
l'emporte sur les deux valeurs. L'écart est invisible à l'œil — 7 % de
luminosité — et `--terracotta-survol` suit à `#984C2D` pour garder un palier
perceptible au survol. **Si tu préfères garder tes hexadécimaux exacts**, l'autre
solution est de n'employer ces deux teintes que sur `--creme` et `--blanc`, et de
passer les sur-titres et les liens des sections alternées à `--encre` : dis-le et
je bascule.

### Un second contrôle : le contraste tel que le navigateur le rend

`outils/contrastes.py` vérifie les couples **prévus**. Il ne peut pas voir
qu'une règle héritée en impose un autre. `outils/audit.js` mesure donc aussi, sur
les douze pages, la couleur réellement calculée de chaque texte contre son fond
réellement calculé — bornes des dégradés comprises.

Ce contrôle a trouvé trois défauts qu'aucun calcul théorique n'aurait vus :

- le **bouton d'achat de la dernière section** était en or sur terracotta,
  **2,5:1** : la règle `.fond-sombre a` l'emportait sur `.bouton`. Corrigé en
  `.fond-sombre a:not(.bouton)` ;
- les sur-titres et les liens des sections alternées, ci-dessus ;
- un essai intermédiaire de ma part qui posait du texte crème sur un panneau
  crème, soit 1,08:1 — invisible, et attrapé avant livraison.

Sortie actuelle : **aucun texte sous son seuil, sur aucune des douze pages, et
aucun fond non calculable.**

Couples **écartés** parce qu'ils échouent, et ce qui a été mis à la place :

- `--or` sur crème : **1,82:1** — l'or ne sert jamais de couleur de texte sur
  fond clair. Sur crème il ne fait que des filets, des aplats et des icônes
  décoratives ; en texte, c'est `--or-sombre`.
- blanc sur `--terracotta` : **3,93:1** — c'est pourquoi le fond du bouton
  d'achat est `#A45230` et non `#C8643B`.
- `--rose` sur crème : **1,47:1** — aucune variante texte du rose n'existe,
  aucune n'a été inventée.

**Trois corrections faites en cours de route**, parce que le calcul les a
sorties :

1. Le titre du bloc garantie était en `--sauge-texte` sur `--sauge-pale` :
   **4,31:1**. `--sauge-texte` vaut 4,53:1 sur crème, pas sur sauge pâle. Passé
   en `--encre`.
2. Le cadre et le mot « imprévus » du schéma des enveloppes étaient dessinés
   pour un fond clair, dans une section **sombre** : 1,36:1 et 2,13:1. Passés en
   `#E4DCCE`, 14,36:1. Détail au § 2.2.
3. Les titres des pages légales descendaient à **20,8 px** en `--terracotta`,
   sous le seuil de 24 px au-delà duquel cette teinte est admise en texte.
   Passés en `--terracotta-texte`.

Les filets décoratifs — pointillé doré sous les titres, bordure gauche des
encadrés — sont **hors du champ** de la règle de contraste : aucune information
ne dépend de leur perception. Ils sont listés comme tels, avec leur ratio, dans
la sortie du script.

> **Aucune conformité n'est revendiquée** nulle part sur le site : pas de
> « site accessible », pas de badge, pas de mention RGAA ou WCAG. Ce qui est
> fait, ce sont des mesures ; une conformité se fait auditer.

---

## 6. Cookies réellement déposés

**Aucun.** Constaté dans le navigateur, pas déduit : après visite des onze pages
et navigation entre elles,

```
cookies         : []
localStorage    : []
sessionStorage  : []
document.cookie : ""
```

Aucun hôte réseau tiers n'est joint — le seul contacté est `127.0.0.1:4173`,
le serveur local. Pas de pixel, pas de bouton social, pas de vidéo intégrée,
pas de police chargée depuis un domaine tiers.

**Il n'y a donc pas de bandeau cookies**, et il n'en a pas été ajouté « par
précaution ».

Le tableau « Cookies effectivement déposés » de `/cookies` garde ses
`[À COMPLÉTER]` : il décrit les deux cookies à venir — celui du prestataire de
paiement pendant le tunnel, celui de la mesure d'audience — dont aucun n'existe
tant que les clés ne sont pas branchées.

---

## 7. Marqueurs `[À COMPLÉTER]`

**21 marqueurs distincts, 86 occurrences.** Aucun n'a été deviné.
La liste complète, avec les pages concernées, est la sortie de
`python3 outils/conformite.py`. En résumé, par bloc d'information :

| Bloc | Ce qu'il faut | Débloque |
|---|---|---|
| **Identité** | nom et prénom, adresse, téléphone, e-mail, SIREN, numéro RNE, responsable de publication, année | mentions légales, CGV, facture, pied de page |
| **TVA** | le régime, et donc la variante de mention imposée par les CGV § 4 | page de vente, commande, CGV, mentions légales |
| **Médiateur** | nom, adresse, site | mentions légales, CGV, pied de page — **bloquant pour vendre** |
| **Hébergeur** | nom, adresse, téléphone | mentions légales |
| **Prestataires** | paiement, envoi d'e-mails, hébergement, statistiques — et le lieu de traitement de chacun ; transferts hors UE le cas échéant | confidentialité, mentions RGPD de `/extrait` et `/commande` |
| **Durées** | conservation par traitement, validité du lien de téléchargement, nombre d'usages, délais de réponse | confidentialité, CGV, remboursement, livraison |
| **Garantie légale de conformité** | son contenu **et** sa durée, rédigés en clair | CGV § 11 — le texte le signale lui-même comme obligatoire |
| **Dates et version** | date de mise à jour de chaque texte, numéro de version des CGV | les six pages légales |
| **Produit** | capture du tableur, logiciels réellement testés, prénom de l'auteur | page de vente |

---

## 8. Tunnel de commande

### Ce qui est vérifié — 28 contrôles, tous verts

`node outils/test-tunnel.js`

- **Case de renoncement** : sans elle, la commande est refusée. Elle n'est jamais
  pré-cochée, elle est `required`, son texte est visible sans rien déplier, et
  elle n'est **pas** fusionnée avec une acceptation des CGV.
- **Horodatage du renoncement** conservé avec la commande, écrit **avant** la
  redirection vers Stripe — donc même si le paiement échoue. Le **libellé exact**
  de la case cochée est stocké avec, comme preuve.
- **Version des CGV** attachée à chaque commande.
- **Consentement e-mail** jamais présumé : sans case cochée, rien n'est
  enregistré et rien n'est envoyé. Libellé et horodatage conservés.
- **Signature du webhook** : refusée si falsifiée, absente, signée d'un autre
  secret, ou rejouée après la fenêtre de tolérance. Acceptée si valide.
- **Liens de téléchargement** : signés, temporaires, non devinables. Refusés si
  la signature est modifiée, si le contenu est modifié mais la signature
  recopiée, s'ils sont expirés, ou s'ils sont forgés sans le secret. Le message
  d'un lien expiré propose le renvoi gratuit.
- **Garde-fou** : une clé `sk_live_` empêche le serveur de démarrer.

### Ce qui n'est pas vérifié, et pourquoi

**L'aller-retour réel sur Stripe Checkout n'a pas pu être fait.** Deux raisons,
toutes deux à régler du côté de Quentin :

1. Il demande une clé `sk_test_`, qui est la sienne et qui n'a pas été fournie.
2. La politique réseau de l'environnement de travail refuse l'hôte
   `api.stripe.com`.

Aucun résultat n'a été simulé pour combler ce trou. La procédure complète, à
dérouler en local avec `stripe listen`, est dans `serveur/LISEZMOI.md` : elle
tient en cinq étapes et dit exactement quoi observer à chacune.

### Les trois étapes, dans l'ordre

`/commande` les porte visiblement : **1.** récapitulatif détaillé avec le prix
total — **2.** adresse modifiable et retour possible à la page du livre —
**3.** confirmation, avec la case de renoncement, la garantie commerciale
lisible **en même temps** qu'elle, l'avertissement, puis le bouton
**« Commande avec obligation de paiement — 14,90 € »**.

La contradiction apparente est désamorcée sur place : la case retire le droit
légal, la garantie redonne 14 jours par engagement du vendeur, et la phrase
« indépendamment du droit de rétractation et de son exception » figure entre les
deux. Un paragraphe l'explique en clair.

---

## 9. Sans JavaScript, au clavier, à 360 px

| Mesuré | Résultat |
|---|---|
| Débordement horizontal à 360 px | **aucun**, sur les douze pages |
| Sans JavaScript | **0 élément masqué**, les douze pages entièrement lisibles |
| Sans JavaScript, bouton d'achat | présent et fonctionnel — le formulaire de commande est un `POST` HTML qui part vers le serveur, qui redirige en 303 |
| Parcours au clavier | 22 arrêts sur la page de vente, 18 sur la commande, 16 sur l'extrait — **tous avec un contour de focus visible** |
| Zones tactiles | toutes ≥ 44 × 44 px, cases à cocher comprises (le `<label>` qui les enveloppe est cliquable sur toute sa surface) |

Les liens situés **à l'intérieur d'une phrase** gardent la hauteur de leur ligne :
les étirer à 44 px casserait l'interligne du paragraphe, et WCAG 2.5.8 les exclut
explicitement. Ils sont comptés à part dans `captures/audit.json`.

`prefers-reduced-motion` est respecté par le bloc exact du brief, complété d'une
règle qui remet à leur état final les trois effets pilotés en JavaScript.

---

## 10. Les six textes juridiques

**Ils n'ont pas été retapés.** Un script les extrait de l'annexe du brief, entre
les repères « début du texte » et « fin du texte », et les met en page :

```bash
python3 outils/legal_vers_html.py <brief.md>
```

Il **recompte les mots** à l'arrivée et s'arrête si un seul a bougé, en position
comme en nombre :

| Page | Mots | Contrôle |
|---|---|---|
| `/mentions-legales` | 313 | identique |
| `/cgv` | 1 608 | identique |
| `/remboursement` | 481 | identique |
| `/confidentialite` | 677 | identique |
| `/cookies` | 357 | identique |
| `/avertissement` | 221 | identique |

Aucun article, aucune clause, aucune mention n'a été ajouté. Les `[À COMPLÉTER]`
sont visibles. Ce qui semblait manquer est signalé au § 2 ci-dessus, pas écrit.

---

## 11. Structure du dépôt

```
epargne-malin/
├── index.html  variante-b.html  extrait.html  merci.html
├── commande.html  telechargement.html
├── mentions-legales.html  cgv.html  remboursement.html
├── confidentialite.html  cookies.html  avertissement.html
├── source/              fragments de contenu — c'est ici qu'on écrit
├── assets/
│   ├── css/site.css     feuille unique, palette en tête
│   ├── js/              66 lignes, améliorations progressives
│   ├── img/             444 Ko au total, WebP, deux tailles par visuel
│   └── fonts/           vide — voir LISEZMOI.md
├── serveur/             tunnel de commande, zéro dépendance npm
├── outils/              construire, contrastes, conformité, audit, tests
└── captures/            390 px, 1280 px, sans JavaScript
```

Les onze pages sont **générées**. L'avertissement § 2, le pied de page et les six
liens légaux n'existent qu'à un seul endroit, dans `outils/construire.py` : ils
ne peuvent pas diverger d'une page à l'autre. On modifie `source/`, on relance
`construire.py`, qui refuse de publier si un contrôle mécanique échoue — plus
d'un `<h1>`, avertissement manquant, appel à un domaine tiers.

Poids : **61 Ko** pour le premier écran de la page de vente — HTML, CSS, JS et
couverture compris — et **444 Ko d'images pour tout le site**. Deux tailles par
visuel en WebP avec `srcset`, `width` et `height` partout pour éviter les sauts
de mise en page, chargement différé sous le premier écran et jamais au-dessus.
