/* Test du tunnel de commande, sans clé Stripe.
   Couvre tout ce qui est écrit ici : validation, horodatage du renoncement,
   vérification de la signature du webhook, liens signés.
   L'aller-retour réel vers Stripe Checkout demande une clé sk_test_ : il est
   décrit dans serveur/LISEZMOI.md et reste à faire par Quentin. */
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');
const BASE = 'http://127.0.0.1:4174';
const SECRET_WEBHOOK = 'whsec_test_' + crypto.randomBytes(16).toString('hex');
const SECRET_LIENS = crypto.randomBytes(32).toString('hex');
const DONNEES = path.join(RACINE, 'serveur/donnees');

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0, ko = 0;
function verifier(titre, condition, detail) {
  if (condition) { ok++; console.log(`  ✅ ${titre}`); }
  else { ko++; console.log(`  ❌ ${titre}${detail ? ' → ' + detail : ''}`); }
}

function signerCommeStripe(charge, secret, horodatage = Math.floor(Date.now() / 1000)) {
  const sig = crypto.createHmac('sha256', secret).update(`${horodatage}.${charge}`).digest('hex');
  return `t=${horodatage},v1=${sig}`;
}

(async () => {
  fs.rmSync(DONNEES, { recursive: true, force: true });
  const srv = spawn('node', [path.join(RACINE, 'serveur/serveur.js')], {
    env: { ...process.env, PORT: '4174', SITE_URL: BASE,
           STRIPE_WEBHOOK_SECRET: SECRET_WEBHOOK, DOWNLOAD_SIGNING_SECRET: SECRET_LIENS,
           STRIPE_SECRET_KEY: '', BREVO_API_KEY: '' },
    stdio: 'ignore',
  });
  await attendre(900);

  const poster = (chemin, corps, entetes = {}) =>
    fetch(BASE + chemin, { method: 'POST', redirect: 'manual',
      headers: { 'content-type': 'application/x-www-form-urlencoded', ...entetes }, body: corps });

  try {
    console.log('\n1. Case de renoncement — obligatoire pour valider la commande');
    {
      const r = await poster('/api/creer-session-paiement', 'email=lea@exemple.fr');
      verifier('commande sans la case cochée : refusée',
               r.status === 303 && r.headers.get('location') === '/commande.html?erreur=renoncement',
               r.headers.get('location'));
      const r2 = await poster('/api/creer-session-paiement', 'email=pas-un-email&renoncement=oui');
      verifier('adresse e-mail invalide : refusée',
               r2.headers.get('location') === '/commande.html?erreur=email');
    }

    console.log('\n2. Commande valide — horodatage du renoncement conservé');
    let commande;
    {
      const r = await poster('/api/creer-session-paiement', 'email=lea@exemple.fr&renoncement=oui');
      verifier('sans STRIPE_SECRET_KEY, le serveur le dit au lieu de rediriger', r.status === 503);
      const l = fs.readFileSync(path.join(DONNEES, 'commandes.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
      const c = l[l.length - 1];
      commande = c.commande;
      verifier('la commande est enregistrée avant toute redirection', !!c.commande, c.commande);
      verifier('renoncement_retractation = true', c.renoncement_retractation === true);
      verifier('horodatage du renoncement conservé (§ 12.3)',
               !!c.horodatage_renoncement && !Number.isNaN(Date.parse(c.horodatage_renoncement)),
               c.horodatage_renoncement);
      verifier('libellé exact de la case conservé avec la commande',
               /je perds de ce fait mon droit de rétractation de 14 jours/.test(c.libelle_case_renoncement));
      verifier('version des CGV attachée à la commande (§ 2 et § 16 des CGV)', !!c.version_cgv, c.version_cgv);
    }

    console.log('\n3. Inscription à la liste — consentement jamais présumé');
    {
      const r = await poster('/api/inscription', 'email=lea@exemple.fr');
      verifier('sans case cochée : refusée, rien n\'est enregistré',
               r.headers.get('location') === '/extrait.html?erreur=consentement');
      const r2 = await poster('/api/inscription', 'email=lea@exemple.fr&prenom=L%C3%A9a&consentement=oui');
      verifier('avec case cochée : redirection vers /merci',
               r2.headers.get('location') === '/merci.html');
      const i = JSON.parse(fs.readFileSync(path.join(DONNEES, 'inscriptions.jsonl'), 'utf8').trim());
      verifier('horodatage du consentement conservé', !!i.horodatage_consentement, i.horodatage_consentement);
      verifier('libellé exact de la case conservé comme preuve',
               /désabonner en un clic/.test(i.libelle_case));
      verifier('prénom facultatif bien enregistré quand il est donné', i.prenom === 'Léa');
    }

    console.log('\n4. Webhook Stripe — vérification de signature');
    {
      const charge = JSON.stringify({
        id: 'evt_test', type: 'checkout.session.completed',
        data: { object: { id: 'cs_test_123', livemode: false, amount_total: 1490,
                          client_reference_id: commande, metadata: { commande },
                          customer_details: { email: 'lea@exemple.fr' } } },
      });
      const r1 = await poster('/api/webhook-stripe', charge, { 'Stripe-Signature': 't=1,v1=0000' });
      verifier('signature falsifiée : refusée en 400', r1.status === 400);

      const r2 = await poster('/api/webhook-stripe', charge, {});
      verifier('aucune signature : refusée en 400', r2.status === 400);

      const vieille = signerCommeStripe(charge, SECRET_WEBHOOK, Math.floor(Date.now() / 1000) - 3600);
      const r3 = await poster('/api/webhook-stripe', charge, { 'Stripe-Signature': vieille });
      verifier('signature valide mais périmée (rejeu) : refusée en 400', r3.status === 400);

      const autre = signerCommeStripe(charge, 'whsec_un_autre_secret');
      const r4 = await poster('/api/webhook-stripe', charge, { 'Stripe-Signature': autre });
      verifier('signature d\'un autre secret : refusée en 400', r4.status === 400);

      const bonne = signerCommeStripe(charge, SECRET_WEBHOOK);
      const r5 = await poster('/api/webhook-stripe', charge, { 'Stripe-Signature': bonne });
      verifier('signature valide : acceptée en 200', r5.status === 200);

      await attendre(250);
      const l = fs.readFileSync(path.join(DONNEES, 'commandes.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
      const payee = l.find((x) => x.etat === 'payee');
      verifier('la commande passe à l\'état « payee »', !!payee);
      verifier('le mode test est tracé avec la commande', payee && payee.stripe_mode_test === true);
    }

    console.log('\n5. Liens de téléchargement signés et temporaires');
    {
      const { signerLien } = (() => {
        const b64 = (b) => Buffer.from(b).toString('base64url');
        return { signerLien: (c) => {
          const d = b64(JSON.stringify(c));
          return `${d}.${b64(crypto.createHmac('sha256', SECRET_LIENS).update(d).digest())}`;
        } };
      })();

      const valide = signerLien({ c: commande, f: 'plaisir-planifie', exp: Date.now() + 60000 });
      const r1 = await fetch(`${BASE}/telecharger/${valide}`);
      verifier('lien valide : accepté', r1.status === 200);

      const falsifie = valide.slice(0, -4) + 'AAAA';
      const r2 = await fetch(`${BASE}/telecharger/${falsifie}`);
      verifier('signature modifiée : refusée en 410', r2.status === 410);

      const charge = Buffer.from(JSON.stringify({ c: 'EM-AUTRE', f: 'outils', exp: Date.now() + 60000 }))
                     .toString('base64url');
      const r3 = await fetch(`${BASE}/telecharger/${charge}.${valide.split('.')[1]}`);
      verifier('contenu modifié, signature recopiée : refusée en 410', r3.status === 410);

      const expire = signerLien({ c: commande, f: 'outils', exp: Date.now() - 1000 });
      const r4 = await fetch(`${BASE}/telecharger/${expire}`);
      verifier('lien expiré : refusé en 410', r4.status === 410);
      verifier('le message d\'un lien expiré propose un renvoi gratuit',
               /gratuitement/.test(await r4.text()));

      const devine = 'eyJjIjoiRU0tWCIsImYiOiJvdXRpbHMiLCJleHAiOjk5OTk5OTk5OTk5OTl9.AAAA';
      const r5 = await fetch(`${BASE}/telecharger/${devine}`);
      verifier('lien forgé sans le secret : refusé en 410', r5.status === 410);
    }

    console.log('\n6. Garde-fou de préproduction');
    {
      const essai = spawn('node', [path.join(RACINE, 'serveur/serveur.js')],
        { env: { ...process.env, PORT: '4175', STRIPE_SECRET_KEY: 'sk_live_exemple' },
          stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      essai.stderr.on('data', (d) => err += d);
      const code = await new Promise((r) => essai.on('exit', r));
      verifier('une clé sk_live_ empêche le serveur de démarrer', code === 1);
      verifier('le refus explique pourquoi', /préproduction/.test(err));
    }

  } finally {
    srv.kill();
  }

  console.log(`\n${ok} vérifications passées, ${ko} en échec.`);
  if (ko) process.exit(1);
})();
