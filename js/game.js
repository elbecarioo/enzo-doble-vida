/* ============ núcleo ============ */
const $ = s => document.querySelector(s), stage = $('#stage'), cv = $('#c'), X = cv.getContext('2d', { alpha: false });
const wait = ms => new Promise(r => setTimeout(r, ms));
const show = (e, v = true) => $(e).classList.toggle('hide', !v);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('enzo_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('enzo_' + k, JSON.stringify(v)); } catch { } } };
const OPT = Object.assign({ mus: .6, sfx: .8, speed: 45, chat: true, fx: true, help: true }, store.get('opt', {}));
const fresh = () => ({ brief: 0, power: 0, inst: 50, clues: [], seen: [], talked: [], x: 700, y: 1290 });
let S = fresh();
const G = { mode: 'splash', t: 0, mt: 0, mx: 0, my: 0, px: 0, cine: null, busy: false, paused: false };
const P = { x: 700, y: 1290, dir: 'u', a: -1.57, ph: 0, mv: false, path: null, goal: null, uv: false, step: 0 };
const cam = { x: 700, y: 1200, z: 1.25, tz: 1.25, f: null, shake: 0 };
let RS = 1;
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(${-W * s / 2}px,${-H * s / 2}px) scale(${s})`;
  RS = clamp(s * devicePixelRatio, 1, 2.25); cv.width = W * RS; cv.height = H * RS;
}
fit();
const fade = async v => { $('#fade').style.opacity = v; await wait(340); };
const flash = () => { if (!OPT.fx) return; const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };

/* ============ logros y chat ============ */
const ACH = { uv: ['Luz negra', 'Revela tu primer rastro oculto'], gato: ['Testigo con bigotes', 'Acaricia al gato'], social: ['Cotilla oficial', 'Habla con todos los vecinos'], seis: ['Ojo clínico', 'Encuentra las cuatro pistas'], luz: ['Manitas', 'Devuelve la luz a la nave'], hilo: ['Hilo perfecto', 'Resuelve el tablón sin fallos'] };
const got = store.get('ach', []);
function achieve(k) { if (got.includes(k)) return; got.push(k); store.set('ach', got); const d = document.createElement('div'); d.innerHTML = `Logro conseguido<b>${ACH[k][0]}</b>`; $('#toasts').append(d); setTimeout(() => d.remove(), 4000); Snd.ok(); }
const COL = ['#ff7aa8', '#4be3ff', '#ffc46b', '#9dff9a', '#c9a4ff'];
function chat(txt, user, cls) {
  const i = Math.random() * CONFIG.usuarios.length | 0, p = document.createElement('p'), b = document.createElement('b');
  b.textContent = user || CONFIG.usuarios[i]; if (cls) p.className = cls; else b.style.color = COL[i % 5]; p.append(b, txt); $('#msgs').append(p); while ($('#msgs').children.length > 9) $('#msgs').firstChild.remove();
}
const react = (...a) => a.forEach((m, i) => setTimeout(() => chat(m), 500 + i * 900));
let chatT = 2, view = 1337;
function chatTick(dt) { if ((chatT -= dt) < 0) { chatT = 4 + Math.random() * 6; chat(CONFIG.frases[Math.random() * CONFIG.frases.length | 0]); view += Math.random() * 40 - 14 | 0; $('#view').textContent = view.toLocaleString('es'); } }

/* ============ diálogos ============ */
const D = { on: false, who: null, talk: false, mood: '', adv: null, full: null };
function say(who, text, mood = '') {
  return new Promise(res => {
    const th = who === 'mente', id = th ? 'enzo' : who, C = CAST[id]; show('#dlg'); const same = D.who === id && D.on; D.on = true; D.who = id; D.mood = mood;
    if (!same) { const p = $('#port'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
    $('#box').className = th ? 'think' : ''; const w = $('#who'); w.textContent = th ? C.n + ' (pensando)' : C.n; w.style.background = C.col; $('#opts').innerHTML = ''; $('#next').className = '';
    const box_ = $('#txt'); box_.innerHTML = ''; const list = []; let hl = false, word = null;
    for (const ch of text) { if (ch === '*') { hl = !hl; continue; } if (ch === ' ') { box_.append(' '); word = null; list.push([null, ' ']); continue; } if (!word) { word = document.createElement('span'); word.className = 'w'; box_.append(word); } const s = document.createElement('span'); s.textContent = ch; if (hl) s.className = 'hl'; s.style.display = 'none'; s.dataset.c = 1; word.append(s); list.push([s, ch]); }
    let i = 0, tm; D.talk = !th;
    const end = () => { clearTimeout(tm); list.forEach(q => q[0] && (q[0].style.display = '')); D.talk = false; $('#next').className = 'on'; D.adv = () => { D.adv = null; Snd.ui(); res(); }; };
    const go = () => { if (i >= list.length) return end(); const [s, ch] = list[i++]; if (s) { s.style.display = ''; if (/[\wáéíóúñ]/i.test(ch) && i % 2) Snd.voice(C.p * (th ? .8 : 1), ch); } const pa = (/[.!?…]/.test(ch) ? 190 : ch === ',' ? 90 : 0) * 45 / OPT.speed; D.talk = !th && !pa; tm = setTimeout(go, 1000 / OPT.speed + pa); };
    D.adv = end; OPT.speed > 200 ? end() : go();
  });
}
function choose(list) {
  return new Promise(res => { $('#next').className = ''; D.adv = null; const o = $('#opts'); o.innerHTML = ''; list.forEach((l, i) => { const b = document.createElement('button'); b.textContent = l[0]; b.style.animationDelay = i * .08 + 's'; b.onclick = e => { e.stopPropagation(); o.innerHTML = ''; Snd.ui(); if (l[1]) inst(l[1]); res(i); }; o.append(b); }); });
}
function endTalk() { D.on = false; D.who = null; D.adv = null; show('#dlg', false); }
$('#dlg').onclick = () => D.adv && D.adv();
function inst(v) { S.inst = clamp(S.inst + v, 0, 100); $('#meter i').style.width = S.inst + '%'; }
async function scene(f) { if (G.busy) return; G.busy = true; P.mv = false; P.path = P.goal = null; keys.clear(); cam.tz = 1.5; try { await f(); } finally { endTalk(); cam.tz = 1.25; cam.f = null; G.busy = false; save(); hud(); } }
const save = () => { S.x = P.x; S.y = P.y; store.set('save', S); };

/* ============ cinemáticas ============ */
function cine(shots) { return new Promise(res => { G.mode = 'cine'; stage.classList.add('cine'); show('#skip'); G.cine = { shots, i: -1, t: 0, cap: '', res }; nextShot(); }); }
function nextShot() { const C = G.cine; C.i++; C.t = 0; if (C.i >= C.shots.length) return endCine(); C.shots[C.i].on && C.shots[C.i].on(); }
function endCine() { const C = G.cine; if (!C) return; G.cine = null; $('#cap').textContent = ''; show('#skip', false); $('#fade').style.transition = 'none'; $('#fade').style.opacity = 1; void $('#fade').offsetWidth; $('#fade').style.transition = ''; stage.classList.remove('cine'); C.res(); }
$('#skip').onclick = endCine;
function drawCine(dt) {
  const C = G.cine; C.t += dt; const s = C.shots[C.i]; C.v = (C.v || 0) + dt; if (C.t === dt) C.v = dt; s.draw(X, C.v);
  const k = Math.min(C.t / .6, (s.d - C.t) / .6); if (k < 1) { X.fillStyle = `rgba(0,0,0,${1 - clamp(k)})`; X.fillRect(0, 0, W, H); }
  let c = ''; for (const q of s.cap || []) if (C.t >= q[0] && C.t < q[0] + (q[2] || 4)) c = q[1]; if (c !== C.cap) { C.cap = c; $('#cap').textContent = c; }
  if (C.t >= s.d) nextShot();
}
let intro;

/* ============ mundo ============ */
const WW = 2000, WH = 1450;
const CLUES = {
  tazas: { n: 'Dos tazas', x: 1570, y: 530, t: 'Dos cafés y uno *todavía humea*. Basilio, el vigilante, no estaba solo: preparó café para alguien de confianza.' },
  reloj: { n: 'Reloj parado', x: 1060, y: 700, t: 'Se paró a las *23:47*, justo cuando se cortó la luz de la calle. Y de mi directo.' },
  polilla: { n: 'Polilla de papel', x: 590, y: 590, t: 'Papel doblado con una precisión enfermiza. Está hecha con *mensajes impresos de mi chat*.' },
  huellas: { n: 'Huellas ocultas', x: 1010, y: 525, uv: 1, t: 'Polvo fluorescente. Van de la mesa al cuadro eléctrico y el pie izquierdo *se arrastra*. Quien vino cojea.' },
  mano: { n: 'Guante remendado', x: 1290, y: 800, uv: 1, t: 'La marca de un guante con *una costura en la palma*. Movió estas cajas para despejar el camino.' },
  mensaje: { n: 'Mensaje en la pared', x: 1420, y: 340, uv: 1, t: '*«La luz siempre atrae»*. Tinta invisible: solo lo leería alguien con una lámpara forense. Es decir, yo.' }
};
const found = id => S.clues.includes(id);
const props = [
  ['bench', 420, 480, 280, 70, 46], ['bench', 420, 690, 280, 70, 46], ['desk', 1480, 420, 200, 70, 44], ['crate', 1250, 700, 80, 60, 60], ['crate', 1336, 715, 62, 48, 44], ['crate', 1590, 780, 90, 70, 66],
  ['shelf', 205, 330, 62, 250, 96], ['tank', 900, 320, 38, 38, 74], ['tank', 944, 320, 38, 38, 66], ['oven', 1120, 310, 150, 66, 104], ['car', 520, 1140, 240, 90, 50], ['bin', 1560, 945, 120, 46, 50], ['stall', 1290, 1085, 190, 60, 60]
].map(a => ({ k: a[0], x: a[1], y: a[2], w: a[3], d: a[4], h: a[5] }));
const walls = [[0, 0, WW, 305], [0, 0, 200, 930], [1800, 0, 200, 930], [160, 900, 780, 34], [1080, 900, 760, 34], [0, 1400, WW, 50], [0, 900, 30, 550], [1970, 900, 30, 550]];
const npcs = [{ id: 'vega', x: 1140, y: 985, dir: 'd' }, { id: 'nico', x: 875, y: 990, dir: 'd' }, { id: 'carmen', x: 1385, y: 1190, dir: 'l' }];
const CAT = { x: 310, y: 820 };
const lamps = [[380, 1000], [1235, 1000], [1760, 1000]], palms = [];
const solid = (x, y) => { const r = 16; for (const w of walls) if (x > w[0] - r && x < w[0] + w[2] + r && y > w[1] - r && y < w[1] + w[3] + r) return true; for (const p of props) if (x > p.x - r && x < p.x + p.w + r && y > p.y - 8 && y < p.y + p.d + 12) return true; for (const n of npcs) if (Math.hypot(x - n.x, (y - n.y) * 1.4) < 30) return true; return !S.brief && y < 950 && x > 930 && x < 1090; };

const ground = mk(WW, WH); (() => {
  const c = ground.getContext('2d'), r = rng(5); c.fillStyle = '#12132c'; c.fillRect(0, 0, WW, WH);
  c.fillStyle = '#6a6685'; c.fillRect(200, 300, 1600, 600);
  for (let y = 300; y < 900; y += 60) for (let x = 200; x < 1800; x += 80) { const v = r() * 16; c.fillStyle = `rgb(${112 + v},${106 + v},${140 + v})`; c.fillRect(x + 1, y + 1, 78, 58); }
  for (let i = 0; i < 60; i++) { c.globalAlpha = .1 + r() * .14; ell(c, 220 + r() * 1560, 320 + r() * 560, 10 + r() * 50, 5 + r() * 22, r() < .5 ? '#2c2745' : '#a6a1c4'); } c.globalAlpha = 1;
  c.save(); c.translate(1580, 590); c.fillStyle = '#8c3658'; c.fillRect(-150, -42, 300, 130); c.strokeStyle = '#e0a15e'; c.lineWidth = 5; c.strokeRect(-138, -30, 276, 106); c.restore();
  c.strokeStyle = '#e8bd4f'; c.lineWidth = 6; c.setLineDash([24, 14]); c.strokeRect(380, 440, 360, 360); c.setLineDash([]);
  // pared trasera
  c.fillStyle = grad(c, 130, 305, '#3b3564', '#5b4d80'); c.fillRect(200, 130, 1600, 172); for (let y = 136, k = 0; y < 296; y += 16, k++) for (let x = 200 - k % 2 * 22; x < 1800; x += 44) { c.fillStyle = `rgba(255,220,255,${r() * .07})`; c.fillRect(Math.max(200, x), y, 41, 13); } c.fillStyle = '#272245'; c.fillRect(200, 290, 1600, 12);
  for (const [x, s] of [[1010, '24H'], [1690, 'SALIDA']]) { box(c, x, 170, 92, 46, 6, '#241f43'); c.font = '900 24px Impact,sans-serif'; c.fillStyle = '#8d84bd'; c.textAlign = 'center'; c.fillText(s, x + 46, 202); }
  // cuadro eléctrico
  box(c, 752, 178, 92, 108, 6, '#8d93b3'); box(c, 759, 185, 78, 94, 4, '#5c6286'); poly(c, [[798, 200], [784, 234], [796, 234], [790, 262], [814, 224], [800, 224]], '#ffd24a');
  // muros laterales
  c.fillStyle = '#25204a'; c.fillRect(160, 110, 40, 820); c.fillRect(1800, 110, 40, 820); c.fillRect(160, 110, 1680, 22);
  // acera y calle
  c.fillStyle = '#77718f'; c.fillRect(0, 934, WW, 126); for (let x = 0; x < WW; x += 64) for (let y = 934; y < 1060; y += 63) { const v = r() * 14; c.fillStyle = `rgb(${122 + v},${116 + v},${146 + v})`; c.fillRect(x + 1, y + 1, 62, 61); } c.fillStyle = '#b1a9c8'; c.fillRect(0, 1052, WW, 9);
  c.fillStyle = '#403d5b'; c.fillRect(0, 1061, WW, 400); for (let i = 0; i < 2600; i++) { c.fillStyle = r() < .5 ? '#ffffff0c' : '#00000022'; c.fillRect(r() * WW, 1061 + r() * 390, 3, 2); } c.fillStyle = '#d9d2ee'; for (let x = 20; x < WW; x += 150) c.fillRect(x, 1252, 84, 8); for (let i = 0; i < 7; i++) c.fillRect(940 + i * 24, 1072, 14, 150);
})();
const PUD = [[300, 1180, 100, 30], [880, 1330, 140, 36], [1180, 1280, 82, 22], [1640, 1200, 130, 34]];
const FEET = (() => { const pts = [[1500, 545], [1320, 615], [1150, 575], [1000, 520], [880, 440], [800, 345]], out = []; let k = 0; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = L / 30 | 0, an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++, k++) { const s = k % 2 ? 1 : -1; out.push([lerp(a[0], b[0], j / n) - sin(an) * s * 8, lerp(a[1], b[1], j / n) + cos(an) * s * 8, an, s]); } } return out; })();
function cuboid(c, p, top, front, side) { c.fillStyle = '#0005'; c.fillRect(p.x - 4, p.y + p.d - 3, p.w + 12, 9); box(c, p.x, p.y + p.d - p.h, p.w, p.h, [0, 0, 5, 5], front); box(c, p.x, p.y - p.h, p.w, p.d, 4, top); c.fillStyle = side || '#fff2'; c.fillRect(p.x, p.y + p.d - p.h, p.w, 3); }
function drawProp(c, p, t) {
  const { x, y, w, d, h } = p, f = y + d;
  if (p.k === 'bench') { cuboid(c, p, '#a8754d', '#6c4433'); const cs = ['75,227,255', '255,72,48', '255,196,107', '150,255,150']; for (let i = 0; i < 4; i++) { const X0 = x + 24 + i * 62, Y0 = y - h + 20 + i % 2 * 16; if (y < 600 && i === 2) continue; c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#dfe9ff99'; c.beginPath(); c.moveTo(X0, Y0); c.bezierCurveTo(X0 + 12, Y0 - 24, X0 + 26, Y0 + 24, X0 + 42, Y0); c.stroke(); if (S.power) neon(c, q => { q.moveTo(X0, Y0); q.bezierCurveTo(X0 + 12, Y0 - 24, X0 + 26, Y0 + 24, X0 + 42, Y0); }, cs[i], .9, 1, 4); } if (y < 600) paperMoth(c, x + 170, y - 24, .24, t, .6); }
  if (p.k === 'desk') { cuboid(c, p, '#8c5d4b', '#593a3c'); c.fillStyle = '#39274a'; c.fillRect(x + 16, f - 34, 60, 24); c.fillRect(x + 124, f - 34, 60, 24); box(c, x + 18, y - h - 26, 64, 44, 5, '#1c1c38'); box(c, x + 23, y - h - 21, 54, 32, 2, S.power ? '#4be3ff' : '#0c0c1d'); for (const [k, col] of [[96, '#4be3ff'], [124, '#ff3d81']]) { box(c, x + k, y - h + 20, 15, 17, 4, col); ell(c, x + k + 7.5, y - h + 20, 7.5, 3, '#4a2717'); } c.strokeStyle = '#fff5'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(x + 103 + sin(t * 3 + i * .7) * 3, y - h + 15 - i * 3.5); c.stroke(); box(c, x + 154, y - h + 16, 34, 26, 2, '#fff3d9'); }
  if (p.k === 'crate') { cuboid(c, p, '#b98b5a', '#8a6040'); c.strokeStyle = '#5f3f2d'; c.lineWidth = 4; c.strokeRect(x + 5, f - h + 5, w - 10, h - 10); c.beginPath(); c.moveTo(x + 6, f - h + 6); c.lineTo(x + w - 6, f - 6); c.stroke(); }
  if (p.k === 'shelf') { cuboid(c, p, '#57507f', '#3b3561'); for (let i = 0; i < 5; i++) { box(c, x + 9, y - h + 14 + i * 47, 42, 34, 5, ['#cf5b80', '#4fa3b8', '#d8a258', '#7d66b8', '#5aa27c'][i]); } }
  if (p.k === 'tank') { c.fillStyle = '#0005'; c.fillRect(x, f - 3, w + 5, 8); box(c, x, y - h + 14, w, h + d - 14, 14, x < 920 ? '#3f9aa8' : '#c3554f'); box(c, x + 6, y - h + 24, 6, h + d - 40, 3, '#fff5'); box(c, x + w / 2 - 6, y - h + 2, 12, 15, 3, '#c9cce0'); }
  if (p.k === 'oven') { cuboid(c, p, '#77718f', '#4a4565'); box(c, x + 24, f - 76, 102, 54, 12, '#17142b'); const q = S.power ? .9 : .28; glow(c, x + 75, f - 48, 60, '255,120,50', q * (.8 + .2 * sin(t * 6))); box(c, x + 58, y - h - 60, 34, 74, 4, '#5c5679'); }
  if (p.k === 'car') { c.fillStyle = '#0006'; ell(c, x + w / 2, f, w / 2 + 8, 16, '#0006'); for (const k of [48, 190]) { ell(c, x + k, f - 5, 20, 20, '#0a0a18'); ell(c, x + k, f - 5, 10, 10, '#8f93b5'); } box(c, x, y + 10, w, 66, [26, 30, 12, 12], '#e8ebf7'); box(c, x, y + 44, w, 18, 0, '#2d6fa8'); poly(c, [[x + 44, y + 14], [x + 70, y - 26], [x + 164, y - 26], [x + 196, y + 14]], '#cfd4ea'); poly(c, [[x + 56, y + 12], [x + 76, y - 18], [x + 114, y - 18], [x + 114, y + 12]], '#232a52'); poly(c, [[x + 122, y + 12], [x + 122, y - 18], [x + 158, y - 18], [x + 180, y + 12]], '#232a52'); c.font = '900 17px Impact,sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('POLICÍA', x + 120, y + 59); const b = sin(t * 7) > 0; box(c, x + 92, y - 36, 26, 11, 4, b ? '#ff4d63' : '#6b2034'); box(c, x + 120, y - 36, 26, 11, 4, b ? '#1f3f7a' : '#59a8ff'); }
  if (p.k === 'bin') { cuboid(c, p, '#3f8a70', '#2a5f50'); c.fillStyle = '#1d463b'; for (let i = 0; i < 5; i++) c.fillRect(x + 12 + i * 22, f - h + 12, 6, h - 22); }
  if (p.k === 'stall') { cuboid(c, p, '#d9a066', '#96492f'); for (let i = 0; i < 9; i++) { ell(c, x + 18 + i * 19, y - h + 22 + i % 2 * 16, 11, 9, ['#ffb13d', '#e8504f', '#8ed05a'][i % 3]); ell(c, x + 15 + i * 19, y - h + 19 + i % 2 * 16, 3, 2, '#fff8'); } c.fillStyle = '#4a2f3a'; c.fillRect(x + 3, y - h - 60, 6, 110); c.fillRect(x + w - 9, y - h - 60, 6, 110); for (let i = 0; i < 8; i++) { const a = sin(t * 2 + i) * 2; poly(c, [[x - 12 + i * 27, y - h - 60], [x + 15 + i * 27, y - h - 60], [x + 15 + i * 27, y - h - 98], [x - 12 + i * 27, y - h - 98]], i % 2 ? '#fff1da' : '#e0487c'); c.beginPath(); c.arc(x + 1.5 + i * 27, y - h - 60 + a * .3, 13.5, 0, Math.PI); c.fill(); } }
}
// rejilla para caminar con clic
function route(tx, ty) {
  const C = 32, GX = 63, GY = 46, sx = P.x / C | 0, sy = P.y / C | 0; let ex = clamp(tx / C | 0, 0, GX - 1), ey = clamp(ty / C | 0, 0, GY - 1); const free = (x, y) => !solid(x * C + 16, y * C + 16);
  if (!free(ex, ey)) { let b = 1e9, bx = ex, by = ey; for (let y = ey - 4; y <= ey + 4; y++) for (let x = ex - 4; x <= ex + 4; x++) if (x >= 0 && y >= 0 && x < GX && y < GY && free(x, y)) { const d = Math.hypot(x - ex, y - ey); if (d < b) { b = d; bx = x; by = y; } } ex = bx; ey = by; }
  const from = new Int32Array(GX * GY).fill(-1), s = sy * GX + sx, e = ey * GX + ex, q = [s]; from[s] = s;
  for (let h = 0; h < q.length; h++) { const n = q[h]; if (n === e) break; const x = n % GX, y = n / GX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X1 = x + a, Y1 = y + b, m = Y1 * GX + X1; if (X1 < 0 || Y1 < 0 || X1 >= GX || Y1 >= GY || from[m] >= 0 || !free(X1, Y1) || (a && b && (!free(x + a, y) || !free(x, y + b)))) continue; from[m] = n; q.push(m); } }
  if (from[e] < 0) return null; const out = []; for (let n = e; n !== s; n = from[n]) out.unshift([n % GX * C + 16, (n / GX | 0) * C + 16]); return out;
}

/* ---- interacciones ---- */
const acts = [
  ...npcs.map(n => ({ x: n.x, y: n.y, r: 88, l: 'Hablar con ' + CAST[n.id].n.split(' ').pop(), top: 100, on: () => TALK[n.id](), npc: n })),
  { x: CAT.x, y: CAT.y, r: 72, l: 'Acariciar', top: 55, on: pet },
  { x: 798, y: 330, r: 78, l: 'Cuadro eléctrico', top: 60, on: breaker, if: () => S.brief && !S.power },
  ...Object.entries(CLUES).map(([id, c]) => ({ x: c.x, y: c.y, r: 92, l: 'Examinar', top: 66, on: () => inspect(id), if: () => S.brief && !found(id) && (!c.uv || S.seen.includes(id)), clue: 1 }))
];
let near = null;
const once = k => S.talked.includes(k) ? false : (S.talked.push(k), true);
function social() { if (['vega', 'nico', 'carmen'].every(k => S.talked.includes(k))) achieve('social'); }
const TALK = {}; // diálogos en guion.js
function achieveless() { show('#bUv', true); hud(); }
function pet() { return scene(async () => { Snd.meow(); achieve('gato'); react('EL GATOOO', 'protege al gato o unfollow'); await say('mente', 'Se llama *Fusible*, según su collar. Lo ha visto todo y no piensa contarlo.'); }); }
function inspect(id) {
  return scene(async () => {
    const C = CLUES[id]; Snd.photo(); flash(); await panel(p => { p.innerHTML = `<div class="sheet clue"><canvas width="640" height="640"></canvas><div><h2>${C.n}</h2><p>${C.t.replace(/\*(.+?)\*/g, '<b style="color:#ffc46b">$1</b>')}</p><button class="go">Guardar pista</button></div></div>`; const c = p.querySelector('canvas').getContext('2d'); G.pd = t => { c.setTransform(3.2, 0, 0, 3.2, 0, 0); c.clearRect(0, 0, 200, 200); c.translate(100, 100); c.rotate(sin(t * 1.1) * .06); c.translate(-100, -100 + sin(t * 2) * 3); clueArt(c, id, t); }; });
    S.clues.push(id); inst(3); hud(); const n = S.clues.length;
    const R = { polilla: ['eso lo escribí YO ayer', 'vale, ahora sí tengo miedo'], mensaje: ['es LA FRASE', 'apaga el directo. es broma. no lo apagues'], tazas: ['el asesino toma café solo. psicópata', 'nadie ha dicho asesino, tranqui'], huellas: ['cojea!!! apuntadlo'], mano: ['ese guante lo ha cosido una abuela'], reloj: ['23:47, apuntadlo'] }[id]; react(...R);
    if (id === 'polilla') { await say('mente', 'Son mensajes de *anoche*. Quien la hizo estaba en mi directo.', 'susto'); setTimeout(() => chat('bonita, ¿verdad?', 'hugo777b', 'moth'), 3500); }
    if (n === 4) { achieve('seis'); await say('mente', 'Las cuatro. Y las huellas acaban en el *cuadro eléctrico*. Quiere que encienda la luz.', 'serio'); goal('Repara el cuadro eléctrico del fondo'); }
  });
}
function panel(build) { return new Promise(res => { const p = $('#panel'); show('#panel'); const done = () => { G.pd = null; show('#panel', false); p.innerHTML = ''; res(); }; build(p, done); const g = p.querySelector('.go'); if (g) { g.onclick = () => { Snd.ui(); done(); }; g.focus({ preventScroll: true }); } }); }

/* ---- puzle: circuito ---- */
function breaker() {
  return scene(async () => {
    if (S.clues.length < 4) return say('mente', `Muerto. Antes de tocar nada quiero *todas las pistas*. Llevo ${S.clues.length} de 4.`);
    await say('mente', 'Han girado los empalmes a propósito. Es un *puzle*. Para mí.', 'duda'); endTalk(); await circuit(); P.uv = false; $('#bUv').classList.remove('on'); Snd.spark(); flash(); achieve('luz');
    stage.classList.add('cine'); show('#hud', false); cam.f = { x: 540, y: 330 }; cam.tz = 1.5; Snd.mode = 'off'; await wait(1500);
    for (const v of [1, 0, 1, 0]) { S.power = v; Snd.spark(); await wait(OPT.fx ? 150 + Math.random() * 160 : 300); } S.power = 1; S.pt = G.t; Snd.hit(); flash(); cam.shake = OPT.fx ? 1 : 0; react('QUÉ', 'QUÉ ES ESO', 'por qué pone esa cara'); await wait(3400); Snd.mode = 'tense';
    stage.classList.remove('cine'); show('#hud'); await say('mente', 'Mi símbolo. El de mis notas. *De cuatro metros*.', 'susto'); await say('mente', 'No es una escena del crimen. Es una *amenaza*. Y va dirigida a mí.', 'serio'); goal('Cuéntaselo a la inspectora Vega');
  });
}
function circuit() {
  return panel((p, done) => {
    p.innerHTML = '<div class="sheet"><h2>Cuadro eléctrico</h2><p style="margin-bottom:16px">Gira las piezas para llevar la corriente de izquierda a derecha.</p><canvas width="780" height="570" style="width:520px;height:380px;cursor:pointer;display:block;margin:auto"></canvas><button class="go alt">Ayuda: colocar una pieza</button></div>';
    const C = p.querySelector('canvas'), c = C.getContext('2d'), NX = 4, NY = 3, sol = [], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], g = [];
    for (let i = 0; i < NX * NY; i++) g.push({ m: [[0, 1], [0, 2], [0, 1, 2]][Math.random() * 3 | 0], r: 0, a: 0, on: 0 });
    let y = Math.random() * NY | 0; const y0 = y; let ins = 3;
    for (let x = 0; x < NX; x++) { const ty = Math.random() * NY | 0; while (y !== ty) { const d = ty > y ? 2 : 0; g[y * NX + x].m = [ins, d]; sol.push(y * NX + x); ins = (d + 2) % 4; y += DY[d]; } g[y * NX + x].m = [ins, 1]; sol.push(y * NX + x); ins = 3; } const y1 = y;
    const open = (q, d) => q.m.some(m => (m + q.r) % 4 === d); let won = false;
    const flow = () => { g.forEach(q => q.on = 0); const q = []; if (open(g[y0 * NX], 3)) { g[y0 * NX].on = 1; q.push(y0 * NX); } while (q.length) { const n = q.pop(), x = n % NX, yy = n / NX | 0; for (let d = 0; d < 4; d++) { const a = x + DX[d], b = yy + DY[d], m = b * NX + a; if (a < 0 || b < 0 || a >= NX || b >= NY || g[m].on || !open(g[n], d) || !open(g[m], (d + 2) % 4)) continue; g[m].on = 1; q.push(m); } } const e = g[y1 * NX + NX - 1]; return e.on && open(e, 1); };
    do g.forEach(q => q.a = q.r = Math.random() * 4 | 0); while (flow());
    const win = () => { if (flow()) { won = true; Snd.ok(); setTimeout(done, 1100); } }; setTimeout(() => p.querySelector('.go').onclick = () => { if (won) return; const bad = sol.find(i => { const q = g[i], st = abs(q.m[0] - q.m[1]) === 2; return st ? q.r % 2 : q.r % 4; }); if (bad === undefined) return; const q = g[bad], st = abs(q.m[0] - q.m[1]) === 2; while (st ? q.r % 2 : q.r % 4) q.r++; Snd.spark(); win(); });
    C.onpointerdown = e => { if (won) return; const r = C.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520 - 60, yy = (e.clientY - r.top) / r.height * 380 - 40, a = x / 100 | 0, b = yy / 100 | 0; if (x < 0 || yy < 0 || a >= NX || b >= NY) return; g[b * NX + a].r++; Snd.tone(240 + Math.random() * 60, .07, { type: 'square', lp: 1400, v: .06 }); win(); };
    G.circuit = { g, flow, win() { won = true; done(); } };
    G.pd = t => {
      c.setTransform(1.5, 0, 0, 1.5, 0, 0); box(c, 0, 0, 520, 380, 14, '#080920'); const N = (x, y, on) => { glow(c, x, y, 44, on ? '255,196,107' : '90,100,170', .6); ell(c, x, y, 13, 13, on ? '#ffc46b' : '#5a64aa'); }; N(32, 90 + y0 * 100, 1); N(488, 90 + y1 * 100, won);
      g.forEach((q, i) => { q.a = lerp(q.a, q.r, .25); const x = 60 + i % NX * 100, yy = 40 + (i / NX | 0) * 100; box(c, x + 3, yy + 3, 94, 94, 12, q.on ? '#2a2458' : '#171938'); c.save(); c.translate(x + 50, yy + 50); c.rotate(q.a * Math.PI / 2); const pth = k => { for (const m of q.m) { k.moveTo(0, 0); k.lineTo(DX[m] * 46, DY[m] * 46); } }; if (q.on) neon(c, pth, '255,196,107', .8 + .2 * sin(t * 9 + i), 1, 8); else { c.lineCap = 'round'; c.lineWidth = 12; c.strokeStyle = '#555d94'; c.beginPath(); pth(c); c.stroke(); } c.restore(); });
    };
  });
}

/* ---- tablón de hilo rojo ---- */
function board() {
  return panel((p, done) => {
    const pos = { polilla: [170, 60, -4], mensaje: [740, 50, 3], reloj: [200, 300, 3], mano: [730, 300, -3] };
    const Q = [['¿Qué prueba que alguien ha preparado esta escena?', ['reloj', 'mano'], 'A las 23:47 cortaron la luz y dejaron mi guante.'], ['¿Qué demuestra que todo iba dirigido a mí?', ['polilla', 'mensaje'], 'Conoce mi símbolo y mi frase. Conoce mi tercera vida.']];
    p.innerHTML = '<div id="board"><svg></svg><div id="q"></div></div>'; const B = p.querySelector('#board'), q = p.querySelector('#q'); let n = 0, sel = [], bad = 0, lock = false; const cs = [];
    const ask = () => q.innerHTML = `${Q[n][0]}<small>Elige dos pruebas para unirlas con el hilo (${n + 1} de 2)</small>`; ask();
    for (const id in pos) {
      const b = document.createElement('button'), [x, y, r] = pos[id]; b.style.cssText = `left:${x}px;top:${y}px;transform:rotate(${r}deg)`; b.innerHTML = `<canvas width="312" height="268"></canvas>${CLUES[id].n}`; B.append(b); cs.push([b.firstChild.getContext('2d'), id]); b.dataset.id = id;
      b.onclick = async () => {
        if (lock || b.classList.contains('used')) return; Snd.ui(); if (sel.includes(b)) { sel = []; b.classList.remove('sel'); return; } sel.push(b); b.classList.add('sel'); if (sel.length < 2) return; lock = true;
        if (sel.every(s => Q[n][1].includes(s.dataset.id))) { const [a, d] = sel.map(s => pos[s.dataset.id]), path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('pathLength', 1); path.setAttribute('d', `M${a[0] + 88} ${a[1]}Q${(a[0] + d[0]) / 2 + 88} ${(a[1] + d[1]) / 2 + 60} ${d[0] + 88} ${d[1]}`); B.querySelector('svg').append(path); Snd.ok(); inst(4); sel.forEach(s => (s.classList.remove('sel'), s.classList.add('used'))); q.textContent = Q[n][2]; react(['claroooo', 'BIG BRAIN', 'me explota la cabeza'][n]); await wait(1900); if (++n === 2) { if (!bad) achieve('hilo'); return done(); } ask(); }
        else { bad++; Snd.bad(); inst(-5); B.classList.add('shake'); react('por ahí no es jefe'); await wait(500); B.classList.remove('shake'); sel.forEach(s => s.classList.remove('sel')); } sel = []; lock = false;
      };
    }
    G.board = Q; G.pd = t => cs.forEach(([c, id]) => { c.setTransform(1.34, 0, 0, 1.34, 22, 0); c.clearRect(-20, 0, 260, 200); clueArt(c, id, t); });
  });
}
let ending;

/* ============ HUD y entrada ============ */
function hud() { inst(0); $('#count').innerHTML = Object.keys(CLUES).map((_, i) => `<i class="${i < S.clues.length ? 'on' : ''}"></i>`).join(''); show('#bUv', !!S.brief); }
function goal(s) { const o = $('#obj'); o.querySelector('b').textContent = s; o.classList.remove('new'); void o.offsetWidth; o.classList.add('new'); S.goal = s; }
const keys = new Set(), MAP = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' };
const canPlay = () => (G.mode === 'play' || G.mode === 'scene') && !G.busy && !G.paused;
function uv() { if (!canPlay() || (G.mode === 'scene' ? !Sc.d.uv : !S.brief)) return; P.uv = !P.uv; Snd.uv(P.uv); $('#bUv').classList.toggle('on', P.uv); }
function act() { if (canPlay() && near) { const n = near; const dx = n.x - P.x, dy = n.y - P.y; P.dir = abs(dx) > abs(dy) ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'; n.on(); } }
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (MAP[k] && (canPlay() || G.mode === 'mini')) { keys.add(MAP[k]); P.path = P.goal = null; aimT = 0; e.preventDefault(); }
  if (k === 'escape') { if (G.cine) endCine(); else if (G.paused) unpause(); else if (canPlay()) pause(); return; }
  if (e.repeat || G.paused) return;
  const ok = k === ' ' || k === 'enter' || k === 'e', op = $('#opts').children; if (D.on) { if (op.length) { if (op[+k - 1]) op[+k - 1].click(); } else if (ok && D.adv) { e.preventDefault(); D.adv(); } return; }
  if (canPlay()) { if (ok) { e.preventDefault(); act(); } if (k === 'f') uv(); }
});
addEventListener('keyup', e => keys.delete(MAP[e.key.toLowerCase()])); addEventListener('blur', () => keys.clear());
let aimT = 0; const toStage = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
addEventListener('pointermove', e => { [G.mx, G.my] = toStage(e); if (e.pointerType === 'mouse') aimT = 3; });
const toWorld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.y];
cv.addEventListener('pointerdown', e => {
  if (!canPlay() || G.mode !== 'play') return; const [x, y] = toWorld(...toStage(e)); let t = null; for (const a of acts) if ((!a.if || a.if()) && Math.hypot(x - a.x, y - (a.y - a.top * .4)) < 58) t = a;
  if (t && t === near) return act(); P.path = route(t ? t.x : x, t ? t.y + (t.npc ? 40 : 0) : y); P.goal = t;
});
$('#bUv').onclick = e => { e.currentTarget.blur(); uv(); }; $('#bAct').onclick = e => { e.currentTarget.blur(); act(); }; $('#bPause').onclick = e => { e.currentTarget.blur(); if (canPlay()) pause(); };

function sheet(html) { const p = $('#panel'); p.innerHTML = `<div class="sheet">${html}</div>`; show('#panel'); p.classList.remove('mag'); if (G.mode === 'menu') Menu.page(); p.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { Snd.ui(); b.dataset.x === 'menu' ? (save(), location.reload()) : unpause(); }); }
function pause() { G.paused = true; keys.clear(); settings(true); }
function unpause() { G.paused = false; show('#panel', false); }
function settings(game) {
  sheet(`<h2>${game ? 'Pausa' : 'Ajustes'}</h2><div class="row"><label for="s1">Música</label><input id="s1" type="range" min="0" max="1" step=".05" value="${OPT.mus}"></div><div class="row"><label for="s2">Efectos y voces</label><input id="s2" type="range" min="0" max="1" step=".05" value="${OPT.sfx}"></div><div class="row"><label for="s3">Velocidad del texto</label><input id="s3" type="range" min="18" max="80" value="${OPT.speed}"></div><div class="row"><label for="s4">Mostrar chat</label><input id="s4" type="checkbox" ${OPT.chat ? 'checked' : ''}></div><div class="row"><label for="s5">Destellos y temblores</label><input id="s5" type="checkbox" ${OPT.fx ? 'checked' : ''}></div><div class="row"><label for="s6">Guías y flecha</label><input id="s6" type="checkbox" ${OPT.help ? 'checked' : ''}></div><button class="go" data-x="ok">${game ? 'Seguir jugando' : 'Volver'}</button>${game ? '<button class="go alt" data-x="menu">Guardar y salir al menú</button>' : ''}`);
  const up = () => { OPT.mus = +$('#s1').value; OPT.sfx = +$('#s2').value; OPT.speed = +$('#s3').value; OPT.chat = $('#s4').checked; OPT.fx = $('#s5').checked; if ($('#s6').checked && !OPT.help) Object.keys(localStorage).filter(k => k.startsWith('enzo_g_')).forEach(k => localStorage.removeItem(k)); OPT.help = $('#s6').checked; store.set('opt', OPT); Snd.vol(OPT.mus, OPT.sfx); show('#chat', OPT.chat && G.mode !== 'menu'); }; $('#panel').querySelectorAll('input').forEach(i => i.oninput = up);
}

/* ============ bucle del mundo ============ */
function update(dt) {
  let dx = 0, dy = 0; if (canPlay()) {
    dx = keys.has('r') - keys.has('l'); dy = keys.has('d') - keys.has('u');
    if (!dx && !dy && P.path) { const n = P.path[0]; if (!n) P.path = null; else { dx = n[0] - P.x; dy = n[1] - P.y; if (Math.hypot(dx, dy) < 7) { P.path.shift(); if (!P.path.length) P.path = null; } } }
    const l = Math.hypot(dx, dy); if (l) { dx /= l; dy /= l; const v = 320 * dt; let m = false; if (!solid(P.x + dx * v, P.y)) { P.x += dx * v; m = true; } if (!solid(P.x, P.y + dy * v)) { P.y += dy * v; m = true; } if (!m) P.path = null; P.dir = abs(dx) > abs(dy) ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'; P.mv = m; P.ph += dt * 11; if ((P.ph / Math.PI | 0) !== P.step) { P.step = P.ph / Math.PI | 0; Snd.step_(P.y > 934); } } else P.mv = false;
    chatTick(dt);
  }
  aimT -= dt; let ta = { u: -1.57, d: 1.57, l: 3.14, r: 0 }[P.dir]; if (aimT > 0) { const [wx, wy] = toWorld(G.mx, G.my); ta = Math.atan2(wy - P.y + 30, wx - P.x); } let da = ((ta - P.a + Math.PI) % TAU + TAU) % TAU - Math.PI; P.a += da * Math.min(1, dt * 9);
  near = null; let b = 1e9; if (canPlay()) for (const a of acts) { if (a.if && !a.if()) continue; const d = Math.hypot(a.x - P.x, a.y - P.y); if (d < a.r && d < b) { b = d; near = a; } }
  if (P.goal && near === P.goal) { P.path = null; act(); }
  const l = near && canPlay() ? near.l : '', B = $('#bAct'); if (B.dataset.l !== l) { B.dataset.l = l; B.innerHTML = l + ' <kbd>E</kbd>'; B.classList.toggle('hide', !l); }
  if (P.uv) for (const id in CLUES) { const C = CLUES[id]; if (!C.uv || S.seen.includes(id)) continue; const pts = id === 'huellas' ? FEET.filter((_, i) => i % 4 === 0) : [[C.x, id === 'mensaje' ? 225 : 735]]; if (pts.some(([x, y]) => { const d = Math.hypot(x - P.x, y - P.y + 30), a = Math.atan2(y - P.y + 30, x - P.x); return d < 290 && cos(a - P.a) > .87; })) { C.k = (C.k || 0) + dt; if (C.k > .55) { S.seen.push(id); Snd.ok(); achieve('uv'); react('AHÍ AHÍ AHÍ', 'lo he visto yo antes'); } } }
  const f = cam.f || (D.on && near ? near : null) || { x: P.x + cos(P.a) * 36, y: P.y - 30 + sin(P.a) * 24 }; cam.z = lerp(cam.z, cam.tz, 1 - Math.exp(-dt * 3)); const k = 1 - Math.exp(-dt * 4), hw = W / 2 / cam.z, hh = H / 2 / cam.z; cam.x = lerp(cam.x, clamp(f.x, hw, WW - hw), k); cam.y = lerp(cam.y, clamp(f.y + (D.on ? 90 : 0), hh, WH - hh), k); cam.shake = Math.max(0, cam.shake - dt);
  Snd.rain(P.y < 900 ? .4 : 1, P.y < 900 ? 520 : 2400);
}
const LM = mk(W / 4, H / 4), L = LM.getContext('2d'), UM = mk(W / 2, H / 2), U = UM.getContext('2d');
const view_ = (c, s) => { const q = cam.shake * 9; c.setTransform(s * cam.z, 0, 0, s * cam.z, s * (W / 2 - cam.x * cam.z + sin(G.t * 70) * q), s * (H / 2 - cam.y * cam.z + cos(G.t * 63) * q)); };
function world(t) {
  const c = X; c.save(); view_(c, RS); c.drawImage(ground, 0, 0);
  for (const [x, y, a, b] of PUD) { ell(c, x, y, a, b, '#23264d'); c.save(); ell(c, x, y, a, b); c.clip(); glow(c, x + sin(t) * 12, y, a, x < 600 ? '90,150,255' : '255,72,48', .5); c.restore(); for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i * .37 + x) % 1, s = DROPS[(x + i * 31 + (t * 1.3 + i * .37 + x | 0)) % 300 | 0]; c.strokeStyle = `rgba(210,225,255,${.7 * (1 - q)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + (s[0] - .5) * a, y + (s[1] - .5) * b, q * 22, q * 9, 0, 0, TAU); c.stroke(); } }
  // polilla de neón en la pared
  c.save(); c.translate(540, 212); c.scale(.78, .7); c.lineWidth = 6; c.strokeStyle = '#a9a4cc88'; c.beginPath(); mothPath(c); c.stroke(); c.restore();
  const ents = props.map(p => [p.y + p.d, () => drawProp(c, p, t)]);
  npcs.forEach(n => ents.push([n.y, () => { const d = Math.hypot(P.x - n.x, P.y - n.y) < 170 ? (abs(P.x - n.x) > abs(P.y - n.y) ? P.x > n.x ? 'r' : 'l' : P.y > n.y ? 'd' : 'u') : n.dir; c.save(); c.translate(n.x, n.y); c.scale(1.12, 1.12); chibi(c, CAST[n.id], 0, 0, d, 0, false, t + n.x); if (n.id === 'carmen') { c.translate(8, -18); c.strokeStyle = '#3a2433'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -30); c.lineTo(20, -110); c.stroke(); c.beginPath(); c.arc(8, -100, 48, Math.PI, TAU); c.closePath(); c.fillStyle = '#ffc46b'; c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-28 + i * 24, -100, 12, Math.PI, TAU); c.fillStyle = i % 2 ? '#e0487c' : '#c9366a'; c.fill(); } } c.restore(); }]));
  ents.push([CAT.y, () => cat(c, CAT.x, CAT.y, t)], [P.y, () => { c.save(); c.translate(P.x, P.y); c.scale(1.12, 1.12); chibi(c, CAST.enzo, 0, 0, P.dir, P.ph, P.mv, t); c.restore(); }]);
  if (!found('reloj')) ents.push([690, () => { c.save(); c.translate(1060, 682); c.scale(.24, .17); c.translate(-100, -100); clueArt(c, 'reloj', t); c.restore(); }]);
  ents.push([934, () => { for (const [x, w] of [[160, 780], [1080, 760]]) { c.fillStyle = '#211c42'; c.fillRect(x, 862, w, 34); c.fillStyle = grad(c, 896, 934, '#5b4a80', '#3a3260'); c.fillRect(x, 896, w, 38); } if (!S.brief) for (const y of [880, 908]) { c.save(); c.translate(940, y + sin(t * 2 + y) * 2); box(c, 0, 0, 140, 11, 0, '#ffd24a'); c.fillStyle = '#1a1020'; for (let i = 0; i < 9; i++) poly(c, [[i * 16, 0], [i * 16 + 7, 0], [i * 16 + 2, 11], [i * 16 - 5, 11]], '#1a1020'); c.restore(); } }]);
  lamps.forEach(([x, y]) => ents.push([y, () => { ell(c, x, y, 12, 5, '#0006'); c.fillStyle = '#24213f'; c.fillRect(x - 4, y - 168, 8, 168); box(c, x - 20, y - 178, 40, 13, 6, '#24213f'); ell(c, x, y - 165, 14, 5, '#ffe6ad'); }]));
  palms.forEach(([x, y], i) => ents.push([y, () => { ell(c, x, y, 24, 8, '#0006'); c.strokeStyle = '#8a5f4d'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 4); c.quadraticCurveTo(x - 10, y - 70, x + 8, y - 132); c.stroke(); for (let j = 0; j < 8; j++) { c.save(); c.translate(x + 8, y - 132); c.rotate(j * TAU / 8 + sin(t * 1.5 + j + i) * .07); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(36, -22, 72, 12); c.quadraticCurveTo(34, 4, 0, 0); c.fillStyle = j % 2 ? '#2f8f75' : '#3fae86'; c.fill(); c.restore(); } }]));
  ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
  c.restore();
  // mapa de luces
  const inn = S.power ? [128, 108, 160] : [84, 80, 132]; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.fillStyle = '#4b5290'; L.fillRect(0, 0, W, H); view_(L, .25); L.fillStyle = `rgb(${inn})`; L.fillRect(160, 110, 1680, 790); L.fillStyle = '#15162e'; L.fillRect(-400, -400, 560, 1334); L.fillRect(1840, -400, 600, 1334); L.fillRect(-400, -400, 2800, 510); L.globalCompositeOperation = 'lighter';
  lamps.forEach(([x, y], i) => glow(L, x, y - 30, 330, '255,190,120', i === 2 && sin(t * 19) > .8 ? .3 : .95)); const b = sin(t * 7) > 0; glow(L, 640 + (b ? -40 : 40), 1110, 400, b ? '255,40,80' : '50,120,255', .6); glow(L, 1385, 1080, 230, '255,200,140', .7); glow(L, 1195, 400, 190, '255,120,50', S.power ? .7 : .4);
  glow(L, P.x, P.y - 34, 150, '190,190,255', .5); cone(L, P.x, P.y - 34, P.a, P.uv ? 350 : 400, P.uv ? .52 : .46, P.uv ? '130,60,255' : '255,236,200', P.uv ? 1 : .95); glow(L, 1580, 420, 160, '255,190,120', .35);
  if (S.power) { glow(L, 540, 260, 520, '255,72,48', .95); for (const x of [900, 1250, 1600]) glow(L, x, 420, 380, '255,225,190', .5); }
  for (const a of acts) if (a.clue && a.if()) glow(L, a.x, a.y - 20, 60, '255,210,140', .35 + .2 * sin(t * 3));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(LM, 0, 0, cv.width, cv.height); c.restore();
  // luces añadidas
  c.save(); view_(c, RS); c.globalCompositeOperation = 'lighter'; lamps.forEach(([x, y]) => glow(c, x, y - 165, 72, '255,200,130', .8)); glow(c, 640 + (b ? -28 : 28), 1106, 90, b ? '255,50,80' : '70,140,255', .9); cone(c, P.x, P.y - 34, P.a, 300, .3, P.uv ? '130,60,255' : '255,236,200', P.uv ? .28 : .13);
  if (S.power) { c.save(); c.translate(540, 212); c.scale(.78, .7); neon(c, mothPath, '255,72,48', sin(t * 27) > .97 ? .4 : 1, clamp((t - (S.pt || -9)) / 1.4), 5); c.restore(); glow(c, 540, 220, 300, '255,72,48', .25); }
  for (let i = 0; i < 46; i++) { const d = DROPS[i], x = 200 + (d[0] * 1600 + t * 9 * (d[2] + .3)) % 1600, y = 320 + (d[1] * 560 + sin(t * .5 + i) * 26); c.fillStyle = `rgba(255,230,210,${.1 + .22 * abs(sin(t + i))})`; c.fillRect(x, y, 2.2, 2.2); }
  lamps.forEach(([x, y], k) => { for (let i = 0; i < 4; i++) { const a = t * (2.2 + i * .5) + i * 2 + k; ell(c, x + cos(a) * (18 + i * 8), y - 158 + sin(a * 1.6) * 13, 2.6, 1.8 * abs(sin(t * 24 + i)) + .5, 'rgba(255,225,180,.85)'); } });
  for (const a of acts) if (a.clue && a.if()) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1, x = a.x + sin(i * 4 + t) * 18, y = a.y - 16 - q * 38, r = 5 * sin(q * Math.PI); poly(c, [[x, y - r * 1.8], [x + r * .4, y - r * .4], [x + r * 1.8, y], [x + r * .4, y + r * .4], [x, y + r * 1.8], [x - r * .4, y + r * .4], [x - r * 1.8, y], [x - r * .4, y - r * .4]], '#ffdf9c'); }
  c.restore();
  // rastros UV: solo existen dentro del cono de luz
  if (P.uv) {
    U.setTransform(1, 0, 0, 1, 0, 0); U.globalCompositeOperation = 'source-over'; U.clearRect(0, 0, W, H); view_(U, .5); U.fillStyle = '#6effbe';
    FEET.forEach(([x, y, a, s]) => { U.save(); U.translate(x, y); U.rotate(a); if (s > 0) { U.globalAlpha = .35; U.fillRect(-26, -3, 26, 6); U.globalAlpha = 1; } ell(U, 4, 0, 8, 4.6, '#6effbe'); ell(U, -8, 0, 4.4, 4, '#6effbe'); U.restore(); });
    U.save(); U.translate(1267, 706); U.scale(.24, .24); clueArt(U, 'mano', t); U.restore(); U.save(); U.translate(1420, 212); U.rotate(-.03); neonText(U, 'LA LUZ', 0, -16, 'italic 700 40px Georgia', '110,255,190', 1); neonText(U, 'SIEMPRE ATRAE', 0, 32, 'italic 700 40px Georgia', '110,255,190', 1); U.restore();
    for (let i = 0; i < 26; i++) { const d = DROPS[i + 60]; ell(U, 240 + d[0] * 1520, 340 + d[1] * 530, 2 + d[2] * 5, 1.5 + d[2] * 3, '#8a6cff88'); }
    U.globalCompositeOperation = 'destination-in'; U.beginPath(); const g = U.createRadialGradient(P.x, P.y - 34, 20, P.x, P.y - 34, 350); g.addColorStop(0, '#fff'); g.addColorStop(.7, '#fffd'); g.addColorStop(1, '#fff0'); U.fillStyle = g; U.moveTo(P.x, P.y - 34); U.arc(P.x, P.y - 34, 350, P.a - .5, P.a + .5); U.fill();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.drawImage(UM, 0, 0, cv.width, cv.height); c.restore();
  }
  // lluvia solo fuera de la nave
  const ry = (930 - cam.y) * cam.z + H / 2; if (ry < H) { c.save(); c.beginPath(); c.rect(0, ry, W, H); c.clip(); rain(c, t, 260, W, H, .42); c.restore(); }
  if (near && canPlay()) { const x = (near.x - cam.x) * cam.z + W / 2, y = (near.y - near.top - 26 - cam.y) * cam.z + H / 2 + sin(t * 4) * 5; ell(c, x, y, 21, 21, '#fff6e6'); poly(c, [[x - 8, y + 17], [x + 8, y + 17], [x, y + 31]], '#fff6e6'); c.font = '900 23px "Trebuchet MS",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#d31260'; c.fillText(near.npc ? '…' : near.clue ? '?' : '!', x, y + 8); }
}
let frame; // bucle en rendimiento.js

/* ============ flujo ============ */
async function play(isNew) {
  Object.assign(P, { x: S.x, y: S.y, path: null, uv: false }); cam.x = S.x; cam.y = S.y - 60; cam.z = isNew ? 1.9 : 1.25; G.mode = 'play'; Snd.mode = S.power ? 'tense' : 'calm'; hud(); goal(S.goal || 'Habla con la inspectora Vega'); show('#hud'); show('#chat', OPT.chat); $('#view').textContent = view.toLocaleString('es');
  if (isNew) { G.busy = true; const k = $('#card'); k.innerHTML = '<small>Capítulo 1</small><b>LA ESCENA</b>'; k.classList.add('go'); await wait(300); await fade(0); await wait(1300); k.classList.remove('go'); G.busy = false; await guiaInicio(); scene(async () => { await say('mente', 'Nave 47 del polígono. Fabricaban rótulos. Hoy fabrican *preguntas*.'); await say('mente', 'Vega está junto a la puerta. Muévete con *WASD*, las *flechas* o haciendo *clic*.'); }); } else await fade(0);
}
function boot() { G.mode = 'menu'; $('#ded').textContent = `Un regalo para ${CONFIG.canal}`; const sv = store.get('save'); show('[data-a=cont]', !!sv && !sv.done); show('#menu'); Menu.open(); fade(0); }
// el navegador solo permite sonido tras el primer clic o tecla
const wake = () => { if (Snd.ctx) return; Snd.init(OPT.mus, OPT.sfx); if (G.mode === 'menu') { Snd.mode = 'menu'; Snd.rain(.5); } };
['pointerdown', 'keydown'].forEach(e => addEventListener(e, wake, true));
$('#menu').onclick = async e => {
  const bt = e.target.closest('[data-a]'), a = bt && bt.dataset.a; if (!a || G.lock) return; Snd.ok(); if (a === 'cont' || a === 'new') { G.lock = true; await Perf.listo(); G.lock = false; } if (a === 'cont' || a === 'new') Menu.wipe(); else { G.lock = true; await Menu.wipe(); G.lock = false; }
  if (a === 'cap') Menu.chapters();
  if (a === 'new') { G.lock = true; await fade(1); show('#menu', false); S = fresh(); $('#fade').style.opacity = 0; await cine(intro()); Snd.rain(1); save(); play(true); }
  if (a === 'cont') { G.lock = true; await fade(1); show('#menu', false); S = Object.assign(fresh(), store.get('save')); S.pt = -9; S.ch > 1 ? chapter(S.ch) : play(false); }
  if (a === 'set') settings(false);
  if (a === 'ach') sheet(`<h2>Logros (${got.length} de ${Object.keys(ACH).length})</h2><div class="ach">${Object.entries(ACH).map(([k, v]) => `<div class="${got.includes(k) ? 'on' : ''}"><b>${v[0]}</b><span>${v[1]}</span></div>`).join('')}</div><button class="go" data-x="ok">Volver</button>`);
  if (a === 'cred') sheet(`<h2>Créditos</h2><p>Hecho con cariño para ${CONFIG.canal}.<br>Una historia de ficción sobre Rivas, la lluvia y la gente que se queda hasta el final del directo.</p><button class="go" data-x="ok">Volver</button>`);
};
