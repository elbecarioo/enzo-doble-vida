/* ============ Rendimiento: luces precalculadas, calidad adaptable y bucle a 60 fps ============ */
const Cache = new Map(); const cached = (k, f) => { let v = Cache.get(k); if (!v) Cache.set(k, v = f()); return v; };
const _glow = glow, _cone = cone, _neon = neon, _rain = rain, _drawProp = drawProp, _chOut = chibiOut;
// cada luz se dibuja una vez y después solo se copia
glow = (c, x, y, r, rgb, a) => { if (a <= .004 || r <= 0) return; const s = cached('g' + rgb, () => { const m = mk(128, 128); _glow(m.getContext('2d'), 64, 64, 64, rgb, 1); return m; }), g = c.globalAlpha; c.globalAlpha = g * Math.min(1, a); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = g; };
cone = (c, x, y, a, len, sp, rgb, al) => { const h = Math.ceil(len * sin(Math.min(1.5, sp * 1.12))) + 4, s = cached(`c${len}|${sp.toFixed(2)}|${rgb}`, () => { const m = mk(len / 2, h), k = m.getContext('2d'); k.scale(.5, .5); k.globalCompositeOperation = 'lighter'; _cone(k, 0, h, 0, len, sp, rgb, .65); return m; }), g = c.globalAlpha; c.save(); c.globalAlpha = g * Math.min(1, al / .65); c.translate(x, y); c.rotate(a); c.drawImage(s, 0, -h, len, h * 2); c.restore(); };
neon = (c, fn, rgb, a = 1, prog = 1, w = 5) => { if (fn !== mothPath || prog < 1) return _neon(c, fn, rgb, a, prog, w); const s = cached(`n${rgb}|${w}`, () => { const m = mk(720, 600), k = m.getContext('2d'); k.translate(360, 300); k.scale(2, 2); _neon(k, fn, rgb, 1, 1, w); return m; }), g = c.globalAlpha, o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; c.globalAlpha = g * Math.min(1, a); c.drawImage(s, -180, -150, 360, 300); c.globalAlpha = g; c.globalCompositeOperation = o; };
rain = (c, t, n = 300, w, h, al) => _rain(c, t, Math.round(n * (Perf.low ? .4 : .75)), w, h, al);
// lo que no se ve no se dibuja
const fuera = (c, x, y, m) => { if (c !== X) return false; const q = c.getTransform(), dx = q.a * x + q.c * y + q.e, dy = q.b * x + q.d * y + q.f; m *= abs(q.a) + abs(q.b); return dx < -m || dy < -m || dx > cv.width + m || dy > cv.height + m; };
drawProp = (c, p, t) => { if (!fuera(c, p.x + p.w / 2, p.y + p.d / 2, 230)) _drawProp(c, p, t); };
chibiOut = (c, S, x, y, sc, ...r) => { if (!fuera(c, x, y, 150 * sc)) _chOut(c, S, x, y, sc, ...r); };

// sin tarjeta gráfica (aceleración desactivada) el navegador dibuja con el procesador: modo ligero
const sinGPU = (() => { try { const g = document.createElement('canvas').getContext('webgl'); if (!g) return true; const e = g.getExtension('WEBGL_debug_renderer_info'), n = g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return /basic render|swiftshader|llvmpipe|software/i.test(n); } catch { return true; } })();
const Perf = {
  soft: sinGPU,
  // espera a que estén las ilustraciones antes de empezar
  async listo() { const total = Object.keys(CONFIG.imagenes).length + 26; for (let i = 0; i < 160 && Object.keys(IMG).length < total; i++) { if (i === 2) { const t = $('#tip'); t.textContent = 'Revelando las fotos del caso…'; t.classList.add('on'); } await wait(100); } $('#tip').classList.remove('on'); },
  low: false, auto: sinGPU ? .85 : 1.25, ms: 16, n: 0, sum: 0, bad: 0, lento: 0, fps: 60,
  cap() { const b = Math.min(stage.getBoundingClientRect().width / W * devicePixelRatio, 2); return Math.max(.5, Math.min(b, { alta: 2, media: 1.1, baja: .7, auto: this.auto }[OPT.q] || 1.25)); },
  apply() { const r = this.cap(); this.low = OPT.q === 'baja' || (OPT.q === 'auto' && (this.soft || r < .7)); X.imageSmoothingQuality = this.low ? 'low' : 'medium'; if (abs(r - RS) > .02 || cv.width !== Math.round(W * r)) { RS = r; cv.width = Math.round(W * r); cv.height = Math.round(H * r); } document.body.classList.toggle('low', this.low); },
  // en automático baja la resolución si el ordenador no llega a 50 fps
  mide(el) { if (el > 250 || document.hidden) return; this.sum += el; if (++this.n < 40) return; this.ms = this.sum / this.n; this.fps = Math.round(1000 / this.ms); this.n = this.sum = 0; const f = $('#fps'); if (OPT.fps && f) f.textContent = this.fps + ' fps'; if (OPT.q !== 'auto') return; if (!this.low && this.ms > 30 && ++this.lento > 1) { this.soft = true; this.auto = Math.min(this.auto, .85); this.apply(); return; } if (G.mode === 'menu') return; if (this.ms > (this.low ? 39 : 20)) { if (++this.bad > 1 && this.auto > .55) { this.auto = Math.max(.55, Math.min(this.auto, RS) * .8); this.bad = 0; this.apply(); } } else this.bad = 0; }
};
fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(${-W * s / 2}px,${-H * s / 2}px) scale(${s})`; Perf.apply(); };
addEventListener('resize', () => fit());

let ult = performance.now(), nf = 0; const pctx = $('#port').getContext('2d');
frame = now => {
  requestAnimationFrame(frame); const el = now - ult; if (el < (Perf.low ? 29 : 14.5)) return; ult = now; Perf.mide(el); if (G.paused || document.hidden) return;
  const dt = Math.min(.05, el / 1000), m = G.mode, tapa = !$('#panel').classList.contains('hide') || !!document.getElementById('guide'); G.t += dt; nf++; const t = G.t;
  // con un diálogo abierto se alternan fondo y retrato; con un panel encima el fondo se congela
  const pinta = !(tapa && m !== 'mini' && m !== 'cine') && !(D.on && (Perf.low ? nf % 3 : nf % 2)); X.setTransform(RS, 0, 0, RS, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  if (m === 'cine' && G.cine) drawCine(dt); else if (m === 'play') { update(dt); if (pinta) world(t); } else if (m === 'scene') { Sc.update(dt); if (pinta) Sc.draw(t); } else if (m === 'mini' && !tapa) G.mini(dt, t); else if (m === 'menu' && !tapa && !Perf.low) Menu.tick();
  if (D.on && (Perf.low ? nf % 3 : nf % 2)) { pctx.setTransform(2, 0, 0, 2, 0, 0); portrait(pctx, D.who, t, D.talk, D.mood); } if (G.pd) G.pd(t);
};
requestAnimationFrame(t => frame(t));
