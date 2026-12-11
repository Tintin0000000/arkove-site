#!/usr/bin/env node
/* Arkove — build d'une carte autonome.
   Produit un seul fichier HTML qui contient tout (CSS, JS, config) : il
   s'ouvre hors ligne, s'envoie en pièce jointe, se dépose sur n'importe
   quel hébergement. Aucun paramètre d'URL nécessaire.

   Usage :
     node build-standalone.js                          -> nightclub
     node build-standalone.js mariage                  -> un préréglage
     node build-standalone.js ma-carte.json sortie.html
     node build-standalone.js --demo demo.html         -> + sélecteur d'ambiance
     node build-standalone.js --site anniversaire s.html  -> format site long
*/
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const A = p => fs.readFileSync(path.join(DIR, p), 'utf8');

// charge config.js hors navigateur pour réutiliser thèmes et préréglages
global.window = global;
global.document = { documentElement: { style: { setProperty() {} }, setAttribute() {} } };
require(path.join(DIR, 'assets/config.js'));
const I = global.Invite;

const args = process.argv.slice(2);
const demo = args.includes('--demo');
const site = args.includes('--site');          // format « site de soirée »
const mix = args.includes('--mix');            // + menu d'écoute des musiques
const rest = args.filter(a => a !== '--demo' && a !== '--site' && a !== '--mix');

// en mode --demo, un argument seul est la sortie, pas la source
const source = demo ? (rest.length > 1 ? rest[0] : 'nightclub') : (rest[0] || 'nightclub');
const outArg = demo ? (rest.length > 1 ? rest[1] : rest[0]) : rest[1];

let cfg;
if (I.PRESETS[source]) {
  cfg = I.merge(I.DEFAULTS, I.PRESETS[source]);
} else if (fs.existsSync(source)) {
  cfg = I.merge(I.DEFAULTS, JSON.parse(fs.readFileSync(source, 'utf8')));
} else {
  console.error('Introuvable : "' + source + '".');
  console.error('Préréglages : ' + Object.keys(I.PRESETS).join(', ') + ', ou un chemin vers un .json.');
  process.exit(1);
}
if (!I.THEMES[cfg.theme]) cfg.theme = 'nightclub';
if (demo && cfg.theme === 'nightclub' && !cfg.guest) cfg.guest = 'Marie D.';

const out = outArg || (demo ? 'demo-invitations.html' : (site ? 'soiree-' : 'invitation-') +
  (cfg.title || 'carte').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.html');

const PAGE = site ? 'soiree.html' : 'index.html';
const CSS = site ? ['assets/invite.css', 'assets/soiree.css'] : ['assets/invite.css'];
const JS = site ? ['config.js', 'audio.js', 'soiree.js']
  : ['config.js', 'audio.js', 'visuals.js', 'invite.js'];

let html = A(PAGE);

// 1. CSS en ligne
for (const c of CSS) {
  const tag = html.match(new RegExp('<link rel="stylesheet" href="' + c + '"\\s*/?>'));
  if (!tag) { console.error('Feuille de style introuvable dans ' + PAGE + ' : ' + c); process.exit(1); }
  html = html.replace(tag[0], '<style>\n' + A(c) + '\n  </style>');
}

// 2. config figée dans la page : plus besoin de query string
if (site) {
  // soiree.js lit window.__cfg s'il existe ; on l'écrit juste avant lui
  const anchor = '<script src="assets/soiree.js"></script>';
  if (html.indexOf(anchor) === -1) {
    console.error('Le script soiree.js est introuvable dans soiree.html.'); process.exit(1);
  }
  html = html.replace(anchor,
    '<script>window.__cfg = ' + JSON.stringify(cfg) + ';' +
    (mix ? ' window.__mix = true;' : '') + '</script>\n' + anchor);
} else {
  const BOOTSTRAP = /\/\* thème appliqué[\s\S]*?\}\)\(\);/;
  if (!BOOTSTRAP.test(html)) {
    console.error('Le bloc d\'amorçage de index.html est introuvable : la config ne serait pas injectée.');
    process.exit(1);
  }
  html = html.replace(BOOTSTRAP,
    'window.__cfg = ' + JSON.stringify(cfg) + ';\n' +
    '    window.Invite.applyTheme(window.__cfg.theme);');
}

// 3. scripts en ligne, dans l'ordre de chargement
for (const f of JS) {
  html = html.replace('<script src="assets/' + f + '"></script>',
    '<script>\n' + A('assets/' + f) + '\n  </script>');
}

// 4. le pied de carte ne peut pas pointer vers un site relatif
html = html.replace('<a href="../index.html">Arkove</a>', 'Arkove');

// 5. mode démo : sélecteur d'ambiance
const LABELS = {
  nightclub: 'Boîte de nuit', warehouse: 'Warehouse',
  prive: 'Club privé', libertin: 'Libertin', mariage: 'Mariage', anniversaire: 'Anniversaire'
};
const BAR_CSS = `  <style>
    .demo-bar{
      position:fixed; z-index:70; left:50%; top:0.9rem; transform:translateX(-50%);
      display:flex; gap:0.3rem; padding:0.3rem;
      background:rgba(8,6,14,0.72); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
      border:1px solid rgba(255,255,255,0.14); border-radius:999px;
      max-width:calc(100vw - 1.5rem); overflow-x:auto; scrollbar-width:none;
    }
    .demo-bar::-webkit-scrollbar{display:none}
    .demo-bar button{
      flex:0 0 auto; padding:0.45rem 0.85rem; border:0; border-radius:999px;
      background:transparent; color:#b9b2c7; cursor:pointer; white-space:nowrap;
      font:600 0.74rem/1 -apple-system,"Helvetica Neue",Arial,sans-serif; letter-spacing:0.04em;
      transition:color .2s, background .2s;
    }
    .demo-bar button:hover{color:#fff}
    .demo-bar button[aria-current="true"]{background:var(--acc); color:#0b0610}
  </style>`;

if (site && demo) {
  html = html.replace('</head>', BAR_CSS + '\n</head>');
  html = html.replace('<body class="soiree">',
    '<body class="soiree">\n  <nav class="demo-bar" id="demoBar" aria-label="Choisir une ambiance"></nav>');
  html = html.replace('</body>', `  <script>
  (function () {
    var I = window.Invite, LABELS = ${JSON.stringify(LABELS)};
    var bar = document.getElementById('demoBar'), current = window.__cfg.theme;
    Object.keys(I.PRESETS).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = LABELS[k] || k;
      if (k === current) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        if (k === current) return;
        current = k;
        [].forEach.call(bar.children, function (c) { c.removeAttribute('aria-current'); });
        b.setAttribute('aria-current', 'true');
        window.Soiree.load(I.clone(I.PRESETS[k]));
      });
      bar.appendChild(b);
    });
  })();
  </script>
</body>`);
} else if (demo) {
  const labels = LABELS;
  html = html.replace('</head>', `  <style>
    .demo-bar{
      position:fixed; z-index:70; left:50%; top:0.9rem; transform:translateX(-50%);
      display:flex; gap:0.3rem; padding:0.3rem;
      background:rgba(8,6,14,0.72); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
      border:1px solid rgba(255,255,255,0.14); border-radius:999px;
      max-width:calc(100vw - 1.5rem); overflow-x:auto; scrollbar-width:none;
    }
    .demo-bar::-webkit-scrollbar{display:none}
    .demo-bar button{
      flex:0 0 auto; padding:0.45rem 0.85rem; border:0; border-radius:999px;
      background:transparent; color:#b9b2c7; cursor:pointer; white-space:nowrap;
      font:600 0.74rem/1 -apple-system,"Helvetica Neue",Arial,sans-serif; letter-spacing:0.04em;
      transition:color .2s, background .2s;
    }
    .demo-bar button:hover{color:#fff}
    .demo-bar button[aria-current="true"]{background:var(--acc); color:#0b0610}
    .scene{padding-top:5.2rem}
    @media (max-width:700px){ .demo-bar{top:0.5rem} .scene{padding-top:4.4rem} }
  </style>
</head>`);
  html = html.replace('<body>', '<body>\n  <nav class="demo-bar" id="demoBar" aria-label="Choisir une ambiance"></nav>');
  html = html.replace('</body>', `  <script>
  (function () {
    var I = window.Invite, LABELS = ${JSON.stringify(labels)};
    var bar = document.getElementById('demoBar'), current = window.__cfg.theme;
    Object.keys(I.PRESETS).forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = LABELS[k] || k;
      if (k === current) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        if (k === current) return;
        current = k;
        [].forEach.call(bar.children, function (c) { c.removeAttribute('aria-current'); });
        b.setAttribute('aria-current', 'true');
        var c = I.clone(I.PRESETS[k]);
        if (k === 'nightclub') c.guest = 'Marie D.';
        window.InviteCard.load(c);
      });
      bar.appendChild(b);
    });
    // ce fichier s'ouvre souvent dans un cadre qui refuse les téléchargements
    var ics = document.getElementById('ics'), clone = ics.cloneNode(true);
    ics.parentNode.replaceChild(clone, ics);
    clone.addEventListener('click', function () {
      window.InviteCard.toast('Le .ics se télécharge sur la carte hébergée, pas dans cet aperçu.');
    });
    document.querySelector('.sig').textContent = 'Démo — générateur de cartes Arkove';
  })();
  </script>
</body>`);
}

for (const f of JS) {
  if (html.indexOf('assets/' + f) !== -1) {
    console.error('Script non inliné : assets/' + f); process.exit(1);
  }
}
if (CSS.some(c => html.indexOf(c) !== -1)) {
  console.error('Feuille de style non inlinée.'); process.exit(1);
}
if (html.indexOf(JSON.stringify(cfg.title)) === -1) {
  console.error('La config ne s\'est pas retrouvée dans le fichier.'); process.exit(1);
}

fs.writeFileSync(out, html);
console.log('Écrit : ' + out + '  (' + Math.round(fs.statSync(out).size / 1024) + ' ko, ' +
  (demo ? 'démo ' + Object.keys(I.PRESETS).length + ' ambiances' : cfg.title) + ')');
