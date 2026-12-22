/* ------------------------------------------------------------------
   PLANNING DE RÉVISION PAR THÉMATIQUE
   Fichier à éditer à la main.

   Ordre de passage : les essentiels (priorité max, haute, et hors livre)
   thème par thème, puis les autres chapitres, thème par thème.
   'sujets' : id de chapitres (chapters.js) ou de hors livre (horslivre.js).
   Un chapitre absent de tous les thèmes est rangé dans "Autres".
   ------------------------------------------------------------------ */

window.BJ_PLANNING = {

  /* Réglages de départ, modifiables dans l'application. */
  dateEntretien: '2027-01-15',
  jours: [1, 2, 3, 4, 5],     /* 1 = lundi ... 6 = samedi, 0 = dimanche */
  minutes: 30,

  consolidation: 5,           /* derniers jours sans rien de neuf */
  reserve: 10,                /* minutes par séance : cartes, carnet, un oral */

  themes: [
    { id: 'famille', nom: 'Famille et transmission', sujets: ['couple', 'successions', 'assurance-vie', 'protege'] },
    { id: 'impots', nom: 'Fiscalité', sujets: ['fiscalite', 'ifi'] },
    { id: 'placements', nom: 'Placements et retraite', sujets: ['pea', 'titres1', 'titres2', 'per', 'epargne'] },
    { id: 'immobilier', nom: 'Immobilier et crédit', sujets: ['immobilier', 'credits', 'emprunteur'] },
    { id: 'banque', nom: 'Banque au quotidien', sujets: ['compte', 'carte'] },
    { id: 'assurances', nom: 'Assurances dommages et personnes', sujets: ['iard', 'gav'] }
  ]
};
