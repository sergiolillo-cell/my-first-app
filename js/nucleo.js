// Núcleo común: pantalla, texto, botones, controles y bucle. Cada escena (menú o misión) es un objeto con:
// entra(), paso(dt), pinta(), y si quiere mide(), pulsa(x,y), mueve(x,y), suelta(x,y), tecla(), jugando().
const $ = id => document.getElementById(id), pantalla = $('pantalla'), g = pantalla.getContext('2d');
const guarda = (k, v) => { try { localStorage.setItem('bus.' + k, v); } catch {} };
const lee = k => { try { return localStorage.getItem('bus.' + k); } catch { return null; } };
const alAzar = l => l[Math.floor(Math.random() * l.length)];
let W = 200, H = 400, arriba = 0, abajo = 0, escala = 1, t = 0;
// Dos estilos para todo el juego: 'pixel' y 'dibujo' (3D). Cada escena dice con bonito() si ahora mismo puede pintarse en 3D
const ESTILO_INICIAL = /[?&]prueba/.test(location.search) ? 'pixel' : 'dibujo';
let estilo = lee('estilo') || ESTILO_INICIAL;
const bonito = () => estilo === 'dibujo' && !!escena && !!escena.bonito && escena.bonito();
function cambiaEstilo() { if (D3.falla) { rotulo = { a: 'Solo modo pixel', b: 'Aquí no va el 3D', hasta: performance.now() + 2600 }; return; } estilo = estilo === 'dibujo' ? 'pixel' : 'dibujo'; guarda('estilo', estilo); ajustaLienzo(); pintaBotones(); }
// ---------- 3D: la librería, el taller y el pintor de cada escena se cargan aparte, la primera vez que hacen falta ----------
// Cada misión registra aquí su estado (registra) y pide su pintor. Si el móvil no puede con el 3D, falla es true y todo sigue en pixel
const D3 = (() => {
  const DONDE = { bolas: ['js/bolas-3d.js', 'BOLAS3D'], bus: ['js/bus-3d.js', 'BUS3D'], hotel: ['js/hotel-3d.js', 'HOTEL3D'], esqui: ['js/esqui-3d.js', 'ESQUI3D'], bulos: ['js/bulos-3d.js', 'BULOS3D'] };
  let taller = null, falla = /[?&]prueba(?!.*tres)/.test(location.search), base = null; const estados = {}, pintores = {}, pedidos = {}, fallos = {};
  const trae = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => no(new Error('No llega ' + f)); document.head.append(s); });
  function pide(id) {
    if (falla || pedidos[id]) return; pedidos[id] = true; base = base || trae('js/three-juego.js').then(() => trae('js/taller-3d.js')).then(() => { taller = TALLER3D(); if (!taller) throw new Error('Sin WebGL'); });
    base.then(() => id === 'taller' ? 0 : trae(DONDE[id][0]).then(() => { pintores[id] = window[DONDE[id][1]](estados[id], taller); })).catch(x => { console.warn('Sin 3D:', x); if (!taller || (fallos[id] = (fallos[id] || 0) + 1) > 1) falla = true; else delete pedidos[id]; });
  }
  return { registra(id, M) { estados[id] = M; }, pide, pintor: id => taller && taller.lista ? pintores[id] || null : null, get taller() { return taller && taller.lista ? taller : null; }, get falla() { return falla || !!taller && !taller.lista; },
    // Pinta la escena id, o la pantalla de espera mientras se carga. Devuelve el pintor si ya ha pintado
    pinta(id) { const p = this.pintor(id); if (!p) { pide(id); DIBUJO.espera(); return null; } p.pinta(); return p; },
    baja() { if (!taller || !taller.lista) return; taller.baja(); if (!taller.lista) rotulo = { a: 'Modo pixel', b: 'El 3D iba lento', hasta: performance.now() + 4000 }; } };
})();
let escena = null, pausado = false, silencio = lee('silencio') === '1', zonas = [];
const ESCENAS = {}, GUIAS = {}, teclas = new Set();   // GUIAS: cada misión escribe la suya junto a sus ajustes

function mide() {
  const dpr = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight, margen = getComputedStyle($('margen'));
  escala = Math.max(1, Math.floor((h > w ? w / 196 : h / 230) * dpr)) / dpr;
  W = Math.ceil(w / escala); H = Math.ceil(h / escala);
  lienzoHecho = ''; pantalla.style.width = W * escala + 'px'; pantalla.style.height = H * escala + 'px';
  arriba = Math.ceil((parseFloat(margen.paddingTop) || 0) / escala); abajo = Math.ceil((parseFloat(margen.paddingBottom) || 0) / escala);
  ajustaLienzo();
  for (const e of Object.values(ESCENAS)) if (e.mide) e.mide();
}
addEventListener('resize', mide);
// En pixel, un punto del lienzo por cada punto del juego. En dibujo, la resolución de la pantalla (hasta 4 por punto), con las mismas coordenadas
let lienzoHecho = '', nitidez = 4, media = 16;
function ajustaLienzo() {
  const si = bonito(), k = si ? Math.min(nitidez, Math.max(2, escala * (window.devicePixelRatio || 1))) : 1, clave = `${W} ${H} ${k} ${si}`; if (clave === lienzoHecho) return; lienzoHecho = clave;
  pantalla.width = Math.round(W * k); pantalla.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = si; if (si) { g.imageSmoothingQuality = 'high'; DIBUJO.detalle = k; } document.body.classList.toggle('dibujo', si);
}

function ve(nombre, ...datos) { Musica.esqui(0, 0); pausado = false; zonas = []; escena = ESCENAS[nombre]; escena.entra(...datos); ajustaLienzo(); pintaBotones(); }

// Copia reducida de un dibujo pixel, sin medias tintas en el borde
function reducida(im, k) { const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0); return c; }

// ---------- Dibujo común ----------
function txt(s, x, y, c = '#fff4e0', tam = 8, al = 'center', sombra = TINTA) {
  if (bonito()) return DIBUJO.txt(s, x, y, c, tam, al, sombra);
  g.font = tam + 'px Pixel'; g.textBaseline = 'top'; g.textAlign = 'left'; s = String(s);
  const w = g.measureText(s).width; x = Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x); y = Math.round(y);
  const k = Math.max(1, tam / 8);
  if (sombra) { g.fillStyle = sombra; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [1, 2]]) g.fillText(s, x + a * k, y + b * k); }
  g.fillStyle = c; g.fillText(s, x, y);
}
function renglones(s, ancho, tam = 8) {
  if (bonito()) return DIBUJO.renglones(s, ancho, tam);
  const max = Math.floor(ancho / tam), l = ['']; for (const p of s.split(' ')) { const u = l[l.length - 1]; if ((u + ' ' + p).trim().length > max && u) l.push(p); else l[l.length - 1] = (u + ' ' + p).trim(); } return l;
}
function globo(b, x, y) {
  if (bonito()) return DIBUJO.globo(b, x, y);
  const l = renglones(b.texto, b.ancho || 104), w = Math.max(...l.map(s => s.length)) * 8 + 10, h = l.length * 11 + 7;
  const bx = Math.round(Math.max(4, Math.min(W - w - 4, x - w / 2))), by = Math.round(y - h - 7);
  g.fillStyle = TINTA; g.fillRect(bx - 1, by + 1, w + 2, h - 2); g.fillRect(bx + 1, by - 1, w - 2, h + 2); g.fillStyle = '#fff8ea'; g.fillRect(bx, by + 1, w, h - 2); g.fillRect(bx + 1, by, w - 2, h);
  g.fillStyle = TINTA; g.fillRect(x - 4, by + h, 8, 3); g.fillRect(x - 2, by + h + 3, 5, 2); g.fillStyle = '#fff8ea'; g.fillRect(x - 3, by + h - 1, 6, 3); g.fillRect(x - 1, by + h + 2, 3, 2);
  l.forEach((s, i) => txt(s, bx + w / 2, by + 5 + i * 11, '#2a1b4d', 8, 'center', null));
}
function panel(y, h) { const x = 10, w = W - 20; g.fillStyle = TINTA; g.fillRect(x - 2, y, w + 4, h); g.fillRect(x, y - 2, w, h + 4); g.fillStyle = '#fff8ea'; g.fillRect(x, y, w, h); g.fillStyle = '#e2364f'; g.fillRect(x, y, w, 5); g.fillStyle = '#ffc23d'; g.fillRect(x, y + 5, w, 2); }
const parpadeo = () => t % 1 < .68;
const caja = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };

// Yema de un dedo, para enseñar los gestos.
function dedito(x, y, c = '#ecb497') { if (bonito()) return DIBUJO.dedito(x, y); caja(x + 1, y - 1, 9, 19, TINTA); caja(x, y + 1, 11, 16, TINTA); caja(x + 2, y, 7, 17, c); caja(x + 1, y + 2, 9, 14, c); caja(x + 3, y + 1, 5, 5, '#fff1dc'); caja(x + 2, y + 10, 7, 1, '#c98a6c'); }

// Botón dibujado en el juego. El principal también responde a la barra espaciadora.
function boton(texto, x, y, w, accion, principal) {
  if (bonito()) return DIBUJO.boton(texto, x, y, w, accion, principal);
  x = Math.floor(x); y = Math.floor(y);
  caja(x - 1, y, w + 2, 22, TINTA); caja(x, y - 1, w, 24, TINTA); caja(x, y, w, 22, principal ? '#e2364f' : '#fff8ea'); caja(x, y, w, 2, principal ? '#ff7f86' : '#ffffff'); caja(x, y + 19, w, 3, principal ? '#a81f45' : '#d9ccee');
  txt(texto, x + w / 2, y + 7, principal ? '#fff8ea' : '#2a1b4d', 8, 'center', principal ? '#a81f45' : null);
  zonas.push({ x: x - 4, y: y - 4, w: w + 8, h: 30, accion, principal });
}
// Cartel de resultado o de pausa, con uno o dos botones: [[texto, acción], …]
function cartel(titulo, texto, lineas, acciones, adorno) {   // adorno: { alto, pinta(x, y, ancho) } entre el texto y las marcas
  if (bonito()) return DIBUJO.cartel(titulo, texto, lineas, acciones, adorno);
  const tumbado = W > H, ancho = Math.min(W - 20, tumbado ? 440 : 230), x = (W - ancho) / 2,     // en horizontal: más ancho y botones en fila
    filas = texto ? renglones(texto, ancho - 18) : [];
  const alto = (adorno ? adorno.alto : 0) + 40 + filas.length * 12 + lineas.length * 13 + (tumbado ? 1 : acciones.length) * 29 + 8, y = Math.max(2, Math.min(H - alto - 6, Math.max(arriba + 58, Math.floor((H - alto) * .34))));
  caja(x - 2, y, ancho + 4, alto, TINTA); caja(x, y - 2, ancho, alto + 4, TINTA); caja(x, y, ancho, alto, '#fff8ea'); caja(x, y, ancho, 5, '#e2364f'); caja(x, y + 5, ancho, 2, '#ffc23d');
  txt(titulo, W / 2, y + 15, '#e2364f', titulo.length * 16 > ancho - 8 ? 8 : 16, 'center', null);
  let yy = y + 38; for (const l of filas) { txt(l, W / 2, yy, '#2a1b4d', 8, 'center', null); yy += 12; }
  if (adorno) { adorno.pinta(x, yy, ancho); yy += adorno.alto; }
  yy += 3; for (const [l, c] of lineas) { txt(l, W / 2, yy, c, 8, 'center', null); yy += 13; }
  yy += 3; if (tumbado) { const n = acciones.length, b = Math.min(156, Math.floor((ancho - 12) / n - 8)); acciones.forEach(([l, f], i) => boton(l, W / 2 + (i - (n - 1) / 2) * (b + 8) - b / 2, yy, b, f, i === 0)); return; }
  acciones.forEach(([l, f], i) => { boton(l, W / 2 - 78, yy, 156, f, i === 0); yy += 29; });
}

// ---------- Medallas: se guardan por misión y nivel en este móvil, { nivel: bits } ----------
function vitrina(clave) { try { return JSON.parse(lee(clave)) || {}; } catch { return {}; } }
function anotaMedallas(clave, nivel, lista) { const v = vitrina(clave); v[nivel] = (v[nivel] || 0) | lista.reduce((a, m, i) => a | (m ? 1 << i : 0), 0); guarda(clave, JSON.stringify(v)); }
const cuentaMedallas = clave => Object.values(vitrina(clave)).reduce((a, b) => a + (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), 0);
// Las tres medallas dentro de un cartel, que caen de una en una
const podio = (nombres, ganadas, reloj) => bonito() ? DIBUJO.podio(nombres, ganadas, reloj) : ({ alto: 56, pinta(x, y, ancho) { nombres.forEach((n, i) => { const cx = x + ancho * (i + .5) / 3, si = ganadas[i], b = si ? Math.max(0, 1 - Math.abs(reloj - 1.3 - i * .35) * 5) * 6 : 0; g.drawImage(MEDALLA[+(si && reloj > 1.2 + i * .35)], Math.floor(cx - 11), Math.floor(y + 4 - b)); n.split(' ').forEach((p, k) => txt(p, cx, y + 31 + k * 9, si ? '#2a1b4d' : '#a99cc4', 8, 'center', null)); }); } });

// Tres medallas flotando, para las guías
const medallas3 = (cx, y) => { for (let i = 0; i < 3; i++) { const b = Math.sin(t * 4 + i) * 3; if (bonito()) DIBUJO.medalla(cx - 36 + i * 36, y + b, 13, true); else g.drawImage(MEDALLA[1], Math.floor(cx - 45 + i * 34), Math.floor(y - 12 + b)); } };

// Misión final: hay que cargar el coche de David al 100 %. Las victorias dan como mucho el 60 % (dos por misión) y los extras, el 40 %:
// medallas que no sean la de llegar, y superar los puntos objetivo de cada misión. Con candadoFinal = false queda abierta para todos.
let candadoFinal = true, avance = null;
const CARGA = { porVictoria: 10, tope: 2, porExtra: 10, topeExtras: 4 };
const ETAPAS = [
  { id: 'bus', nombre: 'El bus', medallas: 'medallas', record: 'record', puntos: 6000 },
  { id: 'hotel', nombre: 'El hotel', medallas: 'hotel.medallas', record: 'hotel.record', puntos: 15000 },
  { id: 'esqui', nombre: 'La pista', medallas: 'esqui.medallas', record: 'esqui.record', puntos: 12000 }
];
// Lo ganado antes de que se contaran las victorias se deduce de las medallas de llegar y de la marca que deja cada misión
const victorias = m => Math.max(+lee(`${m.id}.victorias`) || 0, Object.values(vitrina(m.medallas)).filter(b => b & 1).length, lee(m.id === 'bus' ? 'ayuda' : `${m.id}.ayuda`) ? 1 : 0);
const dificiles = m => Object.values(vitrina(m.medallas)).reduce((a, b) => a + (b >> 1 & 1) + (b >> 2 & 1), 0), objetivo = m => (+lee(m.record) || 0) >= m.puntos;
function carga() {
  const v = ETAPAS.reduce((a, m) => a + Math.min(CARGA.tope, victorias(m)), 0) * CARGA.porVictoria, x = Math.min(CARGA.topeExtras, ETAPAS.reduce((a, m) => a + dificiles(m) + objetivo(m), 0)) * CARGA.porExtra;
  return { victorias: v, extras: x, total: v + x };
}
// Una vez abierta no se vuelve a cerrar; tampoco para quien ya venció al jefe final
const finalAbierta = () => { if (!candadoFinal || lee('final.abierta') || lee('bulos.ayuda')) return true; if (carga().total < 100) return false; guarda('final.abierta', 1); return true; };
// Cada misión la llama al ganar, antes de apuntar medallas y récord, para poder decir cuánto ha subido la carga
function sumaVictoria(id) { avance = { antes: carga().total, abierta: finalAbierta() }; guarda(`${id}.victorias`, victorias(ETAPAS.find(m => m.id === id)) + 1); }
const lineaCarga = () => { if (!avance || avance.abierta) return []; const n = carga().total, d = n - avance.antes; return [n >= 100 ? ['¡Coche cargado!', '#1f9a62'] : [`Coche al ${n}%${d ? ` (+${d}%)` : ''}`, '#1f7a55']]; };
const botonFinal = () => avance && !avance.abierta && finalAbierta() ? [['¡Misión final!', () => ve('bulos')]] : [];

// ---------- Botones fijos de sonido y pausa ----------
const suave = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;   // iconos del estilo dibujo
const svg = d => `<svg viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
function pintaBotones() {
  if (bonito()) {
    $('sonido').innerHTML = suave('M4 9.2h3.4L12 5v14l-4.6-4.2H4z' + (silencio ? 'M15 9l5 6M20 9l-5 6' : 'M15.2 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4')); $('pausa').innerHTML = suave(pausado ? 'M8 5.5l10 6.5-10 6.5z' : 'M8.2 6v12M15.8 6v12');
    $('sonido').setAttribute('aria-label', silencio ? 'Activar sonido' : 'Silenciar'); $('pausa').setAttribute('aria-label', pausado ? 'Seguir' : 'Pausa'); return;
  }
  $('sonido').innerHTML = svg('M1 5h3v-1h1v-1h1v-1h1v10h-1v-1h-1v-1h-1v-1h-3z' + (silencio ? 'M9 5h1v1h1v1h1v-1h1v-1h1v1h-1v1h-1v1h1v1h1v1h-1v-1h-1v-1h-1v1h-1v1h-1v-1h1v-1h1v-1h-1v-1h-1z' : 'M9 5h1v4h-1zM11 3h1v8h-1z'));
  $('sonido').setAttribute('aria-label', silencio ? 'Activar sonido' : 'Silenciar');
  $('pausa').innerHTML = svg(pausado ? 'M4 2h2v1h2v1h2v1h1v4h-1v1h-2v1h-2v1h-2z' : 'M3 2h3v10h-3zM8 2h3v10h-3z');
  $('pausa').setAttribute('aria-label', pausado ? 'Seguir' : 'Pausa');
}
function pausa(si) { if (!escena || si && !(escena.jugando && escena.jugando())) return; pausado = si; if (si) Musica.esqui(0, 0); pintaBotones(); DUELO.avisa(); }
// Al tocar el altavoz se dice en pantalla cómo está el sonido y suena una prueba. Si el móvil lo bloquea, se ve el motivo.
let rotulo = null;
function avisaSonido() {
  const pon = (a, b, s) => { rotulo = { a, b, hasta: performance.now() + s * 1000 }; };
  if (silencio) return pon('Sonido apagado', '', 1.6);
  pon('Probando sonido…', '', 2); setTimeout(() => { if (silencio) return; const ok = Musica.estado === 'running'; if (ok) Musica.premio(); pon(ok ? 'Sonido encendido' : 'El móvil lo bloquea', ok ? '¿No? Sube el volumen' : `Estado: ${Musica.estado}`, 3.5); }, 450);
}
function pintaRotulo() {
  if (!rotulo || performance.now() > rotulo.hasta) return; if (bonito()) return DIBUJO.aviso(rotulo.a, rotulo.b); const w = Math.min(W - 8, Math.max(rotulo.a.length, rotulo.b.length) * 8 + 16), h = rotulo.b ? 32 : 20, x = Math.floor((W - w) / 2), y = arriba + 50;
  caja(x - 1, y - 1, w + 2, h + 2, TINTA); caja(x, y, w, h, '#fff8ea'); txt(rotulo.a, W / 2, y + 6, '#c0288f', 8, 'center', null); if (rotulo.b) txt(rotulo.b, W / 2, y + 18, '#2a1b4d', 8, 'center', null);
}
$('sonido').onclick = () => { silencio = !silencio; guarda('silencio', silencio ? 1 : 0); Musica.silencia(silencio); Musica.arranca(true); pintaBotones(); avisaSonido(); $('sonido').blur(); };
$('pausa').onclick = () => { pausa(!pausado); $('pausa').blur(); };

// ---------- Controles ----------
const punto = ev => [ev.clientX / escala, ev.clientY / escala];
function pulsaEn(x, y, id) {
  if (!escena) return;
  Musica.arranca();
  // Los botones se activan al soltar, y solo si el dedo no se ha movido: así arrastrar para desplazarse no abre nada
  const z = zonaEn(x, y);
  if (z) presion = { x, y, id, escena };
  if ((!z || escena.arrastra) && !pausado && escena.pulsa && escena.pulsa(x, y, id) === 'frena') presion = null;
}
let presion = null;
const zonaEn = (x, y) => zonas.find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h), HOLGURA = 9;     // holgura en píxeles reales de pantalla
function sueltaEn(x, y, id, cancelado) {
  const p = presion; if (p && p.id === id) presion = null;
  if (escena && escena.suelta && (!p || p.id !== id || escena.arrastra)) escena.suelta(x, y, id);
  if (!p || p.id !== id || cancelado || p.escena !== escena || Math.hypot(x - p.x, y - p.y) * escala > HOLGURA) return;
  const z = zonaEn(p.x, p.y); if (z) { Musica.tic(); z.accion(); }
}
pantalla.addEventListener('pointerdown', ev => { ev.preventDefault(); try { pantalla.setPointerCapture(ev.pointerId); } catch {} pulsaEn(...punto(ev), ev.pointerId); });
pantalla.addEventListener('pointermove', ev => { if (presion && presion.id === ev.pointerId) { const [x, y] = punto(ev); if (Math.hypot(x - presion.x, y - presion.y) * escala > HOLGURA) presion = { ...presion, x: -99, y: -99 }; } if (!pausado && escena && escena.mueve) escena.mueve(...punto(ev), ev.pointerId); });
for (const n of ['pointerup', 'pointercancel']) pantalla.addEventListener(n, ev => sueltaEn(...punto(ev), ev.pointerId, n === 'pointercancel'));
pantalla.addEventListener('wheel', ev => { ev.preventDefault(); if (escena && escena.rueda) escena.rueda(ev.deltaY / escala); }, { passive: false });
for (const n of ['touchend', 'pointerup', 'click']) addEventListener(n, () => Musica.arranca(true), { passive: true });
document.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
addEventListener('contextmenu', ev => ev.preventDefault());
addEventListener('keyup', ev => teclas.delete(ev.code)); addEventListener('blur', () => teclas.clear());
addEventListener('keydown', ev => {
  teclas.add(ev.code);
  if (!escena || ev.repeat || ev.target.tagName === 'BUTTON') return;
  if (['Space', 'ArrowUp', 'Enter'].includes(ev.code)) { ev.preventDefault(); Musica.arranca(true); const z = zonas.find(z => z.principal); if (z) z.accion(); else if (escena.tecla) escena.tecla(); }
  if (ev.code === 'ArrowDown' && escena.abajo && !pausado) { ev.preventDefault(); escena.abajo(); }
  if (ev.code === 'ArrowLeft' && escena.atras && !pausado) { ev.preventDefault(); escena.atras(); }
  if (['KeyP', 'Escape'].includes(ev.code)) pausa(!pausado);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(true); Musica.duerme(); } });   // el sonido vuelve con el primer toque

// Abre la guía de una misión. Si se viene de una partida en pausa, al cerrar se vuelve a ella tal como estaba.
function abreGuia(id, enPausa) { const antes = escena; ve('guia', id, enPausa ? () => { Musica.esqui(0, 0); escena = antes; ajustaLienzo(); pausado = true; zonas = []; pintaBotones(); } : () => ve('menu')); }

// ---------- Bucle: física a paso fijo, para que vaya igual en todos los móviles ----------
const DT = 1 / 120;
let antes = 0, resto = 0;
function paso(dt) { if (!pausado && !(bonito() && escena.tres && !D3.pintor(escena.tres))) {   // mientras se carga el 3D, la partida espera
    t += dt; escena.paso(dt); } }
function pinta() {
  ajustaLienzo(); zonas = []; escena.pinta();
  if (presion && !bonito()) { const z = zonaEn(presion.x, presion.y); if (z) { g.globalAlpha = .22; caja(z.x, z.y, z.w, z.h, '#fff'); g.globalAlpha = 1; } }
  if (pausado) cartel('Pausa', '', [], escena.enPausa && escena.enPausa() || [['Seguir', () => pausa(false)], ['Guía', () => abreGuia(Object.keys(ESCENAS).find(k => ESCENAS[k] === escena), true)], ['Misiones', () => ve('menu')]]);
  pintaRotulo();
  $('pausa').hidden = !(escena.jugando && escena.jugando());
}
function bucle(ahora) {
  // Si a un móvil le cuesta el estilo dibujo, se baja la nitidez para que siga yendo fluido
  if (bonito() && escena.jugando && escena.jugando() && !pausado) { const d = ahora - antes; if (d < 200) media += (d - media) * .015; if (media > 38) { nitidez = Math.max(2, nitidez - 1); media = 16; D3.baja(); } }   // 38 ms: el modo de bajo consumo del iPhone va a 30 imágenes por segundo y no cuenta como lento
  resto = Math.min(.1, resto + (ahora - antes) / 1000); antes = ahora;
  while (resto >= DT) { paso(DT); resto -= DT; }
  pinta(); requestAnimationFrame(bucle);
}
function arrancaJuego() {
  const va = () => { mide(); if (!DUELO.abre()) ve('menu'); if (/[?&]prueba/.test(location.search)) pinta(); else requestAnimationFrame(a => { antes = a; bucle(a); }); window.LISTO = true; };
  Musica.silencia(silencio);
  Promise.all([document.fonts.load('8px Pixel', '¡Áñ'), document.fonts.load('8px Redonda', '¡Áñ')]).then(va, va);
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {} }
}
const avanza = s => { for (let i = 0; i < Math.round(s / DT); i++) paso(DT); };   // para las pruebas automáticas
