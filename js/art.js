/* Arte vectorial animado: ciudad, personajes, retratos, pistas y cinemáticas. */
const W = 1280, H = 720, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t * t * (3 - 2 * t)), outB = t => (t = clamp(t) - 1, 1 + 2.7 * t * t * t + 1.7 * t * t);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const IMG = {};
for (const k in CONFIG.imagenes) { const i = new Image(); let n = 0; i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => IMG[k] = i); i.onerror = () => { if (n++ < 5) setTimeout(() => i.src = CONFIG.imagenes[k] + '?r=' + n, 400 * n); }; i.src = CONFIG.imagenes[k]; }

function box(c, x, y, w, h, r, f) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } }
function ell(c, x, y, a, b, f, r = 0) { c.beginPath(); c.ellipse(x, y, abs(a), abs(b), r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function poly(c, p, f) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } }
function glow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .34})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function cone(c, x, y, a, len, sp, rgb, al) {
  const g = c.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(${rgb},${al * .17})`); g.addColorStop(.6, `rgba(${rgb},${al * .1})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g;
  for (const k of [1.12, 1.04, .96, .88, .8, .72, .64, .56, .46]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, len, a - sp * k, a + sp * k); c.fill(); }
}
function grad(c, y0, y1, ...s) { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; }
function cover(c, im, z = 1, ox = 0) { const s = Math.max(W / im.width, H / im.height) * z; c.drawImage(im, (W - im.width * s) / 2 + ox, (H - im.height * s) / 2, im.width * s, im.height * s); }

/* ---------- neón y polilla ---------- */
function mothPath(c) {
  for (const s of [1, -1]) {
    c.moveTo(0, -18); c.bezierCurveTo(s * 30, -90, s * 130, -110, s * 138, -62); c.bezierCurveTo(s * 142, -18, s * 84, 14, s * 8, 12);
    c.moveTo(s * 10, 14); c.bezierCurveTo(s * 70, 18, s * 96, 62, s * 62, 92); c.bezierCurveTo(s * 34, 104, s * 14, 60, s * 6, 26);
    c.moveTo(s * 3, -30); c.bezierCurveTo(s * 8, -62, s * 22, -74, s * 34, -78);
    c.moveTo(s * 96, -56); c.arc(s * 84, -56, 12, 0, TAU);
  }
  c.moveTo(0, -30); c.lineTo(0, 48);
}
function neon(c, fn, rgb, a = 1, prog = 1, w = 5) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
  if (prog < 1) c.setLineDash([430 * prog, 430]);
  for (const [k, al] of [[7, .05], [4, .1], [2.2, .22], [1, .9]]) { c.beginPath(); fn(c); c.lineWidth = w * k; c.strokeStyle = `rgba(${rgb},${al * a})`; c.stroke(); }
  c.beginPath(); fn(c); c.lineWidth = w * .4; c.strokeStyle = `rgba(255,255,255,${.85 * a})`; c.stroke(); c.restore();
}
function neonText(c, s, x, y, font, rgb, a) { c.save(); c.font = font; c.textAlign = 'center'; c.globalCompositeOperation = 'lighter'; for (const [w, k] of [[16, .05], [9, .1], [4, .25]]) { c.lineWidth = w; c.strokeStyle = `rgba(${rgb},${a * k})`; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = `rgba(255,255,255,${a * .9})`; c.fillText(s, x, y); c.restore(); }
function paperMoth(c, x, y, s, t, flap = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); const f = .72 + .28 * sin(t * 2.4) * flap;
  for (const k of [1, -1]) {
    c.save(); c.scale(k * f, 1);
    poly(c, [[0, -14], [92, -66], [112, -22], [0, 14]], '#f6ead2'); poly(c, [[0, -14], [112, -22], [0, 14]], '#d9c6a2');
    poly(c, [[0, 12], [70, 24], [44, 74]], '#e9d8b8'); poly(c, [[0, 12], [44, 74], [12, 44]], '#b9a27c');
    c.strokeStyle = '#6d5f8a88'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(30 + i * 5, -24 + i * 8); c.lineTo(84 + i * 4, -50 + i * 9); c.stroke(); }
    c.restore();
  }
  poly(c, [[0, -34], [8, -8], [0, 52], [-8, -8]], '#8d7550'); c.restore();
}

/* ---------- lluvia sin estado ---------- */
const DROPS = (() => { const r = rng(7); return Array.from({ length: 300 }, () => [r(), r(), r()]); })();
function rain(c, t, n = 300, w = W, h = H, al = .34) {
  c.save(); c.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    c.beginPath(); c.lineWidth = 1 + b * .7; c.strokeStyle = `rgba(178,205,255,${al * (.35 + b * .3)})`;
    for (let i = b; i < n; i += 3) { const d = DROPS[i], sp = 720 + b * 420, y = (d[1] * (h + 60) + t * sp) % (h + 60) - 40, x = ((d[0] * (w + 80) - t * sp * .16) % (w + 80) + w + 80) % (w + 80) - 30, l = 14 + b * 12; c.moveTo(x, y); c.lineTo(x - l * .16, y + l); }
    c.stroke();
  }
  c.restore();
}

/* ---------- ciudad ---------- */
const HOR = 478, cityC = mk(W, HOR);
const LAYERS = [[11, 90, 210, '#2b1d55', .2, 14], [23, 110, 300, '#1a1440', .36, 30], [37, 60, 235, '#0c0b25', .5, 58]].map(([s, a, b, col, dn, par]) => {
  const r = rng(s), cv = mk(1500, HOR), c = cv.getContext('2d'); let x = -10;
  while (x < 1500) {
    const w = 46 + r() * 78, h = a + r() * r() * (b - a) * 1.5, y = HOR - h; c.fillStyle = col; c.fillRect(x, y, w, h);
    if (r() < .4) c.fillRect(x + w * .3, y - 16, w * .4, 18); if (r() < .4) c.fillRect(x + w / 2, y - 42, 2.5, 44);
    for (let yy = y + 11; yy < HOR - 8; yy += 12) for (let xx = x + 7; xx < x + w - 8; xx += 11) if (r() < dn * .62) { c.globalAlpha = .35 + r() * .6; c.fillStyle = ['#ffcf83', '#ff8fb6', '#86dcff', '#ffe6b0'][r() * 4 | 0]; c.fillRect(xx, yy, 5, 6); c.globalAlpha = 1; }
    x += w + (r() < .25 ? 12 : 1);
  }
  return { cv, par };
});
function city(c, t, o = {}) {
  const px = o.px || 0, k = cityC.getContext('2d');
  if (IMG.fondo_ciudad) { cover(c, IMG.fondo_ciudad, 1.06, -px * 26); rain(c, t); return; }
  k.fillStyle = grad(k, 0, HOR, '#070820', '#1b1246', '#59205f', '#c2416f'); k.fillRect(0, 0, W, HOR);
  for (let i = 0; i < 70; i++) { const d = DROPS[i]; k.fillStyle = `rgba(255,255,255,${(.3 + .5 * abs(sin(t * (.5 + d[2]) + i))) * (1 - d[1])})`; k.fillRect(d[0] * W, d[1] * 230, 1.8, 1.8); }
  const mx = 880 - px * 8; glow(k, mx, 140, 270, '255,214,190', .5); ell(k, mx, 140, 62, 62, '#ffe9d4'); ell(k, mx - 18, 128, 12, 9, '#edcbb866'); ell(k, mx + 20, 156, 16, 12, '#edcbb866');
  for (let i = 0; i < 5; i++) { const x = ((i * 340 + t * (7 + i * 2)) % 1750) - 260, y = 96 + i * 37; k.globalAlpha = .28; for (let j = 0; j < 4; j++) ell(k, x + j * 48, y + sin(j * 2) * 7, 66, 11 + j % 2 * 5, '#7c3a86'); k.globalAlpha = 1; }
  for (const L of LAYERS) k.drawImage(L.cv, -100 - px * L.par, 0);
  const fl = sin(t * 31) * sin(t * 7.3) > .82 ? .25 : 1, q = px * 58;
  neonText(k, 'HOSTAL 013', 820 - q, 372, '700 22px Impact,sans-serif', '229,48,60', fl);
  neonText(k, 'RIVAS', 1090 - q, 330, 'italic 700 32px Georgia,serif', '75,227,255', .75 + .25 * sin(t * 2));
  for (let i = 0; i < 6; i++) if (sin(t * 2.4 + i * 1.7) > .55) glow(k, 140 + i * 205 - px * 30, 218 + i * 37 % 80, 13, '255,60,70', 1);
  c.drawImage(cityC, 0, 0);
  // reflejo en el agua
  for (let y = 0; y < H - HOR; y += 5) { const p = y / (H - HOR), o2 = sin(t * 2.1 + y * .16) * (2 + p * 13); c.drawImage(cityC, 0, Math.max(0, HOR - 6 - y * 1.6), W, 5, o2 - 14, HOR + y, W + 28, 5.5); }
  c.fillStyle = grad(c, HOR, H, '#090a2a66', '#04051aee'); c.fillRect(0, HOR, W, H - HOR);
  rain(c, t);
}

/* ---------- Titochape de espaldas ---------- */
function heroBack(c, x, y, s, t) {
  if (IMG.e_espalda) { const h = 262 * s; enzoSprite(c, x, y, h, 'u', 0, false, t); return; }
  c.save(); c.translate(x, y); c.scale(s, s); const b = sin(t * 1.5) * 2, w = i => sin(t * 2.3 + i * .9) * (5 + i * 2.2);
  const body = () => { c.beginPath(); c.moveTo(-20, -202 + b); c.bezierCurveTo(-58, -196 + b, -62, -160 + b, -62, -110); c.lineTo(-56, -44); c.quadraticCurveTo(-34 + w(1), -30, -14 + w(1), -44); c.quadraticCurveTo(18 + w(2), -26, 44 + w(3), -46); c.lineTo(78 + w(5), -58); c.bezierCurveTo(60 + w(2), -96, 62, -160 + b, 58, -166 + b); c.bezierCurveTo(54, -192 + b, 40, -200 + b, 20, -202 + b); c.closePath(); };
  box(c, -34, -70, 27, 72, 6, '#080818'); box(c, 6, -70, 27, 72, 6, '#080818'); box(c, -40, -8, 34, 13, 6, '#05050f'); box(c, 6, -8, 34, 13, 6, '#05050f');
  body(); c.fillStyle = grad(c, -200, -40, '#1d1b44', '#0b0b20'); c.fill();
  c.save(); body(); c.clip(); const g = c.createLinearGradient(-66, 0, 76, 0); g.addColorStop(0, '#4be3ffaa'); g.addColorStop(.13, '#4be3ff00'); g.addColorStop(.8, '#ff3d8100'); g.addColorStop(1, '#ff3d81dd'); c.fillStyle = g; c.fillRect(-80, -210, 190, 190);
  c.strokeStyle = '#0006'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -170); c.quadraticCurveTo(5, -110, w(1), -40); c.stroke(); c.restore();
  ell(c, 0, -196 + b, 36, 17, '#25224f'); ell(c, 0, -200 + b, 27, 11, '#12112b');
  ell(c, 0, -230 + b, 25, 29, '#151027');
  ell(c, 0, -236 + b, 29, 29, '#1c1532'); for (let i = 0; i < 8; i++) { const a = -2.95 + i * .4, l = 40 + i % 3 * 5, q = w(.3) * .4; c.beginPath(); c.moveTo(cos(a - .42) * 24, -236 + b + sin(a - .42) * 24); c.quadraticCurveTo(cos(a - .1) * l, -238 + b + sin(a - .1) * l, cos(a + .22) * l + q, -236 + b + sin(a + .22) * l); c.quadraticCurveTo(cos(a + .3) * 30, -236 + b + sin(a + .3) * 30, cos(a + .5) * 22, -236 + b + sin(a + .5) * 22); c.fillStyle = i % 2 ? '#1c1532' : '#261c42'; c.fill(); }
  for (const k of [-1, 1]) { c.strokeStyle = '#05051688'; c.lineWidth = 4; c.beginPath(); c.moveTo(k * 40, -168 + b); c.bezierCurveTo(k * 36, -130, k * 44, -104, k * 40, -84); c.quadraticCurveTo(k * 50, -76, k * 58, -86); c.stroke(); }
  c.lineWidth = 6; c.strokeStyle = '#343566'; c.beginPath(); c.arc(0, -232 + b, 30, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  for (const k of [-1, 1]) { box(c, k * 29 - 7, -244 + b, 14, 27, 7, '#343566'); glow(c, k * 31, -230 + b, 22, k < 0 ? '75,227,255' : '229,48,60', .75); }
  c.restore();
}
function ledge(c, y) { c.fillStyle = grad(c, y, H, '#16153a', '#05050f'); c.fillRect(0, y, W, H - y); c.fillStyle = '#4a3f86'; c.fillRect(0, y, W, 3); for (let i = 0; i < 9; i++) { c.fillStyle = '#0004'; c.fillRect(i * 160 + 40, y + 3, 3, H); } }
function palm(c, x, y, s, t, f = 1) { c.save(); c.translate(x, y); c.scale(s * f, s); c.strokeStyle = '#05050f'; c.lineWidth = 17; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-18, -170, 26, -320); c.stroke(); c.translate(26, -320); for (let i = 0; i < 9; i++) { c.save(); c.rotate(-3.5 + i * .5 + sin(t * 1.4 + i) * .05); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(80, -42, 168, 34); c.quadraticCurveTo(80, 2, 0, 0); c.fillStyle = '#05050f'; c.fill(); c.lineWidth = 3; for (let j = 2; j < 9; j++) { const q = j / 9; c.beginPath(); c.moveTo(q * 160, -38 * q * (1 - q) * 3 + 30 * q * q); c.lineTo(q * 160 + 9, 36 + q * 26); c.stroke(); } c.restore(); } c.restore(); }

/* ---------- personajes ---------- */
const CAST = {
  enzo: { n: CONFIG.nombre, col: '#b3202c', p: 175, skin: '#f0bd98', sh: '#c98568', hair: '#3a2433', hl: '#6b4152', style: 'messy', coat: '#2c2f6b', cd: '#1d1f4c', shirt: '#ff3d81', eye: '#3d7f8c', hp: 1 },
  vega: { n: 'Inspectora Vega', col: '#2d6fa8', p: 225, skin: '#a86a4c', sh: '#7c4636', hair: '#d9dcec', hl: '#fff', style: 'bob', coat: '#c79a5d', cd: '#94693a', shirt: '#26304f', eye: '#5a3b24', scar: 1 },
  nico: { n: 'Agente Nico', col: '#3e8a5b', p: 290, skin: '#f6cfae', sh: '#d69a79', hair: '#c8642d', hl: '#ee9050', style: 'cap', coat: '#2f5b86', cd: '#1f3f62', shirt: '#dbe8f5', eye: '#4b8a4b', freck: 1 },
  carmen: { n: 'Doña Carmen', col: '#8f3fa3', p: 350, skin: '#ecb897', sh: '#c48568', hair: '#a79bc4', hl: '#d4c9ea', style: 'curl', coat: '#9a4fb5', cd: '#6f3389', shirt: '#ffd9ec', eye: '#544', glas: 1, old: 1 }
};
function chibi(c, S, x, y, dir, ph, mv, t) {
  c.save(); c.translate(x, y); ell(c, 0, 0, 19, 7, '#0006');
  const side = dir === 'l' || dir === 'r', f = dir === 'l' ? -1 : 1, back = dir === 'u', bob = mv ? -abs(sin(ph)) * 3.5 : sin(t * 2.2 + x) * .8; c.scale(f, 1);
  for (const k of [-1, 1]) { const sw = mv ? sin(ph + (k > 0 ? Math.PI : 0)) : 0, fx = side ? sw * 9 : k * 7, fy = mv ? -Math.max(0, side ? cos(ph + (k > 0 ? Math.PI : 0)) : sw) * 6 : 0; c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#1a1a33'; c.beginPath(); c.moveTo(side ? 0 : k * 6, -18 + bob); c.lineTo(fx, -5 + fy); c.stroke(); box(c, fx - 6, -7 + fy, side ? 15 : 12, 8, 4, '#0c0c1a'); }
  c.translate(0, bob); if (side && mv) c.rotate(.06);
  const arm = k => { const sw = mv ? sin(ph + (k > 0 ? 0 : Math.PI)) * (side ? .8 : .3) : sin(t * 2 + k) * .05; c.save(); c.translate(side ? 0 : k * 14, -38); c.rotate(-sw + (side ? 0 : -k * .2)); box(c, -4.5, 0, 9, 20, 5, S.cd); ell(c, 0, 21, 4.6, 4.6, S.skin); c.restore(); };
  if (side) arm(-1); else { arm(-1); arm(1); }
  const hs = mv ? sin(ph * 2) * 1.5 : 0; c.beginPath(); c.moveTo(-11, -43); c.quadraticCurveTo(0, -48, 11, -43); c.lineTo(17 + hs, -13); c.quadraticCurveTo(0, -8, -17 + hs, -13); c.closePath(); c.fillStyle = S.coat; c.fill();
  if (!back) { poly(c, side ? [[6, -44], [12, -42], [12, -22]] : [[-6, -45], [6, -45], [0, -26]], S.shirt); if (!side) { c.fillStyle = S.cd; c.fillRect(-1, -27, 2, 16); } }
  if (side) arm(1);
  c.translate(0, -44); c.scale(1.32, 1.32); c.translate(0, 44); const hy = -61; if (S.style === 'bob') box(c, -23, hy - 14, side ? 34 : 46, 32, 13, S.hair);
  ell(c, 0, hy, 20, 19, S.skin);
  if (!back) {
    const bl = (t * .37 + x * .01) % 1 < .035 ? .12 : 1, ex = side ? [6, 15] : [-8, 8];
    ex.forEach(e => { ell(c, e, hy + 2, 5.9, 7.4 * bl, '#0c0a10'); if (bl === 1) { ell(c, e, hy + 2, 5, 6.5, '#f8efe0'); ell(c, e + (side ? 1.6 : e < 0 ? 1.3 : -1.3), hy + 2.6, 2.7, 4.2, '#0c0a10'); ell(c, e + (side ? 2.4 : 0), hy + .8, .9, 1.1, '#fff'); } c.strokeStyle = S.style === 'bob' ? S.hairB || '#8d90a8' : S.hair; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(e - 4.5, hy - 7.5 + (e < 0 ? 0 : 1)); c.lineTo(e + 4.5, hy - 7.5 + (e < 0 ? 1 : 0)); c.stroke(); if (S.glas) { c.strokeStyle = '#ffd36b'; c.lineWidth = 1.6; c.beginPath(); c.arc(e, hy + 2, 7.2, 0, TAU); c.stroke(); } });
    ell(c, side ? 4 : -13, hy + 9, 3.4, 2, '#ff6f7a55'); if (!side) ell(c, 13, hy + 9, 3.4, 2, '#ff6f7a55');
    c.strokeStyle = '#7a3b3b'; c.lineWidth = 1.5; c.beginPath(); c.arc(side ? 11 : 0, hy + 9, 3, .3, 2.8); c.stroke();
  }
  c.fillStyle = S.hair;
  if (S.style === 'messy') { c.beginPath(); c.arc(0, hy - 3, 21.5, Math.PI * (side ? .82 : back ? .9 : .96), Math.PI * (side ? 1.86 : back ? 2.1 : 2.04)); c.closePath(); if (back) c.ellipse(0, hy, 20.5, 18, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) poly(c, [[-18 + i * 6, hy - 16], [-17 + i * 7, hy - 29 + i % 2 * 4], [-9 + i * 6, hy - 14]], S.hair); if (!back) for (let i = 0; i < 4; i++) poly(c, [[-15 + i * 8, hy - 12], [-12 + i * 8, hy - 2 + i % 2 * 2], [-5 + i * 7, hy - 12]], S.hair); }
  if (S.style === 'bob') { c.beginPath(); c.arc(0, hy - 2, 22, Math.PI * .98, TAU * 1.01); if (back) c.roundRect(-22, hy - 6, 44, 25, 10); else c.quadraticCurveTo(4, hy - 14, -22, hy + 2); c.fill(); }
  if (S.style === 'cap') { if (back) ell(c, 0, hy, 20, 18, S.hair); box(c, -20, hy - 9, 8, 11, 3, S.hair); c.beginPath(); c.arc(0, hy - 6, 21, Math.PI, TAU); c.fillStyle = S.capA || '#1f3f62'; c.fill(); if (!back) box(c, side ? 3 : -17, hy - 9, side ? 26 : 34, 6, 3, S.capB || '#132a45'); if (!S.capA) ell(c, side ? 10 : 0, hy - 17, 3.5, 4, '#ffd36b'); }
  if (!back && S.mus) ell(c, side ? 11 : 0, hy + 8, 8, 3, S.hair); if (!back && S.mask) { box(c, side ? 0 : -15, hy + 5, side ? 19 : 30, 13, 5, '#14141c'); }
  if (S.style === 'curl') { c.beginPath(); c.arc(0, hy - 3, 21, Math.PI * .95, TAU * 1.02); c.fill(); if (back) ell(c, 0, hy, 20, 18, S.hair); for (let i = 0; i < 5; i++) box(c, -23 + i * 9.4, hy - 23 - sin(i * .78) * 6, 9, 11, 4, '#ff8fc0'); }
  if (S.hp) { c.lineWidth = 3.5; c.strokeStyle = '#e8ecff'; c.beginPath(); c.arc(0, hy - 2, 23, Math.PI * 1.04, TAU * .98); c.stroke(); (side ? [0] : [-21, 21]).forEach(k => { box(c, k - 4.5, hy - 5, 9, 14, 4, '#e8ecff'); ell(c, k, hy + 2, 2.4, 2.4, '#4be3ff'); }); }
  c.restore();
}
function cat(c, x, y, t) { c.save(); c.translate(x, y); ell(c, 0, 0, 17, 5, '#0006'); c.strokeStyle = '#15122a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(12, -5); c.quadraticCurveTo(30, -6, 24 + sin(t * 2) * 7, -27); c.stroke(); ell(c, 2, -10, 14, 12 + sin(t * 2) * .5, '#1d1936'); ell(c, -5, -25, 11, 10, '#1d1936'); poly(c, [[-15, -29], [-14, -42], [-6, -33]], '#1d1936'); poly(c, [[-4, -33], [3, -42], [5, -28]], '#1d1936'); const b = t % 3.4 < .12 ? .2 : 1; ell(c, -9, -26, 2.4, 3.2 * b, '#b8ff5c'); ell(c, -1, -26, 2.4, 3.2 * b, '#b8ff5c'); c.restore(); }

/* ---------- retratos de diálogo ---------- */
function portrait(c, id, t, talk, mood) {
  c.clearRect(0, 0, 400, 440); const S = CAST[id], im = IMG[id], br = sin(t * 1.8) * 2.5, mo = talk ? abs(sin(t * 13)) * (.5 + .5 * sin(t * 5.3)) : 0;
  c.save(); c.translate(200, 440); c.rotate(talk ? sin(t * 3.2) * .012 : 0); c.scale(1 + mo * .006, 1 + br * .0015 + mo * .012); c.translate(-200, -440);
  if (im) { const s = Math.min(400 / im.width, 440 / im.height); c.drawImage(im, 200 - im.width * s / 2, 440 - im.height * s, im.width * s, im.height * s); c.restore(); return; }
  const hy = 196 + br * .6 - mo * 4, tilt = mood === 'duda' ? .06 : sin(t * .8) * .015;
  // pelo trasero, cuello y ropa
  if (S.style === 'bob') box(c, 100, hy - 90, 200, 196, 66, S.hairB || '#a5a9c4');
  box(c, 164, 258, 72, 92, 20, S.sh);
  c.beginPath(); c.moveTo(22, 440); c.bezierCurveTo(28, 350, 88, 336, 160, 314 + br); c.lineTo(240, 314 + br); c.bezierCurveTo(312, 336, 372, 350, 378, 440); c.closePath(); c.fillStyle = S.coat; c.fill();
  poly(c, [[158, 314 + br], [242, 314 + br], [214, 440], [186, 440]], S.shirt); poly(c, [[158, 308 + br], [122, 342], [178, 440], [192, 440]], S.cd); poly(c, [[242, 308 + br], [278, 342], [222, 440], [208, 440]], S.cd);
  poly(c, [[166, 306], [234, 306], [200, 340 + br]], S.sh);
  if (S.hp) { c.lineWidth = 17; c.strokeStyle = '#dfe4ff'; c.beginPath(); c.arc(200, 296 + br, 74, .35, Math.PI - .35); c.stroke(); for (const k of [-1, 1]) { box(c, 200 + k * 80 - 17, 284 + br, 34, 56, 14, '#eef1ff'); ell(c, 200 + k * 80, 312 + br, 9, 14, '#4be3ff'); } }
  if (id === 'nico') { box(c, 92, 384, 36, 42, 8, '#ffd36b'); } if (id === 'vega') { c.strokeStyle = '#ffd36b'; c.lineWidth = 3; c.beginPath(); c.arc(200, 318, 30, .4, 2.7); c.stroke(); }
  // cabeza
  c.translate(200, hy); c.rotate(tilt); const skin = () => { c.beginPath(); c.moveTo(-76, -30); c.bezierCurveTo(-82, 44, -44, 92, 0, 98); c.bezierCurveTo(44, 92, 82, 44, 76, -30); c.bezierCurveTo(74, -104, -74, -104, -76, -30); c.closePath(); };
  for (const k of [-1, 1]) { ell(c, k * 77, 6, 13, 22, S.skin); ell(c, k * 78, 7, 6, 12, S.sh); }
  skin(); c.fillStyle = S.skin; c.fill(); c.save(); skin(); c.clip(); c.fillStyle = S.sh; c.globalAlpha = .55; c.beginPath(); c.moveTo(34, -110); c.bezierCurveTo(58, -20, 52, 50, -12, 100); c.lineTo(120, 120); c.lineTo(120, -110); c.fill(); c.globalAlpha = 1; ell(c, 0, -72, 92, 30, S.sh + '88'); c.restore();
  ell(c, -44, 38, 17, 9, '#ff5d6c33'); ell(c, 44, 38, 17, 9, '#ff5d6c44');
  const bl = t % 3.7 < .13 ? .07 : mood === 'duda' ? .74 : mood === 'susto' ? 1.18 : 1, lx = sin(t * .7) * 2.5;
  for (const k of [-1, 1]) {
    ell(c, k * 32, 4, 22, 24 * bl, '#0c0a10'); ell(c, k * 32, 4, 18.5, 20.5 * bl, '#fdf5e6'); c.save(); ell(c, k * 32, 4, 18, 20 * bl); c.clip(); ell(c, k * 32 + lx, 6, 12.5, 14, S.eye); ell(c, k * 32 + lx, 7, 6.5, 8, '#140d1c'); ell(c, k * 32 + lx - 4, 0, 4.4, 5, '#fff'); c.restore();
    c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = '#1d1222'; c.beginPath(); c.ellipse(k * 32, 4, 19, 20 * bl, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    const by = mood === 'susto' ? -14 : mood === 'duda' && k > 0 ? -9 : 0, in_ = mood === 'serio' ? 8 : mood === 'susto' ? -7 : 1;
    c.lineWidth = 8; c.strokeStyle = S.style === 'bob' ? S.hairB || '#8d90a8' : S.hair; c.beginPath(); c.moveTo(k * 15, -28 + by + in_); c.quadraticCurveTo(k * 34, -39 + by, k * 54, -29 + by); c.stroke();
    if (S.glas) { c.lineWidth = 5; c.strokeStyle = '#ffd36b'; c.beginPath(); c.arc(k * 32, 5, 27, 0, TAU); c.stroke(); ell(c, k * 32 - 9, -7, 8, 4, '#fff6', -.6); }
    if (S.old) { c.lineWidth = 2.5; c.strokeStyle = S.sh; c.beginPath(); c.arc(k * 38, 34, 16, .5, 2.4); c.stroke(); }
  }
  if (S.glas) { c.lineWidth = 5; c.strokeStyle = '#ffd36b'; c.beginPath(); c.moveTo(-5, 3); c.lineTo(5, 3); c.stroke(); }
  if (S.freck) for (let i = 0; i < 8; i++) ell(c, (i % 2 ? 1 : -1) * (30 + i * 3), 30 + i % 3 * 6, 2, 2, '#b5683f');
  c.strokeStyle = S.sh; c.lineWidth = 4.5; c.beginPath(); c.moveTo(3, 14); c.quadraticCurveTo(13, 32, -2, 34); c.stroke();
  if (S.scar) { c.strokeStyle = '#e2a98d'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(48, 28); c.lineTo(58, 52); c.stroke(); }
  if (S.mus) { c.fillStyle = S.hair; c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(-34, 34, -46, 58); c.quadraticCurveTo(-20, 60, 0, 52); c.quadraticCurveTo(20, 60, 46, 58); c.quadraticCurveTo(34, 34, 0, 40); c.fill(); }
  if (S.mask) { poly(c, [[-72, 30], [0, 40], [72, 30], [44, 82], [0, 100], [-44, 82]], '#14141c'); } else if (mo > .15) { box(c, -15 - mo * 3, 55, 30 + mo * 6, 6 + mo * 19, 10, '#541a2b'); box(c, -10, 56, 20, 4, 2, '#fff'); } else { c.strokeStyle = '#7a3238'; c.lineWidth = 5; c.beginPath(); if (mood === 'serio' || mood === 'susto') { c.moveTo(-13, 62); c.quadraticCurveTo(0, 57, 13, 62); } else { c.moveTo(-17, 57); c.quadraticCurveTo(2, 70, 19, 54); } c.stroke(); }
  // pelo delantero
  c.fillStyle = S.hair;
  if (S.style === 'messy') {
    c.beginPath(); c.moveTo(-84, 6); c.bezierCurveTo(-104, -92, -46, -134, 8, -126); c.bezierCurveTo(74, -128, 100, -70, 84, 4); c.lineTo(74, -34); c.lineTo(58, -60); c.lineTo(42, -22); c.lineTo(20, -60); c.lineTo(2, -18); c.lineTo(-18, -58); c.lineTo(-42, -16); c.lineTo(-56, -52); c.lineTo(-72, -20); c.closePath(); c.fill();
    for (let i = 0; i < 7; i++) { const w = sin(t * 1.6 + i) * 2.5, x = -66 + i * 21; poly(c, [[x - 12, -98 - sin(i * .5) * 18], [x - 6 + w, -136 - sin(i * .52) * 20], [x + 18, -100 - sin(i * .5) * 14]], S.hair); }
    c.strokeStyle = S.hl; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, -72); c.quadraticCurveTo(-34, -112, 8, -106); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(26, -102); c.quadraticCurveTo(50, -96, 60, -76); c.stroke();
  }
  if (S.style === 'bob') { c.beginPath(); c.moveTo(-96, 78); c.bezierCurveTo(-118, -90, -52, -124, 12, -118); c.bezierCurveTo(84, -118, 112, -60, 94, 80); c.quadraticCurveTo(78, 88, 72, 60); c.quadraticCurveTo(86, -36, 34, -78); c.quadraticCurveTo(-10, -28, -70, -22); c.quadraticCurveTo(-80, 30, -70, 70); c.quadraticCurveTo(-80, 90, -96, 78); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(-66, -56); c.quadraticCurveTo(-40, -98, 10, -98); c.stroke(); }
  if (S.style === 'cap') { for (const k of [-1, 1]) box(c, k * 72 - 14, -52, 28, 50, 10, S.hair); poly(c, [[-50, -50], [-30, -22], [-12, -50]], S.hair); c.beginPath(); c.moveTo(-90, -44); c.bezierCurveTo(-98, -142, 98, -142, 90, -44); c.closePath(); c.fillStyle = S.capA || '#26507c'; c.fill(); c.beginPath(); c.moveTo(-96, -44); c.quadraticCurveTo(0, -72, 96, -44); c.quadraticCurveTo(0, -18, -96, -44); c.fillStyle = S.capB || '#132a45'; c.fill(); if (!S.capA) ell(c, 0, -86, 15, 17, '#ffd36b'); if (S.mask) { c.font = '700 25px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('hugo777b', 0, -74); } }
  if (S.style === 'curl') { c.beginPath(); c.moveTo(-84, 0); c.bezierCurveTo(-100, -112, 100, -112, 84, 0); c.quadraticCurveTo(64, -62, 0, -60); c.quadraticCurveTo(-64, -62, -84, 0); c.fill(); for (let i = 0; i < 6; i++) { const a = Math.PI + .25 + i * .53; c.save(); c.translate(cos(a) * 80, -34 + sin(a) * 76); c.rotate(a + 1.57); box(c, -20, -15, 40, 30, 11, '#ff8fc0'); c.strokeStyle = '#d95d97'; c.lineWidth = 3; for (let j = -1; j < 2; j++) { c.beginPath(); c.moveTo(j * 10, -13); c.lineTo(j * 10, 13); c.stroke(); } c.restore(); } }
  c.restore();
  c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 400, 0); g.addColorStop(0, '#4be3ff66'); g.addColorStop(.28, '#4be3ff00'); g.addColorStop(.74, '#ff3d8100'); g.addColorStop(1, '#ff3d8188'); c.fillStyle = g; c.fillRect(0, 0, 400, 440); c.restore();
}

/* ---------- pistas en primer plano (200x200) ---------- */
function clueArt(c, id, t) {
  c.save();
  if (id === 'tazas') for (const [x, y, k] of [[66, 118, 1], [138, 104, 0]]) { ell(c, x, y + 40, 42, 9, '#0005'); box(c, x - 28, y - 22, 56, 60, [6, 6, 22, 22], k ? '#4be3ff' : '#ff3d81'); c.lineWidth = 8; c.strokeStyle = k ? '#4be3ff' : '#ff3d81'; c.beginPath(); c.arc(x + 31, y + 4, 13, -1.4, 1.4); c.stroke(); ell(c, x, y - 22, 28, 8, '#fff'); ell(c, x, y - 21, 23, 6, '#4a2717'); if (k) { c.lineWidth = 4; c.strokeStyle = '#fff7'; for (let i = -1; i < 2; i++) { c.beginPath(); for (let q = 0; q < 12; q++) c.lineTo(x + i * 11 + sin(t * 3 + q * .6 + i) * 4, y - 34 - q * 3.6); c.stroke(); } } }
  if (id === 'reloj') { ell(c, 100, 102, 70, 70, '#b8873f'); ell(c, 100, 102, 59, 59, '#fff3d9'); for (let i = 0; i < 12; i++) { c.save(); c.translate(100, 102); c.rotate(i * TAU / 12); c.fillStyle = '#3a2433'; c.fillRect(-2, -55, 4, i % 3 ? 7 : 13); c.restore(); } for (const [a, l, w] of [[-.11, 33, 7], [47 / 60 * TAU + sin(t * 18) * .012, 48, 4]]) { c.save(); c.translate(100, 102); c.rotate(a); box(c, -w / 2, -l, w, l, 2, '#3a2433'); c.restore(); } c.strokeStyle = '#5b7b99'; c.lineWidth = 2; c.beginPath(); c.moveTo(54, 64); c.lineTo(92, 92); c.lineTo(84, 124); c.moveTo(92, 92); c.lineTo(144, 78); c.moveTo(92, 92); c.lineTo(118, 148); c.stroke(); }
  if (id === 'polilla') paperMoth(c, 100, 96, .76, t);
  if (id === 'huellas') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = .55 + .45 * sin(t * 2 - i), x = 100 + (i % 2 ? 24 : -24), y = 172 - i * 34; c.fillStyle = `rgba(110,255,190,${a})`; ell(c, x, y - 7, 10, 13); c.fill(); ell(c, x, y + 11, 7, 7); c.fill(); if (!(i % 2)) { c.fillStyle = `rgba(110,255,190,${a * .35})`; box(c, x - 6, y + 14, 12, 32, 6); c.fill(); } } }
  if (id === 'mano') { c.fillStyle = `rgba(110,255,190,${.75 + .2 * sin(t * 2)})`; box(c, 66, 96, 70, 70, 24); c.fill(); for (let i = 0; i < 4; i++) { box(c, 66 + i * 18, 40 + [14, 2, 0, 40][i], 15, [58, 70, 72, 34][i], 8); c.fill(); } c.save(); c.translate(64, 128); c.rotate(-.7); box(c, -8, -46, 16, 52, 8); c.fill(); c.restore(); c.strokeStyle = '#11132e'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(82 + i * 8, 124); c.lineTo(86 + i * 8, 136); } c.moveTo(78, 130); c.lineTo(132, 130); c.stroke(); }
  if (id === 'mensaje') { neonText(c, 'LA LUZ', 100, 76, 'italic 700 34px Georgia', '110,255,190', .8 + .2 * sin(t * 3)); neonText(c, 'SIEMPRE', 100, 114, 'italic 700 34px Georgia', '110,255,190', .9); neonText(c, 'ATRAE', 100, 152, 'italic 700 34px Georgia', '110,255,190', .8 + .2 * sin(t * 3 + 2)); }
  c.restore();
}

/* ---------- planos de cinemática ---------- */
const LINES = Array.from({ length: 26 }, (_, i) => [CONFIG.usuarios[i % CONFIG.usuarios.length], CONFIG.frases[i * 5 % CONFIG.frases.length], ['#ff7aa8', '#4be3ff', '#ffc46b', '#9dff9a', '#c9a4ff'][i % 5]]);
function room(c, t, o = {}) {
  const z = o.z || 1, off = o.off || 0, li = 1 - off; c.save(); c.translate(W / 2, 390); c.scale(z, z); c.translate(-W / 2, -390);
  if (IMG.fondo_habitacion) { cover(c, IMG.fondo_habitacion); rain(c, t, 60, W, H, .12); c.fillStyle = `rgba(2,3,12,${off * .75})`; c.fillRect(0, 0, W, H); c.restore(); return; }
  c.fillStyle = grad(c, 0, H, '#100f2c', '#1d1642'); c.fillRect(-200, -200, W + 400, H + 400);
  // ventana
  c.save(); box(c, 70, 70, 300, 290, 6); c.clip(); c.fillStyle = grad(c, 70, 360, '#151040', '#a53a6c'); c.fillRect(70, 70, 300, 290); c.drawImage(LAYERS[1].cv, 200, 160, 500, 318, 60, 90, 420, 275); c.translate(70, 70); rain(c, t, 90, 300, 290, .6); c.restore(); c.lineWidth = 12; c.strokeStyle = '#0a0a1f'; c.strokeRect(70, 70, 300, 290); c.lineWidth = 6; c.beginPath(); c.moveTo(220, 70); c.lineTo(220, 360); c.stroke();
  // estantería y neón
  for (let s = 0; s < 2; s++) { c.fillStyle = '#0a0a1f'; c.fillRect(930, 150 + s * 110, 290, 10); const r = rng(40 + s); for (let i = 0, x = 940; x < 1190; i++) { const w = 12 + r() * 18, h = 38 + r() * 42; c.fillStyle = ['#4a2f72', '#283d74', '#7a2c5a', '#2a5661'][r() * 4 | 0]; c.fillRect(x, 150 + s * 110 - h, w, h); x += w + (r() < .2 ? 30 : 2); } }
  c.save(); c.translate(650, 120); c.scale(.62, .62); if (li > .02) { glow(c, 0, 0, 330, '229,48,60', .24 * li); neonText(c, 'ON AIR', 0, 24, '900 76px Impact,sans-serif', '229,48,60', li * (sin(t * 23) > .96 ? .4 : 1)); } c.restore();
  // monitores
  const hue = t * 40 % 360; if (li > .02) { glow(c, 640, 400, 560, '88,110,255', .35 * li); }
  for (const [x, y, w, h, k] of [[330, 268, 190, 170, 0], [532, 232, 320, 200, 1], [864, 268, 190, 170, 2]]) {
    box(c, x - 8, y - 8, w + 16, h + 16, 8, '#05050f'); c.fillRect(x + w / 2 - 10, y + h, 20, 46); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = li > .02 ? ['#141a4d', '#1c1250', '#12122d'][k] : '#030308'; c.fillRect(x, y, w, h); c.globalAlpha = li;
    if (k === 0) for (let i = 0; i < 18; i++) { const q = 20 + abs(sin(t * 4 + i * .8) * sin(t * 2.3 + i)) * 120; c.fillStyle = `hsl(${hue + i * 9},90%,62%)`; c.fillRect(x + 8 + i * 10, y + h - q, 7, q); }
    if (k === 1) { for (let i = 0; i < 9; i++) { const q = (i / 9 + t * .3) % 1; c.strokeStyle = `hsla(${200 + i * 16},90%,65%,${q})`; c.lineWidth = 2 + q * 4; c.beginPath(); c.arc(x + w / 2 + sin(t) * 20, y + h / 2, q * 220, 0, TAU); c.stroke(); } poly(c, [[x + w / 2 + sin(t * 3) * 60, y + 130], [x + w / 2 - 14 + sin(t * 3) * 60, y + 164], [x + w / 2 + 14 + sin(t * 3) * 60, y + 164]], '#fff'); }
    if (k === 2) { const sc = t * 1.6, n = sc | 0; c.font = '700 11px sans-serif'; for (let i = 0; i < 11; i++) { const L = LINES[(n + i) % 26], yy = y + 12 + (i - sc % 1) * 17; c.fillStyle = L[2]; c.fillText(L[0], x + 7, yy); c.fillStyle = '#fff9'; c.fillRect(x + 92, yy - 7, 30 + L[1].length, 5); } }
    c.restore();
  }
  // mesa
  c.fillStyle = '#0d0c25'; c.fillRect(-200, 480, W + 400, 400); c.fillStyle = '#39307a'; c.fillRect(-200, 480, W + 400, 4);
  if (li > .02) for (let i = 0; i < 44; i++) { c.fillStyle = `hsla(${hue + i * 8},95%,62%,${li * .9})`; c.fillRect(470 + (i % 11) * 13, 490 + (i / 11 | 0) * 7, 10, 4); }
  box(c, 880, 452, 34, 38, 5, '#ff3d81'); c.save(); c.translate(897, 440); c.globalAlpha = .35; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 12; i++) c.lineTo(sin(t * 2.5 + i * .6) * 5, -i * 5); c.stroke(); c.restore();
  if (!o.empty) { const nod = sin(t * 4.3) * 2 * li; c.save(); c.translate(0, o.sit || 0); box(c, 540, 470, 210, 300, 46, '#080816'); heroBack(c, 645, 830 + nod, 1.55, t * .4); box(c, 552, 590, 186, 220, 40, '#0c0b20'); c.strokeStyle = '#ff3d8177'; c.lineWidth = 4; c.stroke(); c.restore(); }
  c.restore(); c.fillStyle = `rgba(2,3,14,${off * .72})`; c.fillRect(0, 0, W, H);
}
function closeChat(c, t) {
  c.fillStyle = '#0a0b20'; c.fillRect(0, 0, W, H); const st = t > 4.2, q = st ? 4.2 * 2.6 : t * 2.6, n = q | 0, gl = st && t < 5 ? (sin(t * 90) * 9) : 0;
  c.save(); c.translate(W / 2 + gl, H / 2); c.rotate(-.025); const z = 1 + t * .014; c.scale(z, z); c.translate(-W / 2, -H / 2);
  for (let i = 0; i < 11; i++) { const L = LINES[(n + i) % 26], y = 100 + (i - q % 1) * 60; c.globalAlpha = st ? Math.max(.1, 1 - (t - 4.2) * 1.4) : 1; c.font = '700 29px "Trebuchet MS",sans-serif'; c.fillStyle = L[2]; c.fillText(L[0], 190, y); const w = c.measureText(L[0]).width; c.font = '29px "Trebuchet MS",sans-serif'; c.fillStyle = '#e8eaff'; c.fillText(L[1], 206 + w, y); }
  c.globalAlpha = 1;
  if (st) { const s = 'Te veo de noche, ' + CONFIG.nombre + '. Pero te conozco de día.', k = clamp((t - 5) * 22, 0, s.length) | 0; glow(c, 640, 370, 520, '255,196,107', .2); c.textAlign = 'center'; c.font = '700 32px "Trebuchet MS",sans-serif'; c.fillStyle = '#ffc46b'; c.fillText('la_polilla', 640, 330); c.font = '38px "Trebuchet MS",sans-serif'; c.fillStyle = '#fff'; c.fillText(s.slice(0, k), 640, 388); }
  c.restore(); c.fillStyle = '#0003'; for (let y = (t * 40) % 4; y < H; y += 4) c.fillRect(0, y, W, 1.4);
}
function drive(c, t) {
  c.fillStyle = grad(c, 0, 520, '#090a26', '#3b1a54', '#a53a6c'); c.fillRect(0, 0, W, H);
  LAYERS.forEach((L, i) => { const x = -(t * (26 + i * 60) % 1500); c.drawImage(L.cv, x, 20); c.drawImage(L.cv, x + 1500, 20); });
  c.fillStyle = grad(c, 490, H, '#1c1a3b', '#080816'); c.fillRect(0, 490, W, H); c.fillStyle = '#0a0a1d'; c.fillRect(0, 486, W, 12);
  for (let i = 0; i < 8; i++) { const x = W - ((t * 760 + i * 230) % 1840) + 280; c.fillStyle = '#ffd89a66'; c.fillRect(x, 640, 120, 8); }
  const bx = 600 + sin(t * .7) * 36, by = 590 + sin(t * 17) * 1.4; let lit = 0;
  for (let i = 0; i < 3; i++) { const x = W + 240 - (t * 620 + i * 600) % 1800; c.fillStyle = '#07071a'; c.fillRect(x, 190, 9, 320); c.fillRect(x - 70, 190, 78, 8); glow(c, x - 62, 206, 190, '255,196,120', .75); c.fillStyle = '#ffd08a12'; poly(c, [[x - 70, 204], [x - 52, 204], [x + 110, 640], [x - 240, 640]]); c.fill(); lit = Math.max(lit, 1 - abs(x - 60 - bx) / 260); }
  c.save(); c.translate(bx, by); c.save(); c.globalCompositeOperation = 'lighter'; cone(c, 186, -42, .07, 560, .17, '255,232,180', .7); c.restore(); ell(c, 0, 30, 230, 14, '#0008');
  c.beginPath(); c.moveTo(-206, 8); c.bezierCurveTo(-214, -44, -190, -60, -128, -64); c.bezierCurveTo(-88, -118, -60, -124, 8, -124); c.bezierCurveTo(62, -122, 82, -92, 106, -66); c.bezierCurveTo(176, -60, 204, -48, 206, 8); c.closePath(); c.fillStyle = grad(c, -124, 10, '#3f4494', '#14153a'); c.fill();
  c.beginPath(); c.moveTo(-108, -66); c.bezierCurveTo(-80, -108, -60, -112, -18, -112); c.lineTo(-18, -66); c.closePath(); c.moveTo(-6, -66); c.lineTo(-6, -112); c.bezierCurveTo(50, -112, 66, -90, 86, -66); c.closePath(); c.fillStyle = '#0a0b22'; c.fill(); ell(c, 26, -82, 13, 15, '#1c1532'); box(c, 12, -70, 34, 8, 4, '#1c1532');
  c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,200,120,${Math.max(0, lit) * .35})`; c.beginPath(); c.moveTo(-128, -64); c.bezierCurveTo(-88, -118, -60, -124, 8, -124); c.bezierCurveTo(62, -122, 82, -92, 106, -66); c.fill(); c.globalCompositeOperation = 'source-over';
  box(c, -206, -42, 12, 18, 4, '#ff2d4d'); glow(c, -204, -33, 80, '255,40,70', .8); ell(c, 194, -38, 10, 11, '#fff3cf');
  for (const x of [-126, 128]) { ell(c, x, 8, 33, 33, '#06060f'); ell(c, x, 8, 19, 19, '#8589b8'); c.save(); c.translate(x, 8); c.rotate(t * 15); c.fillStyle = '#23244a'; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillRect(-2.5, 0, 5, 18); } c.restore(); for (let i = 0; i < 5; i++) { const q = (t * 3 + i / 5) % 1; ell(c, x - 30 - q * 90, 34 - sin(q * 3) * 22, 3, 2, `rgba(190,215,255,${.6 * (1 - q)})`); } }
  c.restore(); c.save(); c.transform(1, 0, .35, 1, -200, 0); rain(c, t * 1.3, 300, W + 300, H, .5); c.restore();
}
function phoneShot(c, t) {
  streamShot(c, t + 5, .78); const a = sin(t * 60) * (t % 1 < .5 ? 3 : 0); glow(c, 640, 400, 500, '90,200,255', .3);
  c.save(); c.translate(640 + a, 380 + 420 * (1 - outB(t * 1.6))); c.rotate(-.07); box(c, -122, -222, 244, 444, 34, '#05050f'); box(c, -111, -211, 222, 422, 26, '#16204a'); c.textAlign = 'center'; c.fillStyle = '#bfe9ff'; c.font = '20px "Trebuchet MS",sans-serif'; c.fillText('Llamada entrante', 0, -150); c.fillStyle = '#fff'; c.font = '700 30px "Trebuchet MS",sans-serif'; c.fillText('Insp. Vega', 0, 76);
  c.save(); c.beginPath(); c.arc(0, -36, 68, 0, TAU); c.fillStyle = '#39508a'; c.fill(); c.clip(); if (!phoneShot.p) { phoneShot.p = mk(400, 440); portrait(phoneShot.p.getContext('2d'), 'vega', 1, 0, 'serio'); } c.drawImage(phoneShot.p, -86, -124, 172, 189); c.restore(); for (const [x, col] of [[-52, '#ff4058'], [52, '#39d98a']]) { const p = 1 + .1 * sin(t * 8); ell(c, x, 148, 28 * p, 28 * p, col); } c.restore();
}
function titleShot(c, t) {
  c.fillStyle = '#04040d'; c.fillRect(0, 0, W, H); const p = clamp(t / 2.2), f = t > 2.3 ? 1 : .55 + .2 * sin(t * 40); glow(c, 640, 290, 620, '229,48,60', .3 * p);
  c.save(); c.translate(640, 270); const s = 1.6 + t * .025, w = 1 - .1 * Math.max(0, sin(t * 2.4)); c.scale(s * w, s); neon(c, mothPath, '229,48,60', f, ease(p), 4.5); c.restore();
  if (t > 2.3) { const k = outB((t - 2.3) * 2); c.save(); c.translate(640, 575); c.scale(lerp(1.5, 1, k), lerp(1.5, 1, k)); neonText(c, 'TITOCHAPE', 0, 0, '900 128px Impact,"Arial Narrow Bold",sans-serif', '75,227,255', clamp((t - 2.3) * 4)); c.restore(); } rain(c, t, 120, W, H, .16);
}
