/* Arkove — Cartes d'invitation immersives
   visuals.js : la scène animée (un seul <canvas>).
   Chaque thème a sa propre scène : les scènes sont des modules indépendants
   enregistrés dans SCENES, avec init() et draw(). Le fond, le flash de
   mesure, les confettis et la vignette sont communs.
   Garde-fous : DPR plafonné à 2, boucle arrêtée quand l'onglet est caché,
   flashs volontairement faibles (photosensibilité), mouvement figé quand
   l'utilisateur demande des animations réduites. */
(function (global) {
  'use strict';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function rgba(col, a) {
    var c = String(col).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* ====================================================== SCÈNES PAR THÈME */
  var SCENES = {};

  /* ---------- boîte de nuit : projecteurs, brume, boule à facettes -------- */
  SCENES.beams = {
    init: function (s) {
      var cols = s.theme.beams, i;
      s.beams = [];
      for (i = 0; i < 5; i++) {
        s.beams.push({
          x: s.w * (0.12 + i * 0.19), col: cols[i % cols.length],
          base: rnd(-0.5, 0.5), amp: rnd(0.22, 0.46), sp: rnd(0.12, 0.3),
          ph: rnd(0, 6.28), wide: rnd(60, 130)
        });
      }
      s.dust = [];
      var n = s.reduced ? 0 : Math.round(Math.min(70, s.w / 16));
      for (i = 0; i < n; i++) {
        s.dust.push({
          x: Math.random() * s.w, y: Math.random() * s.h,
          r: rnd(0.5, 1.9), v: rnd(4, 20), drift: rnd(-8, 8), a: rnd(0.1, 0.5)
        });
      }
      // boule à facettes : éclats projetés sur les murs
      s.specks = [];
      for (i = 0; i < (s.reduced ? 0 : 46); i++) {
        s.specks.push({ a: rnd(0, 6.28), r: rnd(0.12, 0.52), sz: rnd(1.5, 4), col: pick(cols) });
      }
      s.ballA = 0;
    },
    draw: function (s, x, dt, m) {
      var i, w = s.w, h = s.h;
      x.globalCompositeOperation = 'lighter';

      for (i = 0; i < s.beams.length; i++) {
        var b = s.beams[i];
        var ang = s.reduced ? b.base : b.base + Math.sin(s.t * b.sp + b.ph) * b.amp;
        var len = h * 1.35;
        var tipX = b.x + Math.sin(ang) * len, tipY = h * 1.05;
        var halfTop = 9, halfBot = b.wide * (1 + s.energy * 0.18) * (0.6 + s.k * 0.4);
        var a0 = (0.3 + s.energy * 0.42) * (s.reduced ? 0.5 : 1) * s.k;
        var lg = x.createLinearGradient(b.x, -40, tipX, tipY);
        lg.addColorStop(0, rgba(b.col, a0));
        lg.addColorStop(0.45, rgba(b.col, a0 * 0.3));
        lg.addColorStop(1, rgba(b.col, 0));
        x.fillStyle = lg;
        x.beginPath();
        x.moveTo(b.x - halfTop, -60); x.lineTo(b.x + halfTop, -60);
        x.lineTo(tipX + halfBot, tipY); x.lineTo(tipX - halfBot, tipY);
        x.closePath(); x.fill();

        var sg = x.createRadialGradient(b.x, -10, 0, b.x, -10, 90 + s.energy * 50);
        sg.addColorStop(0, rgba(b.col, (0.5 + s.energy * 0.4) * s.k));
        sg.addColorStop(1, rgba(b.col, 0));
        x.fillStyle = sg;
        x.fillRect(b.x - 150, -120, 300, 240);
      }

      // éclats de boule à facettes, qui tournent et claquent sur le kick
      s.ballA += m * 0.22;
      for (i = 0; i < s.specks.length; i++) {
        var sp = s.specks[i];
        var a = sp.a + s.ballA;
        var px = w / 2 + Math.cos(a) * w * sp.r;
        var py = h * 0.42 + Math.sin(a * 1.7) * h * sp.r * 0.75;
        x.globalAlpha = (0.12 + s.energy * 0.5) * s.k;
        x.fillStyle = sp.col;
        x.fillRect(px, py, sp.sz, sp.sz);
      }
      x.globalAlpha = 1;

      for (i = 0; i < s.dust.length; i++) {
        var d = s.dust[i];
        d.y -= d.v * m;
        d.x += Math.sin(s.t * 0.5 + d.y * 0.01) * d.drift * m;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        x.globalAlpha = d.a * (0.5 + s.energy * 0.5) * s.k;
        x.fillStyle = s.theme.dust;
        x.beginPath(); x.arc(d.x, d.y, d.r, 0, 6.2832); x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }
  };

  /* ---------- warehouse : lasers qui claquent, scanline, néon grésillant -- */
  SCENES.lasers = {
    init: function (s) {
      var i;
      s.lasers = [];
      for (i = 0; i < 7; i++) {
        s.lasers.push({ a: rnd(-1.1, 1.1), target: rnd(-1.1, 1.1), col: pick(s.theme.beams) });
      }
      s.scan = 0;
      s.flicker = 1;
      s.motes = [];
      for (i = 0; i < (s.reduced ? 0 : 34); i++) {
        s.motes.push({ x: Math.random() * s.w, y: Math.random() * s.h, r: rnd(0.6, 1.6), v: rnd(10, 34), a: rnd(0.08, 0.3) });
      }
    },
    onBar: function (s) {
      // les lasers ne balaient pas : ils sautent d'un angle à l'autre
      for (var i = 0; i < s.lasers.length; i++) s.lasers[i].target = rnd(-1.15, 1.15);
      s.flicker = 0.35;
    },
    draw: function (s, x, dt, m) {
      var w = s.w, h = s.h, i;
      var ox = w / 2, oy = -30;

      // néon de plafond qui grésille
      s.flicker += (1 - s.flicker) * Math.min(1, m * 6);
      if (!s.reduced && Math.random() < 0.012) s.flicker = rnd(0.3, 0.7);
      var tube = x.createLinearGradient(0, 0, 0, h * 0.5);
      tube.addColorStop(0, rgba(s.theme.beams[0], 0.16 * s.flicker * s.k));
      tube.addColorStop(1, rgba(s.theme.beams[0], 0));
      x.fillStyle = tube;
      x.fillRect(0, 0, w, h * 0.5);

      x.globalCompositeOperation = 'lighter';

      // faisceaux laser : trait net + halo
      for (i = 0; i < s.lasers.length; i++) {
        var l = s.lasers[i];
        l.a += (l.target - l.a) * Math.min(1, m * 9);     // rattrapage sec
        var tx = ox + Math.sin(l.a) * h * 1.6, ty = h * 1.1;
        var a0 = (0.3 + s.energy * 0.5) * s.k * s.flicker;
        x.strokeStyle = rgba(l.col, a0 * 0.3);
        x.lineWidth = 9 + s.energy * 10;
        x.beginPath(); x.moveTo(ox, oy); x.lineTo(tx, ty); x.stroke();
        x.strokeStyle = rgba(l.col, Math.min(1, a0 * 1.6));
        x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(ox, oy); x.lineTo(tx, ty); x.stroke();
      }

      // source
      var sg = x.createRadialGradient(ox, oy, 0, ox, oy, 120 + s.energy * 70);
      sg.addColorStop(0, rgba(s.theme.beams[0], (0.4 + s.energy * 0.4) * s.k));
      sg.addColorStop(1, rgba(s.theme.beams[0], 0));
      x.fillStyle = sg;
      x.fillRect(ox - 200, oy - 150, 400, 300);

      // poussière latérale
      for (i = 0; i < s.motes.length; i++) {
        var p = s.motes[i];
        p.x += p.v * m;
        if (p.x > w + 6) { p.x = -6; p.y = Math.random() * h; }
        x.globalAlpha = p.a * (0.4 + s.energy * 0.6) * s.k;
        x.fillStyle = s.theme.dust;
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';

      // ligne de scan qui descend
      if (!s.reduced) {
        s.scan = (s.scan + m * 0.22) % 1.35;
        var y = s.scan * h;
        var sl = x.createLinearGradient(0, y - 60, 0, y + 60);
        sl.addColorStop(0, rgba(s.theme.beams[1], 0));
        sl.addColorStop(0.5, rgba(s.theme.beams[1], 0.1 * s.k));
        sl.addColorStop(1, rgba(s.theme.beams[1], 0));
        x.fillStyle = sl;
        x.fillRect(0, y - 60, w, 120);
      }

      // trame fine, façon hangar
      x.globalAlpha = 0.045 * s.k;
      x.fillStyle = '#ffffff';
      for (var yy = 0; yy < h; yy += 4) x.fillRect(0, yy, w, 1);
      x.globalAlpha = 1;
    }
  };

  /* ---------- club privé : bokeh doré, bulles, voile de lumière ---------- */
  SCENES.bokeh = {
    init: function (s) {
      var i;
      s.orbs = [];
      for (i = 0; i < (s.reduced ? 10 : 24); i++) {
        s.orbs.push({
          x: Math.random() * s.w, y: Math.random() * s.h,
          r: rnd(14, 64), v: rnd(3, 13), sw: rnd(5, 16), ph: rnd(0, 6.28),
          a: rnd(0.1, 0.3), col: pick(s.theme.beams)
        });
      }
      s.bubbles = [];
      for (i = 0; i < (s.reduced ? 0 : 46); i++) {
        s.bubbles.push({
          lane: rnd(0.1, 0.9), y: Math.random() * s.h,
          r: rnd(1, 3.4), v: rnd(26, 72), ph: rnd(0, 6.28)
        });
      }
      s.sheen = 0;
    },
    draw: function (s, x, dt, m) {
      var w = s.w, h = s.h, i;

      // voile de lumière qui tourne très lentement
      s.sheen += m * 0.08;
      var cx = w / 2 + Math.cos(s.sheen) * w * 0.3;
      var vg = x.createRadialGradient(cx, h * 0.3, 0, cx, h * 0.3, h * 0.9);
      vg.addColorStop(0, rgba(s.theme.beams[0], (0.09 + s.energy * 0.05) * s.k));
      vg.addColorStop(1, rgba(s.theme.beams[0], 0));
      x.fillStyle = vg;
      x.fillRect(0, 0, w, h);

      x.globalCompositeOperation = 'lighter';

      // bokeh : disques flous qui montent en ondulant
      for (i = 0; i < s.orbs.length; i++) {
        var o = s.orbs[i];
        o.y -= o.v * m;
        if (o.y < -o.r) { o.y = h + o.r; o.x = Math.random() * w; }
        var ox = o.x + Math.sin(s.t * 0.3 + o.ph) * o.sw;
        var g = x.createRadialGradient(ox, o.y, 0, ox, o.y, o.r);
        var al = o.a * (0.75 + s.energy * 0.45) * s.k;
        g.addColorStop(0, rgba(o.col, al));
        g.addColorStop(0.55, rgba(o.col, al * 0.35));
        g.addColorStop(1, rgba(o.col, 0));
        x.fillStyle = g;
        x.beginPath(); x.arc(ox, o.y, o.r, 0, 6.2832); x.fill();
      }

      // bulles de champagne : filets rapides et fins
      x.fillStyle = s.theme.dust;
      for (i = 0; i < s.bubbles.length; i++) {
        var b = s.bubbles[i];
        b.y -= b.v * m;
        if (b.y < -6) { b.y = h + rnd(0, 60); }
        var bx = b.lane * w + Math.sin(b.y * 0.03 + b.ph) * 9;
        x.globalAlpha = (0.45 + s.energy * 0.35) * s.k;
        x.beginPath(); x.arc(bx, b.y, b.r, 0, 6.2832); x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }
  };

  /* ---------- club libertin : plis de satin, bougies, brume chaude ------- */
  SCENES.silk = {
    init: function (s) {
      var i;
      s.folds = [];
      for (i = 0; i < 6; i++) {
        s.folds.push({
          y: s.h * (0.1 + i * 0.16), amp: rnd(26, 72), freq: rnd(0.0022, 0.0055),
          sp: rnd(0.1, 0.26), ph: rnd(0, 6.28), th: rnd(70, 180),
          drift: rnd(-5, 5), col: pick(s.theme.beams), a: rnd(0.09, 0.19)
        });
      }
      s.candles = [];
      for (i = 0; i < (s.reduced ? 5 : 14); i++) {
        s.candles.push({
          x: Math.random() * s.w, y: rnd(s.h * 0.2, s.h * 0.95),
          r: rnd(30, 100), ph: rnd(0, 6.28), fl: 1, a: rnd(0.11, 0.28)
        });
      }
      s.haze = [];
      for (i = 0; i < (s.reduced ? 0 : 40); i++) {
        s.haze.push({
          x: Math.random() * s.w, y: Math.random() * s.h,
          r: rnd(0.8, 2.6), v: rnd(5, 17), sw: rnd(8, 26), ph: rnd(0, 6.28), a: rnd(0.08, 0.26)
        });
      }
      s.breath = 0;
    },
    draw: function (s, x, dt, m) {
      var w = s.w, h = s.h, i, xx;

      // respiration lente et chaude, au rythme du morceau
      s.breath += m * 0.5;
      var br = 0.5 + 0.5 * Math.sin(s.breath);
      var bg = x.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, h * 0.85);
      bg.addColorStop(0, rgba(s.theme.beams[0], (0.07 + br * 0.04 + s.energy * 0.05) * s.k));
      bg.addColorStop(1, rgba(s.theme.beams[0], 0));
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);

      x.globalCompositeOperation = 'lighter';

      // plis de satin : bandes ondulantes qui se croisent lentement
      for (i = 0; i < s.folds.length; i++) {
        var f = s.folds[i];
        f.y += f.drift * m;
        if (f.y < -f.th) f.y = h + f.th;
        if (f.y > h + f.th) f.y = -f.th;
        var th = f.th * (1 + s.energy * 0.1);
        var g = x.createLinearGradient(0, f.y - th / 2, 0, f.y + th / 2);
        var al = f.a * (0.8 + s.energy * 0.35) * s.k;
        g.addColorStop(0, rgba(f.col, 0));
        g.addColorStop(0.5, rgba(f.col, al));
        g.addColorStop(1, rgba(f.col, 0));
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(-60, f.y - th / 2);
        for (xx = -60; xx <= w + 60; xx += 34) {
          x.lineTo(xx, f.y - th / 2 + Math.sin(xx * f.freq + s.t * f.sp + f.ph) * f.amp);
        }
        for (xx = w + 60; xx >= -60; xx -= 34) {
          x.lineTo(xx, f.y + th / 2 + Math.sin(xx * f.freq + s.t * f.sp + f.ph + 0.7) * f.amp);
        }
        x.closePath();
        x.fill();
      }

      // bougies : halos chauds qui vacillent
      for (i = 0; i < s.candles.length; i++) {
        var c = s.candles[i];
        c.fl += ((0.75 + 0.25 * Math.sin(s.t * 2.3 + c.ph)) - c.fl) * Math.min(1, m * 4);
        if (!s.reduced && Math.random() < 0.006) c.fl = rnd(0.45, 0.7);
        var cr = c.r * (0.92 + c.fl * 0.12);
        var cg = x.createRadialGradient(c.x, c.y, 0, c.x, c.y, cr);
        var ca = c.a * c.fl * (0.85 + s.energy * 0.3) * s.k;
        cg.addColorStop(0, rgba(s.theme.beams[2], ca));
        cg.addColorStop(0.4, rgba(s.theme.beams[0], ca * 0.45));
        cg.addColorStop(1, rgba(s.theme.beams[0], 0));
        x.fillStyle = cg;
        x.beginPath(); x.arc(c.x, c.y, cr, 0, 6.2832); x.fill();
      }

      // brume chaude qui monte
      x.fillStyle = s.theme.dust;
      for (i = 0; i < s.haze.length; i++) {
        var p = s.haze[i];
        p.y -= p.v * m;
        if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
        x.globalAlpha = p.a * (0.6 + s.energy * 0.4) * s.k;
        x.beginPath();
        x.arc(p.x + Math.sin(s.t * 0.4 + p.ph) * p.sw, p.y, p.r, 0, 6.2832);
        x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }
  };

  /* ---------- mariage : pétales, ciel étoilé, halo de lune --------------- */
  SCENES.petals = {
    init: function (s) {
      var i;
      s.stars = [];
      for (i = 0; i < (s.reduced ? 30 : 90); i++) {
        s.stars.push({
          x: Math.random() * s.w, y: Math.random() * s.h * 0.85,
          r: rnd(0.4, 1.5), ph: rnd(0, 6.28), sp: rnd(0.6, 2.2)
        });
      }
      s.petals = [];
      for (i = 0; i < (s.reduced ? 0 : 30); i++) {
        s.petals.push({
          x: Math.random() * s.w, y: Math.random() * s.h,
          w: rnd(7, 15), h: rnd(11, 23), v: rnd(14, 38), sw: rnd(12, 42),
          rot: rnd(0, 6.28), vr: rnd(-1.4, 1.4), ph: rnd(0, 6.28),
          col: pick(['#ffffff', '#ffffff', s.theme.beams[0], s.theme.beams[1]])
        });
      }
    },
    draw: function (s, x, dt, m) {
      var w = s.w, h = s.h, i;

      // halo de lune
      var mx = w * 0.78, my = h * 0.16;
      var mg = x.createRadialGradient(mx, my, 0, mx, my, h * 0.55);
      mg.addColorStop(0, rgba(s.theme.beams[1], 0.2 * s.k));
      mg.addColorStop(1, rgba(s.theme.beams[1], 0));
      x.fillStyle = mg;
      x.fillRect(0, 0, w, h);
      // disque de lune
      var md = x.createRadialGradient(mx, my, 0, mx, my, 46);
      md.addColorStop(0, rgba('#ffffff', 0.5 * s.k));
      md.addColorStop(0.72, rgba(s.theme.beams[1], 0.18 * s.k));
      md.addColorStop(1, rgba(s.theme.beams[1], 0));
      x.fillStyle = md;
      x.beginPath(); x.arc(mx, my, 46, 0, 6.2832); x.fill();

      x.globalCompositeOperation = 'lighter';

      // étoiles qui scintillent
      x.fillStyle = s.theme.dust;
      for (i = 0; i < s.stars.length; i++) {
        var st = s.stars[i];
        var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * st.sp + st.ph));
        x.globalAlpha = tw * (0.75 + s.energy * 0.35) * s.k;
        x.beginPath(); x.arc(st.x, st.y, st.r, 0, 6.2832); x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';

      // pétales qui descendent en tournoyant
      for (i = 0; i < s.petals.length; i++) {
        var p = s.petals[i];
        p.y += p.v * m;
        p.rot += p.vr * m;
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        var px = p.x + Math.sin(s.t * 0.55 + p.ph) * p.sw;
        x.save();
        x.translate(px, p.y);
        x.rotate(p.rot);
        x.globalAlpha = (0.72 + s.energy * 0.2) * s.k;
        x.fillStyle = p.col;
        x.beginPath();
        x.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, 6.2832);
        x.fill();
        x.restore();
      }
      x.globalAlpha = 1;
    }
  };

  /* ---------- anniversaire : ballons, confettis, onde de couleur --------- */
  SCENES.party = {
    init: function (s) {
      var i;
      s.balloons = [];
      for (i = 0; i < (s.reduced ? 4 : 10); i++) {
        s.balloons.push({
          x: Math.random() * s.w, y: rnd(0, s.h * 1.6),
          r: rnd(16, 34), v: rnd(10, 26), sw: rnd(10, 30),
          ph: rnd(0, 6.28), col: pick(s.theme.beams)
        });
      }
      s.flakes = [];
      for (i = 0; i < (s.reduced ? 0 : 54); i++) {
        s.flakes.push({
          x: Math.random() * s.w, y: Math.random() * s.h,
          w: rnd(3, 7), h: rnd(5, 11), v: rnd(28, 78), sw: rnd(10, 36),
          rot: rnd(0, 6.28), vr: rnd(-4, 4), ph: rnd(0, 6.28),
          col: pick(s.theme.beams.concat(['#ffffff']))
        });
      }
      s.wave = 0;
    },
    onBar: function (s) { s.wave = 1; },
    draw: function (s, x, dt, m) {
      var w = s.w, h = s.h, i;

      // onde de couleur montant du sol à chaque mesure
      s.wave *= Math.pow(0.02, dt);
      if (s.wave > 0.02) {
        var wg = x.createLinearGradient(0, h, 0, h * (1 - 0.55 * s.wave));
        wg.addColorStop(0, rgba(s.theme.beams[0], 0.3 * s.wave * s.k));
        wg.addColorStop(1, rgba(s.theme.beams[0], 0));
        x.fillStyle = wg;
        x.fillRect(0, 0, w, h);
      }

      // ballons
      for (i = 0; i < s.balloons.length; i++) {
        var b = s.balloons[i];
        b.y -= b.v * m;
        if (b.y < -b.r * 3) { b.y = h + b.r * 3; b.x = Math.random() * w; }
        var bx = b.x + Math.sin(s.t * 0.4 + b.ph) * b.sw;
        var sq = 1 + s.energy * 0.05;
        x.globalAlpha = (0.72 + s.energy * 0.25) * s.k;
        // ficelle
        x.strokeStyle = rgba(b.col, 0.3);
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(bx, b.y + b.r);
        x.quadraticCurveTo(bx + Math.sin(s.t + b.ph) * 8, b.y + b.r * 2.2, bx, b.y + b.r * 3.2);
        x.stroke();
        // corps
        var bg = x.createRadialGradient(bx - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.1, bx, b.y, b.r);
        bg.addColorStop(0, rgba('#ffffff', 0.5));
        bg.addColorStop(0.35, rgba(b.col, 0.85));
        bg.addColorStop(1, rgba(b.col, 0.35));
        x.fillStyle = bg;
        x.beginPath();
        x.ellipse(bx, b.y, b.r * 0.86, b.r * sq, 0, 0, 6.2832);
        x.fill();
      }
      x.globalAlpha = 1;

      // confettis qui tombent en continu
      for (i = 0; i < s.flakes.length; i++) {
        var f = s.flakes[i];
        f.y += f.v * m;
        f.rot += f.vr * m;
        if (f.y > h + 14) { f.y = -14; f.x = Math.random() * w; }
        var fx = f.x + Math.sin(s.t * 0.9 + f.ph) * f.sw;
        x.save();
        x.translate(fx, f.y);
        x.rotate(f.rot);
        x.globalAlpha = (0.5 + s.energy * 0.3) * s.k;
        x.fillStyle = f.col;
        x.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
        x.restore();
      }
      x.globalAlpha = 1;
    }
  };

  /* ================================================================ STAGE */
  function Stage(canvas, theme, fx) {
    this.c = canvas;
    this.x = canvas.getContext('2d');
    this.fx = fx || {};
    this.reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.t = 0;
    this.energy = 0;      // 0..1, retombe après chaque kick
    this.barFlash = 0;
    this.confetti = [];
    this.running = false;
    this.onFrame = null;
    this._resize = this.resize.bind(this);
    this.resize();
    this.setTheme(theme, this.fx);
    global.addEventListener('resize', this._resize);
  }

  Stage.prototype.setTheme = function (theme, fx) {
    this.theme = theme;
    this.k = theme.intensity === undefined ? 1 : theme.intensity;
    if (fx) this.fx = fx;
    var name = this.fx.scene || theme.scene || 'beams';
    this.scene = SCENES[name] || SCENES.beams;
    this.sceneName = SCENES[name] ? name : 'beams';
    this.seed();
  };

  Stage.prototype.resize = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.w = global.innerWidth;
    this.h = global.innerHeight;
    this.c.width = Math.floor(this.w * dpr);
    this.c.height = Math.floor(this.h * dpr);
    this.c.style.width = this.w + 'px';
    this.c.style.height = this.h + 'px';
    this.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.scene) this.seed();
  };

  Stage.prototype.seed = function () { this.scene.init(this); };

  /* appelé par le moteur audio (ou l'horloge de repli) */
  Stage.prototype.pulse = function (kind) {
    if (kind === 'beat') this.energy = 1;
    else if (kind === 'clap') this.energy = Math.max(this.energy, 0.55);
    if (kind === 'bar') {
      if (this.fx.strobe && !this.reduced) this.barFlash = 1;
      if (this.scene.onBar) this.scene.onBar(this);
    }
  };

  Stage.prototype.burst = function (x, y) {
    if (this.reduced) return;
    var cols = this.theme.beams.concat(['#ffffff']), i;
    for (i = 0; i < 90; i++) {
      var ang = rnd(-Math.PI, 0), sp = rnd(180, 620);
      this.confetti.push({
        x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        g: rnd(620, 1000), life: rnd(1.1, 2.2), age: 0,
        w: rnd(4, 9), h: rnd(5, 13), rot: rnd(0, 6.28), vr: rnd(-9, 9),
        col: cols[(Math.random() * cols.length) | 0]
      });
    }
  };

  Stage.prototype.draw = function (dt) {
    var x = this.x, w = this.w, h = this.h, i;
    var m = this.reduced ? 0 : dt;          // mouvement figé si demandé
    this.t += m;
    this.energy *= Math.pow(0.0025, dt);
    this.barFlash *= Math.pow(0.004, dt);

    // fond commun
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, this.theme.vars['--bg1']);
    g.addColorStop(0.55, this.theme.vars['--bg0']);
    g.addColorStop(1, this.theme.vars['--bg2']);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    var rg = x.createRadialGradient(w / 2, h * 1.02, 0, w / 2, h * 1.02, h * 0.75);
    rg.addColorStop(0, this.theme.vars['--bg2']);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = 0.5 + this.energy * 0.3;
    x.fillStyle = rg;
    x.fillRect(0, 0, w, h);
    x.globalAlpha = 1;

    // scène du thème
    if (this.fx.scene !== 'none') this.scene.draw(this, x, dt, m);

    // flash de mesure — plafonné à 12 % d'opacité
    if (this.barFlash > 0.02) {
      x.fillStyle = 'rgba(255,255,255,' + (this.barFlash * 0.12 * this.k).toFixed(3) + ')';
      x.fillRect(0, 0, w, h);
    }

    // confettis du bouton de réponse
    if (this.confetti.length) {
      for (i = this.confetti.length - 1; i >= 0; i--) {
        var p = this.confetti[i];
        p.age += dt;
        if (p.age > p.life) { this.confetti.splice(i, 1); continue; }
        p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        x.save();
        x.translate(p.x, p.y); x.rotate(p.rot);
        x.globalAlpha = Math.max(0, 1 - p.age / p.life);
        x.fillStyle = p.col;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        x.restore();
      }
      x.globalAlpha = 1;
    }

    // vignette
    var vg = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.72)');
    x.fillStyle = vg;
    x.fillRect(0, 0, w, h);
  };

  Stage.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var self = this, last = performance.now();
    function loop(now) {
      if (!self.running) return;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (self.onFrame) self.onFrame(dt);
      self.draw(dt);
      self.raf = requestAnimationFrame(loop);
    }
    this.raf = requestAnimationFrame(loop);
  };

  Stage.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  };

  Stage.SCENES = SCENES;
  global.InviteStage = Stage;
})(window);
