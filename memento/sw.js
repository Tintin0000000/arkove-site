/* ==================================================================
   SERVICE WORKER
   Hors ligne total après la première visite.

   IMPORTANT : à chaque modification d'un fichier de l'application,
   change le numéro ci-dessous. C'est ce qui force la mise à jour
   sur le téléphone. Sinon l'ancienne version reste servie.
   ================================================================== */

var CACHE = 'memento-v3';

var FICHIERS = [
  './',
  './index.html',
  './manifest.json',
  './css/app.css',
  './js/noyau.js',
  './js/srs.js',
  './js/vues.js',
  './js/protocole.js',
  './js/planning.js',
  './js/app.js',
  './js/animations.js',
  './data/chapters.js',
  './data/cartes.js',
  './data/entretien.js',
  './data/conseils.js',
  './data/horslivre.js',
  './data/planning.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* 'reload' : on ne remplit pas le nouveau cache avec d'anciens fichiers. */
      return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(
    caches.keys().then(function (cles) {
      return Promise.all(cles.map(function (k) {
        if (k !== CACHE) { return caches['delete'](k); }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;

  if (req.method !== 'GET') { return; }
  if (req.url.indexOf('http') !== 0) { return; }
  if (req.url.indexOf(self.registration.scope) !== 0) { return; }

  ev.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (reponse) {
      /* Mise à jour discrète en arrière-plan. */
      var reseau = fetch(req).then(function (r) {
        if (r && r.status === 200 && r.type === 'basic') {
          var copie = r.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copie); });
        }
        return r;
      })['catch'](function () {
        return null;
      });

      if (reponse) { return reponse; }

      return reseau.then(function (r) {
        if (r) { return r; }
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('Hors ligne', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      });
    })
  );
});
