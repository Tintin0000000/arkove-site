/* ------------------------------------------------------------------
   HORS LIVRE
   Ce que le mémento Basic'Job Particuliers 2026 ne couvre pas,
   et qui tombe en entretien de gestion de patrimoine.

     titre     le sujet
     pourquoi  pourquoi il tombe en entretien
     etat      où tu en es : 'terrain' | 'a_faire' | 'en_cours'
     attendu   ce qu'un jury attend de toi là-dessus
     sources   où aller chercher. À compléter.
   ------------------------------------------------------------------ */

window.BJ_HORSLIVRE = [
  {
    id: 'assurance-vie',
    notions: ['Fiscalité des rachats selon l\'ancienneté', 'Abattement annuel', 'Clause bénéficiaire', 'Primes versées avant et après 70 ans', 'Fonds en euros, unités de compte, arbitrages'],
    titre: 'Assurance vie',
    pourquoi: 'Premier produit patrimonial en France. Posé dans pratiquement tous les entretiens, souvent en première question technique.',
    etat: 'terrain',
    attendu: 'Fiscalité des rachats selon l\'ancienneté, abattement annuel, clause bénéficiaire, régimes des primes avant et après 70 ans, unités de compte et fonds en euros, arbitrages.',
    sources: 'Ton terrain chez GAN. Documentation produit et conditions générales des contrats que tu vends. Fiches de l\'autorité de contrôle.'
  },
  {
    id: 'per',
    notions: ['Déductibilité à l\'entrée et plafond', 'Fiscalité de sortie en capital et en rente', 'Cas de déblocage anticipé', 'Transferts', 'PER individuel et PER d\'entreprise'],
    titre: 'Plan d\'épargne retraite',
    pourquoi: 'Tu en vends déjà. Un jury te demandera l\'arbitrage PER contre assurance vie, et attend un raisonnement sur la tranche marginale.',
    etat: 'terrain',
    attendu: 'Déductibilité à l\'entrée et plafond, fiscalité de sortie en capital et en rente, cas de déblocage anticipé, transferts, PER individuel et PER d\'entreprise.',
    sources: 'Ton terrain chez GAN. Les simulations que tu fais déjà pour les clients, à reprendre avec les chiffres.'
  },
  {
    id: 'immobilier',
    notions: ['Détention directe et indirecte', 'SCI à l\'impôt sur le revenu ou sur les sociétés', 'Régimes locatifs', 'SCPI', 'Démembrement immobilier', 'Effet de levier du crédit'],
    titre: 'Immobilier patrimonial',
    pourquoi: 'C\'est souvent le premier actif du client. Un conseiller qui ne sait pas parler SCI, nue-propriété ou SCPI ne tient pas un rendez-vous.',
    etat: 'a_faire',
    attendu: 'Détention directe et indirecte, SCI à l\'impôt sur le revenu ou sur les sociétés, régimes locatifs, SCPI, démembrement immobilier, effet de levier du crédit.',
    sources: 'À choisir et à noter ici. Un manuel de gestion de patrimoine, et un échange avec un notaire ou un conseiller en gestion de patrimoine.'
  },
  {
    id: 'ifi',
    notions: ['Seuil d\'assujettissement', 'Assiette immobilière et passif déductible', 'Abattement sur la résidence principale', 'Plafonnement', 'Leviers de réduction'],
    titre: 'Impôt sur la fortune immobilière',
    pourquoi: 'Clientèle de banque privée. Dès qu\'un client a plusieurs biens, la question arrive, et elle sert de test.',
    etat: 'a_faire',
    attendu: 'Seuil d\'assujettissement, assiette immobilière, passif déductible, abattement sur la résidence principale, plafonnement, et les leviers de réduction.',
    sources: 'À choisir et à noter ici. La documentation fiscale officielle est la seule base fiable sur les seuils.'
  }
];

/* Avertissement affiché sur la liste des chapitres et dans la section Hors livre. */
window.BJ_HORSLIVRE_AVERTISSEMENT =
  'Le mémento Basic\'Job Particuliers 2026 ne couvre ni l\'assurance vie, ni le PER, ni l\'immobilier patrimonial, ni l\'IFI. Ce sont les quatre sujets les plus demandés en entretien de gestion de patrimoine. Travailler les 14 chapitres à fond ne suffira pas.';
