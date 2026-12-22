/* Arkove — format « site de soirée ».
   Lit la même config que la carte (?c=, ?p=, #preset) et la déroule
   en page longue. Aucune dépendance. */
(function () {
  'use strict';

  var I = window.Invite;
  // __cfg : config figée par build-standalone.js dans le fichier autonome.
  var cfg = window.__cfg ? I.merge(I.DEFAULTS, window.__cfg) : I.readConfig();
  var theme = I.applyTheme(cfg.theme);
  var start = I.parseDate(cfg.date);
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'invitation';
  }

  var toastT;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  /* ------------------------------------------------------- chargement */
  var PHRASES = {
    nightclub: ['on allume les projecteurs', 'on règle le son', 'on ouvre les portes'],
    warehouse: ['on branche les lasers', 'on monte le mur de son', 'on ouvre le hangar'],
    prive: ['on met le champagne au frais', 'on dresse les tables', 'on vérifie la liste'],
    libertin: ['on allume les bougies', 'on tire les rideaux', 'on prépare le vestiaire'],
    mariage: ['on dispose les fleurs', 'on accorde les violons', 'on prépare les bulles'],
    anniversaire: ['on chauffe la boule à facettes', 'on gonfle les ballons', 'on cache le gâteau']
  };
  var phrases = PHRASES[cfg.theme] || PHRASES.anniversaire;

  function runLoader(done) {
    var n = 0, el = $('loadN'), bar = $('loadBar'), txt = $('loadTxt'), i = 0;
    txt.textContent = phrases[0];
    var swap = setInterval(function () {
      i = (i + 1) % phrases.length; txt.textContent = phrases[i];
    }, 900);
    var step = setInterval(function () {
      // une montée irrégulière : ça se lit comme un vrai chargement
      n = Math.min(100, n + (n > 82 ? 1 : n > 55 ? 3 : 6) * (0.6 + Math.random()));
      var v = Math.floor(n);
      el.textContent = v; bar.style.width = v + '%';
      if (n >= 100) {
        clearInterval(step); clearInterval(swap);
        txt.textContent = 'c’est prêt';
        setTimeout(function () {
          $('load').classList.add('off');
          setTimeout(function () { $('load').remove(); }, 650);
          done();
        }, 420);
      }
    }, reduced ? 40 : 90);
  }

  /* ------------------------------------------------- boule à facettes */
  function hexRgb(h) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255];
  }
  var rgb = (theme.beams || ['#ff3d9a', '#ffd23d', '#22e1ff']).map(hexRgb);

  /* La boule n'a sa place que sur les ambiances qui dansent : au-dessus d'un
     mariage ou d'un club privé, elle est déplacée. */
  var BALL_SCENES = { beams: 1, lasers: 1, party: 1 };
  function ballWanted() { return !!BALL_SCENES[theme.scene]; }

  function discoBall() {
    var cv = $('ball'), ctx = cv.getContext('2d');
    cv.width = 520; cv.height = 520;
    cv.hidden = !ballWanted();
    var R = 200, cx = 260, cy = 260;
    var ROWS = 22, COLS = 38;

    var rot = 0, last = 0;
    function frame(ts) {
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      if (!reduced) rot += dt * 0.5;
      ctx.clearRect(0, 0, 520, 520);
      if (!ballWanted()) { requestAnimationFrame(frame); return; }

      // le corps, pour que les interstices ne laissent pas voir le fond
      ctx.fillStyle = 'rgba(12,10,20,0.92)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();

      var t = ts / 1000;
      for (var r = 0; r < ROWS; r++) {
        var lat = -Math.PI / 2 + (r + 0.5) * Math.PI / ROWS;
        var cl = Math.cos(lat), sl = Math.sin(lat);
        var fw = (2 * Math.PI * R * cl) / COLS * 0.86;
        // en projection, une rangée s'écrase vers les pôles : sans ce cos(lat)
        // les facettes du haut et du bas débordent du cercle.
        var fh = (Math.PI * R * cl) / ROWS * 0.9 + 1;
        for (var c = 0; c < COLS; c++) {
          var lon = (c + 0.5) * 2 * Math.PI / COLS + rot;
          var z = cl * Math.cos(lon);
          if (z <= 0.04) continue;                   // face cachée
          var x = cl * Math.sin(lon);
          // lumière venant du haut-avant
          var lit = Math.max(0, x * 0.35 + sl * 0.45 + z * 0.82);
          // scintillement : quelques facettes s'allument tour à tour
          var spark = Math.pow(Math.max(0, Math.sin(t * 1.7 + r * 1.3 + c * 0.9)), 18);
          // une boule est en miroir : les facettes restent argentées et la
          // couleur du thème n'apparaît que dans les éclats.
          var k = rgb[(r * COLS + c) % rgb.length];
          var base = 28 + lit * 185;
          var cr = base, cg = base * 1.01, cb = base * 1.13;
          if (spark > 0.01) {
            var f = Math.min(1, spark * 1.25);
            cr = cr * (1 - f) + Math.min(255, k[0] * 1.25) * f;
            cg = cg * (1 - f) + Math.min(255, k[1] * 1.25) * f;
            cb = cb * (1 - f) + Math.min(255, k[2] * 1.25) * f;
          }
          var a = 0.22 + lit * 0.6 + spark * 0.4;
          ctx.fillStyle = 'rgba(' + Math.round(cr) + ',' + Math.round(cg) + ',' +
            Math.round(Math.min(255, cb)) + ',' + Math.min(1, a).toFixed(3) + ')';
          ctx.fillRect(cx + x * R - fw * z / 2, cy - sl * R - fh / 2, fw * z, fh);
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ----------------------------------------------------------- remplissage */
  function hm(s) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || ''));
    if (!m) return s || '';
    return +m[2] ? +m[1] + 'h' + m[2] : +m[1] + 'h';
  }

  function build() {
    var when = start ? I.longDate(start) : '';
    var hour = start ? I.shortTime(start) : '';
    document.title = (cfg.title || 'Invitation') + ' — invitation';

    $('hHost').textContent = cfg.host || '';
    $('hTitle').textContent = cfg.title || '';
    $('hMeta').textContent = [cfg.tagline, when && (when + (hour ? ' — ' + hour : '')),
      cfg.city].filter(Boolean).join(' · ');

    // bandeaux : on répète assez pour que le défilement boucle sans trou
    var bits = [hour, cfg.city, start ? p2(start.getDate()) + '.' + p2(start.getMonth() + 1) : '',
      cfg.title, cfg.dress].filter(Boolean);
    var run = bits.join(' ✦ ') + ' ✦ ';
    var txt = ''; while (txt.length < 420) txt += run;
    $('bandA').textContent = txt; $('bandB').textContent = txt;

    // infos
    $('iWhen').textContent = when || 'Date à venir';
    $('iWhen2').textContent = [hour && 'à ' + hour, cfg.endTime && 'jusqu’à ' + hm(cfg.endTime)]
      .filter(Boolean).join(', ');
    $('iWhere').textContent = cfg.venue || cfg.city || 'Lieu communiqué bientôt';
    $('iWhere2').textContent = [cfg.address, cfg.city].filter(Boolean).join(', ');
    var q = [cfg.venue, cfg.address, cfg.city].filter(Boolean).join(', ');
    $('iMap').closest('.bx-act').hidden = !q;
    if (q) $('iMap').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
    $('iDress').textContent = cfg.dress || 'Comme tu veux';
    $('iNote').textContent = cfg.note || '';
    var gn = (cfg.guests || []).length;
    $('iWho').textContent = gn ? gn + (gn > 1 ? ' confirmés' : ' confirmé') : 'Toi, pour commencer';
    $('iWho2').textContent = cfg.guest ? 'Et toi, ' + cfg.guest + ' 👀' : 'La liste se remplit plus bas.';

    // programme
    $('prog').hidden = true; $('quiz').hidden = true;
    var steps = (cfg.lineup || []).filter(function (s) { return s.n; });
    if (steps.length) {
      $('prog').hidden = false;
      $('steps').innerHTML = steps.map(function (s, i) {
        return '<article class="step reveal">' +
          '<span class="step-n">' + p2(i + 1) + '</span>' +
          (s.e ? '<span class="step-e">' + esc(s.e) + '</span>' : '') +
          '<p class="step-t">' + (s.t ? esc(hm(s.t)) + ' — ' : '') + esc(s.n) + '</p>' +
          (s.d ? '<p class="step-d">' + esc(s.d) + '</p>' : '') +
          '</article>';
      }).join('');
    }

    // sondage
    if ((cfg.quiz || []).length) { $('quiz').hidden = false; quiz(); }

    // mur + playlist
    wall(); mix();

    $('endTitle').textContent = start
      ? 'À ' + ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][start.getDay()]
      : 'À très vite';
    $('sig').innerHTML = 'Invitation créée avec <a href="https://arkove.fr" target="_blank" rel="noopener">Arkove</a>';
  }

  /* ------------------------------------------------- compte à rebours */
  var prev = {};
  function tickCountdown() {
    if (!start) { $('count').hidden = true; return; }
    var ms = start - new Date();
    if (ms <= 0) {
      $('cd').hidden = true;
      var l = $('cdLive'); l.hidden = false; l.textContent = 'C’est maintenant. 🔥';
      return;
    }
    var s = Math.floor(ms / 1000);
    var v = { cdJ: Math.floor(s / 86400), cdH: Math.floor(s / 3600) % 24,
      cdM: Math.floor(s / 60) % 60, cdS: s % 60 };
    Object.keys(v).forEach(function (k) {
      var el = $(k), t = p2(v[k]);
      if (prev[k] === t) return;
      prev[k] = t; el.textContent = t;
      if (!reduced) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    });
  }

  /* --------------------------------------------------- mur des invités */
  var guests = (cfg.guests || []).slice();
  function tagColor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    var pool = theme.beams || ['#ff3d9a', '#ffd23d', '#22e1ff'];
    return pool[h % pool.length];
  }
  function wall() {
    if (!guests.length) { $('wall').hidden = true; return; }
    $('wall').hidden = false;
    $('wallN').textContent = guests.length;
    $('tags').innerHTML = guests.map(function (g) {
      return '<button type="button" class="tag' + (g === cfg.guest ? ' me' : '') +
        '" style="background:' + tagColor(g) + '">' + esc(g) + '</button>';
    }).join('');
  }
  $('tags').addEventListener('click', function (e) {
    var b = e.target.closest('.tag'); if (!b) return;
    b.classList.toggle('hot');
    if (b.classList.contains('hot')) toast('🔥 pour ' + b.textContent);
  });

  /* ------------------------------------------------------------ playlist */
  var tracks = (cfg.playlist || []).slice();
  function mix() {
    if (!tracks.length) { $('mix').hidden = true; return; }
    $('mix').hidden = false;
    $('vinylLbl').textContent = cfg.title || 'playlist';
    $('tracks').innerHTML = tracks.map(function (t) {
      return '<li><b>' + esc(t.t) + '</b>' + (t.by ? '<i>par ' + esc(t.by) + '</i>' : '') + '</li>';
    }).join('');
  }

  /* --------------------------------------------------------- sondage */
  /* État du sondage au niveau du module : les écouteurs sont branchés une
     seule fois et doivent voir l'état courant, même après un changement
     d'ambiance qui reconstruit la page. */
  var qzList = [], qzAt = 0, qzAns = {}, qzBound = false;

  function qzPaint() {
    var q = qzList[qzAt]; if (!q) return;
    $('qzQ').textContent = q.q;
    $('qzO').innerHTML = (q.o || []).map(function (o, i) {
      return '<button type="button" data-i="' + i + '"' +
        (qzAns[qzAt] === i ? ' class="on"' : '') + '>' + esc(o) + '</button>';
    }).join('');
    $('qzC').textContent = (qzAt + 1) + ' / ' + qzList.length;
    $('qzPrev').disabled = qzAt === 0;
    $('qzNext').textContent = qzAt === qzList.length - 1 ? 'Terminer' : 'Après →';
  }

  function quiz() {
    qzList = cfg.quiz || []; qzAt = 0; qzAns = {};
    if (!qzBound) {
      qzBound = true;
      $('qzO').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        qzAns[qzAt] = +b.dataset.i; qzPaint();
      });
      $('qzPrev').addEventListener('click', function () { if (qzAt > 0) { qzAt--; qzPaint(); } });
      $('qzNext').addEventListener('click', function () {
        if (qzAt < qzList.length - 1) { qzAt++; qzPaint(); return; }
        var n = Object.keys(qzAns).length;
        toast(n ? 'Merci, c’est noté (' + n + '/' + qzList.length + ').'
          : 'Rien de coché, ce n’est pas grave.');
      });
    }
    qzPaint();
  }

  /* ----------------------------------------------------------- agenda */
  function endDate() {
    if (!start) return null;
    var e = new Date(start.getTime() + 5 * 3600e3);
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(cfg.endTime || ''));
    if (m) {
      e = new Date(start); e.setHours(+m[1], +m[2], 0, 0);
      if (e <= start) e.setDate(e.getDate() + 1);
    }
    return e;
  }
  function zulu(d) {
    return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' +
      p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + '00Z';
  }
  function place() { return [cfg.venue, cfg.address, cfg.city].filter(Boolean).join(', '); }
  function details() {
    return [cfg.tagline, cfg.dress ? 'Dress code : ' + cfg.dress : '', cfg.note, location.href]
      .filter(Boolean).join('\n');
  }

  function gcal() {
    if (!start) { toast('Aucune date sur cette invitation.'); return; }
    var u = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(cfg.title || 'Invitation') +
      '&dates=' + zulu(start) + '/' + zulu(endDate()) +
      '&location=' + encodeURIComponent(place()) +
      '&details=' + encodeURIComponent(details());
    window.open(u, '_blank', 'noopener');
  }

  function ics() {
    if (!start) { toast('Aucune date sur cette invitation.'); return; }
    function ical(s) {
      return String(s || '').replace(/\\/g, '\\\\')
        .replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n');
    }
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arkove//Invitation//FR',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@arkove',
      'DTSTAMP:' + zulu(new Date()), 'DTSTART:' + zulu(start), 'DTEND:' + zulu(endDate()),
      'SUMMARY:' + ical(cfg.title), 'LOCATION:' + ical(place()),
      'DESCRIPTION:' + ical(details()), 'END:VEVENT', 'END:VCALENDAR'];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = slug(cfg.title) + '.ics';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('Évènement téléchargé.');
  }

  function share() {
    var d = { title: cfg.title || 'Invitation', text: cfg.tagline || '', url: location.href };
    if (navigator.share) { navigator.share(d).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href)
        .then(function () { toast('Lien copié.'); })
        .catch(function () { toast('Copie impossible : copie la barre d’adresse.'); });
      return;
    }
    toast('Copie le lien depuis la barre d’adresse.');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.dataset.act;
    if (a === 'gcal') gcal(); else if (a === 'ics') ics(); else if (a === 'share') share();
  });

  /* ------------------------------------------------------------- RSVP */
  var answer = 'oui';
  $('fAnswer').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-v]'); if (!b) return;
    answer = b.dataset.v;
    [].forEach.call(this.querySelectorAll('button'), function (x) {
      var on = x === b;
      x.classList.toggle('on', on);
      x.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  });

  if (cfg.guest) $('fName').value = cfg.guest;

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('fName').value.trim();
    if (!name) { $('fName').focus(); return; }
    var song = $('fSong').value.trim();
    var after = $('fAfter').checked;
    var label = { oui: 'je viens', 'peut-etre': 'peut-être', non: 'je ne peux pas' }[answer];

    // le prénom rejoint le mur et la chanson la playlist, tout de suite,
    // côté navigateur. L'hôte, lui, reçoit la réponse par le canal ci-dessous.
    if (answer === 'oui' && guests.indexOf(name) === -1) { guests.push(name); wall(); }
    if (song) { tracks.push({ t: song, by: name }); mix(); }

    var body = ['Prénom : ' + name, 'Réponse : ' + label,
      song ? 'Chanson : ' + song : '', after ? 'Partant pour l’after' : '']
      .filter(Boolean).join('\n');
    var mode = (cfg.rsvp && cfg.rsvp.mode) || 'none';
    var val = (cfg.rsvp && cfg.rsvp.value) || '';

    if (mode === 'mailto' && val) {
      location.href = 'mailto:' + val + '?subject=' +
        encodeURIComponent('Réponse — ' + (cfg.title || 'invitation')) +
        '&body=' + encodeURIComponent(body);
    } else if (mode === 'wa' && val) {
      window.open('https://wa.me/' + val.replace(/\D/g, '') + '?text=' +
        encodeURIComponent(body), '_blank', 'noopener');
    } else if (mode === 'link' && val) {
      window.open(val, '_blank', 'noopener');
    }

    var done = $('fDone');
    done.hidden = false;
    done.textContent = answer === 'non'
      ? 'Dommage. Merci d’avoir répondu, ' + name + '.'
      : 'C’est noté, ' + name + '. À très vite 🔥';
    $('fGo').disabled = true;
    if (mode === 'none') toast('Réponse enregistrée sur cette page.');
  });

  /* ------------------------------------------------------------ musique */
  var engine = null;
  var mixStyle = (cfg.audio && cfg.audio.style) || 'club';
  var mixBpm = (cfg.audio && cfg.audio.bpm) || 120;

  function playMusic() {
    if (engine) { engine.stop(); engine = null; }
    try {
      engine = new window.InviteAudio.Engine({ style: mixStyle, bpm: mixBpm });
      engine.start();
      $('snd').setAttribute('aria-pressed', 'true');
    } catch (err) { toast('Le son n’a pas pu démarrer.'); }
  }

  $('snd').addEventListener('click', function () {
    if (this.getAttribute('aria-pressed') === 'true') {
      if (engine) { engine.stop(); engine = null; }
      this.setAttribute('aria-pressed', 'false');
      return;
    }
    playMusic();
  });

  /* Menu d'écoute : réservé à la démonstration (?mix=1 ou fichier construit
     avec --mix). Une invitation envoyée à un invité n'en a pas. */
  var MIX = { house: 'House — piano', club: 'Club', acid: 'Acid — warehouse',
    disco: 'Disco', lounge: 'Lounge — rhodes', sensual: 'Lent & sensuel',
    ambient: 'Ambient' };
  var BPM = { house: 124, club: 126, acid: 134, disco: 115, lounge: 118,
    sensual: 100, ambient: 72 };
  if (window.__mix || /[?&]mix=1/.test(location.search)) {
    var sel = document.createElement('select');
    sel.className = 'hud-sel';
    sel.setAttribute('aria-label', 'Choisir la musique');
    Object.keys(MIX).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = MIX[k];
      if (k === mixStyle) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      mixStyle = sel.value; mixBpm = BPM[mixStyle];
      playMusic();                       // on relance pour entendre tout de suite
      toast(MIX[mixStyle] + ' — ' + mixBpm + ' BPM');
    });
    $('hud').insertBefore(sel, $('snd'));
  }

  /* ----------------------------------------------------------- apparition */
  function observe() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      [].forEach.call(els, function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    [].forEach.call(els, function (e) { io.observe(e); });
  }

  $('scrollHint').addEventListener('click', function () {
    $('infos').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* --------------------------------------------- changement d'ambiance */
  /* Recharge une autre configuration sans recharger la page : sert à la
     démonstration à six ambiances, et au générateur. */
  function load(next) {
    cfg = I.merge(I.DEFAULTS, next);
    theme = I.applyTheme(cfg.theme);
    start = I.parseDate(cfg.date);
    rgb = (theme.beams || ['#ff3d9a', '#ffd23d', '#22e1ff']).map(hexRgb);
    $('ball').hidden = !ballWanted();
    guests = (cfg.guests || []).slice();
    tracks = (cfg.playlist || []).slice();
    mixStyle = (cfg.audio && cfg.audio.style) || 'club';
    mixBpm = (cfg.audio && cfg.audio.bpm) || 120;
    prev = {};

    $('cd').hidden = false; $('cdLive').hidden = true;
    $('form').reset(); $('fGo').disabled = false; $('fDone').hidden = true;
    answer = 'oui';
    [].forEach.call($('fAnswer').querySelectorAll('button'), function (x, i) {
      x.classList.toggle('on', i === 0);
      x.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
    });

    build();
    tickCountdown();
    observe();                       // les sections reconstruites réapparaissent
    if (engine) playMusic();         // la musique suit l'ambiance
    var sel = document.querySelector('.hud-sel');
    if (sel) sel.value = mixStyle;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  window.Soiree = { load: load, config: function () { return cfg; }, toast: toast };

  /* ------------------------------------------------------------ départ */
  build();
  runLoader(function () {
    $('page').hidden = false;
    $('hud').hidden = false;
    observe();
    discoBall();
    tickCountdown();
    setInterval(tickCountdown, 1000);
  });
})();
