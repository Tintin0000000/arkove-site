/* Arkove — Cartes d'invitation immersives
   audio.js : moteur musical synthétisé (Web Audio API).
   Aucun fichier audio : tout est généré à la volée, donc 0 ko de média à héberger.
   Deux styles : 'club' (kick/clap/hats/basse/stabs) et 'ambient' (nappes + cloche).
   Le moteur publie ses évènements rythmiques -> les lumières sont réellement calées
   sur le son (et non sur une animation CSS qui dérive). */
(function (global) {
  'use strict';

  var A = global.AudioContext || global.webkitAudioContext;

  // niveau de sortie par style
  var LEVEL = { club: 0.62, sensual: 0.56, ambient: 0.5 };
  var STYLES = ['club', 'sensual', 'ambient'];

  function Engine(opts) {
    opts = opts || {};
    this.bpm = Math.min(180, Math.max(50, opts.bpm || 126));
    this.style = STYLES.indexOf(opts.style) !== -1 ? opts.style : 'club';
    this.onBeat = opts.onBeat || function () {};
    this.ctx = null;
    this.started = false;
    this.muted = false;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.queue = [];
    this.supported = !!A;
  }

  Engine.prototype.level = function () { return LEVEL[this.style] || 0.62; };

  Engine.prototype._noise = function () {
    if (this._nb) return this._nb;
    var ctx = this.ctx, len = Math.floor(ctx.sampleRate * 2);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this._nb = buf;
    return buf;
  };

  Engine.prototype._build = function () {
    var ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;                 // fade-in à l'entrée

    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14;
    this.comp.knee.value = 24;
    this.comp.ratio.value = 6;
    this.comp.attack.value = 0.004;
    this.comp.release.value = 0.22;

    this.lp = ctx.createBiquadFilter();         // filtre d'ouverture (sweep d'entrée)
    this.lp.type = 'lowpass';
    this.lp.frequency.value = 320;
    this.lp.Q.value = 0.9;

    // espace : delay en feedback, bien plus léger qu'une convolution
    this.delay = ctx.createDelay(1.2);
    this.delay.delayTime.value = (60 / this.bpm) * 0.75;
    this.fb = ctx.createGain();
    this.fb.gain.value = 0.28;
    this.wet = ctx.createGain();
    this.wet.gain.value = this.style === 'ambient' ? 0.5 : (this.style === 'sensual' ? 0.42 : 0.26);
    this.delay.connect(this.fb); this.fb.connect(this.delay);
    this.delay.connect(this.wet); this.wet.connect(this.lp);

    this.master.connect(this.lp);
    this.lp.connect(this.comp);
    this.comp.connect(ctx.destination);
  };

  /* ------------------------------------------------------------ instruments */
  Engine.prototype._kick = function (t, gain) {
    var ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.95, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.34);

    var n = ctx.createBufferSource(), ng = ctx.createGain(), hp = ctx.createBiquadFilter();
    n.buffer = this._noise(); hp.type = 'highpass'; hp.frequency.value = 1400;
    ng.gain.setValueAtTime(0.16, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(hp); hp.connect(ng); ng.connect(this.master);
    n.start(t); n.stop(t + 0.05);
  };

  Engine.prototype._clap = function (t) {
    var ctx = this.ctx, i;
    for (i = 0; i < 3; i++) {
      var tt = t + i * 0.011;
      var n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = this._noise();
      bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.1;
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(i === 2 ? 0.3 : 0.16, tt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + (i === 2 ? 0.16 : 0.04));
      n.connect(bp); bp.connect(g); g.connect(this.master);
      g.connect(this.delay);
      n.start(tt); n.stop(tt + 0.2);
    }
  };

  Engine.prototype._hat = function (t, open, vel) {
    var ctx = this.ctx;
    var n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = this._noise();
    hp.type = 'highpass'; hp.frequency.value = open ? 6200 : 8200;
    var dur = open ? 0.17 : 0.045;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime((vel || 0.1) * (open ? 0.9 : 1), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(hp); hp.connect(g); g.connect(this.master);
    n.start(t); n.stop(t + dur + 0.02);
  };

  Engine.prototype._bass = function (t, freq, dur) {
    var ctx = this.ctx, o = ctx.createOscillator(), o2 = ctx.createOscillator(),
      f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = freq;
    o2.type = 'square'; o2.frequency.value = freq / 2;
    f.type = 'lowpass'; f.Q.value = 7;
    f.frequency.setValueAtTime(190, t);
    f.frequency.exponentialRampToValueAtTime(680, t + 0.05);
    f.frequency.exponentialRampToValueAtTime(170, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(this.master);
    o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  };

  Engine.prototype._stab = function (t, freqs, dur, level) {
    var ctx = this.ctx, self = this;
    var f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(420, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.06);
    f.frequency.exponentialRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.1, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(function (fr, i) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = fr;
      o.detune.value = (i - 1) * 7;
      o.connect(f);
      o.start(t); o.stop(t + dur + 0.03);
    });
    f.connect(g); g.connect(self.master); g.connect(self.delay);
  };

  Engine.prototype._pad = function (t, freqs, dur, level) {
    var ctx = this.ctx, self = this;
    var f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level || 0.08, t + dur * 0.35);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(function (fr, i) {
      var o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = fr;
      o.detune.value = (i - 1) * 9;
      o.connect(f);
      o.start(t); o.stop(t + dur + 0.05);
    });
    f.connect(g); g.connect(self.master); g.connect(self.delay);
  };

  Engine.prototype._bell = function (t, freq, level) {
    var ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); g.connect(this.master); g.connect(this.delay);
    o.start(t); o.stop(t + 1.7);
  };

  /* -------------------------------------------------------------- séquence */
  // La mineur : i - VI - III - VII  (Am - F - C - G)
  var ROOTS = [55.00, 43.65, 65.41, 49.00];
  var CHORDS = [
    [220.00, 261.63, 329.63],   // Am
    [174.61, 220.00, 261.63],   // F
    [261.63, 329.63, 392.00],   // C
    [196.00, 246.94, 293.66]    // G
  ];

  Engine.prototype._schedule = function (step, t) {
    var bar = Math.floor(step / 16) % 4;
    var s = step % 16;
    var root = ROOTS[bar], chord = CHORDS[bar];
    var sixteenth = 60 / this.bpm / 4;

    if (this.style === 'club') {
      if (s % 4 === 0) this._kick(t, s === 0 ? 1 : 0.9);
      if (s === 14 && bar % 2 === 1) this._kick(t, 0.45);
      if (s === 4 || s === 12) this._clap(t);
      if (s % 2 === 1) this._hat(t, false, s === 7 ? 0.13 : 0.08);
      if (s === 2 || s === 10) this._hat(t, true, 0.1);
      if (s === 6) this._hat(t, true, 0.07);
      // basse : évite le temps fort du kick, groove en contretemps
      if ([2, 3, 6, 7, 10, 11, 14, 15].indexOf(s) !== -1) {
        this._bass(t, root * (s === 15 ? 1.5 : 1), sixteenth * 1.6);
      }
      if (s === 0) this._stab(t, chord, sixteenth * 3, 0.085);
      if (s === 7 && bar % 2 === 0) this._stab(t, chord, sixteenth * 2, 0.06);
      if (s === 0 && bar === 0) this._pad(t, [chord[0] / 2, chord[1] / 2, chord[2] / 2], sixteenth * 60, 0.045);
    } else if (this.style === 'sensual') {
      // groove lent en demi-temps : le kick respire au lieu de marteler
      if (s === 0) this._kick(t, 0.78);
      if (s === 8) this._kick(t, 0.62);
      if (s === 12) this._clap(t);
      if (s === 6 || s === 14) this._hat(t, true, 0.045);
      if (s === 3 || s === 11) this._hat(t, false, 0.04);
      if (s === 0) this._bass(t, root, sixteenth * 7);
      if (s === 10) this._bass(t, root * 1.5, sixteenth * 4);
      if (s === 0) this._pad(t, chord, sixteenth * 17, 0.075);
      if (s === 8 && bar % 2 === 1) this._stab(t, chord, sixteenth * 5, 0.045);
    } else {
      // ambient : respiration lente, aucune percussion
      if (s === 0) this._pad(t, [chord[0] / 2, chord[1] / 2, chord[2] / 2, chord[0]], sixteenth * 18, 0.07);
      if (s === 0 && bar % 2 === 0) this._bell(t, chord[2] * 2, 0.055);
      if (s === 8) this._bell(t, chord[1] * 2, 0.03);
      if (s === 6 && bar % 2 === 1) this._bell(t, chord[0] * 2, 0.025);
    }

    // évènements publiés pour les visuels
    if (s % 4 === 0) this.queue.push({ t: t, kind: 'beat', step: s, bar: bar });
    if (s === 0) this.queue.push({ t: t, kind: 'bar', step: s, bar: bar });
    if (s === 12 && this.style !== 'ambient') this.queue.push({ t: t, kind: 'clap', step: s, bar: bar });
    if (this.style === 'club' && s === 4) this.queue.push({ t: t, kind: 'clap', step: s, bar: bar });
  };

  Engine.prototype._tick = function () {
    var sixteenth = 60 / this.bpm / 4;
    var ahead = this.ctx.currentTime + 0.14;
    while (this.nextTime < ahead) {
      this._schedule(this.step, this.nextTime);
      this.step++;
      this.nextTime += sixteenth;
    }
  };

  /* ------------------------------------------------------------------ API */
  Engine.prototype.start = function () {
    if (!this.supported || this.started) return Promise.resolve(this.started);
    var self = this;
    this.ctx = new A();
    this._build();
    this.started = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.08;

    var now = this.ctx.currentTime;
    var slow = this.style !== 'club';
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.linearRampToValueAtTime(this.level(), now + (slow ? 4 : 2.4));
    this.lp.frequency.setValueAtTime(320, now);
    this.lp.frequency.exponentialRampToValueAtTime(16000, now + (slow ? 6 : 3.2));

    this.timer = setInterval(function () { self._tick(); }, 25);
    this._tick();
    return this.ctx.resume ? this.ctx.resume() : Promise.resolve();
  };

  /* À appeler une fois par frame : distribue les évènements devenus audibles. */
  Engine.prototype.flush = function () {
    if (!this.started) return;
    var now = this.ctx.currentTime;
    while (this.queue.length && this.queue[0].t <= now) {
      var e = this.queue.shift();
      this.onBeat(e.kind, e.bar, e.step);
    }
    if (this.queue.length > 64) this.queue.length = 0;
  };

  Engine.prototype.setMuted = function (m) {
    if (!this.started) { this.muted = !!m; return; }
    this.muted = !!m;
    var now = this.ctx.currentTime;
    var target = m ? 0.0001 : this.level();
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(target, now + 0.4);
  };

  Engine.prototype.duck = function (on) {           // onglet caché : on coupe net
    if (!this.started || this.muted) return;
    var now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.linearRampToValueAtTime(on ? 0.0001 : this.level(), now + 0.25);
  };

  /* Arrête le moteur et libère le contexte audio : les navigateurs en
     limitent le nombre (~6), donc un changement d'ambiance doit fermer
     l'ancien avant d'en ouvrir un autre. */
  Engine.prototype.stop = function () {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.queue = [];
    this.started = false;
    if (this.ctx && this.ctx.close) { try { this.ctx.close(); } catch (e) {} }
    this.ctx = null;
    this._nb = null;
  };

  Engine.prototype.time = function () { return this.started ? this.ctx.currentTime : 0; };

  global.InviteAudio = { Engine: Engine, supported: !!A };
})(window);
