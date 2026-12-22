/* ==================================================================
   ROUTEUR, DÉLÉGATION D'ÉVÉNEMENTS, DÉMARRAGE
   ================================================================== */

(function () {
  'use strict';

  var zone, nav;

  var ONGLETS = [
    { cle: 'accueil', lien: '#/', nom: 'Aujourd\'hui', glyphe: 'I' },
    { cle: 'planning', lien: '#/planning', nom: 'Planning', glyphe: 'II' },
    { cle: 'chapitres', lien: '#/chapitres', nom: 'Chapitres', glyphe: 'III' },
    { cle: 'carnet', lien: '#/carnet', nom: 'Carnet', glyphe: 'IV' },
    { cle: 'entretien', lien: '#/entretien', nom: 'Entretien', glyphe: 'V' }
  ];

  function analyser() {
    var h = window.location.hash || '#/';
    var bouts = h.replace(/^#\/?/, '').split('/');
    return { nom: bouts[0] || 'accueil', arg: bouts[1] || null };
  }

  function rendreNav(actif) {
    var html = '', i, o, dus = BJ.Carnet.dus().length;
    for (i = 0; i < ONGLETS.length; i++) {
      o = ONGLETS[i];
      html += '<a href="' + o.lien + '" class="' + (o.cle === actif ? 'actif' : '') + '">';
      html += '<span class="glyphe">' + o.glyphe + '</span>';
      html += BJ.h(o.nom);
      html += '<span class="pastille">' + (o.cle === 'carnet' && dus ? dus : '') + '</span>';
      html += '</a>';
    }
    nav.innerHTML = html;
  }

  BJ.router = function () {
    var r = analyser(), html = '', actif = 'accueil';

    BJ.nettoyer(r.nom);

    if (r.nom === 'accueil' || r.nom === '') {
      html = BJ.Vues.aujourdhui(); actif = 'accueil';
    } else if (r.nom === 'planning') {
      html = BJ.Vues.planning(); actif = 'planning';
    } else if (r.nom === 'revoir') {
      html = BJ.Vues.revoir(r.arg); actif = 'planning';
    } else if (r.nom === 'chapitres') {
      html = BJ.Vues.chapitres(); actif = 'chapitres';
    } else if (r.nom === 'chapitre') {
      html = BJ.Vues.chapitre(r.arg); actif = 'chapitres';
    } else if (r.nom === 'chapitre-fini') {
      html = BJ.Vues.chapitreFini(r.arg); actif = 'chapitres';
    } else if (r.nom === 'fiche') {
      html = BJ.Vues.fiche(r.arg); actif = 'chapitres';
    } else if (r.nom === 'cartes') {
      html = BJ.Vues.cartes(); actif = 'accueil';
    } else if (r.nom === 'carnet') {
      html = BJ.Vues.carnet(); actif = 'carnet';
    } else if (r.nom === 'entretien') {
      html = BJ.Vues.entretien(); actif = 'entretien';
    } else if (r.nom === 'horslivre') {
      html = BJ.Vues.horslivre(); actif = 'chapitres';
    } else if (r.nom === 'reglages') {
      html = BJ.Vues.reglages(); actif = 'reglages';
    } else {
      html = '<h1>Page inconnue</h1><p><a href="#/">Retour au tableau de bord</a></p>';
    }

    zone.innerHTML = html;
    rendreNav(actif);

    /* Le minuteur de lecture repart tout seul sur l'étape 2. */
    if (r.nom === 'chapitre' && r.arg) {
      var e = BJ.chap(r.arg);
      if (e.etape === 2 && !BJ.Minuteur.pause) {
        if (!BJ.Minuteur.actif || BJ.Minuteur.chId !== r.arg) { BJ.Minuteur.demarrer(r.arg); }
      }
    }
  };

  /* ------------------------ Délégation ------------------------ */

  function trouverCible(el, attribut) {
    while (el && el !== document.body) {
      if (el.getAttribute && el.getAttribute(attribut) !== null) { return el; }
      el = el.parentNode;
    }
    return null;
  }

  function surClic(ev) {
    var cible = trouverCible(ev.target || ev.srcElement, 'data-a');
    if (!cible) { return; }
    if (cible.getAttribute('disabled') !== null) {
      if (ev.preventDefault) { ev.preventDefault(); }
      return;
    }
    var nom = cible.getAttribute('data-a');
    var p = cible.getAttribute('data-p');
    if (BJ.actions[nom]) {
      if (ev.preventDefault) { ev.preventDefault(); }
      BJ.actions[nom](cible, p);
    }
  }

  function surSaisie(ev) {
    var cible = trouverCible(ev.target || ev.srcElement, 'data-i');
    if (!cible) { return; }
    var nom = cible.getAttribute('data-i');
    var p = cible.getAttribute('data-p');
    if (BJ.saisies[nom]) { BJ.saisies[nom](cible, p); }
  }

  /* -------------------------- Démarrage ----------------------- */

  function demarrer() {
    zone = document.getElementById('vue');
    nav = document.getElementById('nav');

    BJ.charger();
    BJ.appliquerTheme();
    BJ.marquerOuverture();

    document.addEventListener('click', surClic, false);
    document.addEventListener('input', surSaisie, false);
    document.addEventListener('change', surSaisie, false);

    if (window.addEventListener) {
      window.addEventListener('hashchange', function () {
        BJ.router();
        window.scrollTo(0, 0);
      }, false);
    }

    /* Sauvegarde de sécurité quand l'application passe en arrière-plan. */
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        BJ.Minuteur.arreter();
        BJ.sauver();
      }
    }, false);
    window.addEventListener('pagehide', function () {
      BJ.Minuteur.arreter();
      BJ.sauver();
    }, false);

    BJ.router();

    /* Service worker, pour le hors ligne total. */
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      window.setTimeout(function () {
        navigator.serviceWorker.register('sw.js').then(function () {}, function () {});
      }, 1200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer, false);
  } else {
    demarrer();
  }

}());
