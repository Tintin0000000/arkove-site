/* ==================================================================
   ANIMATIONS
   Discrètes, sans rebond. Elles ne se jouent que quand l'écran change
   vraiment, jamais quand on coche une case ou qu'on donne une note.
   ================================================================== */

(function () {
  'use strict';

  var dernierEcran = null, dernierOnglet = null, derniereJauge = '0%';
  var rendre = BJ.router;

  function calme() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function cleEcran() {
    var h = window.location.hash || '#/', bouts = h.replace(/^#\/?/, '').split('/');
    var cle = [h];
    if (bouts[0] === 'chapitre') {
      var e = BJ.etat.chapitres[bouts[1]];
      if (e) { cle.push(e.etape, (e.pagesLues || []).length); }
    }
    if (bouts[0] === 'cartes' && BJ.Seance) { cle.push(BJ.Seance.i, BJ.Seance.phase); }
    if (bouts[0] === 'entretien' && BJ.Oral) { cle.push(BJ.Oral.phase, BJ.Oral.q.id); }
    if (bouts[0] === 'planning') { cle.push(BJ.planVue); }
    if (bouts[0] === 'revoir' && BJ.Revoir) { cle.push(BJ.Revoir.phase); }
    return cle.join('|');
  }

  /* Les nombres du tableau de bord montent jusqu'à leur valeur. */
  function compter(el) {
    var cible = Number(el.textContent);
    if (!cible || String(cible) !== el.textContent) { return; }
    var debut = null;
    el.textContent = '0';
    function pas(t) {
      if (debut === null) { debut = t; }
      var k = Math.min(1, (t - debut) / 700);
      el.textContent = String(Math.round(cible * (1 - Math.pow(1 - k, 3))));
      if (k < 1) { window.requestAnimationFrame(pas); }
    }
    window.requestAnimationFrame(pas);
  }

  BJ.router = function () {
    rendre();
    var zone = document.getElementById('vue');
    var cle = cleEcran();
    var change = cle !== dernierEcran;
    dernierEcran = cle;

    zone.classList.remove('anime');
    if (change) {
      void zone.offsetWidth; /* relance les animations */
      zone.classList.add('anime');
      if (!calme() && window.requestAnimationFrame) {
        var n = zone.querySelectorAll('.compteur-geant, .grille-chiffres .val');
        for (var i = 0; i < n.length; i++) { compter(n[i]); }
      }
    }

    var actif = document.querySelector('.nav a.actif');
    if (actif) {
      var onglet = actif.getAttribute('href');
      if (onglet !== dernierOnglet) { actif.classList.add('neuf'); }
      dernierOnglet = onglet;
    }

    var jauge = zone.querySelector('.fc-jauge i');
    if (jauge) {
      var largeur = jauge.style.width;
      jauge.style.width = derniereJauge;
      void jauge.offsetWidth;
      jauge.style.width = largeur;
      derniereJauge = largeur;
    } else {
      derniereJauge = '0%';
    }
  };

  /* Sans cet écouteur, Safari sur iPhone ignore l'état :active. */
  document.addEventListener('touchstart', function () {}, false);

}());
