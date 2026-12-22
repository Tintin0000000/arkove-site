/* Arkove — Cartes d'invitation immersives
   config.js : thèmes, préréglages, encodage/décodage de la config dans l'URL.
   Source unique de vérité : toute nouvelle carte = un objet de config, rien à recoder. */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------- thèmes */
  var THEMES = {
    nightclub: {
      label: 'Boîte de nuit (néon)',
      display: 'sans',
      scene: 'beams',
      vars: {
        '--bg0': '#05040a', '--bg1': '#120626', '--bg2': '#1b0535',
        '--acc': '#ff2e88', '--acc2': '#22e1ff', '--acc3': '#b14cff',
        '--ink': '#fdf7ff', '--ink-soft': '#a89bbd',
        '--card': 'rgba(18,8,32,0.52)', '--card-line': 'rgba(255,255,255,0.14)'
      },
      beams: ['#ff2e88', '#22e1ff', '#b14cff'],
      dust: 'rgba(255,255,255,0.85)',
      intensity: 1,
      audio: { style: 'house', bpm: 124 }
    },
    warehouse: {
      label: 'Warehouse (techno brut)',
      display: 'sans',
      scene: 'lasers',
      vars: {
        '--bg0': '#04050a', '--bg1': '#0a1014', '--bg2': '#111a10',
        '--acc': '#c6ff3d', '--acc2': '#7a5bff', '--acc3': '#2effc4',
        '--ink': '#f2fbe9', '--ink-soft': '#95a58c',
        '--card': 'rgba(10,16,18,0.55)', '--card-line': 'rgba(198,255,61,0.18)'
      },
      beams: ['#c6ff3d', '#2effc4', '#7a5bff'],
      dust: 'rgba(230,255,210,0.8)',
      intensity: 1,
      audio: { style: 'acid', bpm: 134 }
    },
    prive: {
      label: 'Club privé (noir & or)',
      display: 'serif',
      scene: 'bokeh',
      vars: {
        '--bg0': '#0b0a08', '--bg1': '#171310', '--bg2': '#241c12',
        '--acc': '#ce9b4c', '--acc2': '#e8c27a', '--acc3': '#8a6a33',
        '--ink': '#f3eee4', '--ink-soft': '#a79c88',
        '--card': 'rgba(28,25,22,0.58)', '--card-line': 'rgba(206,155,76,0.26)'
      },
      beams: ['#ce9b4c', '#e8c27a', '#6b5a3a'],
      dust: 'rgba(255,238,205,0.8)',
      intensity: 0.85,
      audio: { style: 'lounge', bpm: 118 }
    },
    libertin: {
      label: 'Club libertin (velours)',
      display: 'serif',
      scene: 'silk',
      vars: {
        '--bg0': '#0d0206', '--bg1': '#2a0612', '--bg2': '#3d0a18',
        '--acc': '#e0325f', '--acc2': '#d99ca8', '--acc3': '#8c1a3c',
        '--ink': '#f7e9ec', '--ink-soft': '#b08a93',
        '--card': 'rgba(34,6,16,0.56)', '--card-line': 'rgba(224,50,95,0.26)'
      },
      beams: ['#e0325f', '#c9607f', '#f0b49a'],
      dust: 'rgba(255,226,214,0.85)',
      intensity: 0.9,
      audio: { style: 'sensual', bpm: 100 }
    },
    mariage: {
      label: 'Mariage (nuit & ivoire)',
      display: 'serif',
      scene: 'petals',
      vars: {
        '--bg0': '#0a0b12', '--bg1': '#141726', '--bg2': '#1e2233',
        '--acc': '#e8c27a', '--acc2': '#bcd3e8', '--acc3': '#8fa6c2',
        '--ink': '#f7f3ea', '--ink-soft': '#a3a9b8',
        '--card': 'rgba(20,23,38,0.55)', '--card-line': 'rgba(232,194,122,0.24)'
      },
      beams: ['#e8c27a', '#bcd3e8', '#8fa6c2'],
      dust: 'rgba(255,248,235,0.85)',
      intensity: 0.82,
      audio: { style: 'ambient', bpm: 72 }
    },
    anniversaire: {
      label: 'Anniversaire (fête)',
      display: 'sans',
      scene: 'party',
      vars: {
        '--bg0': '#0a0612', '--bg1': '#1a0a1e', '--bg2': '#2a1005',
        '--acc': '#ff6b3d', '--acc2': '#ffd23d', '--acc3': '#ff3d9a',
        '--ink': '#fff6ec', '--ink-soft': '#bda398',
        '--card': 'rgba(26,10,30,0.55)', '--card-line': 'rgba(255,210,61,0.22)'
      },
      beams: ['#ff6b3d', '#ffd23d', '#ff3d9a'],
      dust: 'rgba(255,240,220,0.85)',
      intensity: 1,
      audio: { style: 'disco', bpm: 115 }
    }
  };

  /* ------------------------------------------------------------- défauts */
  var DEFAULTS = {
    v: 1,
    theme: 'nightclub',
    host: 'ARKOVE PRÉSENTE',
    title: 'NOCTURNE',
    tagline: 'Opening night',
    date: '',            // ISO local, ex. 2027-02-13T23:00
    endTime: '',         // ex. 06:00
    venue: '',
    address: '',
    city: '',
    lineup: [],          // [{ t: '23:30', n: 'DJ VESPER', e: '🎧', d: 'description' }]
                         // e et d ne servent qu'au format long (soiree.html)
    quiz: [],            // [{ q: 'La boisson officielle ?', o: ['Bière', 'Vin'] }]
    guests: [],          // ['Léa', 'Téo'] — mur des confirmés
    playlist: [],        // [{ t: 'Dancing Queen — ABBA', by: 'Téo' }]
    dress: '',
    note: '',
    guest: '',
    rsvp: { mode: 'none', value: '', label: 'Je viens' },
    deadline: '',
    audio: { style: 'house', bpm: 124 },
    fx: { beams: true, dust: true, strobe: true, tilt: true }
  };

  /* ---------------------------------------------------------- préréglages */
  var PRESETS = {
    nightclub: {
      theme: 'nightclub',
      host: 'ARKOVE PRÉSENTE',
      title: 'NOCTURNE',
      tagline: 'Opening night · 400 places',
      date: '2027-02-13T23:00',
      endTime: '06:00',
      venue: 'Le Sous-Sol',
      address: '14 rue de la Monnaie',
      city: 'Lille',
      lineup: [
        { n: 'VESPER', t: '23:00' },
        { n: 'ALMA KANE', t: '01:00' },
        { n: 'B2B — HØRS / NEYL', t: '03:00' }
      ],
      dress: 'Total black — paillettes tolérées',
      note: 'Entrée sur présentation de cette carte. +18 ans.',
      rsvp: { mode: 'link', value: 'https://example.com/billetterie', label: 'Réserver ma place' },
      deadline: '2027-02-10',
      audio: { style: 'house', bpm: 124 },
      fx: { beams: true, dust: true, strobe: true, tilt: true }
    },
    warehouse: {
      theme: 'warehouse',
      host: 'COLLECTIF BÉTON',
      title: 'HANGAR 9',
      tagline: 'Techno · lieu secret',
      date: '2027-03-20T22:30',
      endTime: '08:00',
      venue: 'Adresse communiquée 24 h avant',
      address: '',
      city: 'Roubaix',
      lineup: [
        { n: 'KRYSTAL NOISE', t: '22:30' },
        { n: 'DØME', t: '00:30' },
        { n: 'LIVE — ACIER', t: '03:00' }
      ],
      dress: 'Viens comme tu danses',
      note: 'Aucune photo à l’intérieur. Vestiaire 2 €.',
      rsvp: { mode: 'mailto', value: 'guestlist@example.com', label: 'M’inscrire à la guest list' },
      deadline: '',
      audio: { style: 'acid', bpm: 134 },
      fx: { beams: true, dust: true, strobe: true, tilt: true }
    },
    prive: {
      theme: 'prive',
      host: 'ARKOVE',
      title: 'CARTE NOIRE',
      tagline: 'Soirée privée sur invitation',
      date: '2027-01-30T20:00',
      endTime: '02:00',
      venue: 'Hôtel Lemaire — Salon Doré',
      address: '3 place du Théâtre',
      city: 'Lille',
      lineup: [
        { n: 'Cocktail & mise en bouche', t: '20:00' },
        { n: 'Dîner assis', t: '21:30' },
        { n: 'DJ set jusqu’au bout', t: '23:30' }
      ],
      dress: 'Tenue de soirée',
      note: 'Invitation nominative, non cessible.',
      rsvp: { mode: 'mailto', value: 'contact@arkove.fr', label: 'Confirmer ma présence' },
      deadline: '2027-01-24',
      audio: { style: 'lounge', bpm: 118 },
      fx: { beams: true, dust: true, strobe: false, tilt: true }
    },
    libertin: {
      theme: 'libertin',
      host: 'SUR INVITATION — 18 ANS ET PLUS',
      title: 'VELOURS',
      tagline: 'Soirée libertine · couples et célibataires',
      date: '2027-05-08T22:00',
      endTime: '05:00',
      venue: 'Le Boudoir',
      address: 'adresse communiquée après validation de la demande',
      city: 'Lille',
      lineup: [
        { n: 'Accueil et coupe de bienvenue', t: '22:00' },
        { n: 'Vestiaire et dress code', t: '22:30' },
        { n: 'DJ set — deep & slow', t: '23:30' },
        { n: 'Ouverture des espaces privés', t: '00:00' }
      ],
      dress: 'Tenue de soirée, lingerie fine ou nuisette',
      note: 'Réservé aux personnes majeures. Consentement explicite en toute circonstance, un non met fin à tout. Téléphones et appareils photo au vestiaire. Toute insistance vaut exclusion immédiate.',
      rsvp: { mode: 'mailto', value: 'reservation@example.com', label: 'Demander une invitation' },
      deadline: '2027-05-02',
      audio: { style: 'sensual', bpm: 100 },
      fx: { beams: true, dust: true, strobe: false, tilt: true }
    },
    mariage: {
      theme: 'mariage',
      host: 'NOUS NOUS MARIONS',
      title: 'CLARA & SAMI',
      tagline: 'Et on aimerait vous y voir',
      date: '2027-06-19T16:00',
      endTime: '04:00',
      venue: 'Domaine des Hauts Vents',
      address: '1 chemin des Vignes',
      city: 'Wambrechies',
      lineup: [
        { n: 'Cérémonie', t: '16:00' },
        { n: 'Cocktail dans le parc', t: '18:00' },
        { n: 'Dîner', t: '20:00' },
        { n: 'Ouverture du bal', t: '23:00' }
      ],
      dress: 'Élégant, couleurs claires bienvenues',
      note: 'Hébergements et liste sur demande.',
      rsvp: { mode: 'mailto', value: 'clara.sami@example.com', label: 'Répondre à l’invitation' },
      deadline: '2027-04-30',
      audio: { style: 'ambient', bpm: 72 },
      fx: { beams: true, dust: true, strobe: false, tilt: true }
    },
    anniversaire: {
      theme: 'anniversaire',
      host: 'C’EST MON ANNIVERSAIRE',
      title: '30 ANS',
      tagline: 'Et je compte bien le fêter fort',
      date: '2027-04-10T21:00',
      endTime: '03:00',
      venue: 'Chez Léa — rooftop',
      address: '22 rue des Arts',
      city: 'Lille',
      lineup: [
        { t: '21:00', n: 'Apéro sur le toit', e: '🥂',
          d: 'On commence tranquille, avec vue. Arrive quand tu veux.' },
        { t: '23:00', n: 'Playlist ouverte à tous', e: '🎧',
          d: 'Chacun passe son morceau. Ajoute le tien plus bas.' },
        { t: '00:30', n: 'Gâteau (obligatoire)', e: '🎂',
          d: 'Trente bougies, une seule tentative. Préparez les téléphones.' },
        { t: '02:00', n: 'Et après… en bas', e: '🌙',
          d: 'Pour les plus motivé·e·s, on finit la nuit au club d’en face.' }
      ],
      quiz: [
        { q: '🍸 La boisson officielle de la soirée ?',
          o: ['Spritz', 'Bière', 'Vin orange', 'Ce que j’aurai sous la main'] },
        { q: '🕛 Tu arrives vraiment à quelle heure ?',
          o: ['21h pile', 'Vers 22h30', 'Après minuit', 'Je ne promets rien'] },
        { q: '🎤 Karaoké à 3h du matin ?',
          o: ['Évidemment', 'Seulement si on insiste', 'Pitié non'] },
        { q: '🥐 Qui ramène les croissants au réveil ?',
          o: ['Moi', 'Sûrement pas moi', 'On verra bien'] }
      ],
      guests: ['Téo', 'Camille', 'Sarah', 'Yanis', 'Jules', 'Inès',
        'Malik', 'Chloé', 'Noa', 'Adrien', 'Rim', 'Lucas'],
      playlist: [
        { t: 'Dancing Queen — ABBA', by: 'Téo' },
        { t: 'Alexandrie Alexandra — Claude François', by: 'Camille' },
        { t: 'Ain’t No Mountain High Enough — Marvin Gaye', by: 'Sarah' },
        { t: 'La Tournée du patron — Renaud', by: 'Yanis' },
        { t: 'Hung Up — Madonna', by: 'Inès' },
        { t: 'Where Is My Mind — Pixies', by: 'Malik' }
      ],
      dress: 'Une touche de jaune',
      note: 'Pas de cadeau, juste toi (et une bouteille).',
      rsvp: { mode: 'mailto', value: 'lea@example.com', label: 'Je réponds' },
      deadline: '2027-04-05',
      audio: { style: 'disco', bpm: 115 },
      fx: { beams: true, dust: true, strobe: true, tilt: true }
    }
  };

  /* ------------------------------------------------------------ utilitaires */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function merge(base, over) {
    var out = clone(base);
    if (!over || typeof over !== 'object') return out;
    Object.keys(over).forEach(function (k) {
      var v = over[k];
      if (v === null || v === undefined) return;
      if (Array.isArray(v)) out[k] = clone(v);
      else if (typeof v === 'object') out[k] = merge(out[k] && typeof out[k] === 'object' ? out[k] : {}, v);
      else out[k] = v;
    });
    return out;
  }

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '', i;
    for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length), i;
    for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* Compaction : clés courtes + valeurs vides retirées, pour que le lien
     reste assez court pour un SMS ou un QR code. Les fichiers .json, eux,
     gardent les clés lisibles (import/export). */
  var KEYS = {
    theme: 't', host: 'h', title: 'n', tagline: 'g', date: 'd', endTime: 'e',
    venue: 'p', address: 'a', city: 'y', dress: 's', note: 'o', guest: 'u',
    deadline: 'x'
  };
  var FX = { beams: 1, dust: 2, strobe: 4, tilt: 8 };

  function pack(cfg) {
    var out = { v: 1 }, k;
    for (k in KEYS) {
      if (cfg[k] !== undefined && cfg[k] !== '' && cfg[k] !== DEFAULTS[k]) out[KEYS[k]] = cfg[k];
    }
    if (cfg.theme) out.t = cfg.theme;
    if (cfg.lineup && cfg.lineup.length) {
      // [t, n, e, d] — les cases vides de la fin sont retirées
      out.l = cfg.lineup.map(function (i) {
        var a = [i.t || '', i.n || '', i.e || '', i.d || ''];
        while (a.length && !a[a.length - 1]) a.pop();
        return a;
      });
    }
    if (cfg.rsvp && cfg.rsvp.mode && cfg.rsvp.mode !== 'none' && cfg.rsvp.value) {
      out.r = [cfg.rsvp.mode === 'mailto' ? 'm' : 'l', cfg.rsvp.value, cfg.rsvp.label || ''];
    }
    var th = THEMES[cfg.theme] || THEMES.nightclub;
    if (cfg.audio) {
      if (cfg.audio.style !== th.audio.style) out.as = cfg.audio.style;
      if (cfg.audio.bpm !== th.audio.bpm) out.ab = cfg.audio.bpm;
    }
    if (cfg.fx && cfg.fx.scene) out.sc = cfg.fx.scene;
    var bits = 0, f = cfg.fx || {};
    Object.keys(FX).forEach(function (n) { if (f[n] !== false) bits |= FX[n]; });
    if (bits !== 15) out.f = bits;
    packList(cfg, out);
    return out;
  }

  function packList(cfg, out) {
    if (cfg.quiz && cfg.quiz.length) {
      out.qz = cfg.quiz.map(function (q) { return [q.q || ''].concat(q.o || []); });
    }
    if (cfg.guests && cfg.guests.length) out.gs = cfg.guests.slice();
    if (cfg.playlist && cfg.playlist.length) {
      out.pl = cfg.playlist.map(function (t) {
        return t.by ? [t.t || '', t.by] : [t.t || ''];
      });
    }
  }

  function unpackList(o, cfg) {
    if (o.qz) cfg.quiz = o.qz.map(function (a) { return { q: a[0], o: a.slice(1) }; });
    if (o.gs) cfg.guests = o.gs.slice();
    if (o.pl) cfg.playlist = o.pl.map(function (a) { return { t: a[0], by: a[1] || '' }; });
  }

  function unpack(o) {
    if (!o || typeof o !== 'object') return null;
    if (o.theme !== undefined || o.title !== undefined) return o;   // format lisible
    var cfg = { v: 1 }, k;
    for (k in KEYS) { if (o[KEYS[k]] !== undefined) cfg[k] = o[KEYS[k]]; }
    if (o.l) cfg.lineup = o.l.map(function (i) {
      return { t: i[0] || '', n: i[1] || '', e: i[2] || '', d: i[3] || '' };
    });
    unpackList(o, cfg);
    if (o.r) cfg.rsvp = { mode: o.r[0] === 'm' ? 'mailto' : 'link', value: o.r[1], label: o.r[2] || '' };
    var th = THEMES[cfg.theme] || THEMES.nightclub;
    cfg.audio = { style: o.as || th.audio.style, bpm: o.ab || th.audio.bpm };
    var bits = o.f === undefined ? 15 : o.f;
    cfg.fx = {};
    Object.keys(FX).forEach(function (n) { cfg.fx[n] = !!(bits & FX[n]); });
    if (o.sc) cfg.fx.scene = o.sc;
    return cfg;
  }

  function encode(cfg) { return b64urlEncode(JSON.stringify(pack(cfg))); }

  function decode(token) {
    try { return unpack(JSON.parse(b64urlDecode(token))); }
    catch (e) { return null; }
  }

  /* Lit la config depuis l'URL : ?c=<base64url>  ou  ?p=<preset>  (+ &g=Nom) */
  function readConfig(search) {
    var q = new URLSearchParams(search || global.location.search);
    var cfg = null;
    if (q.get('c')) cfg = decode(q.get('c'));
    if (!cfg && q.get('p') && PRESETS[q.get('p')]) cfg = clone(PRESETS[q.get('p')]);
    // repli sur l'ancre (#nightclub) : certains hébergeurs ne transmettent
    // pas la query string à la page, l'ancre passe toujours.
    if (!cfg) {
      var h = (global.location.hash || '').replace(/^#/, '');
      if (h && PRESETS[h]) cfg = clone(PRESETS[h]);
    }
    if (!cfg) cfg = clone(PRESETS.nightclub);
    cfg = merge(DEFAULTS, cfg);
    if (!THEMES[cfg.theme]) cfg.theme = 'nightclub';
    if (q.get('g')) cfg.guest = q.get('g');
    return cfg;
  }

  function applyTheme(name, root) {
    var t = THEMES[name] || THEMES.nightclub;
    var el = root || document.documentElement;
    Object.keys(t.vars).forEach(function (k) { el.style.setProperty(k, t.vars[k]); });
    el.setAttribute('data-display', t.display);
    el.setAttribute('data-theme', name);
    return t;
  }

  /* ------------------------------------------------------------ dates (fr) */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
    'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0, 0, 0);
  }

  function longDate(d) {
    if (!d) return '';
    return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function shortTime(d) {
    if (!d) return '';
    var h = d.getHours(), mn = d.getMinutes();
    return mn ? h + 'h' + (mn < 10 ? '0' + mn : mn) : h + 'h';
  }

  global.Invite = {
    THEMES: THEMES, PRESETS: PRESETS, DEFAULTS: DEFAULTS,
    clone: clone, merge: merge,
    encode: encode, decode: decode, pack: pack, unpack: unpack,
    readConfig: readConfig, applyTheme: applyTheme,
    parseDate: parseDate, longDate: longDate, shortTime: shortTime
  };
})(window);
