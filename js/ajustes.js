/* ============ Ajustes: cada cambio se aplica y se guarda al momento ============ */
const DEF = { mus: .6, sfx: .8, speed: 45, chat: true, fx: true, help: true, q: 'auto', fps: false };
for (const k in DEF) if (OPT[k] === undefined) OPT[k] = DEF[k];
if (![28, 45, 80, 999].includes(OPT.speed)) OPT.speed = 45;
const Cfg = {
  el: null,
  aplica(k) {
    store.set('opt', OPT); Snd.vol(OPT.mus, OPT.sfx); show('#chat', OPT.chat && ['play', 'scene'].includes(G.mode)); show('#fps', OPT.fps); stage.classList.toggle('nofx', !OPT.fx);
    if (k === 'q') { Perf.soft = sinGPU; Perf.lento = 0; Perf.auto = sinGPU ? .85 : 1.25; Perf.apply(); } if (k === 'help' && OPT.help) try { Object.keys(localStorage).filter(x => x.startsWith('enzo_g_')).forEach(x => localStorage.removeItem(x)); } catch { }
  },
  abre() {
    if (this.el) return; const juego = G.mode !== 'menu'; if (juego) { G.paused = true; keys.clear(); if (Snd.ctx) Snd.ctx.suspend(); }
    const e = this.el = document.createElement('div'); e.id = 'cfg'; const R = (k, t) => `<div class="f"><label for="o_${k}">${t}</label><input id="o_${k}" data-k="${k}" type="range" min="0" max="1" step=".05" value="${OPT[k]}"><output>${Math.round(OPT[k] * 100)} %</output></div>`, G_ = (k, t, o) => `<div class="f"><span>${t}</span><div class="seg" role="group" aria-label="${t}">${o.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(OPT[k]) === String(v)}">${l}</button>`).join('')}</div></div>`, SN = [[true, 'Sí'], [false, 'No']];
    e.innerHTML = `<div class="hoja"><h2></h2><div class="cols"><section><h3>Sonido</h3>${R('mus', 'Música')}${R('sfx', 'Efectos y voces')}<h3>Texto</h3>${G_('speed', 'Velocidad', [[28, 'Lenta'], [45, 'Normal'], [80, 'Rápida'], [999, 'Al instante']])}<p class="muestra" aria-hidden="true"></p></section><section><h3>Imagen</h3>${G_('q', 'Calidad', [['auto', 'Auto'], ['baja', 'Baja'], ['media', 'Media'], ['alta', 'Alta']])}${G_('full', 'Pantalla completa', SN)}${G_('fx', 'Destellos', SN)}${G_('fps', 'Ver fps', SN)}<h3>Partida</h3>${G_('help', 'Guías y flecha', SN)}${G_('chat', 'Chat en pantalla', SN)}</section></div><footer><button class="go" data-a="ok">${juego ? 'Seguir jugando' : 'Volver'}</button>${juego ? '<button class="go alt" data-a="menu">Guardar y salir</button>' : '<button class="go alt" data-a="borra">Borrar partida y logros</button>'}<button class="go alt" data-a="def">Restablecer</button></footer></div>`;
    stage.append(e); Paper.put(e.querySelector('h2'), juego ? 'Pausa' : 'Ajustes', 120); this.full(); this.texto();
    e.oninput = ev => { const k = ev.target.dataset.k; if (!k) return; OPT[k] = +ev.target.value; ev.target.nextElementSibling.textContent = Math.round(OPT[k] * 100) + ' %'; this.aplica(k); };
    e.onchange = ev => { if (Snd.ctx && ev.target.dataset.k !== 'mus') { if (!juego) Snd.ok(); } };
    e.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const { k, v, a } = b.dataset; if (k) this.pon(k, v); if (a === 'ok') this.cierra(); if (a === 'menu') { save(); location.reload(); } if (a === 'def') { Object.assign(OPT, DEF); this.aplica('q'); this.cierra(); this.abre(); } if (a === 'borra') { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = '¿Seguro? Pulsa otra vez'; return; } ['save', 'ach', 'max', 'ends'].forEach(x => { try { localStorage.removeItem('enzo_' + x); } catch { } }); location.reload(); } };
    setTimeout(() => { const b = e.querySelector('.go'); b && b.focus({ preventScroll: true }); }, 50);
  },
  pon(k, v) { if (k === 'full') { const on = !!document.fullscreenElement; if (v === 'true' && !on) document.documentElement.requestFullscreen?.().catch(() => { const s = this.el.querySelector('[data-k=full]').closest('.f').firstChild; s.textContent = 'No disponible aquí'; }); if (v === 'false' && on) document.exitFullscreen(); return; } OPT[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v; this.aplica(k); this.el.querySelectorAll(`[data-k=${k}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); if (k === 'speed') this.texto(); },
  full() { if (this.el) this.el.querySelectorAll('[data-k=full]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'true') === !!document.fullscreenElement)); },
  texto() { clearInterval(this.ti); const p = this.el.querySelector('.muestra'), s = 'Así de rápido hablarán los personajes.'; let i = OPT.speed > 200 ? s.length : 0; p.textContent = s.slice(0, i); this.ti = setInterval(() => { p.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(this.ti); }, 1000 / OPT.speed); },
  cierra() { clearInterval(this.ti); if (!this.el) return; this.el.remove(); this.el = null; G.paused = false; if (Snd.ctx) Snd.ctx.resume(); if (G.mode === 'menu') Menu.cur && Menu.cur.focus({ preventScroll: true }); }
};
document.addEventListener('fullscreenchange', () => { Cfg.full(); fit(); });
settings = () => Cfg.abre(); pause = () => Cfg.abre(); unpause = () => { show('#panel', false); Cfg.cierra(); };
// Esc abre y cierra siempre, también en diálogos, pruebas y persecuciones
addEventListener('keydown', e => { if (Cfg.el) { if (e.key === 'Escape') { e.preventDefault(); Cfg.cierra(); } e.stopImmediatePropagation(); return; } if (e.key === 'Escape' && ['play', 'scene', 'mini'].includes(G.mode)) { e.preventDefault(); e.stopImmediatePropagation(); Cfg.abre(); } }, true);
$('#bPause').onclick = e => { e.currentTarget.blur(); Cfg.abre(); };
Cfg.aplica('ini'); fit();
