/* Recortes de papel dibujados en alta resolución: borde rasgado, trama, tinta, celo y sombra. */
const Paper = {
  fonts: ['900 $ Impact,sans-serif', '700 $ Georgia,serif', '700 $ "Courier New",monospace', '900 $ "Arial Black",sans-serif', '900 $ "Cooper Black",Georgia,serif', '700 $ Rockwell,"Times New Roman",serif', 'italic 700 $ Georgia,serif', '900 $ "Franklin Gothic Heavy",Impact,sans-serif', '700 $ "Bodoni MT",Didot,"Times New Roman",serif'],
  // [tinta, papel, trama, color de trama]
  inks: [['#fff8ec', '#df2935', 'dots', '#b5172a'], ['#15131f', '#f6eee0', 'news', '#15131f'], ['#fffaf0', '#2a72c8', 'lines', '#1c57a3'], ['#15131f', '#ffcf4d', 'dots', '#f0a92c'], ['#df2935', '#fbf5e9', 'grid', '#2a72c8'], ['#15131f', '#bcd6ef', 'news', '#274a75'], ['#ffcf4d', '#1d2140', 'lines', '#2b3160'], ['#fbf5e9', '#15131f', 'dots', '#34304a'], ['#1d2140', '#e8b9a0', 'none', '']],
  last: [-1, -1],
  edge(x, y, w, h, st, j) {
    const p = [], r = () => (Math.random() - .5) * j, sk = [0, 0, 0, 0].map(() => (Math.random() - .5) * h * .09), nx = Math.ceil(w / st), ny = Math.ceil(h / st);
    for (let i = 0; i < nx; i++) p.push([x + w * i / nx + r(), y + lerp(sk[0], sk[1], i / nx) + r()]); for (let i = 0; i < ny; i++) p.push([x + w + r(), y + lerp(sk[1], h + sk[2], i / ny) + r()]);
    for (let i = 0; i < nx; i++) p.push([x + w - w * i / nx + r(), y + h + lerp(sk[2], sk[3], i / nx) + r()]); for (let i = 0; i < ny; i++) p.push([x + r(), y + lerp(h + sk[3], sk[0], i / ny) + r()]); return p;
  },
  letter(ch, px) {
    const R = n => Math.random() * n | 0; let f, k; do f = R(this.fonts.length); while (f === this.last[0]); do k = R(this.inks.length); while (k === this.last[1]); this.last = [f, k];
    const [ink, pap, pat, pc] = this.inks[k], m = px * .2, h = px * 1.28, cv = mk(1, 1), c = cv.getContext('2d'); ch = R(4) ? ch.toUpperCase() : ch.toLowerCase();
    const font = s => this.fonts[f].replace('$', s + 'px'); c.font = font(100); let b = c.measureText(ch); const fs = Math.min(100 * px * .92 / (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent), px * 1.5); c.font = font(fs); b = c.measureText(ch);
    const gw = b.actualBoundingBoxLeft + b.actualBoundingBoxRight, w = Math.max(gw + px * .34, px * .62); cv.width = w + m * 2; cv.height = h + m * 2; c.font = font(fs);
    // papel blanco rasgado con sombra
    c.save(); c.shadowColor = 'rgba(0,0,10,.6)'; c.shadowBlur = px * .09; c.shadowOffsetX = px * .035; c.shadowOffsetY = px * .06; poly(c, this.edge(m, m, w, h, px * .06, px * .035), '#fffdf6'); c.restore();
    // cara impresa
    const q = px * .035; c.save(); poly(c, this.edge(m + q, m + q, w - q * 2, h - q * 2, px * .1, px * .03), pap); c.clip(); c.fillStyle = c.strokeStyle = pc;
    if (pat === 'dots') for (let y = 0, i = 0; y < h + m; y += px * .07, i++) for (let x = i % 2 * px * .035; x < w + m; x += px * .07) ell(c, m + x, m + y, px * .027 * (y / h), px * .027 * (y / h), pc);
    if (pat === 'lines') { c.lineWidth = px * .03; c.beginPath(); for (let x = -h; x < w + h; x += px * .1) { c.moveTo(m + x, m); c.lineTo(m + x + h * .5, m + h); } c.stroke(); }
    if (pat === 'grid') { c.globalAlpha = .28; c.lineWidth = px * .01; c.beginPath(); for (let x = 0; x < w; x += px * .13) { c.moveTo(m + x, m); c.lineTo(m + x, m + h); } for (let y = 0; y < h; y += px * .13) { c.moveTo(m, m + y); c.lineTo(m + w, m + y); } c.stroke(); }
    if (pat === 'news') { c.globalAlpha = .2; for (let y = 0; y < h; y += px * .075) for (let x = 0; x < w;) { const l = px * (.05 + Math.random() * .17); c.fillRect(m + x, m + y, l, px * .026); x += l + px * .035; } }
    c.globalAlpha = 1; const gx = m + (w - gw) / 2 + b.actualBoundingBoxLeft, gy = m + h / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2;
    if (R(3) === 0) { c.fillStyle = ink === '#15131f' ? '#df293566' : '#00000066'; c.fillText(ch, gx + px * .045, gy + px * .045); } c.fillStyle = ink; c.fillText(ch, gx, gy);
    // grano, arrugas y luz
    for (let i = 0; i < px * 2.4; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.13)'; c.fillRect(m + Math.random() * w, m + Math.random() * h, 1 + Math.random() * px * .012, 1 + Math.random() * px * .012); }
    const a = m + Math.random() * w, g = c.createLinearGradient(a - px * .16, m, a + px * .16, m + px * .12); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.48, 'rgba(0,0,0,.16)'); g.addColorStop(.52, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = grad(c, m, m + h, 'rgba(255,255,255,.16)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.16)'); c.fillRect(0, 0, cv.width, cv.height); c.restore();
    if (R(5) === 0) { c.save(); c.translate(m + w / 2, m + px * .03); c.rotate((Math.random() - .5) * .5); c.fillStyle = 'rgba(255,240,190,.62)'; c.fillRect(-px * .22, -px * .085, px * .44, px * .17); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-px * .22, -px * .06, px * .44, px * .03); c.restore(); }
    return cv;
  },
  put(el, text, px) {
    const s = document.createElement('span'); s.className = 'cut'; s.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, n) => { const i = document.createElement(ch === ' ' ? 'b' : 'i'); if (ch !== ' ') { i.dataset.c = ch; this.pose(i); i.style.setProperty('--n', n); i.append(this.letter(ch, px)); } s.append(i); }); el.replaceChildren(s);
  },
  pose(i) { i.style.setProperty('--r', Math.random() * 13 - 6.5 + 'deg'); i.style.setProperty('--y', Math.random() * 7 - 3.5 + '%'); },
  torn() { const p = ['0% 4%']; for (let i = 1; i < 34; i++) p.push(`${i * 2.9}% ${Math.random() * 7}%`); for (let i = 0; i <= 9; i++) p.push(`${97 + Math.random() * 3}% ${i * 11}%`); for (let i = 33; i > 0; i--) p.push(`${i * 2.9}% ${93 + Math.random() * 7}%`); p.push('0% 96%'); return `polygon(${p})`; },
  grain() { const cv = mk(256, 256), c = cv.getContext('2d'); for (let i = 0; i < 9000; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(40,20,0,.09)'; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 1.6, 1); } return `url(${cv.toDataURL()})`; }
};
