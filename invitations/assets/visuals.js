/* Arkove — Cartes d'invitation immersives
   visuals.js : la scène (un seul <canvas>) — faisceaux de lumière, poussière,
   flash de barre et confettis. Piloté par les évènements du moteur audio.
   Garde-fous : DPR plafonné à 2, boucle arrêtée quand l'onglet est caché,
   intensité des flashs volontairement basse (photosensibilité). */
(function (global) {
  'use strict';

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function Stage(canvas, theme, fx) {
    this.c = canvas;
    this.x = canvas.getContext('2d');
    this.theme = theme;
    this.k = theme.intensity === undefined ? 1 : theme.intensity;  // intensité du thème
    this.fx = fx || {};
    this.reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.t = 0;
    this.energy = 0;      // 0..1, retombe après chaque kick
    this.barFlash = 0;
    this.beams = [];
    this.dust = [];
    this.confetti = [];
    this.running = false;
    this.onFrame = null;
    this._resize = this.resize.bind(this);
    this.resize();
    this.seed();
    global.addEventListener('resize', this._resize);
  }

  Stage.prototype.resize = function () {
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.w = global.innerWidth;
    this.h = global.innerHeight;
    this.c.width = Math.floor(this.w * dpr);
    this.c.height = Math.floor(this.h * dpr);
    this.c.style.width = this.w + 'px';
    this.c.style.height = this.h + 'px';
    this.x.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  Stage.prototype.seed = function () {
    var cols = this.theme.beams, i;
    this.beams = [];
    for (i = 0; i < 5; i++) {
      this.beams.push({
        x: this.w * (0.12 + i * 0.19),
        col: cols[i % cols.length],
        base: rnd(-0.5, 0.5),
        amp: rnd(0.22, 0.46),
        sp: rnd(0.12, 0.3),
        ph: rnd(0, 6.28),
        wide: rnd(60, 130)
      });
    }
    var n = this.reduced ? 0 : Math.round(Math.min(70, this.w / 16));
    this.dust = [];
    for (i = 0; i < n; i++) {
      this.dust.push({
        x: Math.random() * this.w, y: Math.random() * this.h,
        r: rnd(0.5, 1.9), v: rnd(4, 20), drift: rnd(-8, 8), a: rnd(0.1, 0.5)
      });
    }
  };

  /* appelé par le moteur audio (ou l'horloge de repli) */
  Stage.prototype.pulse = function (kind) {
    if (kind === 'beat') this.energy = 1;
    else if (kind === 'clap') this.energy = Math.max(this.energy, 0.55);
    if (kind === 'bar' && this.fx.strobe && !this.reduced) this.barFlash = 1;
  };

  Stage.prototype.burst = function (x, y) {
    if (this.reduced) return;
    var cols = this.theme.beams.concat(['#ffffff']), i;
    for (i = 0; i < 90; i++) {
      var ang = rnd(-Math.PI, 0), sp = rnd(180, 620);
      this.confetti.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        g: rnd(620, 1000), life: rnd(1.1, 2.2), age: 0,
        w: rnd(4, 9), h: rnd(5, 13), rot: rnd(0, 6.28), vr: rnd(-9, 9),
        col: cols[(Math.random() * cols.length) | 0]
      });
    }
  };

  Stage.prototype.draw = function (dt) {
    var x = this.x, w = this.w, h = this.h, i;
    this.t += dt;
    this.energy *= Math.pow(0.0025, dt);          // décroissance rapide, cadrée sur le kick
    this.barFlash *= Math.pow(0.004, dt);

    // fond
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, this.theme.vars['--bg1']);
    g.addColorStop(0.55, this.theme.vars['--bg0']);
    g.addColorStop(1, this.theme.vars['--bg2']);
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // halo de sol
    var rg = x.createRadialGradient(w / 2, h * 1.02, 0, w / 2, h * 1.02, h * 0.75);
    rg.addColorStop(0, this.theme.vars['--bg2']);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = 0.5 + this.energy * 0.3;
    x.fillStyle = rg;
    x.fillRect(0, 0, w, h);
    x.globalAlpha = 1;

    // faisceaux
    if (this.fx.beams !== false) {
      x.globalCompositeOperation = 'lighter';
      for (i = 0; i < this.beams.length; i++) {
        var b = this.beams[i];
        var ang = this.reduced ? b.base : b.base + Math.sin(this.t * b.sp + b.ph) * b.amp;
        var len = h * 1.35;
        var tipX = b.x + Math.sin(ang) * len, tipY = h * 1.05;
        var halfTop = 9, halfBot = b.wide * (1 + this.energy * 0.18) * (0.6 + this.k * 0.4);
        var lg = x.createLinearGradient(b.x, -40, tipX, tipY);
        var a0 = (0.3 + this.energy * 0.42) * (this.reduced ? 0.5 : 1) * this.k;
        lg.addColorStop(0, this.hex(b.col, a0));
        lg.addColorStop(0.45, this.hex(b.col, a0 * 0.3));
        lg.addColorStop(1, this.hex(b.col, 0));
        x.fillStyle = lg;
        x.beginPath();
        x.moveTo(b.x - halfTop, -60);
        x.lineTo(b.x + halfTop, -60);
        x.lineTo(tipX + halfBot, tipY);
        x.lineTo(tipX - halfBot, tipY);
        x.closePath();
        x.fill();
        // source lumineuse
        var sg = x.createRadialGradient(b.x, -10, 0, b.x, -10, 90 + this.energy * 50);
        sg.addColorStop(0, this.hex(b.col, (0.5 + this.energy * 0.4) * this.k));
        sg.addColorStop(1, this.hex(b.col, 0));
        x.fillStyle = sg;
        x.fillRect(b.x - 150, -120, 300, 240);
      }
      x.globalCompositeOperation = 'source-over';
    }

    // poussière
    if (this.fx.dust !== false && this.dust.length) {
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = this.theme.dust;
      for (i = 0; i < this.dust.length; i++) {
        var d = this.dust[i];
        d.y -= d.v * dt;
        d.x += Math.sin(this.t * 0.5 + d.y * 0.01) * d.drift * dt;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        x.globalAlpha = d.a * (0.5 + this.energy * 0.5) * this.k;
        x.beginPath();
        x.arc(d.x, d.y, d.r, 0, 6.2832);
        x.fill();
      }
      x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over';
    }

    // flash de barre — plafonné à 0.12 d'opacité, 1 fois par mesure
    if (this.barFlash > 0.02) {
      x.fillStyle = 'rgba(255,255,255,' + (this.barFlash * 0.12 * this.k).toFixed(3) + ')';
      x.fillRect(0, 0, w, h);
    }

    // confettis
    if (this.confetti.length) {
      for (i = this.confetti.length - 1; i >= 0; i--) {
        var p = this.confetti[i];
        p.age += dt;
        if (p.age > p.life) { this.confetti.splice(i, 1); continue; }
        p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.rot);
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

  Stage.prototype.hex = function (col, a) {
    var c = col.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    var n = parseInt(c, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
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

  global.InviteStage = Stage;
})(window);
