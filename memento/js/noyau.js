/* ==================================================================
   NOYAU
   Dates, utilitaires, stockage local, export et import.
   Syntaxe volontairement ancienne : var, function, pas de template.
   ================================================================== */

window.BJ = window.BJ || {};

(function () {
  'use strict';

  BJ.VERSION = '1.1.0';
  BJ.CLE = 'bj2026_etat_v1';
  BJ.RAPPEL_SAUVEGARDE_JOURS = 3;
  BJ.PAQUET_MAX = 20;
  BJ.SUCCES_POUR_SORTIR = 3;

  /* ----------------------------- Dates ---------------------------- */

  function deuxChiffres(n) { return n < 10 ? '0' + n : '' + n; }

  BJ.jour = function (d) {
    if (!d) { d = new Date(); }
    return d.getFullYear() + '-' + deuxChiffres(d.getMonth() + 1) + '-' + deuxChiffres(d.getDate());
  };

  BJ.aujourdhui = function () { return BJ.jour(new Date()); };

  BJ.versDate = function (jour) {
    var p = String(jour).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  };

  BJ.plusJours = function (jour, n) {
    var d = BJ.versDate(jour);
    d.setDate(d.getDate() + n);
    return BJ.jour(d);
  };

  /* Nombre de jours de a vers b. Positif si b est après a. */
  BJ.diffJours = function (a, b) {
    var da = BJ.versDate(a), db = BJ.versDate(b);
    return Math.round((db.getTime() - da.getTime()) / 86400000);
  };

  BJ.estDu = function (jour) {
    if (!jour) { return true; }
    return BJ.diffJours(jour, BJ.aujourdhui()) >= 0;
  };

  var MOIS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  BJ.dateFr = function (jour) {
    if (!jour) { return 'jamais'; }
    var d = BJ.versDate(jour);
    return d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear();
  };

  BJ.dureeFr = function (secondes) {
    var m = Math.floor(secondes / 60), s = secondes % 60;
    return m + ':' + deuxChiffres(s);
  };

  BJ.minutesFr = function (minutes) {
    if (minutes < 60) { return minutes + ' min'; }
    var h = Math.floor(minutes / 60);
    return h + ' h ' + deuxChiffres(minutes % 60);
  };

  /* ---------------------------- Texte ----------------------------- */

  BJ.h = function (t) {
    if (t === null || t === undefined) { return ''; }
    return String(t)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  BJ.pluriel = function (n, singulier, pluriel) {
    return n <= 1 ? singulier : (pluriel || singulier + 's');
  };

  /* Choisit une variante de conseil. Stable sur la journée. */
  BJ.conseil = function (cle, decalage) {
    var liste = window.BJ_CONSEILS[cle];
    if (!liste || !liste.length) { return ''; }
    var graine = BJ.aujourdhui().replace(/-/g, '') * 1 + (decalage || 0);
    return liste[graine % liste.length];
  };

  BJ.noteMethode = function (cle, decalage, classe) {
    var t = BJ.conseil(cle, decalage);
    if (!t) { return ''; }
    return '<p class="note-methode ' + (classe || '') + '">' + BJ.h(t) + '</p>';
  };

  BJ.melange = function (tab) {
    var i, j, tmp;
    for (i = tab.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      tmp = tab[i]; tab[i] = tab[j]; tab[j] = tmp;
    }
    return tab;
  };

  /* --------------------------- Catalogue -------------------------- */

  BJ.chapitres = function () { return window.BJ_CHAPITRES; };

  BJ.chapitre = function (id) {
    var l = window.BJ_CHAPITRES, i;
    for (i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return null;
  };

  /* Cartes du fichier de données, plus celles ajoutées dans l'app. */
  BJ.cartes = function () {
    var base = window.BJ_CARTES.slice(0), perso = BJ.etat.cartesPerso || [], i;
    for (i = 0; i < perso.length; i++) { base.push(perso[i]); }
    return base;
  };

  BJ.carte = function (id) {
    var l = BJ.cartes(), i;
    for (i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return null;
  };

  BJ.cartesDuChapitre = function (chId) {
    var l = BJ.cartes(), out = [], i;
    for (i = 0; i < l.length; i++) { if (l[i].ch === chId) { out.push(l[i]); } }
    return out;
  };

  BJ.PRIORITES = { max: 0, haute: 1, moyenne: 2, faible: 3 };
  BJ.PRIORITE_NOM = { max: 'Priorité maximale', haute: 'Priorité haute', moyenne: 'Priorité moyenne', faible: 'Priorité faible' };
  BJ.PRIORITE_COURT = { max: 'Max', haute: 'Haute', moyenne: 'Moyenne', faible: 'Faible' };

  /* --------------------------- Stockage --------------------------- */

  function etatNeuf() {
    return {
      v: 1,
      app: BJ.VERSION,
      theme: 'sombre',
      cree: BJ.aujourdhui(),
      derniereOuverture: null,
      joursActifs: [],
      derniereSauvegarde: null,
      chapitres: {},
      cartes: {},
      carnet: {},
      cartesPerso: [],
      entretiens: [],
      planning: {},
      planJour: null,
      horslivre: {},
      revisions: {},
      brouillons: {},
      seances: []
    };
  }

  /* Au tout premier lancement, on reprend l'état déclaré au 20/12/2026. */
  function amorcer(etat) {
    var l = window.BJ_CHAPITRES, i, c, e;
    for (i = 0; i < l.length; i++) {
      c = l[i];
      if (c.etat === 'lu' || c.etat === 'en_cours') {
        e = etat.chapitres[c.id] = chapitreNeuf();
        e.pagesLues = (c.pagesFaites || []).slice(0);
        e.lectureAnterieure = true;
      }
    }
    return etat;
  }

  function chapitreNeuf() {
    return {
      etape: 1,
      etapeMax: 1,
      avant: ['', '', ''],
      avantFait: null,
      pagesLues: [],
      secondesLecture: 0,
      restitution: '',
      restitutionFait: null,
      rates: [],
      ratesLibres: '',
      client: { question: '', texte: '', notes: { clarte: null, exactitude: null, conformite: null }, date: null },
      fiche: null,
      termine: null,
      lectureAnterieure: false
    };
  }

  BJ.chapitreNeuf = chapitreNeuf;

  BJ.chap = function (id) {
    if (!BJ.etat.chapitres[id]) { BJ.etat.chapitres[id] = chapitreNeuf(); }
    var c = BJ.etat.chapitres[id];
    /* compatibilité ascendante si le format évolue */
    if (!c.client) { c.client = chapitreNeuf().client; }
    if (!c.client.notes) { c.client.notes = { clarte: null, exactitude: null, conformite: null }; }
    if (!c.avant) { c.avant = ['', '', '']; }
    if (!c.pagesLues) { c.pagesLues = []; }
    if (!c.rates) { c.rates = []; }
    return c;
  };

  BJ.charger = function () {
    var brut = null;
    try { brut = window.localStorage.getItem(BJ.CLE); } catch (e) { brut = null; }
    if (!brut) {
      BJ.etat = amorcer(etatNeuf());
      BJ.sauver();
      return;
    }
    try {
      BJ.etat = JSON.parse(brut);
    } catch (e2) {
      BJ.etat = amorcer(etatNeuf());
    }
    var neuf = etatNeuf(), k;
    for (k in neuf) {
      if (neuf.hasOwnProperty(k) && BJ.etat[k] === undefined) { BJ.etat[k] = neuf[k]; }
    }
  };

  var minuterieSauvegarde = null;

  BJ.sauver = function () {
    try {
      window.localStorage.setItem(BJ.CLE, JSON.stringify(BJ.etat));
      BJ.stockageOk = true;
    } catch (e) {
      BJ.stockageOk = false;
    }
  };

  /* Sauvegarde différée, pour la saisie au clavier. */
  BJ.sauverBientot = function () {
    if (minuterieSauvegarde) { window.clearTimeout(minuterieSauvegarde); }
    minuterieSauvegarde = window.setTimeout(function () {
      minuterieSauvegarde = null;
      BJ.sauver();
    }, 400);
  };

  BJ.marquerOuverture = function () {
    var a = BJ.aujourdhui();
    BJ.absenceJours = 0;
    if (BJ.etat.derniereOuverture && BJ.etat.derniereOuverture !== a) {
      BJ.absenceJours = BJ.diffJours(BJ.etat.derniereOuverture, a);
    }
    BJ.etat.derniereOuverture = a;
    if (BJ.etat.joursActifs.length === 0 || BJ.etat.joursActifs[BJ.etat.joursActifs.length - 1] !== a) {
      BJ.etat.joursActifs.push(a);
      if (BJ.etat.joursActifs.length > 400) { BJ.etat.joursActifs.shift(); }
    }
    BJ.sauver();
  };

  BJ.joursDepuisSauvegarde = function () {
    if (!BJ.etat.derniereSauvegarde) {
      return BJ.diffJours(BJ.etat.cree, BJ.aujourdhui());
    }
    return BJ.diffJours(BJ.etat.derniereSauvegarde, BJ.aujourdhui());
  };

  BJ.sauvegardeEnRetard = function () {
    return BJ.joursDepuisSauvegarde() > BJ.RAPPEL_SAUVEGARDE_JOURS;
  };

  /* ----------------------- Export et import ----------------------- */

  BJ.nomFichier = function () {
    return 'memento-' + BJ.aujourdhui() + '.json';
  };

  BJ.exportJSON = function () {
    return JSON.stringify(BJ.etat, null, 2);
  };

  BJ.exporter = function () {
    var texte = BJ.exportJSON();
    BJ.etat.derniereSauvegarde = BJ.aujourdhui();
    BJ.sauver();
    var ok = false;
    try {
      var blob = new Blob([texte], { type: 'application/json' });
      var url = window.URL.createObjectURL(blob);
      var a = document.createElement('a');
      if (a.download !== undefined) {
        a.href = url;
        a.download = BJ.nomFichier();
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        ok = true;
      }
      window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 4000);
    } catch (e) { ok = false; }
    return ok;
  };

  BJ.importer = function (texte) {
    var objet;
    try { objet = JSON.parse(texte); } catch (e) { return 'Fichier illisible. Ce n\'est pas du JSON valide.'; }
    if (!objet || typeof objet !== 'object' || !objet.chapitres || !objet.cartes) {
      return 'Ce fichier ne ressemble pas à une sauvegarde du mémento.';
    }
    var neuf = etatNeuf(), k;
    for (k in neuf) {
      if (neuf.hasOwnProperty(k) && objet[k] === undefined) { objet[k] = neuf[k]; }
    }
    BJ.etat = objet;
    BJ.etat.derniereSauvegarde = BJ.aujourdhui();
    BJ.sauver();
    return null;
  };

  BJ.toutEffacer = function () {
    try { window.localStorage.removeItem(BJ.CLE); } catch (e) {}
    BJ.etat = amorcer(etatNeuf());
    BJ.sauver();
  };

  /* ----------------------------- Thème ---------------------------- */

  BJ.appliquerTheme = function () {
    var clair = BJ.etat.theme === 'clair';
    if (clair) {
      document.documentElement.className = 'clair';
    } else {
      document.documentElement.className = '';
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', clair ? '#f2efe6' : '#0b1611'); }
  };

  BJ.basculerTheme = function () {
    BJ.etat.theme = BJ.etat.theme === 'clair' ? 'sombre' : 'clair';
    BJ.sauver();
    BJ.appliquerTheme();
  };

}());
