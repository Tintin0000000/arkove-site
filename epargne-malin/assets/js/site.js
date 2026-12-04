/* Épargne Malin — améliorations progressives.
   La page est entièrement lisible et achetable sans ce fichier (brief § 8, § 15).
   Aucun cookie, aucun appel réseau tiers. */
(function () {
  'use strict';

  var douce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Apparition au défilement : 12 px + opacité, 400 ms, une seule fois --- */
  var cibles = document.querySelectorAll('.revelable, .filet-anime, .schema-anime');
  if (!douce && 'IntersectionObserver' in window && cibles.length) {
    var obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('revele'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    cibles.forEach(function (el) { obs.observe(el); });
  } else {
    cibles.forEach(function (el) { el.classList.add('revele'); });
  }

  /* --- Suivi (§ 17) : aucun cookie, aucun identifiant, aucune donnée personnelle.
     Les événements sont mis en file ; ils ne partent nulle part tant que
     l'outil de mesure exempté de consentement n'est pas arrêté.
     [À COMPLÉTER : outil retenu — voir LIVRAISON.md] --------------------- */
  var file = (window.emEvenements = window.emEvenements || []);
  function evt(nom, detail) {
    file.push({ nom: nom, detail: detail || null, t: Date.now() });
    if (typeof window.emEnvoyer === 'function') { try { window.emEnvoyer(nom, detail); } catch (e) {} }
  }
  window.emEvt = evt;

  evt('vue_page', { chemin: location.pathname });

  /* Événement propre à une page — « achat confirmé » sur la page de livraison. */
  var aLaCharge = document.body.getAttribute('data-evt-charge');
  if (aLaCharge) evt(aLaCharge);

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-evt]');
    if (a) evt(a.getAttribute('data-evt'), { libelle: (a.textContent || '').trim().slice(0, 60) });
  });

  document.querySelectorAll('form[data-evt-envoi]').forEach(function (f) {
    f.addEventListener('submit', function () { evt(f.getAttribute('data-evt-envoi')); });
  });

  if (document.body.hasAttribute('data-suivi-defilement')) {
    var paliers = [50, 90], atteints = {};
    var surDefilement = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      if (max <= 0) return;
      var pc = (h.scrollTop || document.body.scrollTop) / max * 100;
      paliers.forEach(function (p) {
        if (pc >= p && !atteints[p]) { atteints[p] = 1; evt('defilement', { palier: p }); }
      });
      if (atteints[50] && atteints[90]) window.removeEventListener('scroll', surDefilement);
    };
    window.addEventListener('scroll', surDefilement, { passive: true });
    surDefilement();
  }
})();
