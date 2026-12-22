/* ==================================================================
   VUES : aujourd'hui, chapitres, carnet, hors livre, fiche, réglages
   ================================================================== */

(function () {
  'use strict';

  BJ.Vues = {};

  function enTete(sur, titre) {
    return '<p class="sur">' + BJ.h(sur) + '</p><h1>' + BJ.h(titre) + '</h1>';
  }

  /* ====================== AUJOURD'HUI ====================== */

  BJ.Vues.aujourdhui = function () {
    var s = BJ.Stats.resume();
    var a = BJ.Action.suivante();
    var html = '';

    html += '<h1 class="sr">Aujourd\'hui</h1>';
    html += '<p class="sur">' + BJ.h(BJ.dateFr(BJ.aujourdhui())) + '</p>';

    /* Rappel de sauvegarde */
    if (BJ.sauvegardeEnRetard()) {
      var j = BJ.joursDepuisSauvegarde();
      html += '<div class="bandeau-alerte"><strong>Sauvegarde ancienne.</strong> ' +
        (BJ.etat.derniereSauvegarde
          ? 'Dernier export il y a <span class="mono">' + j + '</span> jours.'
          : 'Aucun export depuis l\'installation, il y a <span class="mono">' + j + '</span> jours.') +
        ' Tout est dans ce téléphone, et seulement là.' +
        '<a class="btn btn-petit btn-auto mt16 mb0" href="#/reglages">Exporter maintenant</a></div>';
    }

    /* Retour après une coupure */
    if (BJ.absenceJours >= 2) {
      html += '<p class="note-methode">' + BJ.h(BJ.conseil('jour_saute', BJ.absenceJours)) + '</p>';
    }

    /* Le chiffre honnête */
    html += '<div class="mb24">';
    html += '<p class="sur mb0">À réviser aujourd\'hui</p>';
    html += '<span class="compteur-geant' + (s.aRevoir === 0 ? ' zero' : '') + '">' + s.aRevoir + '</span>';
    html += '<p class="petit dim-3 mb0">' +
      (s.aRevoir === 0
        ? 'Rien d\'exigible. Les cartes neuves, elles, attendent toujours.'
        : s.carnetDus + ' du carnet d\'erreurs, ' + s.cartesDues + ' en cartes, ' + s.reprisesDues + ' en reprise de sujet.') +
      '</p>';
    html += '</div>';

    /* L'action unique */
    html += '<div class="action">';
    html += '<span class="sur">' + BJ.h(a.sur) + '</span>';
    html += '<h2>' + BJ.h(a.titre) + '</h2>';
    html += '<p>' + BJ.h(a.texte) + '</p>';
    html += '<a class="btn btn-plein" href="' + a.lien + '">' + BJ.h(a.bouton) + '</a>';
    html += '</div>';

    var jours = BJ.diffJours(BJ.aujourdhui(), BJ.Plan.reglages().dateEntretien);
    html += '<a class="btn btn-petit" href="#/planning">' +
      (jours > 0 ? 'Planning, entretien dans ' + jours + ' ' + BJ.pluriel(jours, 'jour') : 'Planning, date d\'entretien à mettre à jour') + '</a>';

    /* Les compteurs, sans pourcentage */
    html += '<div class="grille-chiffres mt24">';
    html += chiffre('Carnet d\'erreurs', s.carnetActifs, s.carnetActifs > 0 ? 'att' : '', 'notions ouvertes');
    html += chiffre('Sorties du carnet', s.carnetResolus, s.carnetResolus > 0 ? 'ok' : '', 'trois réussites de suite');
    html += chiffre('Chapitres terminés', s.chapitresTermines + ' / ' + s.chapitresTotal, '', 'protocole complet');
    html += chiffre('Cartes jamais vues', s.cartesNeuves, '', 'sur ' + s.cartesTotal + ' au total');
    html += '</div>';

    html += '<p class="petit dim-3 mt16">Pas de pourcentage global dans cette application. ' +
      'Un pourcentage monte quand on avance, et il monte aussi quand on oublie. ' +
      'Ce qui compte est ce qui reste à reprendre.</p>';

    /* Rappel hors livre */
    html += '<hr class="regle">';
    html += '<p class="sur">Angle mort</p>';
    html += '<p class="petit dim">Le mémento ne couvre ni l\'assurance vie, ni le PER, ni l\'immobilier patrimonial, ni l\'IFI.</p>';
    html += '<a class="btn btn-petit btn-auto" href="#/horslivre">Voir les quatre manques</a>';

    return html;
  };

  function chiffre(lib, val, classe, sous) {
    return '<div><span class="sur">' + BJ.h(lib) + '</span>' +
      '<span class="val ' + (classe || '') + '">' + BJ.h(val) + '</span>' +
      '<span class="petit dim-3">' + BJ.h(sous || '') + '</span></div>';
  }

  /* ======================= CHAPITRES ======================= */

  BJ.Vues.chapitres = function () {
    var html = enTete('Programme', 'Les 14 chapitres');
    html += '<p class="petit dim">Classés par ce qu\'un entretien de banque privée ou de cabinet de gestion de patrimoine va réellement te demander. ' +
      'Pas par l\'ordre du livre.</p>';

    html += '<div class="bandeau-sourd">' + BJ.h(window.BJ_HORSLIVRE_AVERTISSEMENT) +
      '<a class="btn btn-petit btn-auto mt16 mb0" href="#/horslivre">Section hors livre</a></div>';

    var ordre = ['max', 'haute', 'moyenne', 'faible'];
    var i, j, c, groupe, chs = BJ.chapitres();

    for (i = 0; i < ordre.length; i++) {
      groupe = [];
      for (j = 0; j < chs.length; j++) {
        if (chs[j].priorite === ordre[i]) { groupe.push(chs[j]); }
      }
      if (!groupe.length) { continue; }
      html += '<div class="groupe-titre ' + ordre[i] + '"><span class="sur">' +
        BJ.h(BJ.PRIORITE_NOM[ordre[i]]) + '</span><span class="trait"></span></div>';
      for (j = 0; j < groupe.length; j++) {
        c = groupe[j];
        html += ligneChapitre(c);
      }
    }
    return html;
  };

  function ligneChapitre(c) {
    var e = BJ.etat.chapitres[c.id];
    var cartes = BJ.cartesDuChapitre(c.id).length;
    var erreurs = BJ.Carnet.parChapitre(c.id).length;
    var etat, classe;

    if (e && e.termine) { etat = 'Protocole terminé le ' + BJ.dateFr(e.termine); classe = 'et-fini'; }
    else if (e && e.etapeMax > 1) { etat = 'En cours, étape ' + e.etape + ' sur 5'; classe = 'et-cours'; }
    else if (e && e.pagesLues && e.pagesLues.length >= c.pages.length) {
      etat = 'Lu avant l\'app, jamais restitué'; classe = 'et-lu';
    } else if (e && e.pagesLues && e.pagesLues.length) {
      etat = 'Commencé avant l\'app, ' + e.pagesLues.length + ' pages sur ' + c.pages.length; classe = 'et-cours';
    } else { etat = 'Jamais ouvert'; classe = ''; }

    var h = '<a class="ligne-chap" href="#/chapitre/' + c.id + '">';
    h += '<span class="haut"><span class="num">' + c.n + '</span>' +
      '<span class="ttl">' + BJ.h(c.titre) + '</span>' +
      '<span class="pg">p. ' + c.page + '</span></span>';
    h += '<span class="bas"><span class="' + classe + '">' + BJ.h(etat) + '</span>';
    if (cartes) { h += ' &middot; ' + cartes + ' ' + BJ.pluriel(cartes, 'carte', 'cartes'); }
    if (erreurs) { h += ' &middot; <span style="color:var(--alerte)">' + erreurs + ' au carnet</span>'; }
    h += '</span></a>';
    return h;
  }

  /* ========================= CARNET ======================== */

  BJ.Vues.carnet = function () {
    var dus = BJ.Carnet.dus();
    var actifs = BJ.Carnet.actifs();
    var resolus = BJ.Carnet.resolus();
    var html = enTete('La fonction centrale', 'Carnet d\'erreurs');

    html += BJ.noteMethode('carnet', 0);

    if (!actifs.length && !resolus.length) {
      html += '<div class="carte"><p class="mb0 dim">Le carnet est vide, et c\'est normal au départ. ' +
        'Il se remplit tout seul : chaque carte ratée, chaque notion non restituée à l\'étape 4, ' +
        'chaque réponse orale jugée inexacte y entre automatiquement.</p></div>';
      return html;
    }

    html += '<div class="grille-chiffres mb24">';
    html += chiffre('À reprendre maintenant', dus.length, dus.length ? 'att' : '', 'exigible aujourd\'hui');
    html += chiffre('Ouvertes', actifs.length, '', 'dont ' + (actifs.length - dus.length) + ' programmées');
    html += chiffre('Sorties', resolus.length, resolus.length ? 'ok' : '', 'trois réussites de suite');
    html += chiffre('Passages', compterPassages(), '', 'reprises cumulées');
    html += '</div>';

    if (dus.length) {
      html += '<a class="btn btn-plein mb24" href="#/cartes">Reprendre ces ' + dus.length + ' ' +
        BJ.pluriel(dus.length, 'notion', 'notions') + '</a>';
    }

    if (actifs.length) {
      html += '<div class="groupe-titre"><span class="sur">Notions ouvertes</span><span class="trait"></span></div>';
      actifs.sort(function (a, b) { return (a.e.du || '') < (b.e.du || '') ? -1 : 1; });
      html += listeErreurs(actifs, false);
    }

    if (resolus.length) {
      html += '<div class="groupe-titre"><span class="sur">Sorties du carnet</span><span class="trait"></span></div>';
      html += listeErreurs(resolus, true);
    }

    return html;
  };

  function compterPassages() {
    var n = 0, k;
    for (k in BJ.etat.carnet) {
      if (BJ.etat.carnet.hasOwnProperty(k)) { n += BJ.etat.carnet[k].passages || 0; }
    }
    return n;
  }

  function listeErreurs(liste, resolu) {
    var html = '', i, o, e, c, origine;
    for (i = 0; i < liste.length; i++) {
      o = liste[i]; e = o.e;
      c = e.ch ? BJ.chapitre(e.ch) : null;
      origine = e.origine === 'carte' ? 'Flashcard' : (e.origine === 'oral' ? 'Oral' : 'Restitution');
      html += '<div class="err' + (resolu ? ' resolu' : '') + '">';
      html += '<p class="lib">' + BJ.h(e.label) + '</p>';
      html += '<p class="meta">' + BJ.h(origine);
      if (c) { html += ' &middot; ' + BJ.h(c.titre); }
      if (resolu) {
        html += ' &middot; <span class="streak">sortie le ' + BJ.dateFr(e.resolu) + '</span>';
      } else {
        html += ' &middot; <span class="streak">' + (e.serie || 0) + ' / ' + BJ.SUCCES_POUR_SORTIR + '</span>';
        html += ' &middot; ' + (BJ.estDu(e.du) ? 'à reprendre' : 'le ' + BJ.dateFr(e.du));
      }
      html += '</p>';
      html += '</div>';
    }
    return html;
  }

  /* ======================= HORS LIVRE ====================== */

  BJ.Vues.horslivre = function () {
    var html = enTete('Ce que le mémento ne dit pas', 'Hors livre');
    html += '<div class="bandeau-alerte">' + BJ.h(window.BJ_HORSLIVRE_AVERTISSEMENT) + '</div>';
    html += '<p class="petit dim">Ces quatre sujets ne sont pas dans les 14 chapitres. ' +
      'Aucune révision de ce livre ne les couvrira. Il faut une autre source, et il faut le savoir avant janvier.</p>';

    var l = window.BJ_HORSLIVRE, i, o;
    for (i = 0; i < l.length; i++) {
      o = l[i];
      html += '<div class="hl">';
      html += '<h3>' + BJ.h(o.titre) + '</h3>';
      var travaille = (BJ.etat.horslivre || {})[o.id];
      html += '<p class="etat ' + (o.etat === 'terrain' || travaille ? 'terrain' : '') + '">' +
        BJ.h(travaille ? 'Restitué le ' + BJ.dateFr(travaille.fait) : o.etat === 'terrain' ? 'Tu le pratiques, tu ne l\'as pas formalisé'
          : (o.etat === 'en_cours' ? 'En cours' : 'Rien pour l\'instant')) + '</p>';
      html += '<p>' + BJ.h(o.pourquoi) + '</p>';
      html += '<p class="sur">Ce qu\'un jury attend</p><p>' + BJ.h(o.attendu) + '</p>';
      html += '<p class="sources"><span class="sur">Où chercher</span><br>' + BJ.h(o.sources) + '</p>';
      html += '<a class="btn btn-petit btn-auto" href="#/revoir/' + o.id + '">Restituer ce sujet</a>';
      html += '</div>';
    }

    html += '<p class="petit dim-3 mt24">Ce fichier s\'édite à la main : <span class="mono">data/horslivre.js</span>. ' +
      'Ajoute tes sources au fur et à mesure.</p>';
    return html;
  };

  /* ========================== FICHE ======================== */

  BJ.Vues.fiche = function (id) {
    var c = BJ.chapitre(id);
    if (!c) { return '<h1>Chapitre introuvable</h1>'; }
    var e = BJ.chap(id);
    var texte = e.fiche === null || e.fiche === undefined ? (c.fiche || '') : e.fiche;

    var html = '<p class="sur">Chapitre ' + c.n + ' &middot; p. ' + c.page + '</p>';
    html += '<h1>Ma fiche</h1>';
    html += '<p class="petit dim">' + BJ.h(c.titre) + '</p>';
    html += BJ.noteMethode('avant_restitution', 2);
    html += '<p class="petit dim-3">Écris avec tes mots, comme si tu l\'expliquais à un client. ' +
      'Aucun texte du livre ne doit atterrir ici : recopier n\'apprend rien.</p>';

    html += '<textarea class="haute" id="fiche-texte" data-i="fiche" data-p="' + id + '" ' +
      'placeholder="Ta fiche, avec tes mots.">' + BJ.h(texte) + '</textarea>';
    html += '<p class="compte-signes" id="fiche-compte">' + texte.length + ' signes</p>';
    html += '<p class="petit dim-3">Enregistrée au fil de la frappe.</p>';

    /* Ajouter une carte sans toucher au code */
    html += '<hr class="regle">';
    html += '<h2>Ajouter une flashcard</h2>';
    html += '<p class="petit dim">Elle entre dans la répétition espacée dès ce soir, et elle part dans ton export JSON.</p>';
    html += '<label class="champ" for="nc-q">Question</label>';
    html += '<textarea id="nc-q" placeholder="Courte. Une seule chose à la fois."></textarea>';
    html += '<label class="champ mt16" for="nc-r">Réponse, avec tes mots</label>';
    html += '<textarea id="nc-r" placeholder="Trois lignes maximum."></textarea>';
    html += '<label class="champ mt16" for="nc-i">Indice, facultatif</label>';
    html += '<textarea id="nc-i" style="min-height:60px" placeholder="L\'amorce que tu te donnerais."></textarea>';
    html += '<label class="coche mt16"><input type="checkbox" id="nc-chiffre"><span class="boite"></span>' +
      '<span class="lib">La réponse contient un chiffre</span></label>';
    html += '<button class="btn mt16" data-a="ajouterCarte" data-p="' + id + '">Ajouter la carte</button>';
    html += '<p id="nc-retour" class="petit dim-3"></p>';

    var perso = cartesPersoDu(id);
    if (perso.length) {
      html += '<div class="groupe-titre"><span class="sur">Tes cartes, ' + perso.length + '</span><span class="trait"></span></div>';
      var i;
      for (i = 0; i < perso.length; i++) {
        html += '<div class="err"><p class="lib">' + BJ.h(perso[i].q) + '</p>' +
          '<p class="meta"><button class="btn btn-fantome btn-petit btn-auto" data-a="supprimerCarte" data-p="' +
          BJ.h(perso[i].id) + '">Supprimer</button></p></div>';
      }
    }

    html += '<div class="mt32"><a class="btn" href="#/chapitre/' + id + '">Retour au chapitre</a></div>';
    return html;
  };

  function cartesPersoDu(chId) {
    var l = BJ.etat.cartesPerso || [], out = [], i;
    for (i = 0; i < l.length; i++) { if (l[i].ch === chId) { out.push(l[i]); } }
    return out;
  }

  /* ======================== RÉGLAGES ======================= */

  BJ.Vues.reglages = function () {
    var s = BJ.Stats.resume();
    var html = enTete('Tout reste dans ce téléphone', 'Réglages');

    /* Sauvegarde */
    html += '<h2 class="mt24">Sauvegarde</h2>';
    html += '<p class="petit dim">Aucun compte, aucun serveur, aucune donnée qui sort. ' +
      'Si tu effaces les données de Safari ou si tu changes de téléphone, tout disparaît. ' +
      'L\'export JSON est la seule protection.</p>';

    if (BJ.sauvegardeEnRetard()) {
      html += '<div class="bandeau-alerte"><strong>' + BJ.joursDepuisSauvegarde() +
        ' jours sans export.</strong> Fais-le maintenant, ça prend dix secondes.</div>';
    } else {
      html += '<p class="petit dim-3">Dernier export : <span class="mono">' +
        BJ.h(BJ.dateFr(BJ.etat.derniereSauvegarde)) + '</span></p>';
    }

    html += '<button class="btn btn-plein" data-a="exporter">Exporter ma progression</button>';
    html += '<button class="btn" data-a="voirJSON">Afficher le JSON, pour copier à la main</button>';
    html += '<div id="zone-json" class="cache"><textarea class="haute mt16" id="json-sortie" readonly></textarea></div>';

    html += '<h3 class="mt24">Importer</h3>';
    html += '<p class="petit dim">Remplace tout ce qui est dans l\'application par le contenu du fichier.</p>';
    html += '<input type="file" accept="application/json,.json" id="fichier-import" data-i="fichier">';
    html += '<p class="petit dim-3 mt16">Ou colle le contenu du fichier ici :</p>';
    html += '<textarea id="json-entree" placeholder="{ ... }"></textarea>';
    html += '<button class="btn mt16" data-a="importerTexte">Importer ce texte</button>';
    html += '<p id="retour-import" class="petit"></p>';

    /* Installation */
    html += '<hr class="regle">';
    html += '<h2>Installer sur l\'écran d\'accueil</h2>';
    html += '<p class="petit dim">Une fois installée, l\'application s\'ouvre sans barre de navigateur ' +
      'et fonctionne sans réseau, y compris dans le train.</p>';
    html += '<p class="petit dim"><span class="sur">iPhone, Safari</span><br>' +
      'Bouton Partager, en bas de l\'écran, puis Sur l\'écran d\'accueil, puis Ajouter. ' +
      'Safari uniquement : depuis Chrome ou une application tierce, l\'option n\'apparaît pas.</p>';
    html += '<p class="petit dim"><span class="sur">Ordinateur, Chrome ou Edge</span><br>' +
      'Icône d\'installation dans la barre d\'adresse, ou menu, Installer.</p>';
    html += '<p class="petit dim-3">Après l\'installation, ouvre l\'application une fois en étant connecté : ' +
      'elle met tout en cache, et le hors ligne est ensuite complet.</p>';

    /* Affichage */
    html += '<hr class="regle">';
    html += '<h2>Affichage</h2>';
    html += '<div class="reglage"><div><span class="t">Mode ' +
      (BJ.etat.theme === 'clair' ? 'clair' : 'sombre') + '</span>' +
      '<span class="d">Le mode sombre est la valeur par défaut</span></div>' +
      '<button class="btn btn-petit btn-auto bascule" data-a="theme">Basculer</button></div>';

    /* Journal honnête */
    html += '<hr class="regle">';
    html += '<h2>État réel</h2>';
    html += '<div class="journal">';
    html += 'Jours d\'ouverture <b>' + s.joursActifs + '</b><br>';
    html += 'Temps de lecture cumulé <b>' + BJ.minutesFr(s.minutesLecture) + '</b><br>';
    html += 'Cartes travaillées <b>' + s.cartesVues + ' sur ' + s.cartesTotal + '</b><br>';
    html += 'Oraux enregistrés <b>' + s.oraux + '</b><br>';
    html += 'Chapitres terminés <b>' + s.chapitresTermines + ' sur ' + s.chapitresTotal + '</b><br>';
    html += 'Chapitres jamais ouverts <b>' + s.chapitresIntacts + '</b><br>';
    html += 'Version <b>' + BJ.h(BJ.VERSION) + '</b>';
    html += '</div>';

    if (BJ.stockageOk === false) {
      html += '<div class="bandeau-alerte mt16"><strong>Attention.</strong> ' +
        'Le stockage local est refusé par ce navigateur. En navigation privée sur iPhone, rien ne sera conservé.</div>';
    }

    /* Remise à zéro */
    html += '<hr class="regle">';
    html += '<h2>Tout effacer</h2>';
    html += '<p class="petit dim">Progression, carnet d\'erreurs, fiches et cartes ajoutées. Sans retour possible. ' +
      'Exporte avant.</p>';
    html += '<button class="btn btn-alerte" data-a="effacer">Effacer toutes mes données</button>';

    html += '<hr class="regle">';
    html += '<p class="petit dim-3">Contenu éditable à la main dans <span class="mono">data/</span> : ' +
      'chapters.js, cartes.js, entretien.js, conseils.js, horslivre.js.</p>';

    return html;
  };

  /* ======================== ACTIONS ======================== */

  BJ.actions = BJ.actions || {};

  BJ.actions.theme = function () {
    BJ.basculerTheme();
    BJ.router();
  };

  BJ.actions.exporter = function () {
    var ok = BJ.exporter();
    if (!ok) {
      BJ.actions.voirJSON();
      window.alert('Le téléchargement direct n\'est pas disponible ici. Le JSON est affiché, copie-le et colle-le dans une note.');
    } else {
      BJ.router();
    }
  };

  BJ.actions.voirJSON = function () {
    var zone = document.getElementById('zone-json');
    var sortie = document.getElementById('json-sortie');
    if (!zone || !sortie) { return; }
    sortie.value = BJ.exportJSON();
    zone.className = '';
    sortie.focus();
    sortie.select();
    BJ.etat.derniereSauvegarde = BJ.aujourdhui();
    BJ.sauver();
  };

  BJ.actions.importerTexte = function () {
    var ta = document.getElementById('json-entree');
    var retour = document.getElementById('retour-import');
    if (!ta || !ta.value) { return; }
    if (!window.confirm('Remplacer toute la progression actuelle par ce fichier ?')) { return; }
    var err = BJ.importer(ta.value);
    if (err) {
      retour.className = 'petit';
      retour.style.color = 'var(--alerte)';
      retour.innerHTML = BJ.h(err);
    } else {
      BJ.appliquerTheme();
      window.location.hash = '#/';
      BJ.router();
    }
  };

  BJ.actions.effacer = function () {
    if (!window.confirm('Effacer toutes les données ? Cette action est définitive.')) { return; }
    if (!window.confirm('Dernière confirmation. As-tu exporté ?')) { return; }
    BJ.toutEffacer();
    BJ.appliquerTheme();
    window.location.hash = '#/';
    BJ.router();
  };

  BJ.actions.ajouterCarte = function (el, chId) {
    var q = document.getElementById('nc-q'), r = document.getElementById('nc-r'),
      ind = document.getElementById('nc-i'), chif = document.getElementById('nc-chiffre'),
      retour = document.getElementById('nc-retour');
    if (!q.value.replace(/\s/g, '') || !r.value.replace(/\s/g, '')) {
      retour.style.color = 'var(--alerte)';
      retour.innerHTML = 'Il faut au minimum une question et une réponse.';
      return;
    }
    if (!BJ.etat.cartesPerso) { BJ.etat.cartesPerso = []; }
    var id = 'p' + (new Date()).getTime().toString(36);
    BJ.etat.cartesPerso.push({
      id: id,
      ch: chId,
      q: q.value.replace(/^\s+|\s+$/g, ''),
      r: r.value.replace(/^\s+|\s+$/g, ''),
      indice: ind.value.replace(/^\s+|\s+$/g, '') || null,
      chiffre: !!(chif && chif.checked)
    });
    BJ.sauver();
    BJ.router();
  };

  BJ.actions.supprimerCarte = function (el, id) {
    if (!window.confirm('Supprimer cette carte ?')) { return; }
    var l = BJ.etat.cartesPerso || [], i;
    for (i = 0; i < l.length; i++) {
      if (l[i].id === id) { l.splice(i, 1); break; }
    }
    if (BJ.etat.cartes[id]) { delete BJ.etat.cartes[id]; }
    if (BJ.etat.carnet['carte:' + id]) { delete BJ.etat.carnet['carte:' + id]; }
    BJ.sauver();
    BJ.router();
  };

  /* ====================== SAISIES ========================= */

  BJ.saisies = BJ.saisies || {};

  BJ.saisies.fiche = function (el, id) {
    var e = BJ.chap(id);
    e.fiche = el.value;
    var c = document.getElementById('fiche-compte');
    if (c) { c.innerHTML = el.value.length + ' signes'; }
    BJ.sauverBientot();
  };

  BJ.saisies.fichier = function (el) {
    if (!el.files || !el.files.length) { return; }
    var retour = document.getElementById('retour-import');
    var lecteur = new FileReader();
    lecteur.onload = function () {
      if (!window.confirm('Remplacer toute la progression actuelle par ce fichier ?')) { return; }
      var err = BJ.importer(String(lecteur.result));
      if (err) {
        retour.style.color = 'var(--alerte)';
        retour.innerHTML = BJ.h(err);
      } else {
        BJ.appliquerTheme();
        window.location.hash = '#/';
        BJ.router();
      }
    };
    lecteur.readAsText(el.files[0]);
  };

}());
