# Collecter de vrais avis, et fixer la date de lancement

Trois choses à mettre en place avant la première vente. Dans l'ordre.

---

## 1. La date de fin du prix de lancement

Dans `web/vente.html`, cherche `data-until` :

```html
<div class="cd rv d1" id="cd" data-until="2027-02-15" hidden>
```

Mets la vraie date au format `AAAA-MM-JJ`. Le compte à rebours affiche les jours
restants, puis les heures le dernier jour, et **disparaît tout seul** une fois la
date passée.

Deux règles, et elles ne sont pas négociables :

- **Le prix doit réellement monter à cette date.** Un compte à rebours qu'on
  repousse indéfiniment est une fausse urgence, donc une pratique commerciale
  trompeuse.
- **Le prix barré de 24 € doit être le prix réellement pratiqué après.** Sinon
  c'est un prix de référence fictif, même infraction. Si tu ne comptes pas
  vraiment vendre à 24 €, retire le prix barré.

Trois à six semaines est une durée crédible. En dessous, ça sent le procédé.

---

## 2. Les dix premiers avis

C'est ce qui débloque tout le reste. Personne n'achète un guide financier à un
inconnu sans un seul retour.

### Qui solliciter

Dix à quinze personnes qui correspondent vraiment à ta cible : quelqu'un qui
n'investit pas encore, quelqu'un qui a un PEA dormant, un ami en alternance, un
collègue, un proche qui vient d'acheter. **Pas des gens qui te feront plaisir :
des gens qui liront.**

### Le message à envoyer

> Salut [Prénom],
>
> J'ai écrit un guide de finances personnelles — 67 pages, de la première ligne
> de budget jusqu'à la transmission. Je te l'envoie gratuitement.
>
> Je te demande juste une chose en retour : un retour honnête. Ce qui t'a servi,
> ce qui t'a perdu, ce que tu n'as pas compris. Si tu trouves que ça ne vaut
> rien, dis-le-moi, c'est exactement ce que j'ai besoin d'entendre avant de le
> vendre.
>
> Et si ça t'a servi, est-ce que je peux citer deux phrases de ton retour sur la
> page, avec ton prénom ?

Ce message fait deux choses : il obtient un retour utilisable, et il demande
l'autorisation **avant** de publier.

### La relance, une semaine après

> Salut [Prénom], tu as eu le temps d'y jeter un œil ? Même trois lignes me
> suffisent — et un retour négatif m'aide autant qu'un positif.

### Ce qui fait un bon avis

Un avis utilisable est **concret**. « Super guide, très clair » ne convainc
personne. Ce qui convainc :

- un chiffre : « j'ai découvert que je dépensais 290 € par mois que je ne
  comptais pas » ;
- un avant/après : « je croyais épargner 400 €, en vrai c'était 160 » ;
- une action : « j'ai ouvert mon PEA le soir même » ;
- une objection levée : « je pensais que c'était trop technique pour moi ».

Si le retour est vague, relance : *« Tu peux me donner un exemple précis de ce
que tu as changé ? »*

### Où les coller

Dans `web/vente.html`, section « Ce qu'en disent les lecteurs ». Remplace chaque
`[Avis réel n° X]` par la citation, et `[Prénom, âge, situation]` par l'identité
réelle. Supprime les blocs que tu n'as pas remplis, et toute la section tant
qu'elle est vide.

---

## 3. Le cadre légal, en clair

**Ce que tu peux faire :**

- Offrir le guide en échange d'un avis **honnête**, sans conditionner le cadeau
  à un avis positif.
- Choisir les citations que tu affiches sur ta propre page, tant qu'elles sont
  authentiques et non trompeuses.
- Raccourcir une citation, si tu n'en changes pas le sens.

**Ce que tu ne peux pas faire :**

- Inventer un avis, même « réaliste ».
- Acheter des avis, ou en faire écrire par une IA.
- Afficher une note globale ou un nombre d'avis que tu ne peux pas prouver.
- Laisser croire que les avis sont spontanés s'ils ont été obtenus contre un
  cadeau, sans le dire.

**Ce que tu dois garder :** l'accord écrit de chaque personne, dans un dossier.
Un message qui dit « oui, tu peux citer mon retour » suffit. C'est ta preuve si
on te le demande un jour.

Les sanctions pour pratique commerciale trompeuse vont jusqu'à **300 000 €
d'amende et deux ans d'emprisonnement**, et le montant peut être porté à 10 % du
chiffre d'affaires. Pour un alternant dans l'assurance, le problème serait
d'abord professionnel.

---

## 4. L'extrait gratuit

`Argent-Maitrise-extrait.pdf` — 8 pages : le chapitre 1 en entier, le sommaire
complet du guide, et un appel à l'action.

Avant de le diffuser, ouvre-le et remplace **[À COMPLÉTER — adresse de votre page
de vente]** à la dernière page, dans `build/assemble-extrait.py`, puis relance :

```bash
python3 build/assemble-extrait.py && node build/topdf-extrait.js
```

### À quoi il sert

C'est ta monnaie d'échange contre une adresse e-mail. Le visiteur qui n'achète
pas aujourd'hui te laisse un moyen de le relancer — et une liste d'e-mails est le
seul actif marketing que personne ne peut t'enlever.

Sur la page de vente, la section « Lisez le chapitre 1 avant d'acheter » contient
le formulaire. **Il n'est branché nulle part pour l'instant** : connecte-le à ton
outil d'e-mailing (Brevo, Mailchimp, ConvertKit…) en remplaçant l'attribut
`action` du formulaire par l'adresse que ton outil te donne.

### Ce qu'il faut dire dans la séquence qui suit

Cinq e-mails, un tous les deux jours :

1. L'extrait, et une question : « quel est votre solde mensuel réel ? »
2. Le bloc des dépenses annuelles, celui que tout le monde oublie.
3. L'audit de frais : ce que 2,2 points coûtent sur trente ans.
4. L'ordre de remplissage des enveloppes.
5. L'offre, avec la date de fin du prix de lancement.

Les quatre premiers ne vendent rien. C'est ce qui fait que le cinquième
fonctionne.
