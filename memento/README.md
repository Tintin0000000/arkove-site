# Mémento, préparation gestion de patrimoine

Application web installable, hors ligne, sans compte et sans serveur.
Tout est stocké dans le navigateur du téléphone, en localStorage.
Aucune donnée ne sort de l'appareil.

## Ajouter un chapitre, en dix lignes

1. Ouvre `data/chapters.js` et copie un bloc de chapitre entier, accolade à accolade.
2. Change `id` (court, unique, sans accent), `n`, `titre`, `page` et `pages`.
3. Mets `priorite` à `max`, `haute`, `moyenne` ou `faible`, et `etat` à `a_faire`.
4. Écris 5 à 8 `notions` : des intitulés de contrôle, jamais des réponses.
5. Écris les 3 questions `avant`, celles auxquelles tu répondras sans avoir lu.
6. Écris 1 à 4 questions `client`, formulées comme un client les poserait.
7. Laisse `fiche` vide : tu l'écriras dans l'application, avec tes mots.
8. Ajoute des cartes dans `data/cartes.js` (`ch` = ton `id`), et l'`id` à un thème dans `data/planning.js`.
9. Ouvre `sw.js` et incrémente `memento-v4` en `memento-v5`, sinon le téléphone garde l'ancienne version.
10. Enregistre, `git commit`, `git push`. Recharge l'app deux fois : la première met à jour le cache.

## Mise en ligne, GitHub Pages

L'application vit dans le dossier `memento/` du dépôt. Elle est servie à
`https://tintin0000000.github.io/arkove-site/memento/`.

La publication est automatique : la source de Pages est réglée sur **GitHub
Actions**, et le workflow `.github/workflows/pages.yml` déploie la racine du
dépôt à chaque push sur `main`. Il n'y a donc rien à faire d'autre que :

1. Fusionner la branche de travail dans `main`.
2. Pousser.
3. Attendre une minute, le temps que l'exécution se termine.

Ne supprime pas ce workflow. Avec la source réglée sur GitHub Actions, c'est
lui et lui seul qui publie le site : sans lui, l'adresse renvoie un 404, même
si Pages est activé.

Rien d'autre n'est nécessaire : pas de build, pas de dépendance, pas de Node.

## Installation sur iPhone

1. Ouvre l'adresse dans **Safari**, pas dans Chrome ni dans un lien d'application.
2. Bouton Partager, en bas au centre.
3. Fais défiler, puis « Sur l'écran d'accueil ».
4. Ajouter.
5. Ouvre l'application une fois en étant connecté : elle met tout en cache.
   Ensuite, elle fonctionne sans réseau, y compris en mode avion.

Sur ordinateur, Chrome ou Edge proposent une icône d'installation dans la barre d'adresse.

## Les fichiers de contenu

Tous éditables à la main, sans toucher au code :

| Fichier | Contenu |
| --- | --- |
| `data/chapters.js` | Les 14 chapitres, priorités, pages, notions, questions |
| `data/cartes.js` | Les flashcards |
| `data/entretien.js` | Les questions de recruteur du mode entretien |
| `data/conseils.js` | Les conseils de méthode affichés au moment utile |
| `data/horslivre.js` | Ce que le mémento ne couvre pas |
| `data/planning.js` | Thèmes, date d'entretien, jours et durée des séances |

Règle de conception : **aucun texte recopié du livre**. Uniquement des
reformulations personnelles. Reformuler est ce qui fait apprendre, et
l'application est un outil personnel, pas une republication.

## Sauvegarde

Les données vivent dans le navigateur. Vider les données de Safari, changer
de téléphone ou réinstaller l'application les efface. L'export JSON, dans
Réglages, est la seule protection. L'application réclame un export dès que
le dernier date de plus de trois jours.

## Mettre à jour l'application

Après toute modification d'un fichier, incrémente `CACHE` en haut de `sw.js`.
Sans cela, le service worker continue de servir l'ancienne version depuis le
cache du téléphone.
