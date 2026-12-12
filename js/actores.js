/* Actores ilustrados: cuerpo, antebrazos, ojos, cejas y boca se animan por separado. */
Object.assign(CAST, {
  venus: { n: 'Inés', col: '#8c2444', p: 305, lash: 1, lip: '#b3263f', brow: '#3a0d1e' }, castu: { n: 'CASTU', col: '#b5671a', p: 215, brow: '#6a3f14' }
});
Object.assign(CAST.vega, { lash: 1, lip: '#8e3b34', brow: '#777b8c', hs: 1.02 }); Object.assign(CAST.nico, { brow: '#8a3c14', hs: .98 }); Object.assign(CAST.bruno, { brow: '#15100f', hs: 1.07 });
Object.assign(CAST.julian, { brow: '#a9a39b', hs: .96 }); Object.assign(CAST.carmen, { brow: '#6f5f98', lash: 1, lip: '#b8406a', hs: .9 }); Object.assign(CAST.hugo, { brow: '#2a1712' });
const INK = '#080506', MOOD = { '': [0, 0, 1], serio: [9, 3, .93], duda: [3, -2, .9], susto: [-9, -15, 1.1] };
/* cara en coordenadas de la ilustración base */
function rostro(c, id, t, talk, mood, look, big) {
  const S = CAST[id], [inn, up, op] = MOOD[mood || ''], sp = big ? 49 : 52, ry = (big ? 38 : 43) * op, rx = 34, ey = 257, bl = (t * .27 + id.length * .13) % 1 < .035, lx = (look || 0) * 11 + sin(t * .6 + id.length) * 3;
  c.lineCap = c.lineJoin = 'round';
  for (const k of [-1, 1]) {
    const x = 188 + k * sp;
    if (bl) { c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.arc(x, ey - 18, 32, .5, Math.PI - .5); c.stroke(); }
    else {
      ell(c, x, ey, rx + 3, ry + 3, INK); ell(c, x, ey, rx - 2, ry - 2, '#f6ecdf'); c.save(); c.beginPath(); c.ellipse(x, ey, rx - 2, ry - 2, 0, 0, TAU); c.clip();
      const px = x - k * 9 + lx, py = ey + 4 + sin(t * .9) * 1.5; ell(c, px, py, 18, 27, INK); poly(c, [[px, py], [px + k * 24, py - 14], [px + k * 24, py + 8]], '#f6ecdf'); ell(c, px - 6, py - 13, 5, 6, '#fff'); c.fillStyle = 'rgba(60,25,30,.2)'; c.fillRect(x - 40, ey - ry - 4, 80, 15); c.restore();
      if (S.lash) { c.lineWidth = 6; c.strokeStyle = INK; for (const a of [.35, .7]) { c.beginPath(); c.moveTo(x + k * cos(a) * 34, ey - sin(a) * ry); c.lineTo(x + k * cos(a) * 49, ey - sin(a) * (ry + 13)); c.stroke(); } }
    }
    const r = mood === 'duda' && k > 0 ? -13 : 0, by = ey - ry - 12 + up + r; c.beginPath(); c.moveTo(x - k * 34, by + inn + 5); c.quadraticCurveTo(x, by - 13, x + k * 38, by + 5); c.quadraticCurveTo(x, by + 4, x - k * 32, by + inn + 17); c.closePath(); c.fillStyle = S.brow || INK; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    if (S.glas) { c.lineWidth = 11; c.strokeStyle = INK; box(c, x - 43, ey - 45, 86, 90, 34); c.stroke(); c.lineWidth = 5; c.strokeStyle = id === 'hugo' ? '#4b4b58' : '#e3b04b'; c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x - 24, ey - 28); c.lineTo(x - 33, ey - 10); c.stroke(); }
  }
  if (S.glas) { c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.moveTo(188 - sp + 43, ey - 4); c.lineTo(188 + sp - 43, ey - 4); c.stroke(); }
  if (S.mask) return; const my = (big ? 334 : 325) + (S.mus ? 13 : 0), mo = talk ? abs(sin(t * 12.5)) * (.55 + .45 * sin(t * 5.1)) : 0;
  if (mo > .16) { c.beginPath(); c.ellipse(188, my, 15 + mo * 8, 4 + mo * 13, 0, 0, TAU); c.fillStyle = '#4a1016'; c.fill(); c.save(); c.clip(); ell(c, 188, my + 11 + mo * 5, 14, 9, '#d9616a'); c.fillStyle = '#fff8ec'; c.fillRect(174, my - 5 - mo * 13, 28, 7); c.restore(); c.lineWidth = 5; c.strokeStyle = S.lip || INK; c.stroke(); }
  else { const q = mood === 'serio' ? -5 : mood === 'susto' ? -8 : mood === 'duda' ? 1 : 11; if (S.lip) { c.lineWidth = 10; c.strokeStyle = S.lip; c.beginPath(); c.moveTo(168, my); c.quadraticCurveTo(188, my + q, 208, my - (mood === 'duda' ? 6 : 0)); c.stroke(); } c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(162, my); c.quadraticCurveTo(188, my + q * 1.3, 214, my - (mood === 'duda' ? 7 : 0)); c.stroke(); }
}
// antebrazos que giran desde el codo
function brazos(c, im, l, r) { for (const [k, a, ex] of [[0, l, 157], [1, r, 311]]) { c.save(); c.translate(ex, 494); c.rotate(a); const sx = k ? 226 : 0, sw = k ? im.width - 226 : 226; c.drawImage(im, sx, 440, sw, 170, sx - ex, 440 - 494, sw, 170); c.restore(); } }
chibiOut = (c, S, x, y, sc, dir, ph, mv, t) => {
  const id = Object.keys(CAST).find(k => CAST[k] === S), im = IMG['n_' + id], ar = IMG['n_' + id + '_b']; if (!im || !ar) return; const s = 104 * sc * (S.hs || 1) / 665, look = dir === 'l' ? -1 : dir === 'r' ? 1 : 0, u = t * 1.9 + id.length, br = sin(u);
  c.save(); c.translate(x, y); ell(c, 0, 0, 105 * s, 20 * s, 'rgba(0,0,0,.42)'); c.scale(s, s); c.translate(-233, -697);
  c.drawImage(im, 0, 540, im.width, 171, 0, 540, im.width, 171); c.save(); c.beginPath(); c.rect(-60, -60, 600, 606); c.clip();
  c.translate(233, 545); c.rotate(br * .007 + look * .018); c.scale(1 - br * .004, 1 + br * .009); c.translate(-233, -545); c.restore(); c.save(); c.translate(233, 545); c.rotate(br * .007 + look * .018); c.scale(1 - br * .004, 1 + br * .009); c.translate(-233, -545);
  const g = sin(t * .5 + id.length * 2) > .75 ? abs(sin(t * 3)) * .5 : 0; brazos(c, ar, .05 + br * .05 + g, -.05 - br * .05); c.drawImage(im, 0, 0, im.width, 546, 0, 0, im.width, 546);
  c.translate(45, 34); rostro(c, id, t, D.on && D.who === id && D.talk, D.who === id ? D.mood : '', look, 0); c.restore(); c.restore();
};
/* Titochape de frente con brazos y parpadeo propios; de lado y de espaldas usa tus vistas */
const _enzo = enzoSprite;
enzoSprite = (c, x, y, h, dir, ph, mv, t) => {
  const im = IMG.n_enzo, ar = IMG.n_enzo_b; if (dir !== 'd' || !im || !ar) return _enzo(c, x, y, h, dir, ph, mv, t);
  const s = h / 669, br = mv ? 0 : sin(t * 2), bob = mv ? -abs(sin(ph)) * 17 : 0, sw = mv ? sin(ph) * .55 : br * .05; c.save(); c.translate(x, y); ell(c, 0, 0, 125 * s, 22 * s, 'rgba(0,0,0,.45)'); c.scale(s, s); c.translate(-226.5, -700);
  for (const k of [0, 1]) { const l = mv ? -Math.max(0, sin(ph + k * Math.PI)) * 34 : 0; c.drawImage(im, k * 226, 532, 227, 179, k * 226, 532 + l, 227, 179); }
  c.translate(226.5, 545 + bob); c.rotate(mv ? sin(ph) * .025 : br * .006); c.scale(1 - br * .004, 1 + br * .008); c.translate(-226.5, -545); brazos(c, ar, sw, sw * .9); c.drawImage(im, 0, 0, im.width, 548, 0, 0, im.width, 548);
  if ((t * .26) % 1 < .035) for (const k of [-1, 1]) { const ex = 45 + (k < 0 ? 139 : 241), ey = 292; ell(c, ex, ey + 4, 39, 44, '#df9d76'); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = INK; c.beginPath(); c.arc(ex, ey - 14, 33, .45, Math.PI - .45); c.stroke(); }
  c.restore();
};
const _port2 = portrait;
portrait = (c, id, t, talk, mood) => {
  const im = IMG['r_' + id]; if (!im || (id === 'hugo' && !S.known)) return _port2(c, id, t, talk, mood); c.clearRect(0, 0, 400, 440); const mo = talk ? abs(sin(t * 12.5)) : 0, s = .8;
  c.save(); c.translate(200, 440); c.rotate(talk ? sin(t * 3) * .014 : sin(t * .9 + id.length) * .007); c.scale(s, s * (1 + sin(t * 1.9) * .006 + mo * .008)); c.translate(-292, -551); c.drawImage(im, 0, 0); c.translate(104, 29); rostro(c, id, t, talk, mood, sin(t * .4) > .8 ? .6 : 0, 1); c.restore();
};
for (const k of ['enzo', 'vega', 'venus', 'hugo', 'castu', 'nico', 'bruno', 'julian', 'carmen']) for (const [a, b] of [['n_' + k, 'n_' + k], ['n_' + k + '_b', 'n_' + k + '_b'], ...(k === 'enzo' ? [] : [['r_' + k, 'r_' + k]])]) { const i = new Image(); let n = 0; i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => IMG[a] = i); i.onerror = () => { if (n++ < 5) setTimeout(() => i.src = `assets/${b}.webp?r=${n}`, 400 * n); }; i.src = `assets/${b}.webp`; }
