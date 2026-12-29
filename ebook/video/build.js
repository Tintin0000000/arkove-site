// Rend les vidéos décrites dans scenes.json. Un argument filtre par identifiant.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const FPS = 24, DUR = 20;
const SCENES = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenes.json'), 'utf8'));
const filtre = process.argv[2];
const PLANCHE = process.argv.includes('--planche');   // n'extrait que 6 images clés
const TMP = process.env.SCRATCH || '/tmp/claude-0/s/635653492888/scratchpad/frames';

(async () => {
  const liste = filtre && filtre !== '--planche'
    ? SCENES.filter(s => s.id === filtre) : SCENES;
  if (!liste.length) { console.error('aucune scène : ' + filtre); process.exit(1); }

  const b = await chromium.launch();
  for (const spec of liste) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const erreurs = [];
    p.on('pageerror', e => erreurs.push(String(e)));
    await p.goto('file://' + path.join(__dirname, 'scene.html'), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(s => window.init(s), spec);
    await p.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });

    const dir = path.join(TMP, spec.id);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });

    if (PLANCHE) {
      const cles = [1.2, 3.6, 6.5, 11.5, 15.0, 18.0];
      for (let k = 0; k < cles.length; k++) {
        await p.evaluate(t => window.render(t), cles[k]);
        await p.screenshot({ path: path.join(dir, `cle-${k}.jpg`), type: 'jpeg', quality: 88 });
      }
      console.log(`${spec.id} : 6 images clés -> ${dir}`);
    } else {
      const total = FPS * DUR;
      for (let i = 0; i < total; i++) {
        await p.evaluate(t => window.render(t), i / FPS);
        await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.jpg'),
                             type: 'jpeg', quality: 92 });
      }
      const out = path.join(__dirname, `Argent-Maitrise-video-${spec.id}.mp4`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS),
        '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-preset', 'medium',
        '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(`${spec.id} : ${(fs.statSync(out).size / 1024).toFixed(0)} Ko`);
    }
    if (erreurs.length) console.error(`  ERREURS ${spec.id} :`, erreurs);
    await p.close();
  }
  await b.close();
})();
