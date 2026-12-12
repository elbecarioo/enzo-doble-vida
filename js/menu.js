/* Menú de recortes de periódico. Textos e items editables aquí. */
const Menu = {
  items: [['cont', 'Continuar', 'Donde lo dejaste'], ['new', 'Jugar', 'Abrir el caso'], ['cap', 'Capítulos', 'Archivo policial'], ['ach', 'Logros', 'Pruebas reunidas'], ['set', 'Ajustes', 'Sonido y texto'], ['cred', 'Créditos', 'Los culpables']],
  news: ['Sexta desaparición en Rivas en ocho meses', 'La inspectora Vega no descarta ninguna hipótesis', 'Un gato se niega a declarar', 'Apagón a las 23:47: nadie vio nada', '¿Qué es el Proyecto 047?'],
  cur: null,
  build() {
    const scraps = Array.from({ length: 6 }, (_, i) => `<div class="scrap" style="left:${640 + i * 115}px;animation-duration:${9 + i * 37 % 8}s;animation-delay:${-i * 1.9}s;scale:${.4 + i % 4 * .25}"></div>`).join('');
    $('#menu').innerHTML = `<div id="mArt" class="${CONFIG.portada}">${CONFIG.portada === 'calle' ? '<img class="fon" src="assets/calle.webp" alt="" draggable="false"><img class="per" src="assets/inv_prueba.webp" alt="" draggable="false">' : '<img src="assets/menu.webp" alt="" draggable="false">'}<svg viewBox="0 0 1585 992"><clipPath id="eye"><path d="M706 362L788 382Q784 420 744 421Q704 418 706 362ZM896 362L814 382Q820 420 860 421Q900 416 896 362Z"/></clipPath><g clip-path="url(#eye)"><rect x="690" y="332" width="225" height="92" fill="#e3a066"/></g></svg></div>${scraps}<div class="ink a"></div><div class="ink b"></div><div class="ink c"></div>
      <h1 id="mTitle" aria-label="Titochape: Doble Vida"><span class="l1"></span><span class="l2"></span></h1>
      <nav>${this.items.map(([a, l, s], k) => `<button data-a="${a}" data-l="${l}" aria-label="${l}" style="--k:${k}"><span class="lab">${l.toUpperCase()}</span><small>${s}</small></button>`).join('')}</nav><div id="mTick"><span>${this.news.join('   ///   ')}</span></div><p id="ded"></p>`; document.body.style.setProperty('--grain', Paper.grain()); Paper.put($('.l1'), 'TITOCHAPE', 190); Paper.put($('.l2'), 'Doble Vida', 130);
    $('#menu').querySelectorAll('nav button').forEach(b => { b.onmouseenter = () => this.sel(b); b.onfocus = () => this.sel(b); });
  },
  sel(b) {
    if (this.cur === b) return; const o = this.cur; if (o) { o.classList.remove('sel'); o.firstChild.textContent = o.dataset.l.toUpperCase(); }
    this.cur = b; if (!b) return; b.classList.add('sel'); b.style.setProperty('--torn', Paper.torn()); Paper.put(b.firstChild, b.dataset.l, 110); Snd.hiss(.07, { f: 3200, v: .13 }); Snd.tone(190, .07, { type: 'square', lp: 900, v: .05 });
  },
  open() { setTimeout(() => { const b = this.list()[0]; b.focus({ preventScroll: true }); this.sel(b); }, 900); },
  list: () => [...document.querySelectorAll('#menu nav button:not(.hide)')],
  async wipe() { const w = $('#wipe'); w.classList.remove('run'); void w.offsetWidth; w.classList.add('run'); Snd.hiss(.5, { f: 700, to: 4200, v: .22 }); await wait(500); },
  page() { const p = $('#panel'); p.classList.add('mag'); const h = p.querySelector('h2'); h.setAttribute('aria-label', h.textContent); Paper.put(h, h.textContent, 130); p.querySelectorAll('.ach div,.caps>*').forEach((d, i) => d.style.setProperty('--n', i)); p.querySelectorAll('[data-n]').forEach(n => n.onclick = async () => { const k = +n.dataset.n; unpause(); if (k === 1) return this.list().find(b => b.dataset.a === 'new').click(); G.lock = true; await Perf.listo(); this.wipe(); await fade(1); show('#menu', false); S = fresh(); S.brief = 1; chapter(k); }); },
  chapters() {
    const mx = store.get('max', 1);
    sheet(`<h2>Capítulos</h2><div class="caps">${['La escena', 'El barrio', 'El laboratorio', 'La caza'].map((n, i) => i < mx ? `<button data-n="${i + 1}"><b>${i + 1}</b><strong>${n}</strong>Abrir caso</button>` : `<div><b>${i + 1}</b><strong>${n}</strong>Sin desbloquear</div>`).join('')}</div><button class="go" data-x="ok">Volver</button>`);
  },
  tick() { const s = $('#mArt').style, x = G.mx / W - .5, y = G.my / H - .5; G.px = lerp(G.px, x, .06); G.py = lerp(G.py || 0, y, .06); const v = `translate(${(-G.px * 34).toFixed(1)}px,${(-G.py * 16).toFixed(1)}px) scale(1.03)`; if (v !== this.tv) s.transform = this.tv = v; }
};
Menu.build();
// las letras del elemento elegido se recortan de nuevo, como stop motion
let beat = 0;
setInterval(() => {
  if (G.mode !== 'menu' || !OPT.fx || document.hidden || (Perf.low && ++beat % 3)) return; if (Menu.cur) Menu.cur.querySelectorAll('i').forEach(i => Paper.pose(i));
  // cada poco, una letra del título se cambia por otro recorte
  if (++beat % 5 === 0) { const l = document.querySelectorAll('#mTitle i'), i = l[Math.random() * l.length | 0]; i.style.setProperty('--n', 0); Paper.pose(i); i.replaceChildren(Paper.letter(i.dataset.c, i.closest('.l1') ? 190 : 130)); i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; }
}, 240);
addEventListener('keydown', e => {
  if (G.mode !== 'menu' || G.lock) return; const open = !$('#panel').classList.contains('hide'); if (open) { if (e.key === 'Escape') $('#panel [data-x]').click(); return; }
  const d = { ArrowDown: 1, s: 1, ArrowUp: -1, w: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = Menu.list(), i = l.indexOf(Menu.cur); l[(i + d + l.length) % l.length].focus();
});
boot();
