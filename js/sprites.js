/* Da vida a las ilustraciones: Titochape por piezas, contorno de cómic para vecinos y planos con cámara. */
Object.assign(CAST, {
  carmen: Object.assign(CAST.carmen, {}),
  julian: { n: 'Don Julián', col: '#7a5a2e', p: 150, skin: '#e5ab86', sh: '#b97a58', hair: '#cfc8bf', hl: '#fff', style: 'calvo', coat: '#5d6b4a', cd: '#414c33', shirt: '#e9dfc8', eye: '#4a5a3a', mus: 1, old: 1 },
  ines: { n: 'Inés', col: '#b0366f', p: 310, skin: '#f3c6a4', sh: '#cf9472', hair: '#7a2f6b', hairB: '#4f1c47', hl: '#c75fb0', style: 'bob', coat: '#25806f', cd: '#175a4e', shirt: '#ffe9a8', eye: '#3c6a8a' },
  bruno: { n: 'Bruno', col: '#c25a1c', p: 200, skin: '#8f5a3c', sh: '#673c27', hair: '#1d1418', hl: '#4a353c', style: 'cap', capA: '#e0722a', capB: '#a84a12', coat: '#e0722a', cd: '#a84a12', shirt: '#2a2a3a', eye: '#3a2418' },
  basilio: { n: 'Basilio', col: '#3c5674', p: 140, skin: '#eab592', sh: '#c08062', hair: '#b9b4b0', hl: '#fff', style: 'cap', capA: '#2c3d58', capB: '#1a2740', coat: '#2c3d58', cd: '#1a2740', shirt: '#cfdcec', eye: '#4a6a8a', mus: 1, old: 1 },
  hugo: { n: '???', col: '#a3122a', p: 120, skin: '#e8b08a', sh: '#b97c5a', hair: '#2a1a1c', hl: '#553', style: 'cap', capA: '#1c1c26', capB: '#e0283c', coat: '#191922', cd: '#0f0f16', shirt: '#e0283c', eye: '#444', glas: 1, mask: 1 }
});

let _osc; function oscuro(im) { if (!_osc) { _osc = mk(im.width, im.height); const k = _osc.getContext('2d'); k.drawImage(im, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(0,0,0,.42)'; k.fillRect(0, 0, im.width, im.height); } return _osc; }
/* ---- Titochape andando: torso y piernas por separado ---- */
function enzoSprite(c, x, y, h, dir, ph, mv, t) {
  const im = IMG[{ u: 'e_espalda', d: 'e_frente', l: 'e_lado', r: 'e_lado' }[dir]]; if (!im) return;
  const s = h / im.height, w = im.width * s, side = dir === 'l' || dir === 'r', hip = .79, br = mv ? 0 : sin(t * 2.1) * .008, bob = mv ? -abs(sin(ph)) * h * .028 : 0;
  c.save(); c.translate(x, y); ell(c, 0, 0, w * .36, h * .035, '#0007'); if (dir === 'r') c.scale(-1, 1);
  const leg = (sx, sw, dx, dy, rot, im2 = im) => { c.save(); c.translate(dx, -h * (1 - hip) + dy); c.rotate(rot); c.drawImage(im2, sx * im.width, (hip - .02) * im.height, sw * im.width, (1.02 - hip) * im.height, (sx - .5) * w, -h * .02, sw * w, h * (1.02 - hip)); c.restore(); };
  if (!mv) leg(0, 1, 0, 0, 0); else if (side) { leg(0, 1, 0, bob * .4, -sin(ph) * .42, oscuro(im)); leg(0, 1, 0, bob * .4, sin(ph) * .42); } else for (const k of [0, 1]) leg(k * .5, .5, 0, -Math.max(0, sin(ph + k * Math.PI)) * h * .05, 0);
  c.translate(0, -h * (1 - hip) + bob); c.rotate(mv ? (side ? -.035 : 0) + sin(ph) * .022 : sin(t * 1.1) * .006); c.scale(1 - br * .5, 1 + br);
  c.drawImage(im, 0, 0, im.width, hip * im.height, -w / 2, -hip * h, w, hip * h); if (P.smile && dir === 'd') { const mx = -3 * s, my = (311 - 669 * hip) * s; ell(c, mx, my, 34 * s, 11 * s, '#e9a56e'); c.beginPath(); c.arc(mx, my - 9 * s, 25 * s, .25, Math.PI - .25); c.closePath(); c.fillStyle = '#fff8ea'; c.fill(); c.lineWidth = 5 * s; c.strokeStyle = '#0c0a10'; c.stroke(); } c.restore();
}
/* ---- vecinos con contorno negro, a juego con las ilustraciones ---- */
const _chibi = chibi, OA = mk(460, 560), OB = mk(460, 560);
chibi = (c, S, x, y, dir, ph, mv, t) => S === CAST.enzo ? enzoSprite(c, x, y, 118, dir, ph, mv, t) : chibiOut(c, S, x, y, 1.16, dir, ph, mv, t);
function chibiOut(c, S, x, y, sc, dir, ph, mv, t) {
  const q = Math.min(4, Math.max(1.6, sc * RS * 1.2)), a = OA.getContext('2d'), b = OB.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, 460, 560); a.setTransform(q, 0, 0, q, 230, 540); _chibi(a, S, 0, 0, dir, ph, mv, t);
  b.globalCompositeOperation = 'copy'; b.drawImage(OA, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#0c0a10'; b.fillRect(0, 0, 460, 560);
  c.save(); c.translate(x, y); c.scale(sc / q, sc / q); ell(c, 0, 0, 20 * q, 7 * q, '#0006'); for (let i = 0; i < 8; i++) c.drawImage(OB, -230 + cos(i * .785) * q * 1.5, -540 + sin(i * .785) * q * 1.5); c.drawImage(OA, -230, -540); c.restore();
}
/* ---- retratos ---- */
const _portrait = portrait, PA = mk(800, 880), PB = mk(800, 880), FACE = { '': 'c_normal', serio: 'c_serio', duda: 'c_duda', susto: 'c_susto' };
portrait = (c, id, t, talk, mood) => {
  c.clearRect(0, 0, 400, 440); const mo = talk ? abs(sin(t * 12.5)) * (.55 + .45 * sin(t * 5.1)) : 0;
  if (id === 'enzo') {
    const im = IMG[FACE[mood || '']] || IMG.c_normal; if (!im) return; const h = im.height * 400 / im.width, o = 440 - h;
    c.save(); c.translate(200, 440); c.rotate(talk ? sin(t * 3.1) * .012 : sin(t * .9) * .006); c.scale(1 + mo * .004, 1 + sin(t * 1.9) * .006 + mo * .01); c.translate(-200, -440); c.drawImage(im, 0, o, 400, h);
    const M = { '': [206, 262, 0], serio: [206, 263, 0], duda: [222, 238, -.22] }[mood || ''];
    if (M && mo > .18) { c.save(); c.translate(M[0], M[1] + o); c.rotate(M[2]); ell(c, 0, 0, 33, 9, '#eca873'); c.beginPath(); c.ellipse(0, 3, 15 + mo * 6, 4 + mo * 11, 0, 0, TAU); c.fillStyle = '#4a1016'; c.fill(); c.save(); c.clip(); ell(c, 0, 12 + mo * 5, 13, 8, '#d9616a'); c.restore(); c.lineWidth = 4; c.strokeStyle = '#140c0c'; c.stroke(); c.restore(); }
    if (M && mood !== 'duda' && t % 3.9 < .14) for (const k of [-1, 1]) { c.save(); c.translate(205, o); c.scale(k, 1); poly(c, [[14, 187], [80, 167], [80, 242], [8, 242]]); c.clip(); ell(c, 42, 198, 33, 38, '#eca873'); c.strokeStyle = '#140c0c'; c.lineWidth = 5; c.beginPath(); c.arc(42, 196, 30, .4, 2.74); c.stroke(); c.restore(); }
    c.restore(); return;
  }
  if (id === 'hugo' && G.mode !== 'cine' && !S.known) { const im = IMG.hugo777b; if (!im) return; c.save(); c.translate(200 + (talk ? sin(t * 40) * 1.5 : 0), 226); c.rotate(-.035 + sin(t) * .008); c.fillStyle = '#0c0a10'; c.fillRect(-176, -206, 352, 424); c.fillStyle = '#f3e8d8'; c.fillRect(-170, -200, 340, 412); c.drawImage(im, 640, 0, 620, 700, -156, -186, 312, 352); c.globalAlpha = .12; c.fillStyle = '#f03'; c.fillRect(-156, -186 + (t * 90 % 340), 312, 12); c.restore(); return; }
  const a = PA.getContext('2d'), b = PB.getContext('2d'); a.setTransform(2, 0, 0, 2, 0, 0); _portrait(a, id, t, talk, mood); b.globalCompositeOperation = 'copy'; b.drawImage(PA, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#0c0a10'; b.fillRect(0, 0, 800, 880);
  for (let i = 0; i < 10; i++) c.drawImage(PB, cos(i * .628) * 5, sin(i * .628) * 5, 400, 440); c.drawImage(PA, 0, 0, 400, 440);
};
/* ---- ilustración a pantalla completa con cámara, polvo y luz viva ---- */
function still(c, k, t, o = {}) {
  const im = IMG[k]; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (!im) return; const z = (o.z || 1.06) + t * (o.dz ?? .012), s = Math.max(W / im.width, H / im.height) * z, x = (W - im.width * s) / 2 + (o.x || 0) + t * (o.dx || 0) + sin(t * .7) * 5, y = (H - im.height * s) / 2 + (o.y || 0) + cos(t * .9) * 3;
  c.drawImage(im, clamp(x, W - im.width * s, 0), clamp(y, H - im.height * s, 0), im.width * s, im.height * s);
  c.save(); c.globalCompositeOperation = 'lighter'; if (o.lx) glow(c, o.lx, o.ly, o.lr || 420, o.rgb || '255,190,110', .2 + .05 * sin(t * 9) + .05 * sin(t * 23)); for (let i = 0; i < 54; i++) { const d = DROPS[i + 90], px = (d[0] * W + t * (12 + d[2] * 26)) % W, py = (d[1] * H - t * (6 + d[2] * 14) + H * 9) % H; ell(c, px, py, 1 + d[2] * 2.4, 1 + d[2] * 2.4, `rgba(255,220,180,${.1 + .22 * abs(sin(t + i))})`); } c.restore(); if (o.rain) rain(c, t, o.rain, W, H, .3);
}
function streamShot(c, t, off = 0) {
  c.save(); const z = 1 + t * .014; c.translate(640, 420); c.scale(z, z); c.translate(-640, -420); c.fillStyle = grad(c, 0, H, '#0d1030', '#241640'); c.fillRect(-60, -60, W + 120, H + 120);
  c.save(); box(c, 90, 80, 330, 300, 6); c.clip(); c.fillStyle = grad(c, 80, 380, '#141040', '#a53a6c'); c.fillRect(90, 80, 330, 300); c.drawImage(LAYERS[1].cv, 200, 160, 500, 318, 90, 110, 430, 275); c.translate(90, 80); rain(c, t, 90, 330, 300, .6); c.restore(); c.lineWidth = 13; c.strokeStyle = '#07071a'; c.strokeRect(90, 80, 330, 300); c.beginPath(); c.moveTo(255, 80); c.lineTo(255, 380); c.stroke();
  if (!off) { glow(c, 930, 400, 560, '229,48,60', .34 + .05 * sin(t * 3)); glow(c, 300, 600, 420, '47,127,214', .3); neonText(c, 'EN DIRECTO', 1010, 130, '900 60px Impact,sans-serif', '229,48,60', sin(t * 23) > .96 ? .4 : 1); }
  const im = IMG.i_stream; if (im) { const br = 1 + sin(t * 2) * .006, h = 560, w = im.width * h / im.height; c.save(); c.translate(690, 716); c.scale(1, br); c.drawImage(im, -w / 2, -h, w, h); c.restore(); }
  if (!off) for (let i = 0; i < 7; i++) { const q = (t * .32 + i / 7) % 1, L = LINES[(i * 3 + (t * .32 + i / 7 | 0) * 7) % 26]; c.globalAlpha = sin(q * Math.PI); c.font = '700 21px "Trebuchet MS",sans-serif'; c.fillStyle = L[2]; c.textAlign = 'left'; c.fillText(L[0], 960, 560 - q * 360); c.globalAlpha = 1; }
  c.restore(); if (off) { c.fillStyle = `rgba(2,3,14,${off})`; c.fillRect(0, 0, W, H); }
}
function snake(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 4, 62, 12, '#0008'); for (const [yy, w] of [[-4, 58], [-18, 48], [-31, 36]]) { ell(c, 0, yy, w + 3, 15, '#0c0a10'); ell(c, 0, yy, w, 12, '#4a2c16'); for (let i = -3; i < 4; i++) ell(c, i * w / 3.6, yy + 2, w / 9, 6, i % 2 ? '#d59b3a' : '#8a5a22'); } const h = sin(t * 1.4) * 6; c.lineCap = 'round'; for (const [w, k] of [[19, '#0c0a10'], [13, '#6b4220']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(10, -36); c.bezierCurveTo(34, -60, -8 + h, -72, 18 + h, -92); c.stroke(); } ell(c, 26 + h, -94, 18, 11, '#0c0a10'); ell(c, 26 + h, -94, 15, 8.5, '#8a5a22'); ell(c, 31 + h, -97, 3, 3, '#ffe27a'); if (t % 2 < .35) { c.lineWidth = 2; c.strokeStyle = '#e5303c'; c.beginPath(); c.moveTo(42 + h, -92); c.lineTo(55 + h, -90); c.lineTo(60 + h, -94); c.moveTo(55 + h, -90); c.lineTo(60 + h, -86); c.stroke(); } c.restore(); }
