/* Arkove — builder.js : formulaire -> config -> lien encodé + aperçu live. */
(function () {
  'use strict';

  var I = window.Invite;
  var $ = function (id) { return document.getElementById(id); };
  var cfg = I.clone(I.PRESETS.nightclub);

  /* ------------------------------------------------------------ sélecteurs */
  Object.keys(I.PRESETS).forEach(function (k) {
    var o = document.createElement('option');
    o.value = k;
    o.textContent = I.THEMES[I.PRESETS[k].theme].label + ' — ' + I.PRESETS[k].title;
    $('preset').appendChild(o);
  });
  Object.keys(I.THEMES).forEach(function (k) {
    var o = document.createElement('option');
    o.value = k; o.textContent = I.THEMES[k].label;
    $('theme').appendChild(o);
  });

  /* ------------------------------------------------------- programme (rows) */
  function lineRow(t, n) {
    var d = document.createElement('div');
    d.className = 'row';
    d.innerHTML = '<input type="text" class="lt" placeholder="23:00" aria-label="Heure">' +
      '<input type="text" class="ln" placeholder="DJ VESPER" aria-label="Intitulé">' +
      '<button type="button" class="del" aria-label="Supprimer">×</button>';
    d.querySelector('.lt').value = t || '';
    d.querySelector('.ln').value = n || '';
    d.querySelector('.del').addEventListener('click', function () { d.remove(); sync(); });
    d.addEventListener('input', sync);
    return d;
  }
  $('addLine').addEventListener('click', function () {
    $('lineup').appendChild(lineRow('', ''));
  });

  /* ---------------------------------------------------- form <-> config */
  function fill(c) {
    $('theme').value = c.theme;
    $('host').value = c.host || '';
    $('title').value = c.title || '';
    $('tagline').value = c.tagline || '';
    $('date').value = c.date || '';
    $('endTime').value = c.endTime || '';
    $('venue').value = c.venue || '';
    $('address').value = c.address || '';
    $('city').value = c.city || '';
    $('dress').value = c.dress || '';
    $('note').value = c.note || '';
    $('guest').value = c.guest || '';
    $('rsvpMode').value = (c.rsvp && c.rsvp.mode) || 'none';
    $('rsvpValue').value = (c.rsvp && c.rsvp.value) || '';
    $('rsvpLabel').value = (c.rsvp && c.rsvp.label) || '';
    $('deadline').value = c.deadline || '';
    $('audioStyle').value = (c.audio && c.audio.style) || 'club';
    $('bpm').value = (c.audio && c.audio.bpm) || 126;
    $('bpmOut').textContent = $('bpm').value;
    $('fxScene').value = c.fx.scene || '';
    $('fxBeams').checked = c.fx.beams !== false;
    $('fxDust').checked = c.fx.dust !== false;
    $('fxStrobe').checked = c.fx.strobe !== false;
    $('fxTilt').checked = c.fx.tilt !== false;
    $('lineup').innerHTML = '';
    (c.lineup || []).forEach(function (l) { $('lineup').appendChild(lineRow(l.t, l.n)); });
    if (!(c.lineup || []).length) $('lineup').appendChild(lineRow('', ''));
  }

  function read() {
    var lineup = [];
    Array.prototype.forEach.call($('lineup').querySelectorAll('.row'), function (r) {
      var t = r.querySelector('.lt').value.trim(), n = r.querySelector('.ln').value.trim();
      if (t || n) lineup.push({ n: n, t: t });
    });
    return {
      v: 1,
      theme: $('theme').value,
      host: $('host').value.trim(),
      title: $('title').value.trim(),
      tagline: $('tagline').value.trim(),
      date: $('date').value,
      endTime: $('endTime').value,
      venue: $('venue').value.trim(),
      address: $('address').value.trim(),
      city: $('city').value.trim(),
      lineup: lineup,
      dress: $('dress').value.trim(),
      note: $('note').value.trim(),
      guest: $('guest').value.trim(),
      rsvp: {
        mode: $('rsvpMode').value,
        value: $('rsvpValue').value.trim(),
        label: $('rsvpLabel').value.trim() || 'Je réponds'
      },
      deadline: $('deadline').value,
      audio: { style: $('audioStyle').value, bpm: parseInt($('bpm').value, 10) },
      fx: {
        beams: $('fxBeams').checked, dust: $('fxDust').checked,
        strobe: $('fxStrobe').checked, tilt: $('fxTilt').checked,
        scene: $('fxScene').value || undefined
      }
    };
  }

  /* --------------------------------------------------------------- aperçu */
  function cardUrl(c, preview, guest) {
    // le même encodage sert aux deux formats : seule la page change
    var page = ($('fmt') && $('fmt').value) || 'index.html';
    var base = location.href.replace(/builder\.html.*$/, page);
    var u = base + '?c=' + I.encode(c);
    if (guest) u += '&g=' + encodeURIComponent(guest);
    if (preview) u += '&preview=1';
    return u;
  }

  var timer = null;
  function sync(now) {
    cfg = read();
    var link = cardUrl(cfg, false);
    $('url').value = link;
    $('open').href = link;
    clearTimeout(timer);
    timer = setTimeout(function () {
      $('preview').src = cardUrl(cfg, true);
    }, now === true ? 0 : 450);
  }

  $('form').addEventListener('input', function (e) {
    if (e.target.id === 'bpm') $('bpmOut').textContent = $('bpm').value;
    if (e.target.id === 'preset' || e.target.id === 'guests') return;
    sync();
  });
  $('form').addEventListener('change', function (e) {
    if (e.target.id === 'preset') return;
    sync();
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });

  $('preset').addEventListener('change', function () {
    var k = $('preset').value;
    if (!k || !I.PRESETS[k]) return;
    fill(I.merge(I.DEFAULTS, I.PRESETS[k]));
    sync(true);
    toast('Préréglage « ' + k + ' » chargé.');
  });

  $('theme').addEventListener('change', function () {
    // le tempo suit l'ambiance tant que l'utilisateur n'y a pas touché
    var t = I.THEMES[$('theme').value];
    if (t && !$('bpm').dataset.touched) {
      $('bpm').value = t.audio.bpm;
      $('audioStyle').value = t.audio.style;
      $('bpmOut').textContent = t.audio.bpm;
      sync();
    }
  });
  $('bpm').addEventListener('input', function () { $('bpm').dataset.touched = '1'; });

  $('fmt').addEventListener('change', function () { sync(true); });
  $('reload').addEventListener('click', function () { sync(true); });

  /* --------------------------------------------------------------- actions */
  $('copy').addEventListener('click', function () {
    var v = $('url').value;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(v).then(function () { toast('Lien copié.'); })
        .catch(function () { $('url').select(); });
    } else { $('url').select(); document.execCommand('copy'); toast('Lien copié.'); }
  });

  $('genLinks').addEventListener('click', function () {
    var names = $('guests').value.split('\n').map(function (s) { return s.trim(); })
      .filter(Boolean);
    if (!names.length) { toast('Ajoutez au moins un nom.'); return; }
    var out = names.map(function (n) {
      return '"' + n.replace(/"/g, '""') + '",' + cardUrl(cfg, false, n);
    }).join('\n');
    $('linksOut').hidden = false;
    $('linksLabel').hidden = false;
    $('linksOut').value = 'nom,lien\n' + out;
    toast(names.length + ' lien(s) nominatif(s) généré(s).');
  });

  $('exportJson').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (cfg.title || 'invitation').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
  });

  $('importBtn').addEventListener('click', function () { $('importJson').click(); });
  $('importJson').addEventListener('change', function () {
    var f = $('importJson').files[0];
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var c = I.merge(I.DEFAULTS, JSON.parse(fr.result));
        if (!I.THEMES[c.theme]) c.theme = 'nightclub';
        fill(c); sync(true);
        toast('Config importée.');
      } catch (e) { toast('Fichier illisible.'); }
    };
    fr.readAsText(f);
    $('importJson').value = '';
  });

  var tt = null;
  function toast(m) {
    $('toast').textContent = m;
    $('toast').classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(function () { $('toast').classList.remove('on'); }, 2400);
  }

  /* ------------------------------------------------------------- démarrage */
  // ?c= dans l'URL du builder : on reprend une carte existante
  var q = new URLSearchParams(location.search);
  if (q.get('c')) {
    var dec = I.decode(q.get('c'));
    if (dec) cfg = I.merge(I.DEFAULTS, dec);
  }
  fill(cfg);
  sync(true);
})();
