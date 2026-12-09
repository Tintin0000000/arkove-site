/* Arkove — Cartes d'invitation immersives
   invite.js : assemble la carte à partir de la config, gère l'entrée (son),
   le compte à rebours, le tilt 3D, l'export calendrier et le partage.
   La carte est reconstructible à chaud : window.InviteCard.load(config)
   rejoue tout (texte, thème, lumières, tempo) sans recharger la page. */
(function () {
  'use strict';

  var I = window.Invite;
  var $ = function (id) { return document.getElementById(id); };
  var txt = function (el, v) { if (el) el.textContent = v || ''; };

  var q = new URLSearchParams(location.search);
  var preview = q.get('preview') === '1';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cfg = window.__cfg || I.readConfig();
  var theme = I.applyTheme(cfg.theme);
  var start = null, endAt = null, countTimer = null;
  var stage = null, audio = null, fallback = null;
  var fxOn = true, lastE = -1, toastTimer = null;
  var pass = $('pass');
  var tilt = { tx: 0, ty: 0, x: 0, y: 0, on: false };

  /* ------------------------------------------------------------ construction */
  function dates() {
    start = I.parseDate(cfg.date);
    endAt = null;
    if (!start) return;
    var e = new Date(start.getTime());
    if (cfg.endTime && /^\d{1,2}:\d{2}$/.test(cfg.endTime)) {
      var p = cfg.endTime.split(':');
      e.setHours(+p[0], +p[1], 0, 0);
      if (e <= start) e.setDate(e.getDate() + 1);   // fin au petit matin
    } else {
      e.setHours(e.getHours() + 3);
    }
    endAt = e;
  }

  function build(c) {
    cfg = c;
    theme = I.applyTheme(cfg.theme);
    tilt.on = !!cfg.fx.tilt && !reduced;
    dates();

    document.title = (cfg.title || 'Invitation') + (cfg.city ? ' — ' + cfg.city : '');
    txt($('host'), cfg.host);
    txt($('gHost'), cfg.host);
    txt($('title'), cfg.title);
    txt($('gTitle'), cfg.title);
    txt($('tagline'), cfg.tagline);
    $('gLead').textContent = cfg.guest
      ? cfg.guest + ', vous êtes invité·e.'
      : (cfg.tagline || 'Vous avez reçu une invitation.');
    $('gateNote').textContent = (cfg.audio.style === 'none' || reduced)
      ? 'Cette carte contient des animations légères.'
      : 'Cette carte contient de la musique et des jeux de lumière animés.';

    // lignes d'information
    var rows = [];
    if (start) {
      rows.push(['Date', '<b>' + esc(I.longDate(start)) + '</b>']);
      rows.push(['Heure', esc(I.shortTime(start)) + (cfg.endTime ? ' → ' + esc(hm(cfg.endTime)) : '')]);
    }
    if (cfg.venue || cfg.city) {
      rows.push(['Lieu', '<b>' + esc(cfg.venue || cfg.city) + '</b>' +
        ((cfg.address || cfg.city) && cfg.venue
          ? '<small>' + esc([cfg.address, cfg.city].filter(Boolean).join(' · ')) + '</small>'
          : '')]);
    }
    if (cfg.dress) rows.push(['Dress code', esc(cfg.dress)]);
    if (cfg.deadline) {
      var d = I.parseDate(cfg.deadline);
      if (d) rows.push(['Réponse', 'avant le ' + esc(I.longDate(d))]);
    }
    $('meta').innerHTML = rows.map(function (r) {
      return '<div class="mrow"><span class="k">' + r[0] + '</span><span class="v">' + r[1] + '</span></div>';
    }).join('');

    // programme
    if (cfg.lineup && cfg.lineup.length) {
      $('lineupWrap').hidden = false;
      $('lineup').innerHTML = cfg.lineup.map(function (l) {
        return '<li>' + (l.t ? '<span class="t">' + esc(hm(l.t)) + '</span>' : '') +
          '<span class="n">' + esc(l.n || '') + '</span><span class="dots"></span></li>';
      }).join('');
      $('lineupLabel').textContent =
        (cfg.theme === 'mariage' || cfg.theme === 'prive') ? 'Déroulé' : 'Au programme';
    } else {
      $('lineupWrap').hidden = true;
    }

    $('note').hidden = !cfg.note;
    txt($('note'), cfg.note);

    var gr = $('guestRow');
    if (cfg.guest) {
      gr.className = 'guest on';
      gr.innerHTML = '<span>Invitation nominative</span><b>' + esc(cfg.guest) + '</b>';
    } else {
      gr.className = 'guest';
      gr.innerHTML = '';
    }

    buildRsvp();
    buildCountdown();
  }

  function buildRsvp() {
    var r = $('rsvp'), m = cfg.rsvp || {};
    if (!m.mode || m.mode === 'none' || !m.value) { r.hidden = true; return; }
    r.hidden = false;
    r.classList.remove('done');
    r.textContent = m.label || 'Je réponds';
    if (m.mode === 'mailto') {
      var sub = 'Réponse — ' + (cfg.title || 'invitation');
      var body = (cfg.guest ? cfg.guest + ' : ' : '') + 'je serai présent·e.' +
        (start ? '\n(' + I.longDate(start) + ', ' + I.shortTime(start) + ')' : '');
      r.href = 'mailto:' + m.value + '?subject=' + encodeURIComponent(sub) +
        '&body=' + encodeURIComponent(body);
      r.removeAttribute('target'); r.removeAttribute('rel');
    } else {
      r.href = m.value;
      r.target = '_blank';
      r.rel = 'noopener noreferrer';
    }
  }

  function buildCountdown() {
    var box = $('count'), msg = $('countMsg'), grid = box.querySelector('.grid');
    clearInterval(countTimer);
    if (!start) { box.hidden = true; return; }
    box.hidden = false;
    grid.style.display = '';
    msg.hidden = true;

    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var now = new Date(), diff = start - now;
      if (diff > 0) {
        var s = Math.floor(diff / 1000);
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600),
          m = Math.floor(s % 3600 / 60), sec = s % 60;
        txt($('cd'), pad(d)); txt($('ch'), pad(h)); txt($('cm'), pad(m)); txt($('cs'), pad(sec));
        txt($('countText'), 'Dans ' + d + ' jours, ' + h + ' heures et ' + m + ' minutes.');
        box.classList.toggle('live', d === 0);
        if (d === 0) { msg.hidden = false; msg.textContent = "C'est aujourd'hui."; }
      } else if (endAt && now < endAt) {
        grid.style.display = 'none';
        msg.hidden = false; msg.textContent = 'Ça se passe maintenant.';
        txt($('countText'), "L'évènement est en cours.");
      } else {
        grid.style.display = 'none';
        msg.hidden = false; msg.textContent = 'Cet évènement est passé.';
        txt($('countText'), "L'évènement est passé.");
      }
    }
    tick();
    countTimer = setInterval(tick, 1000);
  }

  build(cfg);

  /* ---------------------------------------------------------------- scène */
  stage = new window.InviteStage($('stage'), theme, cfg.fx);

  stage.onFrame = function (dt) {
    if (audio) audio.flush();
    var e = Math.round(stage.energy * 100) / 100;
    if (Math.abs(e - lastE) > 0.015) {
      document.documentElement.style.setProperty('--e', e);
      lastE = e;
    }
    if (tilt.on) {
      tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 7);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 7);
      pass.style.transform = 'rotateY(' + tilt.x.toFixed(2) + 'deg) rotateX(' +
        (-tilt.y).toFixed(2) + 'deg) translateZ(0)';
    } else {
      pass.style.transform = '';
    }
  };
  stage.start();

  /* horloge de repli : les lumières pulsent même sans son */
  function startFallbackClock() {
    stopFallbackClock();
    var spb = 60 / (cfg.audio.bpm || 120), n = 0;
    fallback = setInterval(function () {
      stage.pulse(n % 4 === 0 ? 'bar' : 'beat');
      n++;
    }, spb * 1000);
  }
  function stopFallbackClock() {
    if (fallback) { clearInterval(fallback); fallback = null; }
  }

  function startAudio() {
    if (cfg.audio.style === 'none' || !window.InviteAudio.supported) return false;
    stopFallbackClock();
    if (audio) audio.stop();
    audio = new window.InviteAudio.Engine({
      bpm: cfg.audio.bpm,
      style: cfg.audio.style,
      onBeat: function (kind) { stage.pulse(kind); }
    });
    audio.start();
    $('sound').classList.remove('muted');
    return true;
  }

  /* ------------------------------------------------ rechargement à chaud */
  function load(newCfg) {
    var wasPlaying = !!(audio && audio.started && !audio.muted);
    build(I.merge(I.DEFAULTS, newCfg));
    stage.theme = theme;
    stage.k = theme.intensity === undefined ? 1 : theme.intensity;
    stage.fx = { beams: fxOn && cfg.fx.beams, dust: fxOn && cfg.fx.dust, strobe: fxOn && cfg.fx.strobe };
    stage.seed();
    if (wasPlaying) startAudio();
    else { if (audio) { audio.stop(); audio = null; } startFallbackClock(); }
    // petite reprise de l'animation d'entrée
    pass.classList.remove('in');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { pass.classList.add('in'); });
    });
  }
  window.InviteCard = { load: load, config: function () { return cfg; } };

  /* ------------------------------------------------------------------ tilt */
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', function (ev) {
      tilt.tx = (ev.clientX / window.innerWidth - 0.5) * 14;
      tilt.ty = (ev.clientY / window.innerHeight - 0.5) * 12;
    });
  }
  function bindGyro() {
    if (!window.DeviceOrientationEvent) return;
    window.addEventListener('deviceorientation', function (ev) {
      if (ev.gamma === null) return;
      tilt.tx = Math.max(-16, Math.min(16, ev.gamma * 0.5));
      tilt.ty = Math.max(-12, Math.min(12, (ev.beta - 45) * 0.28));
    });
  }

  /* --------------------------------------------------------------- entrée */
  function openCard(withSound) {
    $('gate').classList.add('off');
    setTimeout(function () { pass.classList.add('in'); }, 120);

    if (!withSound || !startAudio()) {
      $('sound').classList.add('muted');
      startFallbackClock();
    }

    if (window.DeviceOrientationEvent &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      window.DeviceOrientationEvent.requestPermission()
        .then(function (r) { if (r === 'granted') bindGyro(); })
        .catch(function () {});
    } else { bindGyro(); }
  }

  $('enter').addEventListener('click', function () { openCard(true); });
  $('silent').addEventListener('click', function () { openCard(false); });

  if (preview) {                       // aperçu dans le builder : ni porte ni son
    $('gate').classList.add('off');
    pass.classList.add('in');
    $('sound').classList.add('muted');
    startFallbackClock();
    bindGyro();
  }

  /* ---------------------------------------------------- confettis au RSVP */
  $('rsvp').addEventListener('click', function () {
    var r = $('rsvp').getBoundingClientRect();
    stage.burst(r.left + r.width / 2, r.top + r.height / 2);
    $('rsvp').classList.add('done');
  });

  /* ----------------------------------------------------------- calendrier */
  $('ics').addEventListener('click', function () {
    if (!start) { toast('Aucune date sur cette carte.'); return; }
    function p2(n) { return n < 10 ? '0' + n : '' + n; }
    function z(d) {
      return d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()) + 'T' +
        p2(d.getUTCHours()) + p2(d.getUTCMinutes()) + '00Z';
    }
    function ical(s) {
      return String(s || '').replace(/\\/g, '\\\\')
        .replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n');
    }
    var loc = [cfg.venue, cfg.address, cfg.city].filter(Boolean).join(', ');
    var desc = [cfg.tagline, cfg.dress ? 'Dress code : ' + cfg.dress : '', cfg.note, location.href]
      .filter(Boolean).join('\n');
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Arkove//Invitation//FR', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@arkove',
      'DTSTAMP:' + z(new Date()),
      'DTSTART:' + z(start),
      'DTEND:' + z(endAt),
      'SUMMARY:' + ical(cfg.title),
      'LOCATION:' + ical(loc),
      'DESCRIPTION:' + ical(desc),
      'END:VEVENT', 'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = slug(cfg.title || 'invitation') + '.ics';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('Évènement téléchargé.');
  });

  /* -------------------------------------------------------------- partage */
  $('share').addEventListener('click', function () {
    var data = { title: cfg.title || 'Invitation', text: cfg.tagline || 'Vous êtes invité·e.', url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href)
        .then(function () { toast('Lien copié.'); })
        .catch(function () { toast(location.href); });
    } else { toast(location.href); }
  });

  /* ----------------------------------------------------------------- HUD */
  $('sound').addEventListener('click', function () {
    var b = $('sound');
    if (!audio || !audio.started) {
      if (!startAudio()) { toast('Cette carte est sans musique.'); }
      return;
    }
    var m = !audio.muted;
    audio.setMuted(m);
    b.classList.toggle('muted', m);
    if (m) startFallbackClock(); else stopFallbackClock();
  });

  $('fxBtn').addEventListener('click', function () {
    fxOn = !fxOn;
    stage.fx.beams = fxOn && cfg.fx.beams !== false;
    stage.fx.dust = fxOn && cfg.fx.dust !== false;
    stage.fx.strobe = fxOn && cfg.fx.strobe !== false;
    $('fxBtn').classList.toggle('muted', !fxOn);
    toast(fxOn ? 'Lumières activées.' : 'Lumières en veille.');
  });

  function toast(m) {
    var t = $('toast');
    t.textContent = m;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  window.InviteCard.toast = toast;

  /* ------------------------------------------------- onglet en arrière-plan */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stage.stop();
      if (audio) audio.duck(true);
    } else {
      stage.start();
      if (audio) audio.duck(false);
    }
  });

  /* ------------------------------------------------------------ utilitaires */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /* '06:00' -> '6h' ; '21:30' -> '21h30' */
  function hm(v) {
    var m = String(v || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return v;
    var h = +m[1], mn = +m[2];
    return mn ? h + 'h' + (mn < 10 ? '0' + mn : mn) : h + 'h';
  }
  function slug(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'invitation';
  }
})();
