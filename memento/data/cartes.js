/* ------------------------------------------------------------------
   FLASHCARDS
   Fichier à éditer à la main. Copie un bloc, change les valeurs.

     id       unique, ne jamais le réutiliser ni le changer
              (c'est la clé de la répétition espacée)
     ch       id du chapitre, voir data/chapters.js
     q        la question, courte
     r        la réponse, avec TES mots, 3 lignes maximum
     indice   l'amorce donnée avant la réponse. Optionnel.
     chiffre  true si la réponse contient un chiffre.
              L'app affiche alors : par rapport à quoi, par rapport à quand.
     verifier true si le chiffre est à revérifier dans le mémento.

   Les cartes de démonstration ci-dessous portent sur les deux chapitres
   déjà travaillés. Elles sont un point de départ. Réécris-les.
   ------------------------------------------------------------------ */

window.BJ_CARTES = [

  /* ---------------- Crédits aux particuliers ---------------- */
  {
    id: 'cr01', ch: 'credits',
    q: 'Que contient le TAEG que ne contient pas le taux nominal ?',
    r: 'L\'assurance emprunteur, les frais de dossier, les frais de garantie, et tout frais obligatoire pour obtenir le prêt. C\'est le seul chiffre comparable d\'une banque à l\'autre.',
    indice: 'Trois familles de frais en plus des intérêts.'
  },
  {
    id: 'cr02', ch: 'credits',
    q: 'Le délai de réflexion en crédit immobilier : combien, et il court à partir de quand ?',
    r: '10 jours à compter de la réception de l\'offre. L\'acceptation ne peut pas être donnée avant le 11e jour. Le client ne peut pas y renoncer.',
    indice: 'Ce n\'est pas une rétractation, c\'est une interdiction de signer trop vite.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr03', ch: 'credits',
    q: 'Rétractation en crédit à la consommation : combien de jours, et à partir de quand ?',
    r: '14 jours calendaires à compter de l\'acceptation de l\'offre. Le client signe d\'abord, puis peut revenir dessus.',
    indice: 'L\'inverse de l\'immobilier : on signe, puis on peut annuler.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr04', ch: 'credits',
    q: 'Quel taux d\'endettement maximum est retenu, et assurance comprise ou non ?',
    r: '35 % des revenus nets, assurance emprunteur comprise. Une part limitée des dossiers peut sortir de cette règle, surtout pour l\'achat de la résidence principale.',
    indice: 'Un tiers des revenus, et le calcul inclut un coût qu\'on oublie souvent.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr05', ch: 'credits',
    q: 'Taux d\'endettement et reste à vivre : pourquoi regarder les deux ?',
    r: 'Le taux est un ratio, le reste à vivre est un montant. 35 % sur 2 000 euros et 35 % sur 8 000 euros ne laissent pas du tout la même vie. Le reste à vivre fait passer ou refuse un dossier limite.',
    indice: 'Un pourcentage ne dit rien du niveau de vie.'
  },
  {
    id: 'cr06', ch: 'credits',
    q: 'Caution d\'organisme ou hypothèque : quelle différence pour le client ?',
    r: 'La caution se paie en frais de dossier et en fonds de garantie, dont une partie peut être restituée à la fin du prêt, et il n\'y a pas d\'acte notarié. L\'hypothèque coûte des frais d\'acte, et une mainlevée si le bien est vendu avant la fin.',
    indice: 'L\'une passe par le notaire, l\'autre non.'
  },
  {
    id: 'cr07', ch: 'credits',
    q: 'Qu\'est-ce que le taux d\'usure et à quoi sert-il ?',
    r: 'Le taux maximum légal auquel un prêt peut être accordé, fixé par seuils et révisé régulièrement. Il se compare au TAEG, pas au taux nominal. Au-dessus, le prêt ne peut pas être accordé.',
    indice: 'Un plafond, pas un prix.',
    verifier: true
  },
  {
    id: 'cr08', ch: 'credits',
    q: 'Indemnités de remboursement anticipé : quel plafond en immobilier, et en crédit à la consommation ?',
    r: 'En immobilier, le plus faible des deux : 3 % du capital restant dû, ou 6 mois d\'intérêts sur le capital remboursé. En crédit à la consommation, pas d\'indemnité dans la plupart des cas.',
    indice: 'Deux limites, on retient la moins chère pour le client.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr09', ch: 'credits',
    q: 'FICP et FCC : lequel recense quoi ?',
    r: 'Le FICP recense les incidents de remboursement de crédit et les dossiers de surendettement. Le FCC recense les interdits bancaires, donc les chèques sans provision et les retraits de carte.',
    indice: 'L\'un parle de crédit, l\'autre de moyens de paiement.'
  },
  {
    id: 'cr10', ch: 'credits',
    q: 'Un client est inscrit au FICP. Que réponds-tu ?',
    r: 'Ce n\'est pas une interdiction légale de prêter, c\'est une information qui rend l\'accord très improbable tant que l\'inscription court. On regarde la date de fin, la régularisation possible, et on travaille le dossier pour après.',
    indice: 'Fichier d\'information, pas interdiction.'
  },
  {
    id: 'cr11', ch: 'credits',
    q: 'Qu\'est-ce que la condition suspensive d\'obtention de prêt, et combien de temps au minimum ?',
    r: 'Une clause du compromis de vente : si le prêt est refusé, l\'acheteur récupère son dépôt et la vente tombe. Sa durée ne peut pas être inférieure à un mois.',
    indice: 'Elle protège l\'acheteur dans le compromis, pas dans l\'offre de prêt.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr12', ch: 'credits',
    q: 'Combien de temps l\'offre de prêt immobilier reste-t-elle valable ?',
    r: '30 jours minimum à compter de sa réception. Pendant ce temps le prêteur ne peut pas modifier ses conditions.',
    indice: 'Un mois, et le taux est tenu.',
    chiffre: true, verifier: true
  },
  {
    id: 'cr13', ch: 'credits',
    q: 'Qu\'est-ce que le saut de charge, et pourquoi le calculer ?',
    r: 'La différence entre ce que le client paie aujourd\'hui pour se loger et la future mensualité. Un saut de charge faible rassure, même avec un endettement élevé, parce qu\'il prouve que le client sait déjà payer ce montant.',
    indice: 'On compare loyer actuel et future mensualité.'
  },
  {
    id: 'cr14', ch: 'credits',
    q: 'Crédit renouvelable : en quoi est-il différent d\'un prêt personnel ?',
    r: 'La somme se reconstitue à mesure des remboursements, le taux est variable et nettement plus élevé, et la durée de remboursement est encadrée selon le montant. Le prêt personnel a un montant, une durée et une mensualité fixes.',
    indice: 'L\'un se vide et se remplit, l\'autre s\'amortit.',
    verifier: true
  },

  /* ------------------- Le compte bancaire ------------------- */
  {
    id: 'cb01', ch: 'compte',
    q: 'Une banque refuse d\'ouvrir un compte. Que fait le client ?',
    r: 'Il demande une attestation de refus, puis saisit la Banque de France, qui désigne un établissement. Celui-ci doit ouvrir le compte et fournir les services bancaires de base gratuitement.',
    indice: 'Le droit au compte passe par un arbitre.'
  },
  {
    id: 'cb02', ch: 'compte',
    q: 'Compte joint : que veut dire la solidarité, dans les deux sens ?',
    r: 'Chaque titulaire peut faire fonctionner le compte seul, sans l\'accord de l\'autre. Et chacun répond de la totalité du solde débiteur, même si c\'est l\'autre qui a dépensé.',
    indice: 'Solidarité active d\'un côté, passive de l\'autre.'
  },
  {
    id: 'cb03', ch: 'compte',
    q: 'Chèque sans provision sur un compte joint : qui devient interdit bancaire ?',
    r: 'Les deux titulaires, sauf si un responsable unique a été désigné à l\'avance dans la convention. C\'est une raison de poser la question à l\'ouverture.',
    indice: 'Les deux, sauf si on l\'a prévu avant.'
  },
  {
    id: 'cb04', ch: 'compte',
    q: 'Compte joint et compte indivis : la différence en une phrase ?',
    r: 'Sur le joint, chacun agit seul. Sur l\'indivis, il faut la signature de tous.',
    indice: 'Le "ou" contre le "et".'
  },
  {
    id: 'cb05', ch: 'compte',
    q: 'Au décès d\'un titulaire, que devient le compte individuel, et le compte joint ?',
    r: 'Le compte individuel est bloqué et son solde entre dans la succession. Le compte joint continue de fonctionner pour le survivant, sauf opposition des héritiers.',
    indice: 'L\'un se ferme, l\'autre continue.'
  },
  {
    id: 'cb06', ch: 'compte',
    q: 'Peut-on dénoncer un compte joint seul, et avec quel effet ?',
    r: 'Oui, un cotitulaire peut le dénoncer par lettre. La solidarité active cesse pour l\'avenir, le compte devient indivis ou est bloqué, mais la responsabilité sur le passé demeure.',
    indice: 'On peut sortir pour l\'avenir, pas pour le passé.'
  },
  {
    id: 'cb07', ch: 'compte',
    q: 'Clôture à l\'initiative de la banque : quelles conditions ?',
    r: 'Elle peut clôturer un compte de dépôt sans motif, avec un préavis écrit de deux mois. Sans préavis uniquement en cas de comportement gravement répréhensible ou de fonctionnement anormal.',
    indice: 'Un préavis en mois, et des exceptions.',
    chiffre: true, verifier: true
  },
  {
    id: 'cb08', ch: 'compte',
    q: 'Qu\'est-ce que l\'offre clientèle fragile et que contient-elle ?',
    r: 'Une offre à tarif plafonné pour les clients identifiés comme financièrement fragiles : carte à autorisation systématique, virements, prélèvements, et plafonnement renforcé des frais d\'incident.',
    indice: 'Un bouquet de services à prix plafonné.',
    verifier: true
  },
  {
    id: 'cb09', ch: 'compte',
    q: 'Mobilité bancaire : qui fait le travail, et le client doit-il faire les courriers ?',
    r: 'Le client signe un mandat de mobilité à la nouvelle banque, qui se charge de récupérer les prélèvements et virements récurrents et de prévenir les émetteurs. Le client n\'écrit à personne.',
    indice: 'Un mandat, et la nouvelle banque s\'occupe de tout.',
    verifier: true
  },
  {
    id: 'cb10', ch: 'compte',
    q: 'Qu\'est-ce que le solde bancaire insaisissable ?',
    r: 'Un montant qui reste automatiquement disponible sur le compte après une saisie, sans que le client ait à le demander. Il correspond au montant du RSA pour une personne seule.',
    indice: 'Un plancher laissé d\'office, indexé sur un minimum social.',
    verifier: true
  },
  {
    id: 'cb11', ch: 'compte',
    q: 'La convention de compte : forme, et que se passe-t-il en cas de changement de tarif ?',
    r: 'Elle est écrite et remise au client. Toute modification doit lui être communiquée à l\'avance, et sans opposition de sa part dans le délai prévu, elle est réputée acceptée.',
    indice: 'Écrit, préavis, acceptation tacite.',
    verifier: true
  },
  {
    id: 'cb12', ch: 'compte',
    q: 'Que sont les services bancaires de base ?',
    r: 'Le socle gratuit attaché au droit au compte : tenue de compte, carte à autorisation systématique, relevés, virements et prélèvements, moyens de consultation à distance. Pas de découvert, pas de chéquier.',
    indice: 'Tout pour fonctionner, rien pour s\'endetter.'
  },
  {
    id: 'cb13', ch: 'compte',
    q: 'Un client veut fermer son compte. Ça coûte combien et ça prend combien de temps ?',
    r: 'La clôture est gratuite et peut être demandée à tout moment. Il reste à solder les opérations en cours, restituer les moyens de paiement et prévoir le temps que les dernières opérations se présentent.',
    indice: 'Gratuit, immédiat sur le principe, le reste est de la logistique.'
  },
  {
    id: 'cb14', ch: 'compte',
    q: 'Pourquoi demander son régime matrimonial à l\'ouverture d\'un compte ?',
    r: 'Parce qu\'il détermine à qui appartiennent les fonds déposés, ce que le conjoint peut réclamer, et ce qui arrive au compte au décès ou au divorce. C\'est une question de conseil, pas une formalité.',
    indice: 'La propriété des fonds, pas l\'identité du titulaire.'
  }
];
