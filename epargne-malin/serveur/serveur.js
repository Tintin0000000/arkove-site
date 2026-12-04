/* ============================================================================
   Épargne Malin — serveur de préproduction
   ----------------------------------------------------------------------------
   Sert le site statique et porte le tunnel de commande :

     POST /api/inscription              inscription à la liste (page /extrait)
     POST /api/creer-session-paiement   crée la session Stripe Checkout, redirige
     POST /api/webhook-stripe           vérifie la signature, livre la commande
     GET  /telecharger/<jeton>          lien signé et temporaire

   Aucune dépendance npm : les appels à Stripe et à Brevo passent par fetch, et
   la vérification de signature est écrite ici, en clair, avec node:crypto.

   MODE TEST EXCLUSIVEMENT. Le serveur refuse de démarrer avec une clé Stripe
   qui ne commence pas par sk_test_. Voir serveur/LISEZMOI.md.
   ========================================================================== */

'use strict';

const http = require('node:http');
const https = require('node:https');
const crypto = require('node:crypto');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');
const DONNEES = path.join(__dirname, 'donnees');
const PORT = Number(process.env.PORT || 4173);

/* ----------------------------------------------------- variables d'env -- */
/* Jamais de clé dans le code. Voir serveur/.env.exemple. */
const ENV = {
  STRIPE_SECRET_KEY:      process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET:  process.env.STRIPE_WEBHOOK_SECRET || '',
  BREVO_API_KEY:          process.env.BREVO_API_KEY || '',
  DOWNLOAD_SIGNING_SECRET: process.env.DOWNLOAD_SIGNING_SECRET || '',
  SITE_URL:               process.env.SITE_URL || `http://localhost:${PORT}`,
};

/* Garde-fou de préproduction : aucune clé réelle ne doit pouvoir servir. */
if (ENV.STRIPE_SECRET_KEY && !ENV.STRIPE_SECRET_KEY.startsWith('sk_test_')) {
  console.error(
    '\nARRÊT : STRIPE_SECRET_KEY n\'est pas une clé de test.\n' +
    'Le site est livré en préproduction. Les trois conditions de mise en vente\n' +
    '(entreprise immatriculée, adhésion à un médiateur, relecture juridique)\n' +
    'ne sont pas remplies. Voir LIVRAISON.md.\n');
  process.exit(1);
}

const PRODUIT = {
  nom: 'Plaisir planifié — le livre et les 7 outils',
  description: 'Livre numérique (PDF + EPUB) et 7 outils téléchargeables',
  centimes: 1490,
  devise: 'eur',
};

/* Version des CGV applicable, jointe à chaque confirmation de commande
   (CGV § 2 et § 16). À incrémenter à chaque modification des conditions. */
const VERSION_CGV = '[À COMPLÉTER : 1.0]';

/* ------------------------------------------------------------- utilitaires */

const b64url = (b) => Buffer.from(b).toString('base64url');

function hmac(secret, donnees) {
  return crypto.createHmac('sha256', secret).update(donnees).digest();
}

function comparaisonConstante(a, b) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

async function journaliser(fichier, objet) {
  await fsp.mkdir(DONNEES, { recursive: true });
  await fsp.appendFile(path.join(DONNEES, fichier), JSON.stringify(objet) + '\n', 'utf8');
}

function corpsBrut(req, max = 1 << 20) {
  return new Promise((resolve, reject) => {
    const morceaux = [];
    let taille = 0;
    req.on('data', (c) => {
      taille += c.length;
      if (taille > max) { reject(new Error('corps trop volumineux')); req.destroy(); return; }
      morceaux.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(morceaux)));
    req.on('error', reject);
  });
}

function emailValide(v) {
  return typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

/* ------------------------------------------------------- liens de livraison */

/* Lien signé et temporaire, non devinable (brief § 12.4).
   charge = { c: numéro de commande, f: fichier, exp: horodatage d'expiration } */
function signerLien(charge) {
  if (!ENV.DOWNLOAD_SIGNING_SECRET) return null;
  const donnees = b64url(JSON.stringify(charge));
  const sig = b64url(hmac(ENV.DOWNLOAD_SIGNING_SECRET, donnees));
  return `${ENV.SITE_URL}/telecharger/${donnees}.${sig}`;
}

function verifierLien(jeton) {
  if (!ENV.DOWNLOAD_SIGNING_SECRET) return { ok: false, raison: 'secret absent' };
  const i = jeton.lastIndexOf('.');
  if (i < 1) return { ok: false, raison: 'jeton malformé' };
  const donnees = jeton.slice(0, i), sig = jeton.slice(i + 1);
  const attendue = b64url(hmac(ENV.DOWNLOAD_SIGNING_SECRET, donnees));
  if (!comparaisonConstante(sig, attendue)) return { ok: false, raison: 'signature invalide' };
  let charge;
  try { charge = JSON.parse(Buffer.from(donnees, 'base64url').toString('utf8')); }
  catch { return { ok: false, raison: 'jeton illisible' }; }
  if (Date.now() > charge.exp) return { ok: false, raison: 'expiré' };
  return { ok: true, charge };
}

/* ------------------------------------------------------------------ Stripe */

function stripe(chemin, parametres) {
  const corps = new URLSearchParams(parametres).toString();
  return new Promise((resolve, reject) => {
    const r = https.request({
      host: 'api.stripe.com', path: chemin, method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + ENV.STRIPE_SECRET_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(corps),
        'Stripe-Version': '2024-06-20',
      },
    }, (res) => {
      let d = '';
      res.on('data', (c) => d += c);
      res.on('end', () => {
        try { resolve({ statut: res.statusCode, corps: JSON.parse(d) }); }
        catch { reject(new Error('réponse Stripe illisible')); }
      });
    });
    r.on('error', reject);
    r.write(corps);
    r.end();
  });
}

/* Vérification de la signature du webhook (en-tête Stripe-Signature).
   t=<horodatage>,v1=<hmac sha256 de "<t>.<charge utile brute">> */
function verifierSignatureStripe(brut, entete, secret, toleranceSec = 300) {
  if (!entete || !secret) return false;
  const parties = Object.create(null);
  for (const p of String(entete).split(',')) {
    const j = p.indexOf('=');
    if (j > 0) {
      const k = p.slice(0, j).trim();
      (parties[k] ||= []).push(p.slice(j + 1).trim());
    }
  }
  const t = parties.t && parties.t[0];
  const v1 = parties.v1 || [];
  if (!t || !v1.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSec) return false;
  const attendue = crypto.createHmac('sha256', secret)
    .update(`${t}.`).update(brut).digest('hex');
  return v1.some((s) => comparaisonConstante(s, attendue));
}

/* ------------------------------------------------------------------- Brevo */

async function envoyerEmail({ destinataire, sujet, html }) {
  if (!ENV.BREVO_API_KEY) {
    console.log(`[email non envoyé — BREVO_API_KEY absente] → ${destinataire} : ${sujet}`);
    return { envoye: false, raison: 'BREVO_API_KEY absente' };
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': ENV.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Épargne Malin', email: '[À COMPLÉTER : e-mail expéditeur]' },
      to: [{ email: destinataire }],
      subject: sujet,
      htmlContent: html,
    }),
  });
  return { envoye: res.ok, statut: res.status };
}

/* L'e-mail de confirmation vaut facture (brief § 12.4) : identité du vendeur,
   SIREN, régime de TVA, et la version des CGV applicable au jour de la commande. */
function emailConfirmation({ commande, email, liens }) {
  const l = liens.map((x) => `<li><a href="${x.url}">${x.libelle}</a></li>`).join('');
  return `<div style="font-family:Georgia,serif;color:#2B2A28;max-width:620px">
<h1 style="font-size:22px">Merci — voici tes fichiers</h1>
<p>Ta commande <strong>${commande}</strong> est confirmée. Montant payé :
   <strong>14,90&nbsp;€</strong>.</p>
<ul>${l}</ul>
<p style="font-size:14px;color:#5A564F">Ce lien est personnel et temporaire. S'il a expiré,
   réponds à cet e-mail : on t'en renvoie un, gratuitement.</p>
<hr>
<p style="font-size:13px;color:#5A564F">
  <strong>Cet e-mail constitue ta facture.</strong><br>
  Vendeur : [À COMPLÉTER : nom et prénom], entrepreneur individuel (EI),
  nom commercial Épargne Malin<br>
  Adresse : [À COMPLÉTER]<br>
  SIREN : [À COMPLÉTER]<br>
  [À COMPLÉTER : régime de TVA — « TVA non applicable, article 293 B du CGI » en
  franchise en base]<br>
  Conditions générales de vente applicables à cette commande : version ${VERSION_CGV},
  jointes à cet e-mail et consultables sur ${ENV.SITE_URL}/cgv.html
</p>
<p style="font-size:13px;color:#5A564F">
  <strong>Contenu éducatif, pas un conseil en investissement.</strong> Épargne Malin explique
  des méthodes de budget et décrit des catégories de placements réglementées. Aucun produit,
  fonds, banque ou courtier n'est recommandé ni nommé. Rien ici ne constitue un conseil adapté
  à une situation personnelle. Investir expose à un risque de perte en capital et aucun
  rendement n'est garanti. Les chiffres réglementaires cités sont datés et changent :
  vérifie-les avant de décider.
</p></div>`;
}

/* ------------------------------------------------------- fichiers statiques */

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp',
  '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pdf': 'application/pdf', '.epub': 'application/epub+zip',
};

async function servirStatique(req, res, urlChemin) {
  let rel = decodeURIComponent(urlChemin.replace(/^\/+/, '')) || 'index.html';
  if (rel.endsWith('/')) rel += 'index.html';
  if (!path.extname(rel)) rel += '.html';
  const abs = path.join(RACINE, rel);
  if (!abs.startsWith(RACINE + path.sep)) return repondre(res, 403, 'Interdit');
  try {
    const st = await fsp.stat(abs);
    if (!st.isFile()) throw new Error('pas un fichier');
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(abs)] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': path.extname(abs) === '.html' ? 'no-cache' : 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    fs.createReadStream(abs).pipe(res);
  } catch {
    repondre(res, 404, 'Page introuvable. <a href="/index.html">Revenir au livre</a>');
  }
}

function repondre(res, code, html) {
  res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!DOCTYPE html><html lang="fr"><meta charset="utf-8">
<title>Épargne Malin</title><body style="font-family:system-ui;background:#FBF6EE;color:#2B2A28;padding:40px">
<p>${html}</p>`);
}

function rediriger(res, vers) {
  res.writeHead(303, { Location: vers });
  res.end();
}

/* --------------------------------------------------------------- les routes */

const serveur = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://local');
  const chemin = url.pathname;

  try {
    /* ---- inscription à la liste (page /extrait) --------------------------- */
    if (req.method === 'POST' && chemin === '/api/inscription') {
      const params = new URLSearchParams((await corpsBrut(req)).toString('utf8'));
      const email = (params.get('email') || '').trim();
      const prenom = (params.get('prenom') || '').trim().slice(0, 80);
      const consentement = params.get('consentement') === 'oui';

      if (!emailValide(email)) return rediriger(res, '/extrait.html?erreur=email');
      /* Le consentement n'est jamais présumé : sans case cochée, rien n'est fait. */
      if (!consentement) return rediriger(res, '/extrait.html?erreur=consentement');

      await journaliser('inscriptions.jsonl', {
        email, prenom: prenom || null,
        consentement: true,
        horodatage_consentement: new Date().toISOString(),
        source: 'page /extrait',
        /* preuve du consentement conservée : libellé exact de la case cochée */
        libelle_case: "J'accepte de recevoir le chapitre gratuit et les emails d'Épargne Malin. "
                    + 'Je peux me désabonner en un clic, en bas de chaque email.',
      });

      await envoyerEmail({
        destinataire: email,
        sujet: 'Ton chapitre 3 : les abonnements que tu paies sans le savoir',
        html: '<p>[À COMPLÉTER : corps de l\'e-mail et pièces jointes — chapitre 3 en PDF '
            + 'et fiche d\'audit. Le PDF doit porter l\'avertissement § 2 en entier.]</p>',
      });
      return rediriger(res, '/merci.html');
    }

    /* ---- création de la session Stripe Checkout --------------------------- */
    if (req.method === 'POST' && chemin === '/api/creer-session-paiement') {
      const params = new URLSearchParams((await corpsBrut(req)).toString('utf8'));
      const email = (params.get('email') || '').trim();
      const renoncement = params.get('renoncement') === 'oui';

      if (!emailValide(email)) return rediriger(res, '/commande.html?erreur=email');
      /* Sans renoncement exprès, pas de commande : l'exception au droit de
         rétractation ne joue pas et la case est obligatoire (brief § 12.3). */
      if (!renoncement) return rediriger(res, '/commande.html?erreur=renoncement');

      const commande = 'EM-' + Date.now().toString(36).toUpperCase()
                     + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      const horodatageRenoncement = new Date().toISOString();

      /* L'horodatage de l'acceptation est conservé avec la commande (§ 12.3). */
      await journaliser('commandes.jsonl', {
        commande, email, etat: 'session_creee',
        renoncement_retractation: true,
        horodatage_renoncement: horodatageRenoncement,
        libelle_case_renoncement:
          'Je demande à accéder immédiatement au contenu numérique après mon paiement et je '
        + 'reconnais que je perds de ce fait mon droit de rétractation de 14 jours, le '
        + 'téléchargement valant exécution complète du contrat.',
        version_cgv: VERSION_CGV,
        montant_centimes: PRODUIT.centimes,
        cree_le: horodatageRenoncement,
      });

      if (!ENV.STRIPE_SECRET_KEY) {
        return repondre(res, 503,
          'Paiement indisponible en préproduction : <code>STRIPE_SECRET_KEY</code> n\'est pas '
        + 'renseignée.<br>La commande ' + commande + ' a bien été enregistrée avec '
        + 'l\'horodatage du renoncement.<br><a href="/commande.html">Revenir</a>');
      }

      const r = await stripe('/v1/checkout/sessions', {
        mode: 'payment',
        'payment_method_types[0]': 'card',
        customer_email: email,
        client_reference_id: commande,
        'line_items[0][price_data][currency]': PRODUIT.devise,
        'line_items[0][price_data][unit_amount]': String(PRODUIT.centimes),
        'line_items[0][price_data][product_data][name]': PRODUIT.nom,
        'line_items[0][price_data][product_data][description]': PRODUIT.description,
        'line_items[0][quantity]': '1',
        'metadata[commande]': commande,
        'metadata[horodatage_renoncement]': horodatageRenoncement,
        'metadata[version_cgv]': VERSION_CGV,
        locale: 'fr',
        success_url: `${ENV.SITE_URL}/telechargement.html?commande=${commande}`,
        cancel_url: `${ENV.SITE_URL}/commande.html?erreur=annule`,
      });

      if (r.statut !== 200 || !r.corps.url) {
        console.error('Stripe a refusé la session :', r.statut, r.corps.error && r.corps.error.message);
        return rediriger(res, '/commande.html?erreur=paiement');
      }
      return rediriger(res, r.corps.url);
    }

    /* ---- webhook Stripe ---------------------------------------------------- */
    if (req.method === 'POST' && chemin === '/api/webhook-stripe') {
      const brut = await corpsBrut(req);
      if (!verifierSignatureStripe(brut, req.headers['stripe-signature'], ENV.STRIPE_WEBHOOK_SECRET)) {
        res.writeHead(400); return res.end('signature invalide');
      }
      const evt = JSON.parse(brut.toString('utf8'));

      if (evt.type === 'checkout.session.completed') {
        const s = evt.data.object;
        const commande = (s.metadata && s.metadata.commande) || s.client_reference_id;
        const email = s.customer_details && s.customer_details.email;
        const expire = Date.now() + 1000 * 60 * 60 * 24 * 7;   /* [À COMPLÉTER : durée de validité] */

        const liens = [
          { libelle: 'Plaisir planifié — PDF et EPUB',
            url: signerLien({ c: commande, f: 'plaisir-planifie', exp: expire }) },
          { libelle: 'Les 7 outils — tableurs et fiches',
            url: signerLien({ c: commande, f: 'outils', exp: expire }) },
        ];

        await journaliser('commandes.jsonl', {
          commande, email, etat: 'payee',
          stripe_session: s.id, stripe_mode_test: s.livemode === false,
          montant_centimes: s.amount_total,
          paye_le: new Date().toISOString(),
        });

        /* Accusé de réception sans délai injustifié ; cet e-mail vaut facture. */
        await envoyerEmail({
          destinataire: email,
          sujet: `Ta commande ${commande} — Plaisir planifié`,
          html: emailConfirmation({ commande, email, liens }),
        });
        /* [À COMPLÉTER : joindre le PDF des CGV en vigueur à cet e-mail.] */
      }

      res.writeHead(200); return res.end('{"recu":true}');
    }

    /* ---- téléchargement par lien signé ------------------------------------ */
    if (req.method === 'GET' && chemin.startsWith('/telecharger/')) {
      const v = verifierLien(chemin.slice('/telecharger/'.length));
      if (!v.ok) {
        return repondre(res, 410,
          `Ce lien n'est plus valable (${v.raison}).<br>Écris-nous avec ton numéro de commande : `
        + 'un nouveau lien t\'est envoyé gratuitement.<br><a href="/index.html">Revenir au livre</a>');
      }
      await journaliser('telechargements.jsonl',
        { commande: v.charge.c, fichier: v.charge.f, le: new Date().toISOString() });
      return repondre(res, 200,
        `Lien valable — commande <strong>${v.charge.c}</strong>, fichier <code>${v.charge.f}</code>.`
      + '<br>[À COMPLÉTER : les fichiers du produit ne sont pas dans ce dépôt. '
      + 'Déposer le PDF, l\'EPUB et les 7 outils, puis servir le flux ici.]');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405); return res.end('Méthode non autorisée');
    }
    return servirStatique(req, res, chemin);

  } catch (e) {
    console.error(e);
    return repondre(res, 500, 'Une erreur est survenue. <a href="/index.html">Revenir au livre</a>');
  }
});

serveur.listen(PORT, () => {
  console.log(`Épargne Malin — préproduction sur ${ENV.SITE_URL}`);
  const manquantes = Object.entries(ENV).filter(([, v]) => !v).map(([k]) => k);
  if (manquantes.length) {
    console.log('Variables d\'environnement absentes : ' + manquantes.join(', '));
    console.log('Le site est navigable ; le paiement et les e-mails restent inactifs.');
  } else {
    console.log('Mode test Stripe. Aucune clé réelle n\'est acceptée.');
  }
});
