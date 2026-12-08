/* Audit navigateur : captures réelles, débordement à 360 px, cookies déposés,
   lisibilité sans JavaScript, focus au clavier.
   Lance le serveur de préproduction lui-même, sans aucune clé. */
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');
const BASE = 'http://127.0.0.1:4173';
const PAGES = ['index', 'variante-b', 'extrait', 'merci', 'commande', 'telechargement',
               'mentions-legales', 'cgv', 'remboursement', 'confidentialite', 'cookies', 'avertissement'];

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = spawn('node', [path.join(RACINE, 'serveur/serveur.js')],
                    { env: { ...process.env, PORT: '4173', SITE_URL: BASE }, stdio: 'ignore' });
  await attendre(900);

  const nav = await chromium.launch();
  const rapport = { captures: [], debordements: [], cookies: [], sansJs: [], focus: [], reseau: [],
                    contrasteRendu: [] };

  try {
    /* ---------- captures 390 px et 1280 px --------------------------------- */
    for (const [largeur, dossier] of [[390, '390'], [1280, '1280']]) {
      fs.mkdirSync(path.join(RACINE, 'captures', dossier), { recursive: true });
      const ctx = await nav.newContext({ viewport: { width: largeur, height: largeur === 390 ? 844 : 900 },
                                         deviceScaleFactor: 1, locale: 'fr-FR' });
      const page = await ctx.newPage();
      page.on('request', (r) => {
        const h = new URL(r.url()).host;
        if (h !== '127.0.0.1:4173' && !rapport.reseau.includes(h)) rapport.reseau.push(h);
      });
      for (const p of PAGES) {
        await page.goto(`${BASE}/${p}.html`, { waitUntil: 'networkidle' });
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await attendre(500);
        await page.evaluate(() => window.scrollTo(0, 0));
        await attendre(350);
        const f = path.join('captures', dossier, `${p}.webp`);
        await page.screenshot({ path: path.join(RACINE, f.replace('.webp', '.png')), fullPage: true });
        rapport.captures.push(f);
      }
      await ctx.close();
    }

    /* ---------- débordement horizontal à 360 px ---------------------------- */
    {
      const ctx = await nav.newContext({ viewport: { width: 360, height: 780 }, locale: 'fr-FR' });
      const page = await ctx.newPage();
      for (const p of PAGES) {
        await page.goto(`${BASE}/${p}.html`, { waitUntil: 'networkidle' });
        const r = await page.evaluate(() => {
          const d = document.documentElement;
          const coupables = [];
          for (const el of document.querySelectorAll('body *')) {
            const b = el.getBoundingClientRect();
            if (b.width > 0 && (b.right > d.clientWidth + 1 || b.left < -1)) {
              const st = getComputedStyle(el);
              if (st.overflowX === 'auto' || st.overflowX === 'scroll') continue;
              let p = el.parentElement, scrollable = false;
              while (p) { const s = getComputedStyle(p);
                if (s.overflowX === 'auto' || s.overflowX === 'scroll') { scrollable = true; break; } p = p.parentElement; }
              if (scrollable) continue;
              if (el.classList.contains('evitement')) continue;
              coupables.push(el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''));
            }
          }
          return { scroll: d.scrollWidth, client: d.clientWidth, coupables: [...new Set(coupables)].slice(0, 6) };
        });
        if (r.scroll > r.client + 1 || r.coupables.length) rapport.debordements.push({ page: p, ...r });
      }
      await ctx.close();
    }

    /* ---------- cookies réellement déposés --------------------------------- */
    {
      const ctx = await nav.newContext({ locale: 'fr-FR' });
      const page = await ctx.newPage();
      for (const p of PAGES) await page.goto(`${BASE}/${p}.html`, { waitUntil: 'networkidle' });
      await page.goto(`${BASE}/index.html`);
      await page.click('a[href="extrait.html"]').catch(() => {});
      await attendre(400);
      rapport.cookies = await ctx.cookies();
      rapport.stockage = await page.evaluate(() => ({
        localStorage: Object.keys(localStorage),
        sessionStorage: Object.keys(sessionStorage),
        documentCookie: document.cookie,
      }));
      await ctx.close();
    }

    /* ---------- sans JavaScript -------------------------------------------- */
    {
      const ctx = await nav.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 },
                                         deviceScaleFactor: 1, locale: 'fr-FR' });
      const page = await ctx.newPage();
      for (const p of ['index', 'commande', 'extrait']) {
        await page.goto(`${BASE}/${p}.html`, { waitUntil: 'load' });
        const r = await page.evaluate(() => {
          const invisibles = [...document.querySelectorAll('main *')].filter((e) => {
            const s = getComputedStyle(e);
            return (s.opacity === '0' || s.visibility === 'hidden') && e.getBoundingClientRect().height > 0;
          }).length;
          const bouton = document.querySelector('a[href="commande.html"], button[type="submit"]');
          return { invisibles, texteVisible: document.body.innerText.trim().length,
                   boutonPresent: !!bouton, libelleBouton: bouton ? bouton.innerText.trim() : null };
        });
        rapport.sansJs.push({ page: p, ...r });
        fs.mkdirSync(path.join(RACINE, 'captures/sans-js'), { recursive: true });
        await page.screenshot({ path: path.join(RACINE, `captures/sans-js/${p}.png`), fullPage: true });
      }
      await ctx.close();
    }

    /* ---------- parcours au clavier ---------------------------------------- */
    {
      const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR' });
      const page = await ctx.newPage();
      for (const p of ['index', 'commande', 'extrait']) {
        await page.goto(`${BASE}/${p}.html`, { waitUntil: 'networkidle' });
        const parcours = [];
        for (let i = 0; i < 45; i++) {
          await page.keyboard.press('Tab');
          const e = await page.evaluate(() => {
            const a = document.activeElement;
            if (!a || a === document.body) return null;
            const s = getComputedStyle(a);
            const r = a.getBoundingClientRect();
            // Pour une case à cocher, la zone réellement activable est son <label>.
            const z = a.closest('label') || a;
            const rz = z.getBoundingClientRect();
            // WCAG 2.5.8 exclut les liens situés dans une phrase : leur taille
            // est imposée par l'interligne du texte qui les contient.
            const par = a.parentElement;
            const dansUnePhrase = a.tagName === 'A' && par &&
              par.textContent.trim().length > a.textContent.trim().length + 2;
            return { tag: a.tagName.toLowerCase(),
                     libelle: (a.innerText || a.getAttribute('aria-label') || a.id || '').trim().slice(0, 42),
                     contourVisible: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0,
                     taille: [Math.round(r.width), Math.round(r.height)],
                     zoneUtile: [Math.round(rz.width), Math.round(rz.height)], dansUnePhrase };
          });
          if (!e) break;
          parcours.push(e);
        }
        const sansContour = parcours.filter((x) => !x.contourVisible);
        const tropPetits = parcours.filter(
          (x) => !x.dansUnePhrase && (x.zoneUtile[1] < 44 || x.zoneUtile[0] < 44));
        const inlineCourts = parcours.filter(
          (x) => x.dansUnePhrase && x.zoneUtile[1] < 44).length;
        rapport.focus.push({ page: p, arrets: parcours.length,
                             sansContourVisible: sansContour.length, exemplesSansContour: sansContour.slice(0, 3),
                             liensDansUnePhrase: inlineCourts,
                             zonesSous44px: tropPetits.map((x) => `${x.tag} ${x.libelle} ${x.zoneUtile.join('×')}`) });
      }
      await ctx.close();
    }
    /* ---------- contraste du texte tel qu'il est rendu --------------------- */
    /* Les contrastes théoriques sont calculés par outils/contrastes.py à partir
       des couples prévus. Ce passage-ci mesure ce que le navigateur affiche
       vraiment : il attrape les cas où une règle héritée l'emporte et pose,
       par exemple, du texte crème sur un fond crème. */
    {
      const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR' });
      const page = await ctx.newPage();
      for (const p of PAGES) {
        await page.goto(`${BASE}/${p}.html`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.querySelectorAll('.revelable').forEach((e) => e.classList.add('revele')));
        const r = await page.evaluate(() => {
          const lum = (c) => {
            const f = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(c[0] / 255) + 0.7152 * f(c[1] / 255) + 0.0722 * f(c[2] / 255);
          };
          const lire = (s) => { const m = s.match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
          const ratio = (a, b) => { const x = lum(a), y = lum(b);
            return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
          // Fond effectif : on remonte jusqu'à un fond opaque. Un dégradé ou une
          // image ne se lit pas ainsi : on le signale au lieu de le supposer.
          const fond = (el) => {
            let e = el;
            while (e) {
              const s = getComputedStyle(e);
              if (s.backgroundImage !== 'none') {
                // Un dégradé n'a pas une couleur mais un intervalle : on prend
                // toutes ses bornes et on retiendra la pire. Toute autre image
                // (motif, photo) reste indécise : on le dit, on ne le suppose pas.
                const stops = s.backgroundImage.match(/rgba?\([^)]*\)/g);
                if (/gradient/.test(s.backgroundImage) && stops && stops.length) {
                  const cs = stops.map(lire).filter((c) => c && (c.length < 4 || c[3] > 0.95))
                                  .map((c) => c.slice(0, 3));
                  if (cs.length) return { couleurs: cs };
                }
                return { indecis: true };
              }
              const c = lire(s.backgroundColor);
              if (c && (c.length < 4 || c[3] > 0.95)) return { couleur: c.slice(0, 3) };
              e = e.parentElement;
            }
            return { couleur: [255, 255, 255] };
          };
          const echecs = [], indecis = [];
          for (const el of document.querySelectorAll('body *')) {
            if (['SCRIPT', 'STYLE', 'SVG', 'PATH', 'RECT'].includes(el.tagName)) continue;
            const propre = [...el.childNodes]
              .filter((n) => n.nodeType === 3 && n.textContent.trim().length > 1)
              .map((n) => n.textContent.trim()).join(' ');
            if (!propre) continue;
            const s = getComputedStyle(el);
            if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) continue;
            if (!el.getBoundingClientRect().height) continue;
            const t = lire(s.color); if (!t) continue;
            const fd = fond(el);
            const taille = parseFloat(s.fontSize);
            const gras = Number(s.fontWeight) >= 700 || s.fontWeight === 'bold';
            const seuil = (taille >= 24 || (gras && taille >= 18.66)) ? 3 : 4.5;
            const ou = `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''}`;
            if (fd.indecis) { indecis.push(`${ou} « ${propre.slice(0, 30)} »`); continue; }
            const v = Math.min(...(fd.couleurs || [fd.couleur]).map((c) => ratio(t.slice(0, 3), c)));
            if (v < seuil) echecs.push({ ou, texte: propre.slice(0, 40),
                                         ratio: Number(v.toFixed(2)), seuil, taille });
          }
          return { echecs, indecis: indecis.length, exemplesIndecis: indecis.slice(0, 4) };
        });
        rapport.contrasteRendu.push({ page: p, ...r });
      }
      await ctx.close();
    }
  } finally {
    await nav.close();
    srv.kill();
  }

  /* Les PNG pleine page pèsent lourd : recompressés en WebP, sans redimensionner. */
  const sharpEnMoins = spawn('python3', ['-I', path.join(__dirname, 'compresser-captures.py')],
                             { stdio: 'inherit' });
  await new Promise((r) => sharpEnMoins.on('exit', r));

  fs.writeFileSync(path.join(RACINE, 'captures/audit.json'), JSON.stringify(rapport, null, 2));
  console.log('Captures            :', rapport.captures.length);
  console.log('Hôtes réseau joints :', rapport.reseau.length ? rapport.reseau.join(', ') : 'aucun hors 127.0.0.1');
  console.log('Débordements 360 px :', rapport.debordements.length ? JSON.stringify(rapport.debordements, null, 1) : 'aucun');
  console.log('Cookies déposés     :', rapport.cookies.length ? JSON.stringify(rapport.cookies) : 'aucun');
  console.log('Stockage local      :', JSON.stringify(rapport.stockage));
  console.log('Sans JavaScript     :', JSON.stringify(rapport.sansJs, null, 1));
  console.log('Clavier             :', JSON.stringify(rapport.focus, null, 1));
  const sousSeuil = rapport.contrasteRendu.flatMap((p) => p.echecs.map((e) => ({ page: p.page, ...e })));
  console.log('Contraste rendu     :', sousSeuil.length ? JSON.stringify(sousSeuil, null, 1)
    : `aucun texte sous son seuil (${rapport.contrasteRendu.reduce((n, p) => n + p.indecis, 0)} sur fond dégradé, non calculable)`);
})();
