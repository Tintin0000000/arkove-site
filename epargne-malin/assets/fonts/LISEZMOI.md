# Polices — pourquoi ce dossier est vide

Le brief demande **Fraunces** (titres), **Inter** (texte) et **Caveat**
(annotations), auto-hébergées en WOFF2.

Elles ne sont pas chargées, pour deux raisons tirées du brief lui-même :

1. **§ 6 — la licence exacte des trois polices n'est pas vérifiée**, et le brief
   interdit d'en présumer une. Il interdit aussi d'auto-héberger une police dont
   la licence n'a pas été vérifiée au préalable.
2. **§ 14 — aucune police chargée depuis un domaine qui trace.** Un appel à
   `fonts.googleapis.com` est donc exclu, et c'est bien la résolution retenue
   par le brief.

En attendant, le site n'utilise que les **replis prévus au § 6** :

| Rôle | Ce qui est appliqué |
|---|---|
| Titres | `Georgia, 'Times New Roman', serif` |
| Texte | `-apple-system, 'Segoe UI', sans-serif` |
| Annotations | **aucune** — voir ci-dessous |

Les annotations « manuscrites » au Caveat ont été **omises**, pas remplacées :
les rendre dans une autre police ne serait plus une annotation manuscrite, et le
brief les réserve de toute façon à ce qui n'est jamais indispensable. Aucune
information du site n'en dépend.

## Pour les activer

1. Relever la licence de chacune des trois polices sur sa fiche Google Fonts et
   la consigner — c'est le `[À COMPLÉTER]` du § 6.
2. Déposer ici les WOFF2 des **seules graisses utilisées** :
   Fraunces 700, Inter 400 et 700, Caveat 400.
3. Ajouter les `@font-face` en tête de `assets/css/site.css`, avec
   `font-display: swap`, puis remplacer les valeurs de `--titre` et `--texte`.
4. Précharger la seule graisse du titre du premier écran :
   `<link rel="preload" as="font" type="font/woff2" crossorigin href="…">`
   dans `outils/construire.py`, puis reconstruire.

Tant que l'étape 1 n'est pas faite, ne rien déposer ici.

> Point à trancher : les mentions légales, reprises mot pour mot de l'annexe du
> brief, affirment que ces trois polices sont « distribuées sous SIL Open Font
> License ». C'est en contradiction avec le § 6, qui interdit d'affirmer une
> licence, et avec la case de la check-list « Aucune licence de police
> affirmée ». Le texte légal n'a pas été modifié — la consigne de le reprendre
> mot pour mot prime — mais le point est signalé dans `LIVRAISON.md`.
