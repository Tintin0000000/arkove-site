/* ==================================================================
   PROTOCOLE EN 5 ÉTAPES, SÉANCE DE FLASHCARDS, MODE ENTRETIEN
   ================================================================== */

(function () {
  'use strict';

  var ETAPES = ['Questions', 'Lecture', 'Restitution', 'Correction', 'Client'];
  var MIN_AVANT = 10;      /* signes par question d'avant lecture */
  var MIN_RESTITUTION = 200; /* signes avant de déverrouiller la correction */

  /* ===================== MINUTEUR DE LECTURE ================= */

  BJ.Minuteur = { id: null, debut: 0, chId: null, actif: false, pause: false };

  BJ.Minuteur.demarrer = function (chId) {
    BJ.Minuteur.arreter();
    BJ.Minuteur.chId = chId;
    BJ.Minuteur.debut = (new Date()).getTime();
    BJ.Minuteur.actif = true;
    BJ.Minuteur.id = window.setInterval(BJ.Minuteur.tic, 1000);
    BJ.Minuteur.tic();
  };

  BJ.Minuteur.ecoule = function () {
    if (!BJ.Minuteur.actif) { return 0; }
    return Math.floor(((new Date()).getTime() - BJ.Minuteur.debut) / 1000);
  };

  BJ.Minuteur.tic = function () {
    var el = document.getElementById('minuteur-t');
    if (!el) { return; }
    var e = BJ.chap(BJ.Minuteur.chId);
    el.innerHTML = BJ.dureeFr((e.secondesLecture || 0) + BJ.Minuteur.ecoule());
  };

  BJ.Minuteur.arreter = function () {
    if (BJ.Minuteur.id) { window.clearInterval(BJ.Minuteur.id); BJ.Minuteur.id = null; }
    if (BJ.Minuteur.actif && BJ.Minuteur.chId) {
      var e = BJ.chap(BJ.Minuteur.chId);
      e.secondesLecture = (e.secondesLecture || 0) + BJ.Minuteur.ecoule();
      BJ.sauver();
    }
    BJ.Minuteur.actif = false;
  };

  /* ======================== VUE CHAPITRE ===================== */

  BJ.Vues.chapitre = function (id) {
    var c = BJ.chapitre(id);
    if (!c) { return '<h1>Chapitre introuvable</h1><p><a href="#/chapitres">Retour</a></p>'; }
    var e = BJ.chap(id);
    var html = '';

    html += '<p class="sur">' + BJ.h(BJ.PRIORITE_NOM[c.priorite]) + ' &middot; chapitre ' + c.n +
      ' &middot; p. ' + c.page + '</p>';
    html += '<h1>' + BJ.h(c.titre) + '</h1>';

    if (e.termine) {
      html += '<p class="petit dim">Protocole terminé le ' + BJ.dateFr(e.termine) +
        '. Tu peux le refaire : seule la restitution compte, pas la première fois.</p>';
    }

    /* Le sélecteur d'étapes, verrouillé vers l'avant */
    html += '<div class="etapes">';
    var i, cl;
    for (i = 1; i <= 5; i++) {
      cl = '';
      if (i === e.etape) { cl = 'actif'; }
      else if (i < e.etapeMax) { cl = 'faite'; }
      html += '<button class="' + cl + '"' + (i > e.etapeMax ? ' disabled' : '') +
        ' data-a="etape" data-p="' + id + ':' + i + '" title="' + BJ.h(ETAPES[i - 1]) + '">' + i + '</button>';
    }
    html += '</div>';

    html += '<div class="etape-titre"><span class="sur">Étape ' + e.etape + ' sur 5</span>' +
      '<span class="petit dim">' + BJ.h(ETAPES[e.etape - 1]) + '</span></div>';

    if (e.etape === 1) { html += etape1(c, e); }
    else if (e.etape === 2) { html += etape2(c, e); }
    else if (e.etape === 3) { html += etape3(c, e); }
    else if (e.etape === 4) { html += etape4(c, e); }
    else { html += etape5(c, e); }

    html += '<hr class="regle">';
    html += '<div class="btn-paire">';
    html += '<a class="btn btn-fantome" href="#/chapitres">Tous les chapitres</a>';
    html += '<a class="btn btn-fantome" href="#/fiche/' + id + '">Ma fiche</a>';
    html += '</div>';
    return html;
  };

  /* ------------------- Étape 1, trois questions --------------- */

  function etape1(c, e) {
    var html = '<h2>Trois questions, avant d\'ouvrir le livre</h2>';
    html += BJ.noteMethode('avant_questions', c.n);
    html += '<p class="petit dim">Tes réponses sont enregistrées. Elles te seront remontrées à l\'étape 4, ' +
      'mot pour mot, pour que tu voies ce que tu croyais savoir.</p>';

    var i, v;
    for (i = 0; i < 3; i++) {
      v = e.avant[i] || '';
      html += '<label class="champ mt16"><span class="mono or">' + (i + 1) + '.</span> ' + BJ.h(c.avant[i]) + '</label>';
      html += '<textarea data-i="avant" data-p="' + c.id + ':' + i + '" ' +
        'placeholder="Ce que tu crois savoir, maintenant.">' + BJ.h(v) + '</textarea>';
    }

    var complet = e.avant[0].length >= MIN_AVANT && e.avant[1].length >= MIN_AVANT && e.avant[2].length >= MIN_AVANT;
    html += '<p class="compte-signes ' + (complet ? 'ok' : '') + '" id="avant-compte">' +
      (complet ? 'Les trois réponses sont écrites.' : 'Les trois réponses doivent être écrites, même fausses.') + '</p>';
    html += '<button class="btn btn-plein" id="btn-avant" data-a="validerAvant" data-p="' + c.id + '"' +
      (complet ? '' : ' disabled') + '>Valider et passer à la lecture</button>';
    return html;
  }

  /* ---------------------- Étape 2, lecture -------------------- */

  function etape2(c, e) {
    var restantes = [], i;
    for (i = 0; i < c.pages.length; i++) {
      if (!dansTableau(e.pagesLues, c.pages[i])) { restantes.push(c.pages[i]); }
    }

    var html = '<h2>Lecture, une page à la fois</h2>';
    html += BJ.noteMethode('avant_lecture', c.n);

    html += '<div class="minuteur"><div><span class="lib">Temps sur ce chapitre</span>' +
      '<div class="t mono" id="minuteur-t">' + BJ.dureeFr(e.secondesLecture || 0) + '</div></div>' +
      '<button class="btn btn-petit btn-auto" data-a="basculerMinuteur" data-p="' + c.id + '">' +
      (BJ.Minuteur.pause ? 'Reprendre' : 'Pause') + '</button></div>';

    if (e.lectureAnterieure && e.pagesLues.length) {
      html += '<p class="petit dim-3">Pages déjà travaillées avant l\'installation : <span class="mono">' +
        e.pagesLues.join(', ') + '</span>. Elles comptent comme lues, mais tu ne les as jamais restituées.</p>';
    }

    if (restantes.length) {
      html += '<div class="page-livre"><span class="lib">Ouvre à la page</span>' +
        '<span class="no mono">' + restantes[0] + '</span>' +
        '<span class="lib">' + (c.pages.length - restantes.length) + ' sur ' + c.pages.length +
        ' ' + BJ.pluriel(c.pages.length, 'page faite', 'pages faites') + '</span></div>';
      html += '<button class="btn btn-plein" data-a="pageLue" data-p="' + c.id + ':' + restantes[0] + '">' +
        'Page ' + restantes[0] + ' lue' + (restantes.length > 1 ? ', passer à la ' + restantes[1] : '') + '</button>';
      html += '<p class="petit dim-3 center">Ferme le livre entre deux pages. Deux pages d\'affilée et la première est déjà partie.</p>';
    } else {
      html += '<div class="page-livre"><span class="lib">Toutes les pages sont lues</span>' +
        '<span class="no mono">' + c.pages.length + '</span>' +
        '<span class="lib">pages, ' + BJ.minutesFr(Math.round((e.secondesLecture || 0) / 60)) + '</span></div>';
      html += '<button class="btn btn-plein" data-a="finirLecture" data-p="' + c.id + '">Livre fermé, je restitue</button>';
    }

    if (e.pagesLues.length && restantes.length) {
      html += '<p class="petit dim-3 center mt16"><button class="btn btn-fantome btn-petit btn-auto" data-a="finirLecture" data-p="' +
        c.id + '">Passer à la restitution maintenant</button></p>';
    }
    return html;
  }

  /* ------------------- Étape 3, restitution ------------------- */

  function etape3(c, e) {
    var n = (e.restitution || '').length;
    var ok = n >= MIN_RESTITUTION;
    var html = '<h2>Restitution libre, livre fermé</h2>';
    html += BJ.noteMethode('avant_restitution', c.n);
    html += '<p class="petit dim">Écris tout ce que tu retiens, sans rien rouvrir. ' +
      'Le bouton de correction reste verrouillé tant que tu n\'as pas écrit.</p>';
    html += '<textarea class="haute" data-i="restitution" data-p="' + c.id + '" ' +
      'placeholder="Tout ce qui te revient. Désordonné, c\'est très bien.">' + BJ.h(e.restitution || '') + '</textarea>';
    html += '<p class="compte-signes ' + (ok ? 'ok' : '') + '" id="resti-compte">' +
      (ok ? n + ' signes, c\'est assez' : n + ' / ' + MIN_RESTITUTION + ' signes') + '</p>';
    html += '<button class="btn btn-plein" id="btn-resti" data-a="finirRestitution" data-p="' + c.id + '"' +
      (ok ? '' : ' disabled') + '>Voir la correction</button>';
    if (!ok) {
      html += '<p class="petit dim-3 center">Verrouillé. Ce n\'est pas une punition : lire la correction avant d\'avoir cherché ' +
        'annule tout le bénéfice de l\'exercice.</p>';
    }
    return html;
  }

  /* ------------------ Étape 4, auto-correction ---------------- */

  function etape4(c, e) {
    var html = '<h2>Auto-correction</h2>';
    html += BJ.noteMethode('auto_correction', c.n);

    html += '<div class="carte"><p class="sur">Ce que tu répondais avant de lire</p>';
    var i;
    for (i = 0; i < 3; i++) {
      html += '<p class="petit dim-3 mb0">' + BJ.h(c.avant[i]) + '</p>';
      html += '<p class="ta-reponse">' + BJ.h(e.avant[i] || 'Rien.') + '</p>';
    }
    html += '</div>';

    html += '<div class="carte"><p class="sur">Ta restitution, livre fermé</p>' +
      '<p class="ta-reponse mb0">' + BJ.h(e.restitution || '') + '</p></div>';

    var fiche = e.fiche === null || e.fiche === undefined ? (c.fiche || '') : e.fiche;
    html += '<div class="carte"><p class="sur">Ta fiche</p>';
    if (fiche) {
      html += '<div class="fiche-texte">' + BJ.h(fiche) + '</div>';
    } else {
      html += '<p class="fiche-texte vide">Tu n\'as pas encore écrit de fiche pour ce chapitre. ' +
        'Compare ta restitution au livre, puis écris la fiche avec tes mots.</p>';
    }
    html += '<a class="btn btn-petit mt16" href="#/fiche/' + c.id + '">Écrire ou modifier ma fiche</a></div>';

    html += '<h3 class="mt24">Ce que tu n\'as pas restitué</h3>';
    html += '<p class="petit dim">Coche ce qui n\'est pas sorti tout seul. Pas ce que tu ne connais pas : ' +
      'ce que tu connaissais et qui n\'est pas venu. Tout ce qui est coché entre au carnet d\'erreurs.</p>';

    for (i = 0; i < c.notions.length; i++) {
      var coche = dansTableau(e.rates, i);
      html += '<label class="coche"><input type="checkbox" data-i="rate" data-p="' + c.id + ':' + i + '"' +
        (coche ? ' checked' : '') + '><span class="boite"></span><span class="lib">' +
        BJ.h(c.notions[i]) + '</span></label>';
    }

    html += '<label class="champ mt16">Autre chose qui a manqué, avec tes mots</label>';
    html += '<textarea data-i="ratesLibres" data-p="' + c.id + '" ' +
      'placeholder="Une ligne par notion. Elles entreront aussi au carnet.">' + BJ.h(e.ratesLibres || '') + '</textarea>';

    html += '<button class="btn btn-plein mt16" data-a="enregistrerRates" data-p="' + c.id + '">' +
      'Enregistrer au carnet et passer à l\'oral</button>';
    return html;
  }

  /* ------------------ Étape 5, explique au client ------------- */

  function etape5(c, e) {
    if (!e.client.question) {
      e.client.question = c.client[Math.floor(Math.random() * c.client.length)];
      BJ.sauver();
    }
    var n = e.client.notes;
    var complet = n.clarte !== null && n.exactitude !== null && n.conformite !== null;

    var html = '<h2>Explique-le à un client</h2>';
    html += BJ.noteMethode('client', c.n);

    html += '<div class="action"><span class="sur">Le client te demande</span>' +
      '<h2 class="serif">' + BJ.h(e.client.question) + '</h2>' +
      '<button class="btn btn-fantome btn-petit btn-auto mb0" data-a="tirerClient" data-p="' + c.id +
      '">Une autre question</button></div>';

    html += BJ.Audio.bloc();

    html += '<label class="champ mt16">Ou écris ta réponse, telle que tu la dirais</label>';
    html += '<textarea data-i="clientTexte" data-p="' + c.id + '" ' +
      'placeholder="À voix haute d\'abord. L\'écrit ne remplace pas l\'oral, il le garde.">' +
      BJ.h(e.client.texte || '') + '</textarea>';

    html += '<h3 class="mt24">Auto-notation</h3>';
    html += '<p class="petit dim">Zéro à trois. Sois dur : c\'est la seule note de cette application, ' +
      'et personne d\'autre ne la verra.</p>';
    html += axe(c.id, 'clarte', 'Clarté', 'Compris par quelqu\'un qui ne connaît rien', n.clarte);
    html += axe(c.id, 'exactitude', 'Exactitude', 'Juste, et les chiffres tiennent', n.exactitude);
    html += axe(c.id, 'conformite', 'Conformité', 'Rien de promis, les limites dites', n.conformite);

    html += '<button class="btn btn-plein mt16" data-a="terminerChapitre" data-p="' + c.id + '"' +
      (complet ? '' : ' disabled') + '>Terminer le chapitre</button>';
    if (!complet) {
      html += '<p class="petit dim-3 center">Les trois notes sont nécessaires. Une note basse n\'est pas un échec, ' +
        'elle alimente le carnet.</p>';
    }
    return html;
  }

  function axe(chId, cle, titre, aide, val) {
    var html = '<div class="axe"><div class="lib"><span>' + BJ.h(titre) + '</span><em>' + BJ.h(aide) + '</em></div>';
    html += '<div class="notes">';
    var i;
    for (i = 0; i <= 3; i++) {
      html += '<button class="' + (val === i ? 'choisi' : '') + '" data-a="noter" data-p="' +
        chId + ':' + cle + ':' + i + '">' + i + '</button>';
    }
    html += '</div></div>';
    return html;
  }

  function dansTableau(t, v) {
    var i;
    for (i = 0; i < t.length; i++) { if (t[i] === v) { return true; } }
    return false;
  }

  /* ===================== ACTIONS DU PROTOCOLE ================ */

  BJ.actions.etape = function (el, p) {
    var m = p.split(':'), id = m[0], n = Number(m[1]);
    var e = BJ.chap(id);
    if (n > e.etapeMax) { return; }
    BJ.Minuteur.arreter();
    e.etape = n;
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.validerAvant = function (el, id) {
    var e = BJ.chap(id);
    if (e.avant[0].length < MIN_AVANT || e.avant[1].length < MIN_AVANT || e.avant[2].length < MIN_AVANT) { return; }
    e.avantFait = BJ.aujourdhui();
    e.etape = 2;
    e.etapeMax = Math.max(e.etapeMax, 2);
    BJ.sauver();
    BJ.journaliser('avant_lecture', id);
    BJ.router();
  };

  BJ.actions.basculerMinuteur = function (el, id) {
    if (BJ.Minuteur.actif) {
      BJ.Minuteur.arreter();
      BJ.Minuteur.pause = true;
    } else {
      BJ.Minuteur.pause = false;
      BJ.Minuteur.demarrer(id);
    }
    BJ.router();
  };

  BJ.actions.pageLue = function (el, p) {
    var m = p.split(':'), id = m[0], page = Number(m[1]);
    var e = BJ.chap(id);
    if (!dansTableau(e.pagesLues, page)) { e.pagesLues.push(page); }
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.finirLecture = function (el, id) {
    BJ.Minuteur.arreter();
    var e = BJ.chap(id);
    e.etape = 3;
    e.etapeMax = Math.max(e.etapeMax, 3);
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.finirRestitution = function (el, id) {
    var e = BJ.chap(id);
    if ((e.restitution || '').length < MIN_RESTITUTION) { return; }
    e.restitutionFait = BJ.aujourdhui();
    e.etape = 4;
    e.etapeMax = Math.max(e.etapeMax, 4);
    BJ.sauver();
    BJ.journaliser('restitution', id);
    BJ.router();
  };

  BJ.actions.enregistrerRates = function (el, id) {
    var c = BJ.chapitre(id), e = BJ.chap(id), i, lignes, ligne;
    for (i = 0; i < e.rates.length; i++) {
      BJ.Carnet.ajouter(BJ.Carnet.cleNotion(id, e.rates[i]), c.notions[e.rates[i]], id, 'notion', null);
    }
    if (e.ratesLibres) {
      lignes = e.ratesLibres.split('\n');
      for (i = 0; i < lignes.length; i++) {
        ligne = lignes[i].replace(/^\s+|\s+$/g, '');
        if (ligne.length > 2) {
          BJ.Carnet.ajouter('libre:' + id + ':' + ligne.substring(0, 40), ligne, id, 'notion', null);
        }
      }
    }
    e.etape = 5;
    e.etapeMax = Math.max(e.etapeMax, 5);
    BJ.sauver();
    BJ.journaliser('correction', id);
    BJ.router();
  };

  BJ.actions.tirerClient = function (el, id) {
    var c = BJ.chapitre(id), e = BJ.chap(id);
    if (c.client.length < 2) { return; }
    var q = e.client.question, tentative = 0;
    while (q === e.client.question && tentative < 12) {
      q = c.client[Math.floor(Math.random() * c.client.length)];
      tentative++;
    }
    e.client.question = q;
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.noter = function (el, p) {
    var m = p.split(':'), id = m[0], cle = m[1], val = Number(m[2]);
    var e = BJ.chap(id);
    e.client.notes[cle] = val;
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.terminerChapitre = function (el, id) {
    var c = BJ.chapitre(id), e = BJ.chap(id), n = e.client.notes;
    if (n.clarte === null || n.exactitude === null || n.conformite === null) { return; }
    e.client.date = BJ.aujourdhui();
    e.termine = BJ.aujourdhui();
    if (n.exactitude <= 1) {
      BJ.Carnet.ajouter('oral:ch:' + id, 'Expliquer à un client : ' + e.client.question, id, 'oral', null);
    }
    if (n.conformite <= 1) {
      BJ.Carnet.ajouter('conf:ch:' + id, 'Conformité du discours sur : ' + c.titre, id, 'oral', null);
    }
    BJ.sauver();
    BJ.journaliser('chapitre_termine', id);
    BJ.Audio.reinitialiser();
    window.location.hash = '#/chapitre-fini/' + id;
  };

  /* -------------------- Écran de fin de chapitre -------------- */

  BJ.Vues.chapitreFini = function (id) {
    var c = BJ.chapitre(id), e = BJ.chap(id), n = e.client.notes;
    var total = n.clarte + n.exactitude + n.conformite;
    var cartes = BJ.cartesDuChapitre(id).length;
    var erreurs = BJ.Carnet.parChapitre(id).length;

    var html = '<p class="sur">Chapitre ' + c.n + '</p><h1>' + BJ.h(c.titre) + '</h1>';
    html += '<p class="petit dim">Protocole terminé. Ce qui suit est l\'état réel, pas une félicitation.</p>';

    html += '<div class="grille-chiffres mt24">';
    html += '<div><span class="sur">Oral, sur 9</span><span class="val ' +
      (total >= 7 ? 'ok' : 'att') + '">' + total + '</span><span class="petit dim-3">clarté ' +
      n.clarte + ', exactitude ' + n.exactitude + ', conformité ' + n.conformite + '</span></div>';
    html += '<div><span class="sur">Au carnet</span><span class="val ' + (erreurs ? 'att' : '') + '">' +
      erreurs + '</span><span class="petit dim-3">notions à reprendre</span></div>';
    html += '<div><span class="sur">Lecture</span><span class="val">' +
      BJ.minutesFr(Math.round((e.secondesLecture || 0) / 60)) + '</span><span class="petit dim-3">sur ce chapitre</span></div>';
    html += '<div><span class="sur">Cartes</span><span class="val">' + cartes +
      '</span><span class="petit dim-3">dans la rotation</span></div>';
    html += '</div>';

    html += '<p class="note-methode mt24">Le chapitre n\'est pas acquis, il est travaillé une fois. ' +
      'Ce qui décidera, c\'est ce que tu en restitueras dans trois jours sans le relire.</p>';

    if (!erreurs && total >= 8) {
      html += '<p class="petit dim">Rien au carnet et une bonne note que tu t\'es donnée toi-même. ' +
        'Méfie-toi : tu te sous-notes rarement sur ce que tu viens de lire.</p>';
    }

    html += '<p class="petit dim">Nouvelle restitution programmée le ' + BJ.h(BJ.dateFr(BJ.Plan.prochaineRevision(id))) + '.</p>';
    html += '<a class="btn btn-plein mt16" href="#/">Revenir au tableau de bord</a>';
    html += '<a class="btn" href="#/chapitres">Choisir le chapitre suivant</a>';
    return html;
  };

  /* ======================= SÉANCE DE CARTES ================== */

  BJ.Seance = null;

  function nouvelleSeance() {
    BJ.Seance = {
      paquet: BJ.Srs.paquetDuJour(BJ.PAQUET_MAX),
      i: 0,
      phase: 'question',
      ecrit: '',
      indiceVu: false,
      abandon: false,
      vus: 0,
      rates: 0,
      reussis: 0,
      reportes: 0
    };
  }

  BJ.Vues.cartes = function () {
    if (!BJ.Seance) { nouvelleSeance(); }
    var s = BJ.Seance;

    if (!s.paquet.length) {
      BJ.Seance = null;
      return '<h1>Rien à réviser</h1>' +
        '<p class="dim">Le carnet est à jour et aucune carte n\'est due aujourd\'hui. ' +
        'Les cartes neuves arrivent au fil des chapitres que tu travailles.</p>' +
        BJ.noteMethode('retour', 0) +
        '<a class="btn btn-plein" href="#/">Retour</a>';
    }

    if (s.i >= s.paquet.length) { return finSeance(s); }

    var item = s.paquet[s.i];
    return s.phase === 'question' ? vueQuestion(s, item) : vueReponse(s, item);
  };

  function vueQuestion(s, item) {
    var c = item.ch ? BJ.chapitre(item.ch) : null;
    var carte = item.carte;
    var html = '';

    html += '<div class="fc-compteur"><span>Carte ' + (s.i + 1) + ' sur ' + s.paquet.length + '</span>' +
      '<span>' + (s.rates ? s.rates + ' ' + BJ.pluriel(s.rates, 'raté', 'ratés') : 'séance en cours') + '</span></div>';
    html += '<div class="fc-jauge"><i style="width:' + Math.round(s.i / s.paquet.length * 100) + '%"></i></div>';

    html += '<p class="fc-source">';
    if (item.type === 'carnet') {
      var e = BJ.etat.carnet[item.cle];
      html += '<span class="carnet">Carnet d\'erreurs, ' + (e ? e.serie : 0) + ' sur ' + BJ.SUCCES_POUR_SORTIR + '</span>';
    } else if (item.type === 'nouvelle') {
      html += 'Première fois';
    } else {
      html += 'Révision';
    }
    if (c) {
      html += ' &middot; <span class="' + (c.priorite === 'max' ? 'pri-max' : '') + '">' + BJ.h(c.titre) + '</span>';
    }
    html += '</p>';

    html += '<p class="fc-question">' + BJ.h(carte ? carte.q : item.label) + '</p>';

    if (!carte) {
      html += '<p class="petit dim">Notion relevée à l\'auto-correction. Il n\'y a pas de réponse toute faite : ' +
        'tu la compareras à ta fiche.</p>';
    }

    if (s.i === 0 && item.type === 'carnet') { html += BJ.noteMethode('carnet', 1); }
    if (s.i === 0 && item.type !== 'carnet') { html += BJ.noteMethode('devine', 0); }

    html += '<label class="champ mt16">Ta réponse, même en deux mots</label>';
    html += '<textarea id="fc-ecrit" data-i="reponseCarte" placeholder="Écris avant de retourner la carte. ' +
      'C\'est tout le principe.">' + BJ.h(s.ecrit) + '</textarea>';

    if (s.indiceVu && carte && carte.indice) {
      html += '<p class="note-methode">' + BJ.h(carte.indice) + '</p>';
    }

    html += '<button class="btn btn-plein mt16" id="btn-voir" data-a="voirReponse"' +
      (s.ecrit.replace(/\s/g, '').length >= 3 ? '' : ' disabled') + '>Voir la réponse</button>';

    if (carte && carte.indice && !s.indiceVu) {
      html += '<button class="btn" data-a="indice">Un indice d\'abord</button>';
    }
    html += '<button class="btn btn-fantome" data-a="jeNeSaisPas">Je ne sais pas, je ne devine pas</button>';
    html += '<p class="center"><button class="btn btn-fantome btn-petit btn-auto" data-a="quitterSeance">Arrêter la séance</button></p>';
    return html;
  }

  function vueReponse(s, item) {
    var carte = item.carte;
    var html = '';

    html += '<div class="fc-compteur"><span>Carte ' + (s.i + 1) + ' sur ' + s.paquet.length + '</span><span>Correction</span></div>';
    html += '<div class="fc-jauge"><i style="width:' + Math.round((s.i + 0.5) / s.paquet.length * 100) + '%"></i></div>';

    html += '<p class="fc-question">' + BJ.h(carte ? carte.q : item.label) + '</p>';

    html += '<p class="sur">Ce que tu as écrit</p>';
    html += '<p class="ta-reponse">' + BJ.h(s.abandon ? 'Je ne sais pas.' : s.ecrit) + '</p>';

    html += '<div class="reponse"><span class="sur">La réponse</span>';
    if (carte) {
      html += '<p class="txt">' + BJ.h(carte.r) + '</p>';
      if (carte.chiffre) { html += '<p class="note-methode chiffre">' + BJ.h(BJ.conseil('chiffre', s.i)) + '</p>'; }
      if (carte.verifier) {
        html += '<p class="petit dim-3">Chiffre à revérifier dans ton mémento. Un chiffre juste l\'an dernier peut être faux cette année.</p>';
      }
    } else {
      html += '<p class="txt dim">Pas de carte pour cette notion. Ouvre ta fiche et compare, honnêtement.</p>';
      if (item.ch && BJ.chapitre(item.ch)) {
        html += '<a class="btn btn-petit mt16" href="#/fiche/' + item.ch + '">Voir ma fiche</a>';
      }
    }
    html += '</div>';

    if (s.abandon) {
      html += BJ.noteMethode('apres_erreur', s.i);
      html += '<button class="btn btn-alerte mt16" data-a="noterCarte" data-p="rate">Noter comme raté</button>';
    } else {
      html += '<p class="note-methode mt16">' + BJ.h(BJ.conseil('reconnaissance', s.i)) + '</p>';
      html += '<div class="btn-paire mt16">';
      html += '<button class="btn btn-alerte" data-a="noterCarte" data-p="rate">Raté</button>';
      html += '<button class="btn btn-or" data-a="noterCarte" data-p="su">Su</button>';
      html += '</div>';
      html += '<p class="petit dim-3 center">À moitié juste, c\'est raté. C\'est la règle qui te fera progresser.</p>';
    }
    return html;
  }

  function finSeance(s) {
    var prochaines = BJ.Carnet.dus().length + BJ.Srs.cartesDues().length;
    var html = '<p class="sur">Séance terminée</p><h1>Ce que ça dit</h1>';

    html += '<div class="grille-chiffres mt24">';
    html += '<div><span class="sur">Vues</span><span class="val">' + s.vus + '</span><span class="petit dim-3">cartes</span></div>';
    html += '<div><span class="sur">Ratées</span><span class="val ' + (s.rates ? 'att' : '') + '">' + s.rates +
      '</span><span class="petit dim-3">entrées au carnet</span></div>';
    html += '<div><span class="sur">Sues</span><span class="val ok">' + s.reussis + '</span><span class="petit dim-3">notées sues par toi</span></div>';
    html += '<div><span class="sur">Reste aujourd\'hui</span><span class="val">' + prochaines +
      '</span><span class="petit dim-3">après cette séance</span></div>';
    html += '</div>';

    if (s.rates > 0) {
      html += '<p class="note-methode mt24">' +
        (s.rates === 1 ? 'La notion ratée reviendra' : 'Les ' + s.rates + ' notions ratées reviendront') +
        ', et jusqu\'à trois réussites de suite. C\'est le seul mécanisme qui transforme une erreur en savoir.</p>';
    } else if (s.vus > 0) {
      html += '<p class="note-methode mt24">Aucune erreur. Deux lectures possibles : ou bien c\'est acquis, ' +
        'ou bien les cartes sont trop faciles. Le mode entretien tranchera.</p>';
    }

    html += '<a class="btn btn-plein mt16" href="#/">Retour au tableau de bord</a>';
    if (prochaines > 0) {
      html += '<button class="btn" data-a="nouvelleSeance">Enchaîner une autre séance</button>';
    } else {
      html += '<a class="btn" href="#/entretien">Passer en mode entretien</a>';
    }
    return html;
  }

  BJ.actions.indice = function () {
    BJ.Seance.indiceVu = true;
    BJ.router();
  };

  BJ.actions.voirReponse = function () {
    if (BJ.Seance.ecrit.replace(/\s/g, '').length < 3) { return; }
    BJ.Seance.abandon = false;
    BJ.Seance.phase = 'reponse';
    BJ.router();
  };

  BJ.actions.jeNeSaisPas = function () {
    BJ.Seance.abandon = true;
    BJ.Seance.phase = 'reponse';
    BJ.router();
  };

  BJ.actions.noterCarte = function (el, verdict) {
    var s = BJ.Seance, item = s.paquet[s.i], reussi = verdict === 'su' && !s.abandon;
    s.vus++;

    if (reussi) {
      s.reussis++;
      if (item.carteId) { BJ.Srs.reussite(item.carteId); }
      if (item.cle) { BJ.Carnet.reussite(item.cle); }
    } else {
      s.rates++;
      var cle = item.cle;
      if (item.carteId) { BJ.Srs.echec(item.carteId); }
      if (cle) {
        BJ.Carnet.echec(cle);
      } else if (item.carteId && item.carte) {
        /* Toute carte ratée entre au carnet d'erreurs. */
        cle = BJ.Carnet.cleCarte(item.carteId);
        BJ.Carnet.ajouter(cle, item.carte.q, item.ch, 'carte', item.carteId);
      }
      /* Une notion ratée repasse une fois en fin de séance. */
      if (!item.reporte && s.reportes < 6) {
        s.paquet.push({
          type: 'carnet', cle: cle, carteId: item.carteId,
          carte: item.carte, label: item.label, ch: item.ch, reporte: true
        });
        s.reportes++;
      }
    }

    BJ.sauver();
    s.i++;
    s.phase = 'question';
    s.ecrit = '';
    s.indiceVu = false;
    s.abandon = false;
    if (s.i >= s.paquet.length) { BJ.journaliser('cartes', { vus: s.vus, rates: s.rates }); }
    BJ.router();
  };

  BJ.actions.quitterSeance = function () {
    if (BJ.Seance && BJ.Seance.vus > 0) { BJ.journaliser('cartes', { vus: BJ.Seance.vus, rates: BJ.Seance.rates }); }
    BJ.Seance = null;
    window.location.hash = '#/';
  };

  BJ.actions.nouvelleSeance = function () {
    nouvelleSeance();
    BJ.router();
  };

  BJ.saisies.reponseCarte = function (el) {
    BJ.Seance.ecrit = el.value;
    var b = document.getElementById('btn-voir');
    if (b) {
      if (el.value.replace(/\s/g, '').length >= 3) { b.removeAttribute('disabled'); }
      else { b.setAttribute('disabled', 'disabled'); }
    }
  };

  /* ======================= MODE ENTRETIEN ==================== */

  BJ.Oral = null;
  var chronoId = null;

  function tirerQuestion() {
    var l = window.BJ_ENTRETIEN, pool = [], i, q, poids, j;
    /* Les chapitres au carnet et les priorités maximales sortent plus souvent. */
    for (i = 0; i < l.length; i++) {
      q = l[i];
      poids = 1;
      if (q.ch && q.ch !== 'transverse' && q.ch !== 'parcours') {
        var c = BJ.chapitre(q.ch);
        if (c && c.priorite === 'max') { poids = 3; }
        else if (c && c.priorite === 'haute') { poids = 2; }
        if (BJ.Carnet.parChapitre(q.ch).length) { poids += 2; }
      } else { poids = 2; }
      if (BJ.Oral && BJ.Oral.q && BJ.Oral.q.id === q.id) { poids = 0; }
      for (j = 0; j < poids; j++) { pool.push(q); }
    }
    if (!pool.length) { pool = l; }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  BJ.Vues.entretien = function () {
    if (!BJ.Oral) {
      BJ.Oral = { q: tirerQuestion(), phase: 'tirage', reste: 60, notes: { clarte: null, exactitude: null, conformite: null } };
    }
    var o = BJ.Oral;
    var html = '';

    if (o.phase === 'tirage') {
      html += '<p class="sur">Mode entretien</p><h1>Soixante secondes</h1>';
      html += '<p class="petit dim">Une question tirée au sort, soixante secondes, à voix haute. ' +
        'Debout si tu peux. Puis tu te notes.</p>';
      html += BJ.noteMethode('entretien', 0);
      html += '<div class="action"><span class="sur">' + BJ.h(etiquetteQuestion(o.q)) + '</span>' +
        '<h2 class="serif">' + BJ.h(o.q.q) + '</h2>' +
        '<button class="btn btn-plein" data-a="demarrerChrono">Démarrer les soixante secondes</button>' +
        '<button class="btn btn-fantome mb0" data-a="autreQuestion">Une autre question</button></div>';
      var n = (BJ.etat.entretiens || []).length;
      if (n) {
        html += '<p class="petit dim-3 mt24">' + n + ' ' + BJ.pluriel(n, 'passage', 'passages') +
          ' enregistrés. Moyenne sur 9 : <span class="mono">' + moyenneOrale() + '</span>.</p>';
      }
      return html;
    }

    if (o.phase === 'chrono') {
      html += '<p class="sur">' + BJ.h(etiquetteQuestion(o.q)) + '</p>';
      html += '<p class="fc-question">' + BJ.h(o.q.q) + '</p>';
      html += '<div class="chrono-geant mono' + (o.reste <= 0 ? ' fini' : o.reste <= 10 ? ' presse' : '') + '" id="chrono">' +
        (o.reste > 0 ? BJ.dureeFr(o.reste) : '0:00') + '</div>';
      html += '<div class="chrono-jauge"><i id="chrono-jauge" style="width:' + (o.reste / 60 * 100) + '%"></i></div>';
      html += '<p class="center petit dim-3">' + (o.reste > 0 ? 'À voix haute. Ne lis rien.' : 'Soixante secondes écoulées.') + '</p>';
      html += BJ.Audio.bloc();
      html += '<button class="btn btn-plein mt24" data-a="finirOral">J\'ai fini, je me note</button>';
      return html;
    }

    /* notation */
    var complet = o.notes.clarte !== null && o.notes.exactitude !== null && o.notes.conformite !== null;
    html += '<p class="sur">Auto-notation</p>';
    html += '<p class="fc-question">' + BJ.h(o.q.q) + '</p>';
    html += '<div class="carte"><p class="sur">Ce que le jury attend</p><p class="mb0">' +
      BJ.h(o.q.attendu) + '</p></div>';
    html += BJ.noteMethode('entretien', 1);
    html += axeOral('clarte', 'Clarté', 'Une idée par phrase, la réponse d\'abord', o.notes.clarte);
    html += axeOral('exactitude', 'Exactitude', 'Juste, et les chiffres tiennent', o.notes.exactitude);
    html += axeOral('conformite', 'Conformité', 'Rien de promis, les limites dites', o.notes.conformite);
    html += '<label class="champ mt16">Ce que tu referais autrement, en une ligne</label>';
    html += '<textarea data-i="oralNote" style="min-height:70px" placeholder="Facultatif.">' +
      BJ.h(o.note || '') + '</textarea>';
    html += '<button class="btn btn-plein mt16" data-a="enregistrerOral"' + (complet ? '' : ' disabled') +
      '>Enregistrer ce passage</button>';
    if (!complet) { html += '<p class="petit dim-3 center">Les trois notes sont nécessaires.</p>'; }
    return html;
  };

  function etiquetteQuestion(q) {
    if (q.ch === 'parcours') { return 'Parcours et motivation'; }
    if (q.ch === 'transverse') { return 'Question transverse'; }
    var c = BJ.chapitre(q.ch);
    return c ? c.titre : 'Question technique';
  }

  function moyenneOrale() {
    var l = BJ.etat.entretiens || [], t = 0, i;
    if (!l.length) { return '0'; }
    for (i = 0; i < l.length; i++) {
      t += (l[i].notes.clarte || 0) + (l[i].notes.exactitude || 0) + (l[i].notes.conformite || 0);
    }
    return (Math.round(t / l.length * 10) / 10).toString().replace('.', ',');
  }

  function axeOral(cle, titre, aide, val) {
    var html = '<div class="axe"><div class="lib"><span>' + BJ.h(titre) + '</span><em>' + BJ.h(aide) + '</em></div>';
    html += '<div class="notes">';
    var i;
    for (i = 0; i <= 3; i++) {
      html += '<button class="' + (val === i ? 'choisi' : '') + '" data-a="noterOral" data-p="' + cle + ':' + i + '">' + i + '</button>';
    }
    html += '</div></div>';
    return html;
  }

  BJ.actions.autreQuestion = function () {
    BJ.Oral.q = tirerQuestion();
    BJ.router();
  };

  BJ.actions.demarrerChrono = function () {
    BJ.Oral.phase = 'chrono';
    BJ.Oral.reste = 60;
    BJ.router();
    arreterChrono();
    chronoId = window.setInterval(function () {
      if (!BJ.Oral || BJ.Oral.phase !== 'chrono') { arreterChrono(); return; }
      BJ.Oral.reste--;
      var el = document.getElementById('chrono');
      if (!el) { arreterChrono(); return; }
      var jauge = document.getElementById('chrono-jauge');
      if (jauge) { jauge.style.width = Math.max(0, BJ.Oral.reste / 60 * 100) + '%'; }
      if (BJ.Oral.reste <= 10) { el.className = 'chrono-geant mono presse'; }
      if (BJ.Oral.reste <= 0) {
        BJ.Oral.reste = 0;
        el.innerHTML = '0:00';
        el.className = 'chrono-geant mono fini';
        arreterChrono();
        return;
      }
      el.innerHTML = BJ.dureeFr(BJ.Oral.reste);
    }, 1000);
  };

  function arreterChrono() {
    if (chronoId) { window.clearInterval(chronoId); chronoId = null; }
  }

  BJ.actions.finirOral = function () {
    arreterChrono();
    BJ.Oral.phase = 'notation';
    BJ.router();
  };

  BJ.actions.noterOral = function (el, p) {
    var m = p.split(':');
    BJ.Oral.notes[m[0]] = Number(m[1]);
    BJ.router();
  };

  BJ.saisies.oralNote = function (el) { BJ.Oral.note = el.value; };

  BJ.actions.enregistrerOral = function () {
    var o = BJ.Oral;
    if (o.notes.clarte === null || o.notes.exactitude === null || o.notes.conformite === null) { return; }
    if (!BJ.etat.entretiens) { BJ.etat.entretiens = []; }
    BJ.etat.entretiens.push({
      date: BJ.aujourdhui(),
      qid: o.q.id,
      question: o.q.q,
      notes: o.notes,
      note: o.note || ''
    });
    if (o.notes.exactitude <= 1) {
      BJ.Carnet.ajouter(BJ.Carnet.cleOral(o.q.id), 'Oral : ' + o.q.q,
        (o.q.ch === 'transverse' || o.q.ch === 'parcours') ? null : o.q.ch, 'oral', null);
    }
    BJ.sauver();
    BJ.journaliser('entretien', o.q.id);
    BJ.Audio.reinitialiser();
    BJ.Oral = null;
    BJ.router();
  };

  /* ========================== AUDIO ========================== */

  BJ.Audio = {
    dispo: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
    rec: null, morceaux: [], url: null, etat: 'pret', depart: 0, tic: null
  };

  BJ.Audio.bloc = function () {
    var a = BJ.Audio, html = '<div id="audio-zone" class="carte mt16">';
    html += '<p class="sur">T\'enregistrer</p>';
    if (!a.dispo) {
      html += '<p class="petit dim mb0">Ce navigateur ne permet pas l\'enregistrement. ' +
        'Dis ta réponse à voix haute quand même, puis écris-la en dessous.</p></div>';
      return html;
    }
    if (a.etat === 'enregistre') {
      html += '<p class="mono or mb8" id="audio-duree">0:00</p>';
      html += '<button class="btn btn-alerte mb0" data-a="micro">Arrêter l\'enregistrement</button>';
    } else if (a.etat === 'fini' && a.url) {
      html += '<audio controls src="' + a.url + '" style="width:100%"></audio>';
      html += '<p class="petit dim-3">Écoute-toi, puis note-toi. L\'audio n\'est pas conservé : ' +
        'il disparaît quand tu quittes l\'écran, et il ne part nulle part.</p>';
      html += '<button class="btn btn-petit mb0" data-a="micro">Recommencer</button>';
    } else {
      html += '<button class="btn mb0" data-a="micro">S\'enregistrer</button>';
      html += '<p class="petit dim-3 mb0 mt16">Rien n\'est envoyé, rien n\'est gardé. ' +
        'S\'entendre est la seule façon de savoir si on est clair.</p>';
    }
    html += '</div>';
    return html;
  };

  BJ.actions.micro = function () {
    var a = BJ.Audio;
    if (a.etat === 'enregistre') {
      if (a.rec && a.rec.state !== 'inactive') { a.rec.stop(); }
      return;
    }
    BJ.Audio.reinitialiser();
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (flux) {
      a.morceaux = [];
      try { a.rec = new window.MediaRecorder(flux); }
      catch (e) { a.rec = new window.MediaRecorder(flux, { mimeType: 'audio/mp4' }); }
      a.rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) { a.morceaux.push(ev.data); } };
      a.rec.onstop = function () {
        var i;
        for (i = 0; i < flux.getTracks().length; i++) { flux.getTracks()[i].stop(); }
        if (a.tic) { window.clearInterval(a.tic); a.tic = null; }
        try { a.url = window.URL.createObjectURL(new Blob(a.morceaux)); } catch (e2) { a.url = null; }
        a.etat = a.url ? 'fini' : 'pret';
        BJ.router();
      };
      a.rec.start();
      a.etat = 'enregistre';
      a.depart = (new Date()).getTime();
      BJ.router();
      a.tic = window.setInterval(function () {
        var el = document.getElementById('audio-duree');
        if (!el) { return; }
        el.innerHTML = BJ.dureeFr(Math.floor(((new Date()).getTime() - a.depart) / 1000));
      }, 500);
    })['catch'](function () {
      a.etat = 'pret';
      window.alert('Le micro n\'est pas accessible. Vérifie l\'autorisation du navigateur, ou écris ta réponse.');
      BJ.router();
    });
  };

  BJ.Audio.reinitialiser = function () {
    var a = BJ.Audio;
    if (a.rec && a.rec.state === 'recording') { try { a.rec.stop(); } catch (e) {} }
    if (a.tic) { window.clearInterval(a.tic); a.tic = null; }
    if (a.url) { try { window.URL.revokeObjectURL(a.url); } catch (e2) {} a.url = null; }
    a.rec = null; a.morceaux = []; a.etat = 'pret';
  };

  /* ================== SAISIES DU PROTOCOLE =================== */

  BJ.saisies.avant = function (el, p) {
    var m = p.split(':'), e = BJ.chap(m[0]);
    e.avant[Number(m[1])] = el.value;
    var ok = e.avant[0].length >= MIN_AVANT && e.avant[1].length >= MIN_AVANT && e.avant[2].length >= MIN_AVANT;
    var b = document.getElementById('btn-avant'), c = document.getElementById('avant-compte');
    if (b) { if (ok) { b.removeAttribute('disabled'); } else { b.setAttribute('disabled', 'disabled'); } }
    if (c) {
      c.innerHTML = ok ? 'Les trois réponses sont écrites.' : 'Les trois réponses doivent être écrites, même fausses.';
      c.className = 'compte-signes' + (ok ? ' ok' : '');
    }
    BJ.sauverBientot();
  };

  BJ.saisies.restitution = function (el, id) {
    var e = BJ.chap(id);
    e.restitution = el.value;
    var n = el.value.length, ok = n >= MIN_RESTITUTION;
    var b = document.getElementById('btn-resti'), c = document.getElementById('resti-compte');
    if (b) { if (ok) { b.removeAttribute('disabled'); } else { b.setAttribute('disabled', 'disabled'); } }
    if (c) {
      c.innerHTML = ok ? n + ' signes, c\'est assez' : n + ' / ' + MIN_RESTITUTION + ' signes';
      c.className = 'compte-signes' + (ok ? ' ok' : '');
    }
    BJ.sauverBientot();
  };

  BJ.saisies.rate = function (el, p) {
    var m = p.split(':'), e = BJ.chap(m[0]), idx = Number(m[1]), i;
    if (el.checked) {
      if (!dansTableau(e.rates, idx)) { e.rates.push(idx); }
    } else {
      for (i = 0; i < e.rates.length; i++) {
        if (e.rates[i] === idx) { e.rates.splice(i, 1); break; }
      }
    }
    BJ.sauverBientot();
  };

  BJ.saisies.ratesLibres = function (el, id) {
    BJ.chap(id).ratesLibres = el.value;
    BJ.sauverBientot();
  };

  BJ.saisies.clientTexte = function (el, id) {
    BJ.chap(id).client.texte = el.value;
    BJ.sauverBientot();
  };

  /* Appelé par le routeur avant chaque rendu. */
  BJ.nettoyer = function (route) {
    if (route !== 'revoir') { BJ.Revoir = null; }
    /* Une séance terminée ne se rouvre pas : on en refait une. */
    if (route !== 'cartes' && BJ.Seance && BJ.Seance.i >= BJ.Seance.paquet.length) { BJ.Seance = null; }
    if (route !== 'chapitre') { BJ.Minuteur.arreter(); }
    if (route !== 'entretien') { arreterChrono(); }
    if (route !== 'entretien' && route !== 'chapitre') { BJ.Audio.reinitialiser(); }
  };

}());
