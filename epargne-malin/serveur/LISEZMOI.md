# Tunnel de commande — mise en route et test

Le serveur n'a **aucune dépendance npm**. Node 18 ou plus suffit.

## 1. Lancer le site

```bash
cd epargne-malin
node serveur/serveur.js
```

Le site est alors sur <http://localhost:4173>. Sans clés, les onze pages sont
navigables, le formulaire d'inscription enregistre, et la commande s'arrête
proprement sur un message au lieu de partir vers Stripe.

## 2. Renseigner les clés de test

```bash
cp serveur/.env.exemple serveur/.env
# compléter, puis :
set -a && . serveur/.env && set +a && node serveur/serveur.js
```

`STRIPE_SECRET_KEY` doit commencer par `sk_test_`. Avec une clé live, le
serveur s'arrête au démarrage et dit pourquoi.

## 3. Écouter le webhook en test

Dans un second terminal, avec la CLI Stripe :

```bash
stripe listen --forward-to localhost:4173/api/webhook-stripe
```

La CLI affiche un `whsec_…` : c'est `STRIPE_WEBHOOK_SECRET`. Relancer le
serveur avec cette valeur.

## 4. Passer une commande de test

1. Ouvrir <http://localhost:4173/commande.html>
2. Saisir une adresse e-mail.
3. Cocher la case de renoncement — sans elle, la validation est refusée.
4. Cliquer « Commande avec obligation de paiement ».
5. Sur Stripe Checkout, carte de test `4242 4242 4242 4242`, date future,
   CVC au choix.

Ce qu'il faut voir ensuite :

- redirection vers `/telechargement.html?commande=EM-…` ;
- dans la console `stripe listen`, `checkout.session.completed` ;
- dans `serveur/donnees/commandes.jsonl`, deux lignes pour la commande :
  `session_creee` avec `horodatage_renoncement`, puis `payee` ;
- un e-mail Brevo si `BREVO_API_KEY` est renseignée, sinon une ligne en console.

## 5. Vérifier le refus d'une signature falsifiée

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  -X POST http://localhost:4173/api/webhook-stripe \
  -H 'Stripe-Signature: t=1,v1=0000' --data '{}'
```

Doit répondre `400`.

## Ce que le serveur écrit

`serveur/donnees/` (hors dépôt) :

| Fichier | Contenu |
|---|---|
| `inscriptions.jsonl` | e-mail, prénom, horodatage et libellé exact de la case cochée |
| `commandes.jsonl` | numéro, e-mail, **horodatage du renoncement**, version des CGV, état |
| `telechargements.jsonl` | usage des liens signés |

L'horodatage du renoncement au droit de rétractation est écrit **avant** la
redirection vers Stripe, donc même si le paiement échoue. C'est l'exigence du
brief § 12.3.

## Ce qui reste à faire avant une vraie vente

Voir `LIVRAISON.md`, section « Ce qui bloque la mise en vente ».
