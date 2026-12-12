/* Todo el sonido se genera en vivo: sin archivos y sin derechos de autor de terceros. */
const Snd = {
  ctx: null, mode: 'off', step: 0, nextT: 0,
  init(vm, vs) {
    if (this.ctx) return;
    const a = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = a.createDynamicsCompressor(); comp.connect(a.destination);
    this.mus = a.createGain(); this.sfx = a.createGain(); this.mus.connect(comp); this.sfx.connect(comp);
    this.vol(vm, vs);
    // eco compartido
    const d = a.createDelay(1), f = a.createGain(), lp = a.createBiquadFilter();
    d.delayTime.value = .36; f.gain.value = .42; lp.frequency.value = 1900;
    d.connect(lp); lp.connect(f); f.connect(d); lp.connect(this.mus); this.echo = d;
    // lluvia
    const n = this.noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), ch = n.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const r = a.createBufferSource(); r.buffer = n; r.loop = true;
    this.rf = a.createBiquadFilter(); this.rf.type = 'lowpass'; this.rf.frequency.value = 2400;
    this.rg = a.createGain(); this.rg.gain.value = 0; r.connect(this.rf); this.rf.connect(this.rg); this.rg.connect(this.sfx); r.start();
    this.nextT = a.currentTime + .1; setInterval(() => this.tick(), 60);
  },
  vol(m, s) { if (this.ctx) { this.mus.gain.value = m * .8; this.sfx.gain.value = s; } },
  rain(v, f = 2400) { if (!this.ctx) return; const t = this.ctx.currentTime; this.rg.gain.setTargetAtTime(v * .16, t, .6); this.rf.frequency.setTargetAtTime(f, t, .4); },
  tone(f, d, o = {}) {
    if (!this.ctx) return; const a = this.ctx, t = o.at || a.currentTime, s = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter();
    s.type = o.type || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
    s.detune.value = o.det || 0; l.frequency.value = o.lp || 6000;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .15, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(l); l.connect(g); g.connect(o.bus || this.sfx); if (o.echo) g.connect(this.echo); s.start(t); s.stop(t + d + .05);
  },
  hiss(d, o = {}) {
    if (!this.ctx) return; const a = this.ctx, t = o.at || a.currentTime, s = a.createBufferSource(), g = a.createGain(), l = a.createBiquadFilter();
    s.buffer = this.noise; l.type = o.ft || 'bandpass'; l.frequency.setValueAtTime(o.f || 2000, t); if (o.to) l.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(o.v || .2, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l); l.connect(g); g.connect(o.bus || this.sfx); s.start(t, Math.random() * 2); s.stop(t + d);
  },
  // música noir generativa
  tick() {
    const a = this.ctx; if (this.mode === 'off') { this.nextT = a.currentTime + .05; return; }
    if (this.nextT < a.currentTime - .5) this.nextT = a.currentTime + .05;
    while (this.nextT < a.currentTime + .2) { this.beat(this.step++, this.nextT); this.nextT += this.mode === 'tense' ? .3 : .36; }
  },
  beat(s, t) {
    const CH = this.mode === 'tense' ? [[50, 57, 60, 64], [51, 58, 61, 65]] : [[50, 57, 60, 64], [46, 53, 57, 62], [43, 50, 58, 65], [45, 52, 55, 61]];
    const c = CH[(s >> 4) % CH.length], q = s % 16, m = n => 440 * 2 ** ((n - 69) / 12), bus = this.mus, R = Math.random();
    if (q === 0) c.forEach((n, i) => [-6, 6].forEach(d => this.tone(m(n + 12), 6, { at: t, a: 1.4, v: .028, type: 'sawtooth', lp: 620 + i * 90, det: d, bus })));
    if ([0, 3, 8, 11].includes(q)) this.tone(m(c[0] - 12), .7, { at: t, v: .17, type: 'triangle', lp: 420, bus });
    if (R < (this.mode === 'calm' ? .25 : .38)) this.tone(m(c[1 + (R * 97 | 0) % 3] + 24), 1.1, { at: t, v: .038, type: 'sine', bus, echo: 1 });
    if (this.mode !== 'calm') {
      if (q % 8 === 0) this.tone(105, .22, { at: t, to: 42, v: .24, type: 'sine', bus });
      if (q % 8 === 4) this.hiss(.2, { at: t, f: 1700, v: .05, bus });
    }
    if (q % 2) this.hiss(.05, { at: t, f: 8000, v: .02, bus });
  },
  // efectos
  voice(p, ch) { const k = ch.charCodeAt(0) % 9; this.tone(p * (1 + k * .045), .075, { type: 'square', lp: 1300 + k * 130, v: .05, to: p * (1.06 + k * .03) }); },
  ui() { this.tone(660, .07, { v: .06 }); }, ok() { [523, 659, 988].forEach((f, i) => setTimeout(() => this.tone(f, .35, { v: .09, echo: 1 }), i * 85)); },
  bad() { this.tone(150, .35, { type: 'sawtooth', to: 85, v: .13, lp: 800 }); },
  step_(o) { this.hiss(.07, { f: o ? 900 : 420, v: o ? .09 : .13 }); },
  photo() { this.hiss(.06, { f: 4500, v: .3 }); setTimeout(() => this.hiss(.09, { f: 2500, v: .2 }), 75); },
  uv(on) { this.tone(on ? 180 : 520, .25, { to: on ? 620 : 130, type: 'sawtooth', lp: 1500, v: .06 }); },
  hit() { this.tone(75, 2.2, { to: 30, type: 'sawtooth', lp: 380, v: .4 }); this.hiss(1.4, { f: 1400, to: 90, v: .26 }); },
  thunder() { this.hiss(3, { ft: 'lowpass', f: 420, to: 55, v: .5 }); },
  spark() { this.hiss(.12, { f: 5200, v: .16 }); this.tone(110, .25, { type: 'sawtooth', lp: 900, v: .08 }); },
  meow() { this.tone(620, .4, { to: 430, type: 'sawtooth', lp: 1700, v: .07, a: .09 }); },
  phone() { [0, 180, 360].forEach(d => setTimeout(() => this.tone(1180, .1, { type: 'square', lp: 2500, v: .05 }), d)); },
  car() { this.tone(58, 8, { type: 'sawtooth', lp: 210, v: .16, a: 1, to: 80 }); }
};
