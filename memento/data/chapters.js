/* ------------------------------------------------------------------
   CHAPITRES
   Fichier à éditer à la main. Aucune ligne de code à toucher ailleurs.

   Pour chaque chapitre :
     id        identifiant court et unique, sert de clé partout
     n         numéro d'affichage
     titre     titre court
     page      page de départ dans le mémento
     pages     les pages à lire, une par une, à l'étape 2
     priorite  "max" | "haute" | "moyenne" | "faible"
     etat      "a_faire" | "en_cours" | "lu"   (état de départ, au 20/12/2026)
     pagesFaites  pages déjà travaillées avant l'installation de l'app
     notions   la liste de contrôle de l'étape 4. Des intitulés, pas des réponses.
     avant     les 3 questions posées AVANT la lecture, étape 1
     client    les questions de client ou de recruteur de l'étape 5
     fiche     ta fiche, avec tes mots. Vide = à écrire dans l'app.
   ------------------------------------------------------------------ */

window.BJ_CHAPITRES = [

  /* ====================== PRIORITÉ MAXIMALE ====================== */
  {
    id: 'couple',
    n: 1,
    titre: 'Patrimoine du couple marié, régimes matrimoniaux',
    page: 10,
    pages: [10, 11],
    priorite: 'max',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Les régimes matrimoniaux principaux, et lequel s\'applique sans contrat',
      'Communauté réduite aux acquêts : ce qui est propre, ce qui est commun',
      'Séparation de biens : qui possède quoi, et les biens indivis',
      'Participation aux acquêts : le principe en une phrase',
      'Communauté universelle et clause d\'attribution intégrale',
      'Changer de régime : conditions et délais',
      'Dettes : lesquelles engagent le conjoint',
      'Conséquences sur la souscription d\'un contrat d\'assurance vie'
    ],
    avant: [
      'Un couple marié sans contrat de mariage, c\'est quel régime, et qu\'est-ce qui est commun ?',
      'En séparation de biens, que se passe-t-il pour un bien acheté ensemble ?',
      'Pourquoi le régime matrimonial change-t-il ton conseil en assurance vie ?'
    ],
    client: [
      'On se marie en mars. On a chacun un appartement. Faut-il un contrat ?',
      'Mon mari a monté une société. Si elle coule, ma maison est-elle prise ?',
      'On est mariés depuis vingt ans sans contrat. On veut protéger le survivant. On fait quoi ?'
    ],
    fiche: ''
  },
  {
    id: 'successions',
    n: 2,
    titre: 'Successions et libéralités',
    page: 12,
    pages: [12, 13, 14, 15],
    priorite: 'max',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Ordre des héritiers et dévolution légale',
      'Réserve héréditaire et quotité disponible selon le nombre d\'enfants',
      'Droits du conjoint survivant, l\'option usufruit ou pleine propriété',
      'Donation : les formes, et la donation entre époux',
      'Rappel fiscal des donations antérieures',
      'Abattements et barème des droits de succession par lien de parenté',
      'Démembrement : usufruit, nue-propriété, barème fiscal par âge',
      'Assurance vie et succession : hors succession civile, et les deux régimes fiscaux'
    ],
    avant: [
      'Une personne meurt en laissant deux enfants et un conjoint. Qui reçoit quoi ?',
      'Combien peut-on donner à un enfant sans droits, et tous les combien ?',
      'Pourquoi dit-on que l\'assurance vie est hors succession ?'
    ],
    client: [
      'J\'ai trois enfants dont un qui m\'aide tous les jours. Je peux lui laisser plus ?',
      'Ma mère a 78 ans et veut me donner son appartement. Quelle est la meilleure façon ?',
      'Mon père est décédé. Ma belle-mère occupe la maison. Qu\'est-ce que je peux faire ?'
    ],
    fiche: ''
  },
  {
    id: 'fiscalite',
    n: 3,
    titre: 'Fiscalité des particuliers',
    page: 4,
    pages: [4, 5, 6, 7],
    priorite: 'max',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Foyer fiscal, parts, quotient familial',
      'Les catégories de revenus et leur traitement',
      'Barème progressif et tranche marginale',
      'Prélèvement forfaitaire unique : taux global et sa décomposition',
      'Option pour le barème : quand elle est intéressante',
      'Prélèvements sociaux, assiette et taux',
      'Principales réductions et crédits d\'impôt à connaître',
      'Plus-values mobilières et abattements'
    ],
    avant: [
      'Un client te dit flat tax 30 %. De quoi ces 30 % sont-ils faits ?',
      'Quelle différence entre taux moyen et tranche marginale, et laquelle sert au conseil ?',
      'Une réduction d\'impôt et un crédit d\'impôt, ce n\'est pas pareil. Pourquoi ?'
    ],
    client: [
      'Je gagne 60 000 euros par an. Je suis dans quelle tranche, et ça veut dire quoi ?',
      'Mon conseiller me parle de défiscaliser. Est-ce que c\'est fait pour moi ?',
      'Sur mes dividendes, je paie quoi exactement ?'
    ],
    fiche: ''
  },

  /* ======================== PRIORITÉ HAUTE ======================== */
  {
    id: 'pea',
    n: 4,
    titre: 'Plan d\'épargne en actions',
    page: 22,
    pages: [22, 23],
    priorite: 'haute',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Qui peut ouvrir, combien de plans, plafond de versement',
      'Titres éligibles et zone géographique',
      'PEA-PME : plafond et cumul',
      'Fiscalité selon l\'ancienneté du plan',
      'Retrait avant et après 5 ans : effet sur le plan',
      'Cas de sortie sans clôture',
      'Transfert et date d\'ouverture, ce qui compte vraiment'
    ],
    avant: [
      'Quel est le plafond du PEA, et est-ce que les gains comptent dans ce plafond ?',
      'Après 5 ans, un retrait est exonéré de quoi exactement, et pas de quoi ?',
      'Quelles actions peut-on mettre dedans, et lesquelles sont exclues ?'
    ],
    client: [
      'J\'ai ouvert un PEA il y a 6 ans. Je retire 10 000 euros, je paie quoi ?',
      'Je veux acheter des actions américaines. Mon PEA sert-il à quelque chose ?',
      'Assurance vie ou PEA, pour placer 50 000 euros sur dix ans ?'
    ],
    fiche: ''
  },
  {
    id: 'titres1',
    n: 5,
    titre: 'Titres et bourse 1, valeurs mobilières',
    page: 18,
    pages: [18, 19],
    priorite: 'haute',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Action et obligation : les droits attachés à chacune',
      'OPCVM, FCP, SICAV : qui détient quoi',
      'ETF et gestion indicielle',
      'Risque, volatilité, horizon de placement',
      'Compte-titres ordinaire : fonctionnement et fiscalité',
      'Revenus : dividendes, coupons, plus-values'
    ],
    avant: [
      'Un actionnaire et un obligataire, lequel est payé en premier si l\'entreprise coule ?',
      'Quelle différence concrète entre une SICAV et un FCP pour le client ?',
      'Pourquoi une obligation perd-elle de la valeur quand les taux montent ?'
    ],
    client: [
      'C\'est quoi la différence entre une action et une obligation, simplement ?',
      'On me propose un fonds. Comment je sais s\'il est risqué ?'
    ],
    fiche: ''
  },
  {
    id: 'titres2',
    n: 6,
    titre: 'Titres et bourse 2, points clés',
    page: 20,
    pages: [20, 21],
    priorite: 'haute',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Les ordres de bourse et leur usage',
      'Marchés réglementés et organisation',
      'Frais : courtage, droits de garde, frais de gestion',
      'Information de l\'investisseur et document d\'information clé',
      'Profil de risque et devoir de conseil'
    ],
    avant: [
      'Ordre au marché ou ordre à cours limité, lequel protège le client, et de quoi ?',
      'Quels frais paie un client qui détient un fonds pendant dix ans ?',
      'Que doit contenir le conseil avant de vendre un produit financier ?'
    ],
    client: [
      'Je veux acheter cette action mais pas à n\'importe quel prix. Comment on fait ?',
      'Au final, ça me coûte combien par an, tout compris ?'
    ],
    fiche: ''
  },
  {
    id: 'protege',
    n: 7,
    titre: 'Patrimoine du mineur et du majeur protégé',
    page: 8,
    pages: [8, 9],
    priorite: 'haute',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Administration légale : qui signe pour un mineur',
      'Actes d\'administration et actes de disposition',
      'Autorisation du juge : dans quels cas',
      'Sauvegarde de justice, curatelle, tutelle : le degré de protection',
      'Habilitation familiale et mandat de protection future',
      'Ce qu\'on peut ouvrir au nom d\'un mineur, et ce qu\'on ne peut pas'
    ],
    avant: [
      'Les parents veulent clôturer le livret de leur fils de 12 ans. Ils peuvent ?',
      'Curatelle et tutelle, quelle est la différence pour une signature en agence ?',
      'À quoi sert un mandat de protection future, et quand le signe-t-on ?'
    ],
    client: [
      'Ma mère perd la tête. Je veux gérer ses comptes. Par quoi je commence ?',
      'Je veux placer l\'argent reçu par ma fille de 8 ans. Qu\'est-ce qui est possible ?'
    ],
    fiche: ''
  },

  /* ======================= PRIORITÉ MOYENNE ======================= */
  {
    id: 'credits',
    n: 8,
    titre: 'Crédits aux particuliers',
    page: 28,
    pages: [28, 29, 30, 31, 32, 33],
    priorite: 'moyenne',
    etat: 'en_cours',
    pagesFaites: [28, 29, 31],
    notions: [
      'Crédit à la consommation : seuils, durée, rétractation',
      'Crédit immobilier : offre, délai de réflexion, condition suspensive',
      'TAEG : ce qu\'il contient, et le taux d\'usure',
      'Taux d\'endettement, reste à vivre, saut de charge',
      'Garanties : caution, hypothèque, privilège de prêteur',
      'Remboursement anticipé et indemnités',
      'Fichiers FICP et FCC',
      'Prêts aidés et prêts réglementés'
    ],
    avant: [
      'Un client a 10 jours pour réfléchir à une offre de prêt immobilier. À partir de quand ?',
      'Quel taux d\'endettement maximum retient-on aujourd\'hui, et assurance comprise ou pas ?',
      'Caution ou hypothèque, qu\'est-ce qui coûte le moins cher au client, et pourquoi ?'
    ],
    client: [
      'Je gagne 2 500 euros net. Je peux emprunter combien, et sur quoi vous vous basez ?',
      'Pourquoi mon TAEG est plus élevé que le taux que vous m\'avez annoncé ?',
      'Je veux rembourser mon crédit par anticipation. Ça va me coûter quoi ?',
      'Je suis fiché à la Banque de France. C\'est mort pour un crédit ?'
    ],
    fiche: 'À RÉÉCRIRE AVEC TES MOTS. Cette fiche est un point de départ, pas une vérité.\n\nUn crédit, c\'est trois questions dans l\'ordre : combien il peut rembourser, sur combien de temps, et qui garantit si ça tourne mal.\n\nLa capacité : 35 % des revenus nets, assurance comprise. Ce qui reste après, c\'est le reste à vivre, et c\'est ce qui fait accepter ou refuser un dossier limite.\n\nLe TAEG, c\'est le prix total et non le taux nominal. Il englobe les intérêts, l\'assurance, les frais de dossier et de garantie. C\'est le seul chiffre comparable d\'une banque à l\'autre, et il doit rester sous le taux d\'usure.\n\nLes délais protègent le client, et un entretien peut les demander : 14 jours de rétractation en crédit à la consommation, 10 jours de réflexion obligatoires en crédit immobilier avant de pouvoir accepter l\'offre.\n\nLa garantie : la caution d\'un organisme est souvent moins chère qu\'une hypothèque et une partie peut être restituée à la fin. L\'hypothèque coûte des frais d\'acte et une mainlevée en cas de revente anticipée.\n\nÀ vérifier dans le mémento : les seuils exacts du crédit à la consommation, la durée maximale retenue en immobilier, et le plafond des indemnités de remboursement anticipé.'
  },
  {
    id: 'epargne',
    n: 9,
    titre: 'Produits bancaires d\'épargne',
    page: 16,
    pages: [16, 17],
    priorite: 'moyenne',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Livret A et LDDS : plafonds, taux, fiscalité, qui peut ouvrir',
      'LEP : conditions de ressources et avantage',
      'Livret jeune',
      'Comptes et plans d\'épargne logement : phase d\'épargne et droit à prêt',
      'Comptes à terme et livrets bancaires fiscalisés',
      'Garantie des dépôts',
      'Arbitrage liquidité, rendement, fiscalité'
    ],
    avant: [
      'Quels plafonds pour le Livret A et le LDDS, et les intérêts comptent-ils dedans ?',
      'Qui a droit au LEP, et pourquoi est-il si peu souscrit ?',
      'À quoi sert vraiment un PEL aujourd\'hui ?'
    ],
    client: [
      'J\'ai 40 000 euros qui dorment sur mon compte courant. Je fais quoi ?',
      'Mon Livret A est plein. Et ensuite ?'
    ],
    fiche: ''
  },
  {
    id: 'emprunteur',
    n: 10,
    titre: 'Assurance emprunteur',
    page: 34,
    pages: [34, 35],
    priorite: 'moyenne',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Garanties : décès, PTIA, incapacité, invalidité, perte d\'emploi',
      'Quotités et répartition entre co-emprunteurs',
      'Formalités médicales et questionnaire de santé',
      'Droit à l\'oubli et convention AERAS',
      'Délégation d\'assurance et équivalence des garanties',
      'Résiliation à tout moment',
      'Franchise, carence, exclusions'
    ],
    avant: [
      'Deux emprunteurs, quelle quotité conseiller et pourquoi pas toujours 50 et 50 ?',
      'Dans quels cas n\'y a-t-il plus de questionnaire de santé ?',
      'Que peut faire un client qui trouve une assurance moins chère après la signature ?'
    ],
    client: [
      'On m\'impose l\'assurance de la banque. J\'ai le droit de refuser ?',
      'J\'ai eu un cancer il y a huit ans. Je dois le déclarer ?'
    ],
    fiche: ''
  },

  /* ======================== PRIORITÉ FAIBLE ======================= */
  {
    id: 'iard',
    n: 11,
    titre: 'Assurances IARD',
    page: 36,
    pages: [36, 37, 38, 39],
    priorite: 'faible',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Principe indemnitaire et règle proportionnelle',
      'Multirisque habitation : garanties et exclusions courantes',
      'Auto : garanties obligatoires et facultatives, bonus-malus',
      'Franchise, vétusté, valeur à neuf',
      'Déclaration de sinistre et délais',
      'Résiliation : échéance, loi Hamon, loi Chatel'
    ],
    avant: [
      'Pourquoi un assureur peut-il indemniser moins que la valeur déclarée ?',
      'Qu\'est-ce qui est obligatoire en auto, et qu\'est-ce qui ne l\'est pas ?',
      'Sous quel délai déclarer un dégât des eaux, et un vol ?'
    ],
    client: [
      'Mon voisin a inondé mon salon. Qui paie quoi ?'
    ],
    fiche: ''
  },
  {
    id: 'gav',
    n: 12,
    titre: 'GAV et assurance scolaire',
    page: 40,
    pages: [40, 41],
    priorite: 'faible',
    etat: 'a_faire',
    pagesFaites: [],
    notions: [
      'Garantie des accidents de la vie : ce qu\'elle couvre vraiment',
      'Seuil d\'intervention et taux d\'incapacité',
      'Accident de la vie privée et tiers responsable',
      'Assurance scolaire et extrascolaire : individuelle accident, responsabilité civile'
    ],
    avant: [
      'À quoi sert une GAV quand il n\'y a aucun tiers responsable ?',
      'Quel seuil déclenche l\'indemnisation, et pourquoi ce chiffre compte ?',
      'L\'assurance scolaire est-elle obligatoire ?'
    ],
    client: [
      'Mon fils s\'est cassé la jambe tout seul dans le jardin. Je suis couvert ?'
    ],
    fiche: ''
  },
  {
    id: 'compte',
    n: 13,
    titre: 'Le compte bancaire',
    page: 24,
    pages: [24, 25],
    priorite: 'faible',
    etat: 'lu',
    pagesFaites: [24, 25],
    notions: [
      'Convention de compte et droit au compte',
      'Compte joint : solidarité, et ce qui se passe en cas d\'incident',
      'Compte indivis et compte collectif',
      'Clôture : à l\'initiative du client, à l\'initiative de la banque',
      'Décès du titulaire : compte individuel et compte joint',
      'Frais, plafonnement des frais d\'incident, offre clientèle fragile',
      'Mobilité bancaire',
      'Saisies et solde bancaire insaisissable'
    ],
    avant: [
      'Une banque peut-elle refuser d\'ouvrir un compte, et que fait le client ensuite ?',
      'Un chèque sans provision sur un compte joint, qui est interdit bancaire ?',
      'Au décès du titulaire, que devient un compte joint ?'
    ],
    client: [
      'On me refuse un compte dans trois banques. Je fais quoi ?',
      'On se sépare. Comment on ferme le compte joint sans histoires ?',
      'Mon père est décédé, et la banque a bloqué son compte. C\'est normal ?'
    ],
    fiche: 'À RÉÉCRIRE AVEC TES MOTS. Cette fiche est un point de départ, pas une vérité.\n\nLe compte, c\'est un contrat. La convention de compte est écrite, remise au client, et toute modification de tarif se signale à l\'avance.\n\nPersonne ne reste sans compte. Après un refus écrit, la Banque de France désigne un établissement, qui doit ouvrir un compte et fournir les services bancaires de base gratuitement.\n\nLe compte joint, c\'est la solidarité dans les deux sens : chacun peut tout faire seul, et chacun répond de tout. En cas de chèque sans provision, les deux titulaires sont touchés, sauf si un responsable a été désigné à l\'avance. Un cotitulaire peut dénoncer le compte, ce qui le transforme en compte indivis ou le bloque.\n\nLe compte indivis, c\'est l\'inverse : signature de tous pour agir.\n\nAu décès, le compte individuel est bloqué et son solde entre dans la succession. Le compte joint, lui, continue de fonctionner pour le survivant, sauf opposition des héritiers.\n\nÀ vérifier dans le mémento : le préavis de clôture à l\'initiative de la banque, les plafonds de frais d\'incident, le délai de la mobilité bancaire et le montant du solde bancaire insaisissable.'
  },
  {
    id: 'carte',
    n: 14,
    titre: 'La carte bancaire',
    page: 26,
    pages: [26, 27],
    priorite: 'faible',
    etat: 'lu',
    pagesFaites: [26, 27],
    notions: [
      'Débit immédiat et débit différé',
      'Carte de retrait, de paiement, à autorisation systématique',
      'Plafonds et leur modification',
      'Opposition : délais et effets',
      'Responsabilité du titulaire avant et après opposition',
      'Fraude et remboursement, authentification forte',
      'Assurances et assistance liées à la carte'
    ],
    avant: [
      'Carte volée et utilisée avant l\'opposition : le client paie quoi ?',
      'Quelle différence de trésorerie entre débit immédiat et débit différé ?',
      'Pourquoi propose-t-on une carte à autorisation systématique à certains clients ?'
    ],
    client: [
      'On m\'a débité 400 euros à l\'autre bout de la France. Je ne suis pas sorti de chez moi.',
      'Je pars au Canada deux semaines. Il y a quoi dans ma carte comme assurances ?'
    ],
    fiche: ''
  }
];
