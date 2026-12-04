# Épargne Malin — site de vente

Site de vente de **Plaisir planifié**, livre numérique de finance personnelle,
14,90 €. Onze pages, un tunnel de commande, six textes juridiques.

> ## Préproduction
> Ce site **ne peut pas encaisser un paiement réel**, et c'est voulu. Stripe est
> bridé en mode test par le code : le serveur refuse de démarrer avec une clé
> `sk_live_`. Trois conditions restent ouvertes avant la première vente —
> immatriculation de l'entreprise, adhésion à un médiateur de la consommation,
> relecture juridique. Elles sont détaillées dans **[LIVRAISON.md](LIVRAISON.md)**.

## Démarrer

```bash
node serveur/serveur.js     # http://localhost:4173
```

Sans aucune clé, les onze pages sont navigables et le tunnel s'arrête proprement
avant Stripe. Les clés de test se mettent dans `serveur/.env` —
voir [`serveur/LISEZMOI.md`](serveur/LISEZMOI.md).

## Modifier une page

Les pages HTML à la racine sont **générées**. On écrit dans `source/`, puis :

```bash
python3 outils/construire.py
```

L'avertissement réglementaire, le pied de page et les six liens légaux n'existent
qu'à un seul endroit, dans `outils/construire.py`. `construire.py` refuse de
publier si un contrôle échoue : plus d'un `<h1>`, avertissement manquant, appel à
un domaine tiers.

Les six textes juridiques ne s'écrivent pas à la main : ils sont extraits du
brief et recomptés mot pour mot par `outils/legal_vers_html.py`.

## Vérifier

```bash
python3 outils/contrastes.py    # 33 couples de couleurs, ratios calculés
python3 outils/conformite.py    # check-list du brief § 19 + inventaire [À COMPLÉTER]
node     outils/audit.js        # captures, cookies, 360 px, sans JS, clavier
node     outils/test-tunnel.js  # 28 contrôles du tunnel de commande
```

## Ce qu'il reste à fournir

22 marqueurs `[À COMPLÉTER]`, volontairement visibles sur les pages. Rien n'a été
deviné. La liste par bloc d'information est dans
[LIVRAISON.md § 7](LIVRAISON.md).

Cinq points demandent une décision et sont décrits en tête de LIVRAISON.md :
la capture du tableur budget qui manque, le schéma SVG des enveloppes qui manque,
la licence des polices, l'absence de polices chargées, et l'outil de mesure
d'audience à choisir.
