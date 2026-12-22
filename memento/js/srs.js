/* ==================================================================
   RÉPÉTITION ESPACÉE, CARNET D'ERREURS, PAQUET DU JOUR,
   STATISTIQUES ET ACTION UNIQUE.
   ================================================================== */

(function () {
  'use strict';

  BJ.INTERVALLES = [1, 3, 7, 14, 30];

  /* ======================== Cartes ========================= */

  BJ.Srs = {};

  BJ.Srs.etatCarte = function (id) {
    return BJ.etat.cartes[id] || null;
  };

  function etatCarteOuNeuf(id) {
    if (!BJ.etat.cartes[id]) {
      BJ.etat.cartes[id] = { boite: 0, du: BJ.aujourdhui(), reussites: 0, echecs: 0, vu: null, serie: 0 };
    }
    return BJ.etat.cartes[id];
  }

  BJ.Srs.reussite = function (id) {
    var e = etatCarteOuNeuf(id);
    e.boite = Math.min(e.boite + 1, BJ.INTERVALLES.length);
    e.du = BJ.plusJours(BJ.aujourdhui(), BJ.INTERVALLES[e.boite - 1]);
    e.reussites++;
    e.serie = (e.serie || 0) + 1;
    e.vu = BJ.aujourdhui();
    return e;
  };

  BJ.Srs.echec = function (id) {
    var e = etatCarteOuNeuf(id);
    e.boite = 0;
    e.du = BJ.aujourdhui();
    e.echecs++;
    e.serie = 0;
    e.vu = BJ.aujourdhui();
    return e;
  };

  BJ.Srs.prochaineRevision = function (id) {
    var e = BJ.etat.cartes[id];
    if (!e || e.boite === 0) { return null; }
    return e.du;
  };

  /* Cartes déjà vues et dues aujourd'hui. */
  BJ.Srs.cartesDues = function () {
    var l = BJ.cartes(), out = [], i, e;
    for (i = 0; i < l.length; i++) {
      e = BJ.etat.cartes[l[i].id];
      if (e && e.boite > 0 && BJ.estDu(e.du)) { out.push(l[i]); }
      if (e && e.boite === 0 && e.vu && e.vu !== BJ.aujourdhui()) { out.push(l[i]); }
    }
    return out;
  };

  /* Cartes jamais travaillées. */
  BJ.Srs.cartesNouvelles = function () {
    var l = BJ.cartes(), out = [], i;
    for (i = 0; i < l.length; i++) {
      if (!BJ.etat.cartes[l[i].id]) { out.push(l[i]); }
    }
    return out;
  };

  /* ==================== Carnet d'erreurs =================== */

  BJ.Carnet = {};

  BJ.Carnet.cleCarte = function (carteId) { return 'carte:' + carteId; };
  BJ.Carnet.cleNotion = function (chId, index) { return 'notion:' + chId + ':' + index; };
  BJ.Carnet.cleOral = function (qid) { return 'oral:' + qid; };

  /* Entre une notion ratée. Si elle existe déjà, la série repart de zéro. */
  BJ.Carnet.ajouter = function (cle, label, chId, origine, carteId) {
    var e = BJ.etat.carnet[cle];
    if (!e) {
      e = BJ.etat.carnet[cle] = {
        label: label,
        ch: chId,
        origine: origine,
        carteId: carteId || null,
        serie: 0,
        du: BJ.aujourdhui(),
        cree: BJ.aujourdhui(),
        vu: null,
        passages: 0,
        resolu: null
      };
    } else {
      e.serie = 0;
      e.resolu = null;
      e.du = BJ.aujourdhui();
      e.label = label || e.label;
    }
    return e;
  };

  BJ.Carnet.reussite = function (cle) {
    var e = BJ.etat.carnet[cle];
    if (!e) { return null; }
    e.serie = (e.serie || 0) + 1;
    e.passages = (e.passages || 0) + 1;
    e.vu = BJ.aujourdhui();
    if (e.serie >= BJ.SUCCES_POUR_SORTIR) {
      e.resolu = BJ.aujourdhui();
      e.du = null;
    } else {
      e.du = BJ.plusJours(BJ.aujourdhui(), 1);
    }
    return e;
  };

  BJ.Carnet.echec = function (cle) {
    var e = BJ.etat.carnet[cle];
    if (!e) { return null; }
    e.serie = 0;
    e.passages = (e.passages || 0) + 1;
    e.vu = BJ.aujourdhui();
    e.resolu = null;
    e.du = BJ.aujourdhui();
    return e;
  };

  function listerCarnet(filtre) {
    var out = [], k, e;
    for (k in BJ.etat.carnet) {
      if (!BJ.etat.carnet.hasOwnProperty(k)) { continue; }
      e = BJ.etat.carnet[k];
      if (filtre(e)) { out.push({ cle: k, e: e }); }
    }
    return out;
  }

  BJ.Carnet.actifs = function () {
    return listerCarnet(function (e) { return !e.resolu; });
  };

  BJ.Carnet.dus = function () {
    return listerCarnet(function (e) { return !e.resolu && BJ.estDu(e.du); });
  };

  BJ.Carnet.resolus = function () {
    return listerCarnet(function (e) { return !!e.resolu; });
  };

  BJ.Carnet.parChapitre = function (chId) {
    return listerCarnet(function (e) { return e.ch === chId && !e.resolu; });
  };

  /* ===================== Paquet du jour ==================== */

  /* Un élément de paquet :
       { type, cle, carteId, carte, label, ch }
     type = 'carnet' | 'revision' | 'nouvelle'                        */

  BJ.Srs.paquetDuJour = function (limite) {
    if (!limite) { limite = BJ.PAQUET_MAX; }
    var paquet = [], dejaVu = {}, i, c, e, item;

    /* 1. Le carnet d'erreurs, priorité absolue. */
    var carnet = BJ.melange(BJ.Carnet.dus());
    for (i = 0; i < carnet.length && paquet.length < limite; i++) {
      e = carnet[i].e;
      item = {
        type: 'carnet',
        cle: carnet[i].cle,
        carteId: e.carteId,
        carte: e.carteId ? BJ.carte(e.carteId) : null,
        label: e.label,
        ch: e.ch
      };
      paquet.push(item);
      if (e.carteId) { dejaVu[e.carteId] = true; }
    }

    /* 2. Les révisions dues, mélangées entre chapitres. */
    var dues = BJ.melange(BJ.Srs.cartesDues());
    for (i = 0; i < dues.length && paquet.length < limite; i++) {
      c = dues[i];
      if (dejaVu[c.id]) { continue; }
      dejaVu[c.id] = true;
      paquet.push({ type: 'revision', cle: null, carteId: c.id, carte: c, label: c.q, ch: c.ch });
    }

    /* 3. Les cartes neuves, par priorité de chapitre, une par chapitre à tour de rôle. */
    var neuves = BJ.Srs.cartesNouvelles(), parCh = {}, ordre = [], ch;
    for (i = 0; i < neuves.length; i++) {
      if (dejaVu[neuves[i].id]) { continue; }
      ch = neuves[i].ch;
      if (!parCh[ch]) { parCh[ch] = []; ordre.push(ch); }
      parCh[ch].push(neuves[i]);
    }
    ordre.sort(function (a, b) {
      var ca = BJ.chapitre(a), cb = BJ.chapitre(b);
      var pa = ca ? BJ.PRIORITES[ca.priorite] : 9, pb = cb ? BJ.PRIORITES[cb.priorite] : 9;
      if (pa !== pb) { return pa - pb; }
      return (ca ? ca.n : 99) - (cb ? cb.n : 99);
    });
    var reste = true;
    while (reste && paquet.length < limite) {
      reste = false;
      for (i = 0; i < ordre.length && paquet.length < limite; i++) {
        if (parCh[ordre[i]].length) {
          c = parCh[ordre[i]].shift();
          paquet.push({ type: 'nouvelle', cle: null, carteId: c.id, carte: c, label: c.q, ch: c.ch });
          reste = true;
        }
      }
    }

    return paquet;
  };

  /* ====================== Statistiques ===================== */

  BJ.Stats = {};

  BJ.Stats.resume = function () {
    var ch = BJ.chapitres(), i, e, s = {
      aRevoir: 0,
      carnetDus: 0,
      carnetActifs: BJ.Carnet.actifs().length,
      carnetResolus: BJ.Carnet.resolus().length,
      cartesDues: 0,
      cartesNeuves: BJ.Srs.cartesNouvelles().length,
      cartesTotal: BJ.cartes().length,
      cartesVues: 0,
      chapitresTermines: 0,
      chapitresEnCours: 0,
      chapitresIntacts: 0,
      chapitresTotal: ch.length,
      minutesLecture: 0,
      oraux: (BJ.etat.entretiens || []).length,
      joursActifs: (BJ.etat.joursActifs || []).length
    };
    s.carnetDus = BJ.Carnet.dus().length;
    s.cartesDues = BJ.Srs.cartesDues().length;
    s.reprisesDues = BJ.Plan.revisionsDues().length;
    s.aRevoir = s.carnetDus + s.cartesDues + s.reprisesDues;

    var k;
    for (k in BJ.etat.cartes) {
      if (BJ.etat.cartes.hasOwnProperty(k)) { s.cartesVues++; }
    }

    for (i = 0; i < ch.length; i++) {
      e = BJ.etat.chapitres[ch[i].id];
      if (!e) { s.chapitresIntacts++; continue; }
      s.minutesLecture += Math.round((e.secondesLecture || 0) / 60);
      if (e.termine) { s.chapitresTermines++; }
      else if (e.etapeMax > 1 || (e.pagesLues && e.pagesLues.length)) { s.chapitresEnCours++; }
      else { s.chapitresIntacts++; }
    }
    return s;
  };

  /* Chapitre à ouvrir ensuite : le plus avancé non terminé, sinon le plus prioritaire. */
  BJ.Stats.chapitreSuivant = function () {
    var ch = BJ.chapitres(), i, e, enCours = null, neuf = null, c;
    var tri = ch.slice(0).sort(function (a, b) {
      var pa = BJ.PRIORITES[a.priorite], pb = BJ.PRIORITES[b.priorite];
      if (pa !== pb) { return pa - pb; }
      return a.n - b.n;
    });
    for (i = 0; i < tri.length; i++) {
      c = tri[i];
      e = BJ.etat.chapitres[c.id];
      if (e && e.termine) { continue; }
      if (e && e.etapeMax > 1) { if (!enCours) { enCours = c; } }
      else if (!neuf) { neuf = c; }
    }
    return enCours || neuf || null;
  };

  /* ===================== L'action unique =================== */

  BJ.Action = {};

  BJ.Action.suivante = function () {
    var s = BJ.Stats.resume();

    if (s.carnetDus > 0) {
      return {
        sur: 'Carnet d\'erreurs',
        titre: s.carnetDus + ' ' + BJ.pluriel(s.carnetDus, 'notion à reprendre', 'notions à reprendre'),
        texte: 'Ce sont tes erreurs. Elles passent avant tout le reste, et elles reviendront jusqu\'à trois réussites de suite.',
        bouton: 'Commencer',
        lien: '#/cartes'
      };
    }

    if (s.cartesDues > 0) {
      return {
        sur: 'Révision du jour',
        titre: s.cartesDues + ' ' + BJ.pluriel(s.cartesDues, 'carte à revoir', 'cartes à revoir'),
        texte: 'Mélangées entre chapitres. Réponds avant de retourner la carte, sinon ça ne compte pas.',
        bouton: 'Commencer',
        lien: '#/cartes'
      };
    }

    var plan = BJ.Plan.calculer(), i, b, x;
    for (i = 0; i < plan.aujourdhui.blocs.length; i++) {
      b = plan.aujourdhui.blocs[i];
      if (b.fait) { continue; }
      x = BJ.Plan.info(b.id);
      var reprise = b.type === 'revision';
      return {
        sur: reprise ? 'Reprise programmée' : 'Au planning aujourd\'hui',
        titre: x.titre,
        texte: reprise
          ? 'Restitue sans relire. C\'est là qu\'on voit ce qui est resté.'
          : (x.horsLivre ? 'Sujet hors livre. Environ ' + b.min + ' minutes.' : 'Protocole en 5 étapes. Environ ' + b.min + ' minutes aujourd\'hui.'),
        bouton: 'Commencer',
        lien: reprise ? '#/revoir/' + b.id : x.lien
      };
    }
    var finiDuJour = plan.aujourdhui.blocs.length > 0 || plan.aujourdhui.consolidation;

    var c = finiDuJour ? null : BJ.Stats.chapitreSuivant();
    if (c) {
      var e = BJ.etat.chapitres[c.id];
      var enCours = e && e.etapeMax > 1;
      return {
        sur: enCours ? 'Chapitre en cours' : BJ.PRIORITE_NOM[c.priorite],
        titre: c.titre,
        texte: enCours
          ? 'Étape ' + e.etape + ' sur 5. Reprends là où tu t\'es arrêté.'
          : 'Protocole complet en 5 étapes. Commence par les trois questions, livre fermé.',
        bouton: enCours ? 'Reprendre' : 'Ouvrir le chapitre',
        lien: '#/chapitre/' + c.id
      };
    }

    if (s.cartesNeuves > 0 && !finiDuJour) {
      return {
        sur: 'Flashcards',
        titre: s.cartesNeuves + ' ' + BJ.pluriel(s.cartesNeuves, 'carte neuve', 'cartes neuves'),
        texte: 'Les chapitres sont passés. Il reste des cartes à travailler une première fois.',
        bouton: 'Commencer',
        lien: '#/cartes'
      };
    }

    return {
      sur: 'Mode entretien',
      titre: 'Une question, soixante secondes',
      texte: 'Rien d\'autre d\'exigible aujourd\'hui. C\'est exactement le moment de t\'entendre répondre à voix haute.',
      bouton: 'Tirer une question',
      lien: '#/entretien'
    };
  };

  /* ================= Journal des séances ================== */

  BJ.journaliser = function (type, detail) {
    if (!BJ.etat.seances) { BJ.etat.seances = []; }
    BJ.etat.seances.push({
      date: BJ.aujourdhui(),
      type: type,
      detail: detail || null
    });
    if (BJ.etat.seances.length > 300) { BJ.etat.seances.shift(); }
    BJ.sauver();
  };

}());
