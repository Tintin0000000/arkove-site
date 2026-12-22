/* ==================================================================
   PLANNING PAR THÉMATIQUE
   Recalculé à chaque affichage à partir de ce qui reste réellement.
   Une séance sautée ne crée pas de retard, elle redistribue.
   ================================================================== */

(function () {
  'use strict';

  var INTERVALLES = [7, 14, 30];  /* après la première reprise à J+3 */
  var MIN_BLOC = 8;
  var MIN_REVISION = 8;
  var MIN_SIGNES = 200;
  var NOMS_JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

  BJ.Plan = {};
  BJ.planVue = 'theme';

  function dans(t, v) { return t.indexOf(v) !== -1; }

  function sujetHorsLivre(id) {
    var l = window.BJ_HORSLIVRE, i;
    for (i = 0; i < l.length; i++) { if (l[i].id === id) { return l[i]; } }
    return null;
  }

  function jourCourt(d) {
    var f = BJ.dateFr(d);
    return NOMS_JOURS[BJ.versDate(d).getDay()] + ' ' + f.substring(0, f.length - 5);
  }

  BJ.Plan.reglages = function () {
    var d = window.BJ_PLANNING, p = BJ.etat.planning || {};
    return {
      dateEntretien: p.dateEntretien || d.dateEntretien,
      jours: p.jours || d.jours,
      minutes: p.minutes || d.minutes,
      themeDabord: p.themeDabord || null
    };
  };

  function regler(cle, valeur) {
    if (!BJ.etat.planning) { BJ.etat.planning = {}; }
    BJ.etat.planning[cle] = valeur;
    BJ.etat.planJour = null;
    BJ.sauver();
  }

  BJ.Plan.themes = function () {
    var out = [], vus = {}, autres = [], i, j;
    var dabord = BJ.Plan.reglages().themeDabord;
    window.BJ_PLANNING.themes.forEach(function (t) {
      var copie = { id: t.id, nom: t.nom, sujets: [] };
      for (j = 0; j < t.sujets.length; j++) {
        if (BJ.chapitre(t.sujets[j]) || sujetHorsLivre(t.sujets[j])) {
          copie.sujets.push(t.sujets[j]);
          vus[t.sujets[j]] = true;
        }
      }
      if (t.id === dabord) { out.unshift(copie); } else { out.push(copie); }
    });
    var tous = BJ.chapitres().concat(window.BJ_HORSLIVRE);
    for (i = 0; i < tous.length; i++) {
      if (!vus[tous[i].id]) { autres.push(tous[i].id); }
    }
    if (autres.length) { out.push({ id: 'autres', nom: 'Autres', sujets: autres }); }
    return out;
  };

  /* Minutes de travail restantes sur un sujet, et date à laquelle il a été bouclé. */
  BJ.Plan.info = function (id) {
    var c = BJ.chapitre(id), s, e, i, m, pages;
    if (!c) {
      s = sujetHorsLivre(id);
      if (!s) { return null; }
      e = (BJ.etat.horslivre || {})[id];
      return {
        id: id, titre: s.titre, horsLivre: true, essentiel: true, priorite: null,
        notions: s.notions || [], fait: e ? e.fait : null, reste: e ? 0 : 40,
        lien: '#/revoir/' + id
      };
    }
    e = BJ.etat.chapitres[id];
    m = 0;
    if (!e || !e.termine) {
      var etape = e ? e.etapeMax : 1;
      if (etape <= 1) { m += 4; }
      if (etape <= 2) {
        pages = 0;
        for (i = 0; i < c.pages.length; i++) {
          if (!e || !dans(e.pagesLues || [], c.pages[i])) { pages++; }
        }
        m += 5 * pages;
      }
      if (etape <= 3) { m += 10; }
      if (etape <= 4) { m += 6; }
      m += 5;
    }
    return {
      id: id, titre: c.titre, horsLivre: false,
      essentiel: c.priorite === 'max' || c.priorite === 'haute',
      priorite: c.priorite, notions: c.notions,
      fait: e ? e.termine : null, reste: m,
      lien: '#/chapitre/' + id
    };
  };

  /* Ordre de passage : essentiels d'abord, toujours groupés par thème. */
  function fileAttente() {
    var themes = BJ.Plan.themes(), out = [], passe, i, j, x;
    for (passe = 0; passe < 2; passe++) {
      for (i = 0; i < themes.length; i++) {
        for (j = 0; j < themes[i].sujets.length; j++) {
          x = BJ.Plan.info(themes[i].sujets[j]);
          x.theme = themes[i].nom;
          /* Le thème choisi passe entier devant. */
          var devant = themes[i].id === BJ.Plan.reglages().themeDabord;
          if ((x.essentiel || devant) === (passe === 0)) { out.push(x); }
        }
      }
    }
    return out;
  }

  /* -------------------- Reprises des sujets bouclés -------------- */

  BJ.Plan.prochaineRevision = function (id) {
    var x = BJ.Plan.info(id);
    if (!x || !x.fait) { return null; }
    var faites = ((BJ.etat.revisions || {})[id] || []).filter(function (d) { return d >= x.fait; });
    if (!faites.length) { return BJ.plusJours(x.fait, 3); }
    var k = Math.min(faites.length, INTERVALLES.length);
    return BJ.plusJours(faites[faites.length - 1], INTERVALLES[k - 1]);
  };

  function tousLesIds() {
    return BJ.chapitres().concat(window.BJ_HORSLIVRE).map(function (x) { return x.id; });
  }

  BJ.Plan.revisionsDues = function () {
    return tousLesIds().filter(function (id) {
      var d = BJ.Plan.prochaineRevision(id);
      return d !== null && BJ.estDu(d);
    });
  };

  /* -------------------------- Calcul ----------------------------- */

  function estSeance(date, r) { return dans(r.jours, BJ.versDate(date).getDay()); }

  function enConsolidation(date, r) {
    return BJ.diffJours(date, r.dateEntretien) <= window.BJ_PLANNING.consolidation;
  }

  function remplir(capacite, file, reste, quoi) {
    var blocs = [], i, x, prise;
    for (i = 0; i < file.length && capacite >= MIN_BLOC; i++) {
      x = file[i];
      if (reste[x.id] <= 0) { continue; }
      prise = Math.min(capacite, reste[x.id]);
      /* Pas de miettes reportées au lendemain. */
      if (reste[x.id] - prise < MIN_BLOC) { prise = reste[x.id]; }
      blocs.push({ type: quoi, id: x.id, min: prise, avant: reste[x.id] });
      reste[x.id] -= prise;
      capacite -= prise;
    }
    return blocs;
  }

  /* La part du jour est figée au premier affichage, pour qu'elle puisse
     être cochée au lieu de se remplir à nouveau. */
  function partDuJour(r, file, dues) {
    var auj = BJ.aujourdhui();
    var signature = JSON.stringify(r);
    var p = BJ.etat.planJour;
    if (p && p.date === auj && p.signature === signature) { return p.blocs; }
    var blocs = [], reste = {};
    file.forEach(function (x) { reste[x.id] = x.reste; });
    if (estSeance(auj, r) && !enConsolidation(auj, r) && auj < r.dateEntretien) {
      blocs = remplir(r.minutes - window.BJ_PLANNING.reserve - MIN_REVISION * dues.length, file, reste, 'nouveau');
    }
    BJ.etat.planJour = { date: auj, signature: signature, blocs: blocs };
    BJ.sauver();
    return blocs;
  }

  BJ.Plan.calculer = function () {
    var r = BJ.Plan.reglages(), auj = BJ.aujourdhui();
    var file = fileAttente(), dues = BJ.Plan.revisionsDues();
    var res = { r: r, restantJours: BJ.diffJours(auj, r.dateEntretien), jours: [], fins: {}, dehors: [], seances: 0 };
    var reste = {}, reprises = {};

    file.forEach(function (x) { reste[x.id] = x.reste; });

    function programmer(date, id) {
      if (!reprises[date]) { reprises[date] = []; }
      reprises[date].push(id);
    }

    var part = partDuJour(r, file, dues);
    var blocsAuj = dues.map(function (id) { return { type: 'revision', id: id, min: MIN_REVISION, fait: false }; });
    part.forEach(function (b) {
      var x = BJ.Plan.info(b.id);
      if (!x) { return; }
      var cible = Math.max(0, b.avant - b.min);
      var fait = x.reste <= cible;
      blocsAuj.push({ type: 'nouveau', id: b.id, min: b.min, fait: fait });
      reste[b.id] = Math.min(x.reste, cible);
      if (reste[b.id] === 0) {
        res.fins[b.id] = auj;
        if (!fait) { programmer(BJ.plusJours(auj, 3), b.id); }
      }
    });
    res.aujourdhui = { date: auj, seance: estSeance(auj, r), consolidation: enConsolidation(auj, r), blocs: blocsAuj };
    if (res.aujourdhui.seance && !res.aujourdhui.consolidation) { res.seances++; }

    /* Reprises déjà connues. */
    tousLesIds().forEach(function (id) {
      var d = BJ.Plan.prochaineRevision(id);
      if (d === null) { return; }
      if (d > auj) { programmer(d, id); } else { programmer(BJ.plusJours(auj, INTERVALLES[0]), id); }
    });

    var enAttente = [], date = BJ.plusJours(auj, 1), garde = 0;
    while (date < r.dateEntretien && garde < 400) {
      enAttente = enAttente.concat(reprises[date] || []);
      if (estSeance(date, r)) {
        var conso = enConsolidation(date, r);
        /* Les reprises ne débordent pas la séance : le surplus passe à la suivante. */
        var place = Math.max(1, Math.floor((r.minutes - window.BJ_PLANNING.reserve) / MIN_REVISION));
        var blocs = enAttente.splice(0, place).map(function (id) { return { type: 'revision', id: id, min: MIN_REVISION }; });
        var capacite = r.minutes - window.BJ_PLANNING.reserve - MIN_REVISION * blocs.length;
        if (!conso) {
          res.seances++;
          remplir(capacite, file, reste, 'nouveau').forEach(function (b) {
            blocs.push(b);
            if (reste[b.id] === 0) {
              res.fins[b.id] = date;
              programmer(BJ.plusJours(date, 3), b.id);
              programmer(BJ.plusJours(date, 10), b.id);
            }
          });
        }
        res.jours.push({ date: date, consolidation: conso, blocs: blocs });
      }
      date = BJ.plusJours(date, 1);
      garde++;
    }

    res.dehors = file.filter(function (x) { return reste[x.id] > 0; });
    return res;
  };

  /* ------------------------- Affichage --------------------------- */

  function cartesProgrammees(date) {
    var n = 0, k;
    for (k in BJ.etat.cartes) {
      if (BJ.etat.cartes.hasOwnProperty(k) && BJ.etat.cartes[k].boite > 0 && BJ.etat.cartes[k].du === date) { n++; }
    }
    return n;
  }

  function ligneBloc(b) {
    var x = BJ.Plan.info(b.id);
    var rev = b.type === 'revision';
    var lien = rev ? '#/revoir/' + b.id : x.lien;
    var h = '<a class="ligne-chap" href="' + lien + '"><span class="haut">' +
      '<span class="ttl">' + BJ.h(x.titre) + '</span><span class="pg">' + b.min + ' min</span></span>';
    h += '<span class="bas" style="margin-left:0">';
    if (b.fait) { h += '<span class="et-fini">Fait</span> &middot; '; }
    h += rev ? 'Restituer à nouveau, sans relire' :
      (x.horsLivre ? 'Hors livre' : (b.avant && b.min < b.avant ? 'Protocole, à poursuivre' : 'Protocole, jusqu\'au bout'));
    return h + '</span></a>';
  }

  function vueJour(plan) {
    var h = '', semaine = null;
    plan.jours.forEach(function (j) {
      var d = BJ.versDate(j.date);
      var lundi = BJ.plusJours(j.date, -((d.getDay() + 6) % 7));
      if (lundi !== semaine) {
        semaine = lundi;
        h += '<div class="groupe-titre"><span class="sur">Semaine du ' + BJ.h(jourCourt(lundi)) +
          '</span><span class="trait"></span></div>';
      }
      var cartes = cartesProgrammees(j.date);
      h += '<div class="plan-jour"><p class="sur mb0">' + BJ.h(jourCourt(j.date)) +
        (cartes ? ' &middot; ' + cartes + ' ' + BJ.pluriel(cartes, 'carte programmée', 'cartes programmées') : '') + '</p>';
      if (j.blocs.length) { h += j.blocs.map(ligneBloc).join(''); }
      else {
        h += '<p class="petit dim mb0">' + (j.consolidation
          ? 'Rien de neuf. Carnet, cartes et trois questions d\'entretien à voix haute.'
          : 'Cartes, carnet et une question d\'entretien.') + '</p>';
      }
      h += '</div>';
    });
    if (!plan.jours.length) { h += '<p class="dim">Plus de séance avant l\'entretien.</p>'; }
    return h;
  }

  function vueTheme(plan) {
    var h = '';
    BJ.Plan.themes().forEach(function (t, rang) {
      h += '<div class="groupe-titre' + (rang === 0 ? ' max' : '') + '"><span class="sur">' + BJ.h(t.nom) +
        '</span><span class="trait"></span></div>';
      t.sujets.forEach(function (id) {
        var x = BJ.Plan.info(id), etat, classe = '';
        var dehors = plan.dehors.some(function (d) { return d.id === id; });
        if (x.fait) {
          etat = 'Fait, reprise le ' + jourCourt(BJ.Plan.prochaineRevision(id));
          classe = 'et-fini';
        } else if (dehors) {
          etat = 'Ne rentre pas avant l\'entretien';
          classe = 'et-dehors';
        } else {
          etat = plan.fins[id] === plan.aujourdhui.date ? 'Aujourd\'hui' : 'Prévu, fini le ' + jourCourt(plan.fins[id]);
          classe = 'et-cours';
        }
        h += '<a class="ligne-chap" href="' + x.lien + '"><span class="haut"><span class="ttl">' + BJ.h(x.titre) +
          '</span><span class="pg">' + (x.horsLivre ? 'hors livre' : BJ.PRIORITE_COURT[x.priorite].toLowerCase()) +
          '</span></span><span class="bas" style="margin-left:0"><span class="' + classe + '">' + BJ.h(etat) +
          '</span></span></a>';
      });
      if (rang > 0) {
        h += '<button class="btn btn-fantome btn-petit" data-a="themeDabord" data-p="' + t.id +
          '">Commencer par ce thème</button>';
      }
    });
    return h;
  }

  function vueReglages(r) {
    var h = '<hr class="regle"><h2>Régler le planning</h2>';
    h += '<label class="champ" for="plan-date">Date du premier entretien</label>';
    h += '<input type="date" id="plan-date" data-i="planDate" value="' + BJ.h(r.dateEntretien) + '">';
    h += '<p class="champ petit dim mt16 mb8">Jours de travail</p><div class="notes">';
    [1, 2, 3, 4, 5, 6, 0].forEach(function (j) {
      h += '<button class="' + (dans(r.jours, j) ? 'choisi' : '') + '" data-a="planJourSemaine" data-p="' + j +
        '" aria-pressed="' + dans(r.jours, j) + '" aria-label="' + NOMS_JOURS[j] + '">' +
        NOMS_JOURS[j].charAt(0).toUpperCase() + '</button>';
    });
    h += '</div><p class="champ petit dim mt16 mb8">Minutes par séance</p><div class="notes">';
    [20, 30, 45, 60].forEach(function (m) {
      h += '<button class="' + (r.minutes === m ? 'choisi' : '') + '" data-a="planMinutes" data-p="' + m + '">' + m + '</button>';
    });
    return h + '</div>';
  }

  BJ.Vues.planning = function () {
    var plan = BJ.Plan.calculer(), r = plan.r;
    var h = '<p class="sur">Planning de révision</p><h1>Par thématique</h1>';

    if (plan.restantJours <= 0) {
      return h + '<div class="bandeau-alerte">La date d\'entretien est passée. Indique la suivante.</div>' + vueReglages(r);
    }

    h += '<p class="petit dim">Entretien le <span class="mono">' + BJ.h(BJ.dateFr(r.dateEntretien)) + '</span>, dans <span class="mono">' +
      plan.restantJours + '</span> ' + BJ.pluriel(plan.restantJours, 'jour') + '. <span class="mono">' + plan.seances +
      '</span> ' + BJ.pluriel(plan.seances, 'séance') + ' de travail neuf. Les ' + window.BJ_PLANNING.consolidation +
      ' derniers jours servent à consolider.</p>';

    if (plan.dehors.length) {
      h += '<div class="bandeau-alerte"><strong>' + plan.dehors.length + ' ' +
        BJ.pluriel(plan.dehors.length, 'sujet ne rentre pas', 'sujets ne rentrent pas') + ' sur ' + tousLesIds().length + '.</strong> ' +
        'Ils sont marqués en rouge plus bas. Ajoute des jours ou des minutes, ou fais passer un thème devant.</div>';
    } else {
      h += '<p class="note-methode">Tout rentre, à condition de tenir les séances. Une séance sautée redistribue le reste.</p>';
    }

    h += '<div class="action"><span class="sur">Aujourd\'hui</span>';
    if (plan.aujourdhui.blocs.length) {
      h += '<p class="petit">D\'abord les cartes, le carnet et une question d\'entretien. Puis :</p>' +
        plan.aujourdhui.blocs.map(ligneBloc).join('');
    } else if (!plan.aujourdhui.seance) {
      h += '<p class="mb0">Pas de séance prévue.</p>';
    } else {
      h += '<p class="mb0">Cartes, carnet et questions d\'entretien.</p>';
    }
    h += '</div>';

    h += '<div class="btn-paire">' +
      '<button class="btn btn-petit' + (BJ.planVue === 'theme' ? ' btn-or' : '') + '" data-a="planVue" data-p="theme">Par thème</button>' +
      '<button class="btn btn-petit' + (BJ.planVue === 'jour' ? ' btn-or' : '') + '" data-a="planVue" data-p="jour">Jour par jour</button></div>';
    h += BJ.planVue === 'jour' ? vueJour(plan) : vueTheme(plan);

    return h + vueReglages(r);
  };

  /* ------------------ Restituer un sujet à nouveau --------------- */

  BJ.Revoir = null;

  BJ.Vues.revoir = function (id) {
    var x = BJ.Plan.info(id);
    if (!x) { return '<h1>Sujet introuvable</h1><p><a href="#/planning">Planning</a></p>'; }
    if (!BJ.Revoir || BJ.Revoir.id !== id) { BJ.Revoir = { id: id, phase: 'ecrire', rates: [] }; }
    var texte = (BJ.etat.brouillons || {})[id] || '';
    var h = '<p class="sur">' + (x.fait ? 'Reprise, sans relire' : 'Hors livre') + '</p><h1>' + BJ.h(x.titre) + '</h1>';

    if (BJ.Revoir.phase === 'ecrire') {
      var ok = texte.length >= MIN_SIGNES;
      h += BJ.noteMethode('avant_restitution', 1);
      h += '<p class="petit dim">' + (x.fait ? 'Tout ce que tu retiens, sources fermées.'
        : 'Travaille le sujet avec ta source, ferme-la, puis explique-le avec tes mots.') + '</p>';
      h += '<textarea class="haute" data-i="brouillon" data-p="' + id + '">' + BJ.h(texte) + '</textarea>';
      h += '<p class="compte-signes' + (ok ? ' ok' : '') + '" id="revoir-compte">' + texte.length + ' / ' + MIN_SIGNES + ' signes</p>';
      h += '<button class="btn btn-plein" id="btn-revoir" data-a="comparer"' + (ok ? '' : ' disabled') + '>Comparer à la liste</button>';
      return h;
    }

    h += '<p class="sur">Ta restitution</p><p class="ta-reponse">' + BJ.h(texte) + '</p>';
    h += '<p class="petit dim">Coche ce qui n\'est pas sorti. Tout ce qui est coché entre au carnet.</p>';
    x.notions.forEach(function (n, i) {
      h += '<label class="coche"><input type="checkbox" data-i="revoirRate" data-p="' + i + '"' +
        (dans(BJ.Revoir.rates, i) ? ' checked' : '') + '><span class="boite"></span><span class="lib">' + BJ.h(n) + '</span></label>';
    });
    h += '<button class="btn btn-plein mt16" data-a="validerRevoir" data-p="' + id + '">Enregistrer</button>';
    return h;
  };

  BJ.saisies.brouillon = function (el, id) {
    if (!BJ.etat.brouillons) { BJ.etat.brouillons = {}; }
    BJ.etat.brouillons[id] = el.value;
    var ok = el.value.length >= MIN_SIGNES;
    var b = document.getElementById('btn-revoir'), c = document.getElementById('revoir-compte');
    if (b) { if (ok) { b.removeAttribute('disabled'); } else { b.setAttribute('disabled', 'disabled'); } }
    if (c) {
      c.innerHTML = el.value.length + ' / ' + MIN_SIGNES + ' signes';
      c.className = 'compte-signes' + (ok ? ' ok' : '');
    }
    BJ.sauverBientot();
  };

  BJ.saisies.revoirRate = function (el, p) {
    var i = Number(p), k = BJ.Revoir.rates.indexOf(i);
    if (el.checked && k === -1) { BJ.Revoir.rates.push(i); }
    if (!el.checked && k !== -1) { BJ.Revoir.rates.splice(k, 1); }
  };

  BJ.saisies.planDate = function (el) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(el.value) || el.value < '2026-01-01') { return; }
    if (el.value === BJ.Plan.reglages().dateEntretien) { return; }
    regler('dateEntretien', el.value);
    BJ.router();
  };

  BJ.actions.comparer = function () {
    BJ.Revoir.phase = 'comparer';
    BJ.router();
    window.scrollTo(0, 0);
  };

  BJ.actions.validerRevoir = function (el, id) {
    var x = BJ.Plan.info(id), auj = BJ.aujourdhui();
    BJ.Revoir.rates.forEach(function (i) {
      BJ.Carnet.ajouter(BJ.Carnet.cleNotion(id, i), x.notions[i], id, 'notion', null);
    });
    if (!x.fait) {
      if (!BJ.etat.horslivre) { BJ.etat.horslivre = {}; }
      BJ.etat.horslivre[id] = { fait: auj };
    } else {
      if (!BJ.etat.revisions) { BJ.etat.revisions = {}; }
      if (!BJ.etat.revisions[id]) { BJ.etat.revisions[id] = []; }
      BJ.etat.revisions[id].push(auj);
    }
    delete BJ.etat.brouillons[id];
    BJ.Revoir = null;
    BJ.journaliser('reprise', id);
    window.location.hash = '#/planning';
  };

  BJ.actions.planVue = function (el, v) { BJ.planVue = v; BJ.router(); };
  BJ.actions.themeDabord = function (el, id) { regler('themeDabord', id); BJ.router(); window.scrollTo(0, 0); };
  BJ.actions.planMinutes = function (el, m) { regler('minutes', Number(m)); BJ.router(); };
  BJ.actions.planJourSemaine = function (el, p) {
    var j = Number(p), jours = BJ.Plan.reglages().jours.slice(0), k = jours.indexOf(j);
    if (k === -1) { jours.push(j); } else if (jours.length > 1) { jours.splice(k, 1); }
    regler('jours', jours);
    BJ.router();
  };

}());
