/* Arkove — Cartes d'invitation immersives
   audio.js : moteur musical synthétisé (Web Audio API).
   Aucun fichier audio : tout est généré à la volée, donc 0 ko de média à héberger.
   Sept styles, un par ambiance : house, club, acid, disco, lounge, sensual, ambient.
   Chacun a sa grille d'accords et son instrumentation ; le cycle fait huit
   mesures, avec une relance à la dernière, pour que la boucle ne s'entende pas.
   Le moteur publie ses évènements rythmiques -> les lumières sont réellement calées
   sur le son (et non sur une animation CSS qui dérive). */
(function (global) {
  'use strict';

  var A = global.AudioContext || global.webkitAudioContext;

  // niveau de sortie et quantité d'écho, par style
  var LEVEL = { house: 0.6, club: 0.62, acid: 0.6, disco: 0.6, lounge: 0.62, sensual: 0.56, ambient: 0.58 };
  var WET = { house: 0.24, club: 0.26, acid: 0.3, disco: 0.22, lounge: 0.38, sensual: 0.42, ambient: 0.5 };
  var STYLES = ['house', 'club', 'acid', 'disco', 'lounge', 'sensual', 'ambient'];
  // swing : retard des doubles-croches impaires, en fraction de double-croche.
  // Sans lui, une grille de 16 pas tombe toujours pile et sonne mécanique.
  var SWING = { house: 0.09, club: 0.04, acid: 0, disco: 0.15, lounge: 0.19, sensual: 0.13, ambient: 0 };
  // profondeur du ducking sous le kick (0 = aucun) et du filtre qui respire
  var DUCK = { house: 0.44, club: 0.5, acid: 0.46, disco: 0.56, lounge: 0.78, sensual: 0.62, ambient: 1 };
  // duree du balayage d'entree par style : [montee du volume, ouverture du filtre]
  var INTRO = { house: [2.8, 4], club: [2.4, 3.2], acid: [2.4, 3.2], disco: [2.4, 3.2],
    _: [4, 6] };
  var SWEEP = { house: 1.9, club: 1.7, acid: 2, disco: 1.4, lounge: 0.9, sensual: 1, ambient: 0.6 };
  /* Motif mélodique sur 16 pas : chaque entrée est [degré dans l'accord,
     octave]. C'est ce qui donne quelque chose à suivre ; des arpèges sur les
     notes de l'accord se remarquent, un motif se retient. */
  var MOTIFS = {
    house:   { 7: [3, 2], 11: [2, 2], 15: [0, 3] },
    club:    { 0: [0, 2], 6: [2, 2], 10: [1, 2], 11: [2, 2], 14: [0, 3] },
    acid:    {},
    disco:   { 2: [2, 2], 3: [3, 2], 6: [2, 2], 8: [1, 2], 11: [3, 2], 12: [2, 2], 14: [0, 3] },
    lounge:  { 4: [3, 2], 7: [2, 2], 12: [1, 2], 15: [3, 2] },
    sensual: { 6: [2, 2], 13: [1, 2] },
    ambient: { 0: [2, 2], 8: [3, 2] }
  };

  function Engine(opts) {
    opts = opts || {};
    this.bpm = Math.min(180, Math.max(50, opts.bpm || 126));
    this.style = STYLES.indexOf(opts.style) !== -1 ? opts.style : 'club';
    this.onBeat = opts.onBeat || function () {};
    this.ctx = null;
    this.started = false;
    this.muted = false;
    this.step = 0;
    this.swing = SWING[this.style] || 0;
    this.nextTime = 0;
    this._introUntil = 0;        // le balayage d'entrée a la priorité sur la respiration
    this._lpTarget = 16000;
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
    this.wet.gain.value = WET[this.style] != null ? WET[this.style] : 0.26;
    this.delay.connect(this.fb); this.fb.connect(this.delay);
    this.delay.connect(this.wet); this.wet.connect(this.lp);

    /* Bus « duck » : tout ce qui est tenu (basse, nappes, accords, mélodie)
       y passe et baisse à chaque kick, puis remonte. C'est le pompage des
       productions dance : sans lui, le bas du spectre est encombré et le
       kick n'a pas de place. */
    // nom distinct de la methode duck() : un champ d'instance l'eclipserait
    this.sidechain = ctx.createGain();
    this.sidechain.gain.value = 1;
    this.sidechain.connect(this.master);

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

    var d = DUCK[this.style];
    if (this.sidechain && d != null && d < 1) {
      var back = (60 / this.bpm) * 0.8;
      this.sidechain.gain.cancelScheduledValues(t);
      this.sidechain.gain.setValueAtTime(d, t);
      this.sidechain.gain.linearRampToValueAtTime(1, t + back);
    }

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
    o.connect(f); o2.connect(f); f.connect(g); g.connect(this.sidechain);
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
    f.connect(g); g.connect(self.sidechain); g.connect(self.delay);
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
    f.connect(g); g.connect(self.sidechain); g.connect(self.delay);
  };

  Engine.prototype._bell = function (t, freq, level) {
    var ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); g.connect(this.sidechain); g.connect(this.delay);
    o.start(t); o.stop(t + 1.7);
  };

  /* tom : sert aux relances de fin de cycle */
  Engine.prototype._tom = function (t, freq, level) {
    var ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.18);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.3, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.25);
  };

  /* pincé : la voix qui porte une mélodie, courte et claire */
  Engine.prototype._pluck = function (t, freq, dur, level) {
    var ctx = this.ctx, o = ctx.createOscillator(), o2 = ctx.createOscillator(),
      f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2; o2.detune.value = 6;
    f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(5200, t);
    f.frequency.exponentialRampToValueAtTime(900, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.08, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(g);
    g.connect(this.sidechain); g.connect(this.delay);
    o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  };

  /* rhodes : deux sinus en FM, le piano électrique des nuits calmes */
  Engine.prototype._rhodes = function (t, freqs, dur, level) {
    var ctx = this.ctx, self = this;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.07, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(function (fr) {
      var o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fr;
      m.type = 'sine'; m.frequency.value = fr * 2.01;
      mg.gain.setValueAtTime(fr * 1.6, t);
      mg.gain.exponentialRampToValueAtTime(fr * 0.08, t + dur * 0.5);
      m.connect(mg); mg.connect(o.frequency);
      o.connect(g);
      m.start(t); o.start(t); m.stop(t + dur + 0.05); o.stop(t + dur + 0.05);
    });
    g.connect(self.sidechain); g.connect(self.delay);
  };

  /* piano house : l'accord brillant et percussif qui fait le genre. Deux
     oscillateurs par note, un triangle pour le corps et une dent de scie en
     retrait pour l'attaque, dans un filtre qui se referme vite. */
  Engine.prototype._piano = function (t, freqs, dur, level) {
    var ctx = this.ctx, self = this;
    var f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(5400, t);
    f.frequency.exponentialRampToValueAtTime(820, t + dur * 0.8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level || 0.09, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(function (fr, i) {
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = fr; o.detune.value = (i - 1) * 4;
      o2.type = 'sawtooth'; o2.frequency.value = fr; o2.detune.value = (i - 1) * 4 + 7;
      og.gain.value = 0.3;                      // la scie reste sous le triangle
      o.connect(f); o2.connect(og); og.connect(f);
      o.start(t); o2.start(t);
      o.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
    });
    f.connect(g); g.connect(self.sidechain); g.connect(self.delay);
  };

  /* acid : une seule ligne de saw très résonnante, accents et glissés */
  Engine.prototype._acid = function (t, freq, dur, accent) {
    var ctx = this.ctx, o = ctx.createOscillator(),
      f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    f.type = 'lowpass'; f.Q.value = accent ? 16 : 11;
    f.frequency.setValueAtTime(accent ? 2400 : 1100, t);
    f.frequency.exponentialRampToValueAtTime(240, t + dur * 1.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.13, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(this.sidechain);
    if (accent) g.connect(this.delay);
    o.start(t); o.stop(t + dur + 0.02);
  };

  /* -------------------------------------------------------------- séquence */
  /* Une suite d'accords par style : quatre styles qui tournent tous sur la
     même grille finissent par se ressembler, quel que soit le rythme. */
  var PROGS = {
    // Dm9 - Bbmaj7 - Fmaj7 - Am7 : la boucle chaude et un peu jazz de la house
    house: { roots: [73.42, 58.27, 43.65, 55.00], chords: [
      [293.66, 349.23, 440.00, 659.25], [233.08, 293.66, 349.23, 440.00],
      [174.61, 220.00, 261.63, 329.63], [220.00, 261.63, 329.63, 392.00]] },
    // Am - F - C - G : mineur, droit, fait pour le club
    club: { roots: [55.00, 43.65, 65.41, 49.00], chords: [
      [220.00, 261.63, 329.63], [174.61, 220.00, 261.63],
      [261.63, 329.63, 392.00], [196.00, 246.94, 293.66]] },
    // deux fondamentales et un bourdon : l'acid tient par la ligne, pas par l'harmonie
    acid: { roots: [55.00, 55.00, 65.41, 49.00], chords: [
      [110.00, 164.81], [110.00, 164.81], [130.81, 196.00], [98.00, 146.83]] },
    // Am7 - D7 - Gmaj7 - Cmaj7 : la ronde de quintes du disco
    disco: { roots: [55.00, 73.42, 49.00, 65.41], chords: [
      [220.00, 261.63, 329.63, 392.00], [293.66, 369.99, 440.00, 523.25],
      [246.94, 293.66, 369.99, 392.00], [261.63, 329.63, 392.00, 493.88]] },
    // Cmaj7 - Am7 - Dm7 - G7 : le II-V de salon
    lounge: { roots: [65.41, 55.00, 73.42, 49.00], chords: [
      [261.63, 329.63, 392.00, 493.88], [220.00, 261.63, 329.63, 392.00],
      [293.66, 349.23, 440.00, 523.25], [246.94, 293.66, 349.23, 392.00]] },
    // Am - Fmaj7 - Dm7 - E7 : la septième de dominante pour la tension
    sensual: { roots: [55.00, 43.65, 73.42, 82.41], chords: [
      [220.00, 261.63, 329.63], [174.61, 220.00, 261.63, 329.63],
      [146.83, 174.61, 220.00, 261.63], [164.81, 207.65, 246.94, 293.66]] },
    // Fmaj7 - Cmaj7 - Gmaj7 - Am7 : majeur ouvert, sans tension
    ambient: { roots: [43.65, 65.41, 49.00, 55.00], chords: [
      [174.61, 220.00, 261.63, 329.63], [261.63, 329.63, 392.00, 493.88],
      [196.00, 246.94, 293.66, 369.99], [220.00, 261.63, 329.63, 392.00]] }
  };

  // ligne acide : demi-tons au-dessus de la fondamentale, et les pas accentués
  var ACID_PAT = [0, 0, 12, 0, 7, 0, 0, 10, 0, 12, 0, 0, 7, 0, 3, 0];
  var ACID_ACC = { 0: 1, 4: 1, 9: 1, 14: 1 };
  /* house : la basse tombe entre les kicks, le piano ne tombe jamais sur le
     temps. C'est ce decalage, pas le tempo, qui fait reconnaitre le genre. */
  var HOUSE_BASS = { 2: 1, 6: 1, 9: 1, 10: 1, 14: 1, 15: 1.5 };
  var HOUSE_PIANO = { 3: 2, 6: 1.6, 10: 2, 13: 1.6 };
  // basse disco : les sauts d'octave qui font le genre
  var DISCO_BASS = { 0: 1, 3: 1, 6: 2, 8: 1, 11: 2, 14: 1 };

  Engine.prototype._schedule = function (step, t) {
    // cycle de huit mesures : la boucle de quatre s'entend au bout de 30 s
    var cyc = Math.floor(step / 16) % 8;
    var bar = cyc % 4;
    var s = step % 16;
    var prog = PROGS[this.style] || PROGS.club;
    var root = prog.roots[bar], chord = prog.chords[bar];
    var sixteenth = 60 / this.bpm / 4;
    var fill = cyc === 7;                 // dernière mesure : relance aux toms
    var half = cyc >= 4;                  // seconde moitié : on ajoute une voix

    if (this.style === 'house') {
      // kick droit, et le chapeau ouvert sur chaque contretemps : la signature
      if (!(fill && s === 14) && s % 4 === 0) this._kick(t, s === 0 ? 1 : 0.92);
      if (s === 4 || s === 12) this._clap(t);
      if (s % 4 === 2) this._hat(t, true, 0.105);
      if (s % 2 === 1) this._hat(t, false, (s === 7 || s === 15) ? 0.07 : 0.045);
      if (HOUSE_BASS[s]) this._bass(t, root * HOUSE_BASS[s], sixteenth * 1.5);
      if (HOUSE_PIANO[s]) this._piano(t, chord, sixteenth * HOUSE_PIANO[s], 0.095);
      // un accord sur le temps une mesure sur deux, pour ne pas flotter
      if (s === 0 && bar % 2 === 1) this._piano(t, chord, sixteenth * 2.4, 0.07);
      if (s === 0 && bar % 2 === 0) {
        this._pad(t, [chord[0] / 2, chord[1] / 2, chord[2] / 2], sixteenth * 31, 0.05);
      }
      if (half && (s === 6 || s === 14)) {
        this._pluck(t, chord[chord.length - 1] * 2, sixteenth * 2, 0.045);
      }
    } else if (this.style === 'club') {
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
      if (half && (s === 2 || s === 6 || s === 10 || s === 13)) {
        this._pluck(t, chord[(s / 3 | 0) % chord.length] * 2, sixteenth * 1.8, 0.05);
      }
    } else if (this.style === 'acid') {
      if (!(fill && s >= 12)) { if (s % 4 === 0) this._kick(t, 1); }
      if (s === 12 && !fill) this._clap(t);
      if (s % 2 === 1) this._hat(t, false, s === 7 ? 0.1 : 0.065);
      if (s === 6 || s === 14) this._hat(t, true, 0.085);
      if (s % 2 === 0 || ACID_ACC[s]) {
        this._acid(t, root * 4 * Math.pow(2, ACID_PAT[s] / 12), sixteenth * 0.95, !!ACID_ACC[s]);
      }
      if (s === 0 && bar % 2 === 0) this._pad(t, chord, sixteenth * 31, 0.04);
    } else if (this.style === 'disco') {
      if (!(fill && s === 12) && s % 4 === 0) this._kick(t, s === 0 ? 0.92 : 0.84);
      if (s === 4 || s === 12) this._clap(t);
      if (s % 4 === 2) this._hat(t, true, 0.095);       // le contretemps ouvert
      else if (s % 2 === 0) this._hat(t, false, 0.05);
      if (DISCO_BASS[s]) this._bass(t, root * DISCO_BASS[s], sixteenth * 1.5);
      if (s === 0) this._pad(t, chord, sixteenth * 15, 0.055);
      if (s === 6 || s === 10) this._stab(t, chord, sixteenth * 2, 0.065);
      if (half && s % 2 === 0) {
        this._pluck(t, chord[(s / 2) % chord.length] * 2, sixteenth * 1.4, 0.05);
      }
    } else if (this.style === 'lounge') {
      if (s === 0 || s === 8) this._kick(t, 0.62);
      if (s === 12) this._clap(t);
      if (s % 2 === 1) this._hat(t, false, 0.035);
      if (s === 10) this._hat(t, true, 0.05);
      if (s === 0) this._bass(t, root, sixteenth * 5);
      if (s === 10) this._bass(t, root * 1.5, sixteenth * 3);
      if (s === 2) this._rhodes(t, chord, sixteenth * 6, 0.07);
      if (s === 11) this._rhodes(t, chord, sixteenth * 3, 0.042);
      if (half && (s === 6 || s === 14)) {
        this._pluck(t, chord[chord.length - 1] * 2, sixteenth * 3, 0.045);
      }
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
      if (half && s === 13) this._pluck(t, chord[chord.length - 1] * 2, sixteenth * 4, 0.04);
    } else {
      // ambient : respiration lente, aucune percussion
      if (s === 0) this._pad(t, [chord[0] / 2, chord[1] / 2, chord[2] / 2, chord[0]], sixteenth * 18, 0.07);
      if (s === 0 && bar % 2 === 0) this._bell(t, chord[2] * 2, 0.055);
      if (s === 8) this._bell(t, chord[1] * 2, 0.03);
      if (s === 6 && bar % 2 === 1) this._bell(t, chord[0] * 2, 0.025);
    }

    // relance de fin de cycle, pour les styles rythmiques
    if (fill && s >= 12 && this.style !== 'ambient' && this.style !== 'lounge') {
      this._tom(t, [180, 150, 125, 105][s - 12], 0.26);
    }

    // le motif : la voix qu'on retient, un cran au-dessus de l'accord
    var m = MOTIFS[this.style] && MOTIFS[this.style][s];
    if (m && (half || this.style === 'disco' || this.style === 'ambient')) {
      var note = chord[m[0] % chord.length] * Math.pow(2, m[1] - 2);
      this._pluck(t, note, sixteenth * 2.2, this.style === 'ambient' ? 0.035 : 0.055);
    }

    /* Respiration du filtre général sur le cycle de huit mesures : la boucle
       s'ouvre puis se referme, au lieu de rester au même timbre. */
    if (s === 0 && this.lp && t >= this._introUntil) {
      var open = 0.5 - 0.5 * Math.cos((cyc / 8) * 2 * Math.PI);
      var hz = Math.min(16000, 1500 * Math.pow(2, (SWEEP[this.style] || 1.5) * (0.4 + open)));
      // on repart de la cible précédente, pas de .value : la valeur lue
      // pendant une automation en cours n'est pas celle qu'aura le filtre à t
      this.lp.frequency.setValueAtTime(this._lpTarget || 16000, t);
      this.lp.frequency.linearRampToValueAtTime(hz, t + sixteenth * 16);
      this._lpTarget = hz;
    }

    // évènements publiés pour les visuels
    if (s % 4 === 0) this.queue.push({ t: t, kind: 'beat', step: s, bar: bar });
    if (s === 0) this.queue.push({ t: t, kind: 'bar', step: s, bar: bar });
    if (s === 12 && this.style !== 'ambient') this.queue.push({ t: t, kind: 'clap', step: s, bar: bar });
    if (s === 4 && (this.style === 'house' || this.style === 'club' || this.style === 'disco')) {
      this.queue.push({ t: t, kind: 'clap', step: s, bar: bar });
    }
  };

  Engine.prototype._tick = function () {
    var sixteenth = 60 / this.bpm / 4;
    var ahead = this.ctx.currentTime + 0.14;
    while (this.nextTime < ahead) {
      // les pas impairs arrivent un peu en retard : c'est le swing
      var off = (this.step % 2) ? sixteenth * this.swing : 0;
      this._schedule(this.step, this.nextTime + off);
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

    /* Balayage d'entree : le filtre s'ouvre en montant le volume. Sa duree
       depend du style — un morceau lent peut prendre son temps, une piste de
       danse doit demarrer vite, sauf la house dont le sweep fait partie du
       genre sans pour autant faire attendre six secondes. */
    var now = this.ctx.currentTime;
    var up = INTRO[this.style] || INTRO._;
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.linearRampToValueAtTime(this.level(), now + up[0]);
    this.lp.frequency.setValueAtTime(320, now);
    this.lp.frequency.exponentialRampToValueAtTime(16000, now + up[1]);
    this._introUntil = now + up[1];
    this._lpTarget = 16000;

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
