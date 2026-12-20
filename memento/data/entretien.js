/* ------------------------------------------------------------------
   QUESTIONS DE MODE ENTRETIEN
   Fichier à éditer à la main.

     id      unique
     ch      id du chapitre concerné, ou 'transverse', ou 'parcours'
     q       la question, telle qu'un recruteur la poserait
     attendu ce que le jury veut entendre. Une ligne. Sert à l'auto-notation,
             jamais affiché avant que tu aies répondu.

   Ajoute les tiennes au fil des entretiens blancs.
   ------------------------------------------------------------------ */

window.BJ_ENTRETIEN = [

  /* ------------------------- Parcours ------------------------- */
  { id: 'e01', ch: 'parcours', q: 'Présentez-vous en une minute.',
    attendu: 'Qui tu es, ce que tu vends aujourd\'hui chez GAN, et pourquoi la gestion de patrimoine. Pas de récit chronologique.' },
  { id: 'e02', ch: 'parcours', q: 'Vous vendez de l\'assurance vie et des PER depuis un an. Qu\'est-ce que ça vous a appris que l\'école ne vous apprendra pas ?',
    attendu: 'Un exemple précis de client, et ce que tu en as tiré. Pas une généralité sur le contact humain.' },
  { id: 'e03', ch: 'parcours', q: 'Pourquoi la banque privée plutôt que rester en réseau d\'assurance ?',
    attendu: 'Une raison technique, pas une raison de prestige. Complexité patrimoniale, conseil global, durée de la relation.' },
  { id: 'e04', ch: 'parcours', q: 'Quelle est votre plus grosse lacune technique aujourd\'hui ?',
    attendu: 'Une vraie lacune nommée, et ce que tu fais pour la combler. Une fausse modestie se voit.' },
  { id: 'e05', ch: 'parcours', q: 'Un client vous demande quelque chose que vous ne savez pas. Racontez.',
    attendu: 'Je vérifie et je vous réponds, puis le rappel effectivement passé. C\'est la réponse attendue, et c\'est la vérité.' },
  { id: 'e06', ch: 'parcours', q: 'Qu\'avez-vous lu ou suivi récemment sur la gestion de patrimoine ?',
    attendu: 'Une source nommée et une idée retenue. Une réponse vague vaut un non.' },

  /* ------------------------ Transverse ------------------------ */
  { id: 'e07', ch: 'transverse', q: 'Un client arrive avec 300 000 euros à placer. Par quoi commencez-vous ?',
    attendu: 'Des questions avant des produits : situation familiale, régime matrimonial, horizon, revenus, fiscalité, projets, épargne de précaution déjà constituée.' },
  { id: 'e08', ch: 'transverse', q: 'Qu\'est-ce qu\'un bon conseil patrimonial, selon vous ?',
    attendu: 'Un conseil adossé à une situation documentée, traçable, et qui tient si le client change d\'avis dans deux ans.' },
  { id: 'e09', ch: 'transverse', q: 'Comment faites-vous quand l\'intérêt commercial et l\'intérêt du client divergent ?',
    attendu: 'Un exemple concret de produit non vendu, et pourquoi. La conformité n\'est pas un argument en soi.' },
  { id: 'e10', ch: 'transverse', q: 'Un client veut du rendement sans risque. Que lui dites-vous ?',
    attendu: 'Nommer le triangle rendement, risque, liquidité, et reformuler le besoin derrière la demande.' },
  { id: 'e11', ch: 'transverse', q: 'Qu\'est-ce que le devoir de conseil vous oblige à faire, concrètement ?',
    attendu: 'Recueillir, documenter, adapter, tracer. Et savoir dire qu\'un produit n\'est pas adapté.' },
  { id: 'e12', ch: 'transverse', q: 'Dans quel ordre regardez-vous les enveloppes pour un client de 35 ans ?',
    attendu: 'Épargne de précaution, puis horizon et fiscalité. Et justifier l\'ordre, pas le réciter.' },

  /* --------------------- Technique par chapitre --------------------- */
  { id: 'e13', ch: 'couple', q: 'Un couple marié sans contrat vient vous voir. Quelles sont vos trois premières questions ?',
    attendu: 'Date du mariage, biens avant et après, origine des fonds. Le régime détermine tout le reste.' },
  { id: 'e14', ch: 'couple', q: 'Expliquez la différence entre communauté réduite aux acquêts et séparation de biens à un client qui ne connaît rien.',
    attendu: 'Deux phrases, une image concrète, zéro vocabulaire juridique non expliqué.' },
  { id: 'e15', ch: 'couple', q: 'Le chef d\'entreprise marié sans contrat : quel risque, et quelle solution ?',
    attendu: 'Le risque sur les biens communs, et les options, du contrat au changement de régime, avec leurs délais.' },

  { id: 'e16', ch: 'successions', q: 'Quelle est la réserve héréditaire avec deux enfants, et à quoi sert cette notion en conseil ?',
    attendu: 'La fraction, puis à quoi sert la quotité disponible dans une stratégie de transmission.' },
  { id: 'e17', ch: 'successions', q: 'Un client veut avantager son conjoint. Quels outils, dans quel ordre ?',
    attendu: 'Donation entre époux, régime matrimonial, assurance vie, testament. Et les limites de chacun.' },
  { id: 'e18', ch: 'successions', q: 'Pourquoi l\'assurance vie est-elle un outil de transmission, et quelles sont ses limites ?',
    attendu: 'Hors succession civile, fiscalité propre selon l\'âge au versement, et la limite des primes manifestement exagérées.' },
  { id: 'e19', ch: 'successions', q: 'Expliquez le démembrement à un client de 70 ans qui veut aider sa fille.',
    attendu: 'Usufruit, nue-propriété, le barème selon l\'âge, et ce qui se passe au décès.' },

  { id: 'e20', ch: 'fiscalite', q: 'Un client est à 41 %. Qu\'est-ce que ça change à votre conseil ?',
    attendu: 'Tranche marginale, arbitrage entre PFU et barème, et intérêt des enveloppes capitalisantes.' },
  { id: 'e21', ch: 'fiscalite', q: 'De quoi sont faits les 30 % du prélèvement forfaitaire unique ?',
    attendu: 'La part d\'impôt sur le revenu et la part de prélèvements sociaux, chacune nommée.' },
  { id: 'e22', ch: 'fiscalite', q: 'Quand conseillez-vous l\'option pour le barème plutôt que le PFU ?',
    attendu: 'Le raisonnement sur la tranche marginale, et le fait que l\'option est globale sur l\'année.' },

  { id: 'e23', ch: 'pea', q: 'PEA ou assurance vie pour un client de 40 ans sur un horizon de dix ans ?',
    attendu: 'Comparer fiscalité, supports, souplesse de sortie et transmission. Conclure, sans botter en touche.' },
  { id: 'e24', ch: 'pea', q: 'Quels sont les pièges du PEA dont un client ne se doute pas ?',
    attendu: 'Le retrait avant 5 ans, le plafond en versements, les titres non éligibles, l\'importance de la date d\'ouverture.' },

  { id: 'e25', ch: 'titres1', q: 'Expliquez l\'obligation à un client qui croit que c\'est sans risque.',
    attendu: 'Risque de taux, risque de crédit, et liquidité. Avec une image, pas une définition.' },
  { id: 'e26', ch: 'titres2', q: 'Quels frais supporte un client sur un fonds, et lesquels se voient le moins ?',
    attendu: 'Entrée, gestion annuelle, arbitrage, droits de garde. Et l\'effet cumulé sur dix ans.' },

  { id: 'e27', ch: 'protege', q: 'Les enfants d\'une cliente de 85 ans veulent gérer ses comptes. Comment procédez-vous ?',
    attendu: 'Distinguer procuration, habilitation familiale et mesure judiciaire. Et la vigilance sur l\'abus de faiblesse.' },
  { id: 'e28', ch: 'protege', q: 'Que pouvez-vous ouvrir au nom d\'un mineur, et qui signe ?',
    attendu: 'Les produits possibles, les actes d\'administration et de disposition, et quand le juge intervient.' },

  { id: 'e29', ch: 'credits', q: 'Un client veut emprunter. Quelles sont vos questions avant de parler de taux ?',
    attendu: 'Revenus, charges, apport, projet, situation familiale, reste à vivre. Le taux arrive en dernier.' },
  { id: 'e30', ch: 'credits', q: 'Expliquez le TAEG à un client qui compare deux offres.',
    attendu: 'Ce qu\'il contient, pourquoi il est le seul comparable, et le rôle du taux d\'usure.' },
  { id: 'e31', ch: 'credits', q: 'Un dossier à 37 % d\'endettement. Vous faites quoi ?',
    attendu: 'Reste à vivre, saut de charge, apport, patrimoine, et la marge de flexibilité. Pas un refus réflexe.' },

  { id: 'e32', ch: 'epargne', q: 'Un client a 40 000 euros sur son compte courant. Votre démarche ?',
    attendu: 'Épargne de précaution d\'abord, puis horizon et fiscalité. Chiffrer le coût de l\'inaction.' },
  { id: 'e33', ch: 'epargne', q: 'Jusqu\'où va la garantie des dépôts, et sur quoi porte-t-elle ?',
    attendu: 'Le plafond par déposant et par établissement, et ce qui en est exclu.' },

  { id: 'e34', ch: 'emprunteur', q: 'Un client veut changer d\'assurance emprunteur. Que lui dites-vous ?',
    attendu: 'Résiliation à tout moment, équivalence des garanties, et l\'économie réellement possible.' },
  { id: 'e35', ch: 'emprunteur', q: 'Comment répartissez-vous les quotités pour un couple aux revenus déséquilibrés ?',
    attendu: 'Raisonner par la perte de revenu à couvrir, pas par la moitié automatique.' },

  { id: 'e36', ch: 'iard', q: 'Qu\'est-ce que la règle proportionnelle, et comment l\'expliquer sans braquer le client ?',
    attendu: 'La sous-déclaration réduit l\'indemnité dans la même proportion. Avec un exemple chiffré simple.' },
  { id: 'e37', ch: 'gav', q: 'Pourquoi vend-on une GAV, alors que le client a déjà une mutuelle et une prévoyance ?',
    attendu: 'Le trou de couverture : accident de la vie privée sans tiers responsable.' },
  { id: 'e38', ch: 'compte', q: 'Un client se voit refuser un compte. Que lui dites-vous, précisément ?',
    attendu: 'La procédure de droit au compte, étape par étape, et le contenu des services de base.' },
  { id: 'e39', ch: 'carte', q: 'Un client conteste un débit frauduleux. Quelle est la règle ?',
    attendu: 'Le partage de responsabilité avant et après opposition, la négligence grave, et les délais de contestation.' },

  /* ------------------- Les questions qui font mal ------------------- */
  { id: 'e40', ch: 'transverse', q: 'Votre mémento ne traite ni l\'assurance vie, ni le PER, ni l\'IFI. Comment vous êtes-vous formé dessus ?',
    attendu: 'Dire la vérité : le terrain chez GAN pour l\'assurance vie et le PER, et les sources utilisées pour le reste.' },
  { id: 'e41', ch: 'transverse', q: 'Qu\'est-ce que l\'IFI, et qui est concerné ?',
    attendu: 'Assiette immobilière, seuil, redevables. Si tu ne sais pas, dis-le et dis quand tu le sauras.' },
  { id: 'e42', ch: 'transverse', q: 'Assurance vie ou PER pour un client de 45 ans imposé à 41 % ?',
    attendu: 'Déductibilité à l\'entrée contre disponibilité, fiscalité de sortie, et blocage jusqu\'à la retraite.' },
  { id: 'e43', ch: 'transverse', q: 'Un client vous dit que son précédent conseiller lui a mal conseillé. Vous répondez quoi ?',
    attendu: 'Ne jamais démolir un confrère. Revenir aux faits et à la situation actuelle.' },
  { id: 'e44', ch: 'transverse', q: 'Vous avez 22 ans. Pourquoi un client de 60 ans avec deux millions d\'euros vous écouterait ?',
    attendu: 'La rigueur, la méthode, le fait de vérifier, et l\'équipe derrière. Sans arrogance et sans s\'excuser.' }
];
