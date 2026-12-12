/* ============ GUION — Expediente 047 ============ */
Object.assign(ACH, { casi: ['Justicia ciega', 'Acusa a quien no es'], fin: ['Expediente 047', 'Cierra el caso'], tres: ['Todas las vidas', 'Descubre los tres finales'] });

intro = () => [
  { d: 3.6, draw(c, t) { c.fillStyle = '#05060d'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.globalAlpha = clamp(t - .4); c.fillStyle = '#e9dccb'; c.font = 'italic 27px Georgia,serif'; c.fillText('Esta historia es ficción.', 640, 335); c.fillText('Ningún personaje representa los actos de personas reales.', 640, 380); c.globalAlpha = 1; } },
  { d: 10, on() { Snd.mode = 'calm'; Snd.rain(1); setTimeout(() => G.cine && Snd.thunder(), 4200); }, draw: (c, t) => still(c, 'calle', t, { z: 1.07, dz: .011, dx: -3, rain: 120, lx: 752, ly: 40, lr: 520, rgb: '255,180,90' }), cap: [[1, 'Rivas-Vaciamadrid. Cinco desapariciones en ocho meses.', 3.8], [5.2, 'Los cinco habían hecho daño a alguien. Los cinco se habían librado.', 4.2]] },
  { d: 17, draw(c, t) { if (t < 6) streamShot(c, t); else if (t < 11.5) still(c, 'cine_guantes', t - 6, { z: 1.1, dz: .016, rain: 60, lx: 1120, ly: 130, rgb: '255,60,50' }); else still(c, 'cine_pasillo', t - 11.5, { z: 1.1, dx: -6, lx: 520, ly: 640, rgb: '255,220,150' }); }, cap: [[.8, `De noche hago directos. Juego, grito y hago reír.`, 4.6], [6.4, 'De día reconstruyo escenas del crimen: huellas, luz y sonido.', 4.6], [11.9, 'Y cuando apago el directo, empieza mi tercera vida. Esa no la conoce nadie.', 4.6]] },
  { d: 15, on() { setTimeout(() => G.cine && (Snd.mode = 'off', Snd.spark()), 9200); }, draw: charla, cap: [] },
  { d: 5, on() { Snd.hit(); }, draw(c, t) { streamShot(c, t + 12, t < .9 && OPT.fx ? (sin(t * 45) > 0 ? .15 : .85) : .76); }, cap: [[1.3, 'A las 23:47 se fue la luz en todo el barrio.', 3.2]] },
  { d: 7.5, on() { Snd.phone(); setTimeout(() => G.cine && Snd.phone(), 1000); setTimeout(() => G.cine && Snd.phone(), 2000); }, draw: phoneShot, cap: [[2, '—Titochape, nave industrial, polígono. Ha desaparecido un chico. Lo llaman CASTU.', 5]] },
  { d: 9, on() { Snd.mode = 'tense'; Snd.car(); }, draw: drive, cap: [[.8, 'CASTU. Anoche estaba en mi chat. Hoy es una escena.', 4], [5.2, 'Y esta vez no he sido yo.', 3.2]] },
  { d: 6.5, on() { Snd.mode = 'off'; setTimeout(() => G.cine && (Snd.hit(), flash()), 2300); }, draw: titleShot }
];
function charla(c, t) {
  c.fillStyle = '#0c0e1c'; c.fillRect(0, 0, W, H); c.save(); c.translate(640, 360); const z = 1 + t * .01; c.scale(z, z); c.rotate(-.015); c.translate(-640, -360); const M = [[.6, 'hugo777b', '¿Cuántas vidas tienes, Titochape?', '#ff6b78'], [3, CONFIG.canal, 'Are u nuts? Me quedan tres.', '#7db8ff'], [5.4, 'hugo777b', 'No hablo del juego.', '#ff6b78'], [8, 'hugo777b', 'Sé lo que haces cuando apagas el directo.', '#ff6b78']]; c.textAlign = 'left';
  for (let i = 0; i < 12; i++) { const L = LINES[i + 3], q = (t * 34 + i * 62) % 744; c.globalAlpha = t > 8 ? .04 : .13; c.font = '22px "Trebuchet MS"'; c.fillStyle = '#fff'; c.fillText(L[0] + ': ' + L[1], 820, 740 - q); }
  M.forEach(([a, u, s, k], i) => { if (t < a) return; const y = 190 + i * 104, p = outB((t - a) * 3); c.globalAlpha = clamp((t - a) * 4); c.save(); c.translate((1 - p) * -60, 0); box(c, 190, y - 40, 900, 84, 10, i === 3 ? '#3a1018' : '#181c34'); c.fillStyle = k; c.fillRect(190, y - 40, 7, 84); c.font = '700 22px "Trebuchet MS"'; c.fillText(u, 220, y - 10); c.font = `${i === 3 ? 700 : 400} 31px "Trebuchet MS"`; c.fillStyle = '#fff'; c.fillText(s.slice(0, (t - a) * 26 | 0), 220, y + 26); c.restore(); }); c.globalAlpha = 1; c.restore();
}

/* ---- capítulo 1 ---- */
const T1 = {
  tazas: ['Dos cafés', 'Uno *todavía humea*. CASTU no estaba escondido: esperaba a alguien de confianza.'], reloj: ['Reloj parado', 'Las *23:47*. La hora del apagón. La hora exacta en la que mi chat dejó de hacer gracia.'],
  polilla: ['Tarjeta con un símbolo', 'Personas unidas por líneas. Yo firmo mis notas así y *nadie* debería saberlo. Esta es falsa: por detrás hay mensajes de mi chat.'], huellas: ['Huellas fluorescentes', 'De la mesa al cuadro eléctrico. El pie izquierdo *se arrastra*… pero el peso está mal repartido. Alguien *finge* cojear.'],
  mano: ['Marca de un guante', 'Tiene *una costura en la palma*. Conozco esa costura. Es mi guante. Lo perdí hace un año, en casa de alguien que ya no está.'], mensaje: ['Mensaje invisible', '*«La luz siempre atrae»*. Esa frase la escribí yo, en una nota que nadie debía encontrar.']
}; delete CLUES.tazas; delete CLUES.huellas; for (let i = acts.length; i--;) if (acts[i].clue && ![CLUES.reloj, CLUES.polilla, CLUES.mano, CLUES.mensaje].some(q => q.x === acts[i].x && q.y === acts[i].y)) acts.splice(i, 1);
for (const k in T1) if (CLUES[k]) [CLUES[k].n, CLUES[k].t] = T1[k];
TALK.vega = () => scene(async () => {
  once('vega'); social();
  if (!S.brief) {
    await say('vega', 'Has tardado. Y traes cara de no haber dormido. *Otra vez*.', 'serio'); await say('enzo', 'Duermo por fascículos.');
    const r = await choose([['¿Qué tenemos?', 2], ['¿Quién es el chico?', 4], ['¿Por qué me has llamado a mí?', 8]]); await say('vega', ['Una silla caída, sangre de un corte pequeño y ningún cuerpo.', 'CASTU. Le gustan los ordenadores y meterse donde no le llaman.', 'Porque eres el mejor. *¿Debería haber otra razón?*'][r], r === 2 ? 'duda' : 'serio');
    await say('vega', 'Es el sexto en ocho meses. Pero los otros cinco tenían *antecedentes*. Este chico no.'); await say('mente', 'Cinco. Los he contado muchas veces. Y ninguno se llamaba CASTU.', 'serio');
    await say('vega', 'Toma la *lámpara UV*. Quiero todo lo que no encaje. *Todo*, Titochape.', 'serio'); S.brief = 1; hud(); goal('Encuentra las 4 pistas de la nave'); react('F por CASTU', 'esto ya no mola tanto'); await say('mente', 'Dos estarán a la vista. Las otras dos, *donde solo miraría yo*.');
  } else if (S.clues.length < 4) await say('vega', `Llevas *${S.clues.length} de 4*. ${S.clues.filter(c => !CLUES[c].uv).length < 2 ? 'Mira bien las mesas y el suelo.' : 'Usa la lámpara UV en el suelo, la pared y las cajas.'}`);
  else if (!S.power) await say('vega', 'Las huellas mueren en el *cuadro eléctrico*. ¿Puedes arreglarlo?', 'duda');
  else { await say('vega', 'Ese símbolo de la pared… Ya lo he visto antes. *En una tarjeta*.', 'susto'); await say('mente', 'Cuidado, Titochape.', 'serio'); await say('enzo', 'Déjame ordenar las pruebas.', 'serio'); endTalk(); await board(); await ending(); }
});
TALK.nico = () => scene(async () => {
  const f = once('nico'); social();
  if (f) { await say('nico', '¡Alto! Ah, eres tú. Perdona, es mi *primera cinta policial*.'); await say('nico', 'Oye, tu voz… ¿Tú no haces directos?', 'duda'); const r = await choose([['Me confundes con otro.', -2], ['¿Directos? ¿Eso qué es?', 4], ['¿Y tú no deberías vigilar la puerta?', 5]]); await say('nico', ['Ya… Es que él es más alto.', 'Nada, cosas de internet. Como tú. Espera…', '¡Sí, señor! Digo, Titochape. Digo… ¡la puerta!'][r], 'duda'); react('JAJAJA NICO', 'identidad secreta: 2/10'); }
  else await say('nico', S.brief ? 'Dentro hay un gato. Le he tomado declaración. No colabora.' : 'Para entrar, habla con la *inspectora Vega*. Está justo ahí.');
});
TALK.carmen = () => scene(async () => {
  const f = once('carmen'); social();
  if (f) { await say('carmen', '¡Hijo, qué carita! ¿Tú aquí? *¿Otra vez de madrugada?*'); await say('enzo', 'Trabajo, doña Carmen. ¿Ha visto a alguien salir?', 'serio'); await say('carmen', 'A uno con *gorra negra*, cojeando. Pero cojeaba raro. Primero de un pie… y luego *del otro*.', 'duda');
    const r = await choose([['¿Le vio la cara?', 3], ['¿A qué olía?', 7], ['Váyase a casa, es peligroso.', -3]]); await say('carmen', ['Tapada. Pero llevaba las uñas pintadas. *De rojo*.', 'A *resina*, hijo. Como el taller de mi difunto Anselmo.', '¿A casa? ¡Si esto es mejor que la tele!'][r], r < 2 ? 'serio' : ''); react('DOÑA CARMEN MVP', 'cojea de los dos pies, qué talento'); }
  else await say('carmen', 'Yo no le digo a nadie que sales por las noches. *A nadie*, ¿eh?', 'serio');
});
ending = async () => {
  await say('vega', 'Cortan la luz, dejan un guante remendado y un símbolo. ¿*De quién* es el guante?', 'duda'); await say('mente', 'Es mío. Alguien quiere que sea mío. Y sabe por qué *no puedo explicarlo*.', 'serio');
  const r = await choose([['Decirle que el guante es mío', -15], ['Callarme', 15]]); S.told = r === 0;
  if (!r) { await say('enzo', 'Es mío. Lo perdí hace un año. Alguien lo ha puesto ahí.', 'serio'); await say('vega', '…Gracias por decírmelo. No me hagas *arrepentirme* de creerte.', 'serio'); react('LO HA DICHO', 'muy valiente o muy tonto'); } else { await say('enzo', 'No lo sé. Todavía.', 'serio'); await say('vega', 'Has tardado *tres segundos* en contestar. Nunca tardas.', 'duda'); react('uy uy uy', 'vega lo sabe'); }
  S.ch = 2; save(); await fade(1); show('#hud', false); show('#chat', false); endTalk(); Snd.rain(.7, 900); $('#fade').style.opacity = 0;
  await cine([
    { d: 14, on() { Snd.mode = 'calm'; }, draw(c, t) { still(c, 'cine_guantes', t, { z: 1.2, dz: -.008, lx: 1120, ly: 130, rgb: '255,60,50' }); }, cap: [[.8, 'Entro donde no debo. Reúno las pruebas que nadie encontró.', 4], [5.2, 'Y les dejo mi símbolo y una sola noche: confesar o desaparecer.', 4], [9.8, 'Casi todos huyen. De uno nunca volví a saber nada.', 3.8]] },
    { d: 12, draw(c, t) { c.fillStyle = grad(c, 0, H, '#0b0d1a', '#20161c'); c.fillRect(0, 0, W, H); glow(c, 640, 340, 600, '255,196,107', .25); const o = ease((t - 4.5) / 2); c.save(); c.globalAlpha = o; c.translate(640, 350); c.rotate(-.04); box(c, -270, -125, 540, 250, 4, '#f6ead2'); c.strokeStyle = '#b9a27c'; c.lineWidth = 2; for (const x of [-130, 0, 130]) { c.beginPath(); c.moveTo(x, -125); c.lineTo(x + 30, 125); c.stroke(); } c.textAlign = 'center'; c.fillStyle = '#3a2433'; c.font = 'italic 700 34px Georgia,serif'; c.fillText('Calle del Faro, 12.', 0, -42); c.fillText('Tienes una sola noche.', 0, 12); c.font = '700 26px "Courier New",monospace'; c.fillStyle = '#b3202c'; c.fillText('PROYECTO 047', 0, 72); c.restore(); c.save(); c.globalAlpha = 1 - o; paperMoth(c, 640, 340, 2 + o, t); c.restore(); }, cap: [[.8, 'Me guardé la tarjeta. Dentro había algo escrito.', 3.4], [7, 'Mi dirección. Y mi propia sentencia.', 4]] }
  ]); chapter(2);
};

/* ---- capítulo 2 ---- */
const Q2 = [
  ['carmen', [['carmen', 'Ay, hijo. Aquí, tomando el fresco. *A las dos de la mañana y lloviendo*.'], ['enzo', 'El guante de la nave lo remendó usted.', 'serio']], { s: ['Ese guante lo cosí yo.', 'Nunca te he visto salir de noche.', 'Las mandarinas son de mi huerto.'], k: 1, e: ['Antes me ha dicho «¿otra vez de madrugada?»', 'Tiene mandarinas', 'Le gusta coser'], r: 0, end: 'Tú sabrás lo que haces, hijo. Yo solo *cuento las luces* que se encienden.' }, [['carmen', 'Vale. Te he visto. Muchas noches. *Y no he dicho nada*.', 'serio'], ['carmen', 'Pero no soy la única que mira. Alguien del edificio preguntó por tus horarios.', 'duda']]],
  ['julian', [['julian', 'Soy el casero. Lo sé todo. *Todo lo que conviene*.'], ['enzo', '¿Quién vive en el 013?', 'serio']], { s: ['El 013 lleva años vacío.', 'A medianoche no había luz.', 'La cámara del pasillo no graba.'], k: 0, e: ['Hay un paraguas mojado en su puerta', 'La luz volvió sola', 'No le gustan las cámaras'], r: 0, end: 'Si preguntan por mí, *estoy de vacaciones*. Desde ayer.' }, [['julian', 'Lo alquila una empresa. *Proyecto 047*. Pagan el triple si no miro.', 'susto'], ['julian', 'Tienen fotos mías. De algo que hice. ¿A ti también te *tienen*?', 'duda']]],
  ['venus', [['venus', '¡Vecino! Soy Inés, la del violín. *Qué horror* lo de ese chico.'], ['enzo', '¿Dónde estabas a las 23:47?', 'serio']], { s: ['Toco el violín todas las noches.', 'Llevo poco en el edificio.', 'A las 23:47 leía partituras con la lámpara.'], k: 2, e: ['El violín suena fatal', 'A esa hora no había luz en el barrio', 'Es muy simpática'], r: 1, end: 'Duerme un poco, Titochape. *Se te nota* cuando no duermes.' }, [['venus', 'Ah… sería antes, entonces. Con los nervios, una se confunde.', 'duda'], ['venus', 'Además, tú *tampoco* estabas en casa a esa hora, ¿verdad?'], ['mente', 'Yo no le he dicho dónde estaba. *Curioso*.', 'serio']]],
  ['bruno', [['bruno', 'Reparto rápido, hablo poco. *¿Firma aquí?*'], ['enzo', 'Primero dime qué llevaste a la nave.', 'serio']], { s: ['Anoche no repartí nada.', 'Mi furgoneta está en el taller.', 'Nunca miro los paquetes.'], k: 0, e: ['Tiene prisa', 'Su hoja de ruta: 12 cámaras para la nave', 'La furgoneta es naranja'], r: 1, end: 'Doce cámaras para la nave. *Y otras doce para este portal*.' }, [['bruno', 'Vale, sí. Cámaras. Pequeñas, de las que no quieres encontrar en tu casa.', 'susto'], ['mente', 'No vigilan la nave. *Nos vigilan a nosotros*.', 'susto']]]
];
solved = () => Q2.filter(q => flag('q_' + q[0])).length;
CALLE.npc = [330, 640, 1000, 1300].map((x, i) => ({ id: Q2[i][0], x, on: () => quiz(...Q2[i]) }));

/* ---- final ---- */
function retablo(c, t, bg, who, o = {}) { still(c, bg, t, { z: 1.08, dz: .006, ...o }); c.fillStyle = `rgba(4,5,12,${o.dk ?? .35})`; c.fillRect(0, 0, W, H); who.forEach(([id, x, h, dir]) => id === 'enzo' ? enzoSprite(c, x, 640, h * 1.05, dir || 'd', 0, false, t) : chibiOut(c, CAST[id], x, 640, h / 104, dir || 'd', 0, false, t)); }
function expediente(c, t, fire) {
  c.fillStyle = '#0b0c14'; c.fillRect(0, 0, W, H); glow(c, 640, 420, 620, fire ? '255,120,40' : '255,200,130', .25 + .05 * sin(t * 11)); const b = fire ? clamp((t - 2) / 6) : 0, Y = y => y; c.save(); c.translate(640, 350); c.rotate(-.05); c.beginPath(); c.moveTo(-240, -270); c.lineTo(240, -270); const E = 270 - b * 560; for (let i = 0; i <= 24; i++) c.lineTo(240 - i * 20, E + sin(i * 1.7 + t * 5) * 9 * (b ? 1 : 0) + sin(i * .6) * 24 * b); c.closePath(); c.fillStyle = '#e9d9ba'; c.fill(); if (b) { c.lineWidth = 12; c.strokeStyle = '#2a120a'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ff9a3d'; c.stroke(); } c.clip();
  c.textAlign = 'center'; c.fillStyle = '#b3202c'; c.font = '700 32px "Courier New",monospace'; c.fillText('EXPEDIENTE 047', 0, -215); const im = IMG.c_serio; if (im) { c.fillStyle = '#fff'; c.fillRect(-108, -190, 216, 212); c.drawImage(im, 60, 20, 400, 400, -98, -180, 196, 192); } c.fillStyle = '#3a2433'; for (let i = 0; i < 8; i++) c.fillRect(-190, 50 + i * 25, 380 - (i * 67 % 120), 9); c.restore();
  if (fire) for (let i = 0; i < 70; i++) { const d = DROPS[i], q = (t * (.25 + d[2] * .4) + d[0]) % 1; ell(c, 400 + d[1] * 480 + sin(t * 2 + i) * 22, 640 - q * 640, 4 * (1 - q) + 1, 4 * (1 - q) + 1, `rgba(255,${130 + d[2] * 90},50,${clamp(t - 1.5) * (1 - q)})`); }
}
final = () => finalNuevo();
async function finalNuevo() {
  let r3 = 0;
  await scene(async () => {
    Snd.mode = 'tense'; await shots([{ d: 8.5, on() { Snd.hit(); }, draw: (c, t) => still(c, 'hugo777b', t, { z: 1.06, dz: .02, rain: 60, lx: 300, ly: 430, rgb: '255,30,60', lr: 330 }), cap: [[.8, '—Cinco personas, Titochape. Cinco. Y el monstruo soy yo.', 3.6], [4.8, 'La gorra decía hugo777b. La voz, no.', 3.2]] }]);
    for (let ok = false; !ok;) {
      await say('mente', 'Huele a resina. Mintió sobre la luz. Sabía que yo no estaba en casa. *¿Quién hay bajo esa gorra?*', 'serio'); const r = await choose([['hugo777b: es su cuenta y su gorra'], ['Doña Carmen: me vigila y cosió el guante'], ['Inés: la resina, la lámpara y lo que no debía saber']]); ok = r === 2;
      if (!ok) { inst(-6); achieve('casi'); await say('hugo', r ? '¿La señora de las mandarinas? *Vuelve a pensar*.' : 'Eso es lo que quería que creyeras. Le robé la cuenta *hace tres días*.'); endTalk(); card('Final alternativo', 'JUSTICIA CIEGA'); Snd.bad(); await wait(3000); }
    }
    CAST.venus.n = 'VENUS'; Snd.hit(); flash(); await say('enzo', 'Quítate la gorra, Inés.', 'serio'); await say('venus', 'Inés no existe. Llámame *VENUS*.'); await say('venus', 'La resina. Qué rabia. Doce cámaras y me delata *un violín*.', 'duda');
    await say('enzo', '¿Dónde está CASTU?', 'serio'); await say('venus', 'Dentro. Entero. Copió mis archivos: media Rivas, *con sus vergüenzas en orden alfabético*.'); await say('venus', 'Y en la E, tú. Las notas. El símbolo. El hombre que *nunca volvió a casa*.', 'serio');
    await say('enzo', 'Les di a elegir.', 'serio'); await say('venus', 'Yo también. Trabaja para mí… o mañana tu chat *lo lee todo*.'); await say('castu', '¡Titochape! ¡Tengo la copia! *¡Dime qué hago con ella!*', 'susto');
    await say('mente', 'Tres salidas. Y en ninguna salgo *limpio*.', 'serio'); r3 = await choose([['Dárselo todo a Vega. También lo mío.', -20], ['Entregar a VENUS y quemar mi expediente.', 5], ['Darle a VENUS una sola noche.', 20]]); Snd.hit(); endTalk(); S.done = 1; store.set('max', 4); achieve('fin'); const e = store.get('ends', []); if (!e.includes(r3)) e.push(r3); store.set('ends', e); if (e.length === 3) achieve('tres'); save();
  });
  G.busy = true; await fade(1); show('#hud', false); show('#chat', false); Snd.mode = 'calm'; Snd.rain(.6); $('#fade').style.opacity = 0; const M = CONFIG.mensajeFinal, N = ['A PLENA LUZ', 'DOBLE VIDA', 'UNA SOLA NOCHE'][r3];
  const E = [[
    { d: 12, draw: (c, t) => retablo(c, t, 'almacen', [['vega', 820, 290, 'l'], ['enzo', 520, 290], ['nico', 1010, 280, 'l']], { rain: 160 }), cap: [[.8, S.told ? '—Ya me dijiste lo del guante. Ahora cuéntame el resto.' : '—Tres segundos, Titochape. Sabía que había algo detrás de esos tres segundos.', 4.6], [6, 'Se lo conté todo. Tardé más de tres segundos.', 4.6]] },
    { d: 9, draw: (c, t) => expediente(c, t, 0), cap: [[.8, 'VENUS fue a la cárcel. Mi expediente, al despacho de un juez.', 4], [5.2, 'Por primera vez en años, dormí del tirón.', 3.4]] }
  ], [
    { d: 11, draw: (c, t) => retablo(c, t, 'almacen', [['castu', 760, 280, 'l'], ['enzo', 520, 290], ['vega', 1010, 290, 'l']], { rain: 160 }), cap: [[.8, 'Vega se llevó a VENUS. CASTU se llevó un susto y mi sudadera.', 4.4], [5.8, '—¿Falta algo en esta copia? —Nada, inspectora.', 4.4]] },
    { d: 11, on() { Snd.hiss(6, { f: 700, v: .08 }); }, draw: (c, t) => expediente(c, t, 1), cap: [[.8, 'El papel arde rápido. Los recuerdos, no tanto.', 4.2], [6, 'Mañana, a las diez, directo.', 4]] }
  ], [
    { d: 11, draw: (c, t) => retablo(c, t, 'almacen', [['venus', 800, 280, 'l'], ['enzo', 500, 290]], { rain: 160, dk: .5 }), cap: [[.8, '—¿Me dejas ir? —Te dejo elegir. Como a todos.', 4.4], [5.8, 'Le di la tarjeta que ella misma había falsificado.', 4.4]] },
    { d: 10, draw: (c, t) => still(c, 'lago', t, { z: 1.1, dx: -14, lx: 900, ly: 200, rgb: '160,190,255' }), cap: [[.8, 'Al amanecer, el 013 estaba vacío. Había una silla, un violín y ninguna nota.', 4.8], [6.2, 'Seis. Ahora son seis.', 3.2]] }
  ]][r3];
  await cine([...E,
    { d: 6, on() { Snd.hit(); }, draw(c, t) { c.fillStyle = '#0d1022'; c.fillRect(0, 0, W, H); const k = outB(t * 1.3); c.save(); c.translate(640, 350); c.rotate(-.04); c.scale(lerp(2, 1, k), lerp(2, 1, k)); c.textAlign = 'center'; c.font = '900 112px Impact,sans-serif'; c.fillStyle = '#df2935'; c.fillText(N, 6, 6); c.fillStyle = '#f6eee0'; c.fillText(N, 0, 0); c.restore(); c.font = 'italic 27px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = '#e9dccb'; c.fillText(`Final ${r3 + 1} de 3. Instinto: ${S.inst}`, 640, 450); } },
    { d: 5 + M.length * 3.2, on() { Snd.mode = 'menu'; }, draw(c, t) { still(c, 'calle', t, { z: 1.14, dx: -3, rain: 120, lx: 700, ly: 130 }); c.fillStyle = '#05060dc8'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; M.forEach((m, i) => { const a = clamp((t - 1 - i * 2.9) * .9); c.globalAlpha = a; c.font = `${i ? 'italic 33' : '900 64'}px ${i ? 'Georgia,serif' : 'Impact,sans-serif'}`; c.fillStyle = i ? '#f6eee0' : '#ffcf4d'; c.fillText(m, 640, 200 + (i ? 30 + i * 62 : 0) + (1 - ease(a)) * 18); }); c.globalAlpha = 1; } },
    { d: 14, on() { Snd.mode = 'off'; Snd.rain(.3, 500); setTimeout(() => G.cine && Snd.phone(), 2600); setTimeout(() => G.cine && Snd.hit(), 11800); }, draw(c, t) { if (t > 11.8) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); return; } streamShot(c, t + 3, .35); const M2 = [[2.6, 'VENUS solo leyó lo que yo le di.'], [6.2, 'Yo llevo contando tus vidas desde el principio.'], [9.4, 'Te queda una.']]; M2.forEach(([a, s], i) => { if (t < a) return; c.globalAlpha = clamp((t - a) * 3); box(c, 60, 388 + i * 84, 720, 76, 10, '#12131ff2'); c.fillStyle = '#b9bdcb'; c.fillRect(60, 388 + i * 84, 6, 76); c.textAlign = 'left'; c.font = '700 19px "Courier New",monospace'; c.fillText('usuario_eliminado', 86, 414 + i * 84); c.font = '27px "Trebuchet MS"'; c.fillStyle = '#fff'; c.fillText(s.slice(0, (t - a) * 24 | 0), 86, 448 + i * 84); c.globalAlpha = 1; }); }, cap: [[.5, 'Tres semanas después.', 2]] }
  ]); location.reload();
}
