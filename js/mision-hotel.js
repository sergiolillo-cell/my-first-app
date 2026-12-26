// Misión 2, dormir en el hotel: Alberto (el jugador) calla a Manza y a Sergio desde su cama, a base de tirarles cosas.
// Durante la noche se cruzan otras mecánicas: abrir los párpados, cazar el móvil, hacerse el dormido y poner la pinza.
(() => {
  // ---------- Ajustes de dificultad (n = noche, f = 0..1 de la noche) ----------
  const NOCHE = 75;                                                        // segundos; en el juego, de las 2:00 a las 7:00
  const subida = (n, f) => 1 / Math.max(2.2, 8 - 3 * f - n * .85);         // lo rápido que crece un ronquido
  const sueno = n => 1 / Math.max(11, 19 - n);                             // lo rápido que se le cierran los ojos
  const UMBRAL = .36, RUIDO = 12, CALMA = 4.5, VECINOS = 8;                // desde qué nivel molesta, cuánto suma y cuánto baja en silencio
  // Qué se puede tirar: r = puntería que perdona, calma = segundos de silencio, espera = lo que tarda en volver, vuelo = segundos en el aire
  const ARMAS = {
    almohada: { nombre: 'Almohada', r: 25, calma: 2.4, espera: 1.1, vuelo: .42 },
    zapatilla: { nombre: 'Zapatilla', r: 16, calma: 4.8, espera: 2.8, vuelo: .3, ruido: 6 },
    calcetin: { nombre: 'Calcetín', r: 19, calma: 7.5, espera: 9, vuelo: .62 }
  };
  const ESTIRA = 36, TIRON_MAX = 50, AVISO = 1.3, MIRA = 2.6;                // cuánto hay que estirar para llegar a las camas, y tope; segundos de aviso y de visita del recepcionista

  const SUENOS = { manza: ['¡Que perdemos el bus!', 'Zzz… son menos cinco…', 'Zzz… ¡Alberto, corre!'], sergio: ['Zzz… otra, otra…', 'Zzz… súbeme el volumen…', 'Zzz… cinco minutos más…'] };
  const QUEJAS = ['Esto es una motosierra', 'Manza, cagaprisas hasta roncando', 'Sergio ronca en estéreo', 'Y luego el tardón soy yo', '¿Quién eligió triple?', 'He dormido en obras más tranquilas'];
  const DADO = { almohada: ['¿Mmm…? Gracias…', 'Zzz… blandito…'], zapatilla: ['¡Ay! ¿Qué…? Zzz…', '¡Ay! Zzz…'], calcetin: ['Puaj… Zzz…', '¿Huele a queso? Zzz…'] };
  const AL_GANAR = ['Manza: «He dormido genial, ¡venga, a esquiar!»', 'Sergio: «¿Ronqué? Yo no ronco»', 'Alberto: «Cinco minutitos…»', 'Sergio: «¿Por qué tengo un calcetín en la cara?»', 'Manza: «Tardón, ¿aún en la cama?»'];
  const AL_PERDER = ['Sergio: «¿Quién hacía ese ruido?»', 'Manza: «Así llegamos antes a las pistas»', 'Alberto: «Os odio a los dos»'];

  let e, L, estado = 'juego', tEstado = 0, noche = 0, puntos = 0, record = +lee('hotel.record') || 0, ayuda = !lee('hotel.ayuda');

  function mide() {
    const ancha = W > H, fy = arriba + (ancha ? 60 : 38), fw = ancha ? Math.floor(W * .28) : W - 16, fh = ancha ? H - fy - 12 : Math.floor(Math.min(80, H * .18));
    const x = ancha ? fw + 18 : 0, y = ancha ? arriba + 32 : fy + fh + 6, w = W - x, barra = 38 + Math.floor(abajo * .7), suelo = H - barra;
    const cy = y + Math.max(12, Math.min(26, (suelo - y - 150) * .3));
    L = { ancha, fachada: { x: 8, y: fy, w: fw, h: fh }, x, y, w, h: H - y, suelo, barra,
      manza: { x: Math.floor(x + Math.max(9, w * .5 - 130)), y: cy, w: 58, h: 80 }, sergio: { x: Math.floor(Math.min(W - 67, x + w * .5 + 72)), y: cy, w: 58, h: 80 } };
    L.puerta = { x: Math.floor(x + w / 2 - 17), y: y + 2, w: 34, h: 50 };
    L.yo = [Math.floor(x + w / 2), suelo - 10];
    L.tiron = Math.hypot(L.yo[0] - L.manza.x - 29, L.yo[1] - 40 - L.manza.y - 22) / ESTIRA;
    const aw = Math.floor(Math.min(64, (w - 12) / 3)); L.armas = Object.keys(ARMAS).map((k, i) => ({ k, x: Math.floor(x + w / 2 - aw * 1.5 + i * aw), y: suelo + 3, w: aw - 4, h: 31 }));
  }

  function empieza(seguir) {
    if (!seguir) { noche = 0; puntos = 0; }
    const fijo = [[.2, 'movil'], [.42, 'visita'], [.66, 'monstruo']];      // la primera noche presenta las sorpresas de una en una
    const lista = noche === 0 ? fijo : [.14, .3, .45, .6, .74, .87].slice(0, 4 + Math.min(2, noche)).map((f, i, l) => [f, ['movil', 'visita', 'monstruo'][(i + noche) % 3]]);
    e = { t: 0, ruido: 0, vecinos: 0, racha: 0, callados: 0, textos: [], bocadillo: null, prox: 6, dedo: null, temblor: 0, arma: 'almohada', armas: { almohada: 0, zapatilla: 0, calcetin: 0 }, vuelan: [], caidos: [],
      parpado: 0, frito: false, tira: 0, sorpresas: lista, evento: null, tirado: false,
      manza: { nivel: .2, calma: 0, ciclo: 0, giro: 0, puesto: null, golpe: 0, tope: 0 }, sergio: { nivel: 0, calma: 3.5, ciclo: .5, giro: 0, puesto: null, golpe: 0, tope: 0 } };
    pasaA('juego'); Musica.modo('hotel');
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  const letrero = (texto, c, x, y) => e.textos.push({ texto, c, x, y, t: 0 });
  const dice = (quien, texto) => { e.bocadillo = { quien, texto, t: 1 + texto.length * .05 }; };
  const cabeza = q => [L[q].x + 29 + e[q].giro, L[q].y + 22];
  const mano = () => [L.yo[0], L.yo[1] - 40];
  // Dónde caerá lo que se lanza, según cuánto y hacia dónde se ha estirado
  function destino() {
    let dx = e.dedo.x - e.dedo.x0, dy = e.dedo.y - e.dedo.y0; const m = Math.hypot(dx, dy); if (m > TIRON_MAX) { dx *= TIRON_MAX / m; dy *= TIRON_MAX / m; }
    const [x, y] = mano(); return [Math.max(L.x + 4, Math.min(W - 4, x - dx * L.tiron)), Math.max(L.y + 6, Math.min(L.suelo, y - dy * L.tiron))];
  }

  // ---------- Controles ----------
  function pulsa(x, y) {
    if (estado !== 'juego') return; const ev = e.evento;
    if (ev && ev.tipo === 'visita' && ev.fase === 'mira') return pillado();
    if (ev && ev.tipo === 'monstruo') { e.dedo = { x0: x, y0: y, x, y }; return; }
    if (ev && ev.tipo === 'movil' && !e.frito && Math.hypot(x - ev.x, y - ev.y) < 25) return cazaMovil();
    const a = L.armas.find(a => x >= a.x - 2 && x <= a.x + a.w + 2 && y >= a.y - 2); if (a) { e.arma = a.k; Musica.tic(); return; }
    e.dedo = { x0: x, y0: y, x, y };
  }
  function mueve(x, y) { if (e && e.dedo) { e.dedo.x = x; e.dedo.y = y; } }
  function suelta() {
    if (estado !== 'juego' || !e.dedo) { if (e) e.dedo = null; return; }
    const dy = e.dedo.y - e.dedo.y0, ev = e.evento; if (ev && ev.tipo === 'monstruo') { e.dedo = null; return; }
    if (dy < -16) abreOjos(); else if (dy > 7 && !e.frito) lanza(...destino()); e.dedo = null;
  }
  function abreOjos() {
    if (e.parpado < .12) return; e.parpado = Math.max(0, e.parpado - (e.frito ? .36 : .6)); Musica.salto();
    if (e.frito && e.parpado < .4) { e.frito = false; e.parpado = .1; dice('alberto', '¡Estoy, estoy!'); Musica.premio(); }
  }
  function lanza(x, y) {
    const k = e.arma; if (e.armas[k] > 0) { letrero('Aún no ha vuelto', '#ffe06b', L.yo[0], L.yo[1] - 66); Musica.falla(); return; }
    const [x0, y0] = mano(); e.vuelan.push({ k, x0, y0, x, y, t: 0 }); e.armas[k] = ARMAS[k].espera + ARMAS[k].vuelo; e.tira = .25; e.tirado = true; Musica.lanza();
    if (ARMAS[k].espera > 2) { const libre = Object.keys(ARMAS).find(a => e.armas[a] <= 0); if (libre) e.arma = libre; }
  }
  function aterriza(v) {
    const a = ARMAS[v.k], ev = e.evento;
    if (ev && ev.tipo === 'movil' && Math.hypot(v.x - ev.x, v.y - ev.y) < a.r) { ev.vidas = 1; cazaMovil(); return; }
    const q = ['manza', 'sergio'].find(q => { const [x, y] = cabeza(q); return Math.hypot(v.x - x, (v.y - y) * .9) < a.r; });
    if (!q) {
      e.racha = 0; e.caidos.push({ ...v, t: 0 }); Musica.falla(); letrero(a.ruido ? '¡Qué estruendo!' : '¡Fuera!', '#ff9aa8', v.x, v.y - 8); if (a.ruido) { e.ruido += a.ruido; Musica.zapatilla(); } return;
    }
    const p = e[q], [x, y] = cabeza(q); p.golpe = .3; Musica[v.k](); e.temblor = .1;
    if (p.nivel < .08 && p.calma > 0) { letrero('¡Si no roncaba!', '#ffe06b', x, y - 20); e.ruido += 3; e.racha = 0; return; }
    const diana = Math.hypot(v.x - x, v.y - y) < 8; e.racha++; calla(q, a.calma, (diana ? 150 : 100) * Math.min(e.racha, 5), diana); p.puesto = v.k === 'zapatilla' ? null : v.k;
    if (Math.random() < .55) dice(q, alAzar(DADO[v.k]));
  }
  function calla(q, calma, pts, diana) {
    const p = e[q], [x, y] = cabeza(q); p.nivel = 0; p.tope = 0; p.calma = calma * Math.max(.55, 1 - noche * .08) + Math.random() * .8; e.callados++; puntos += pts;
    letrero(`${diana ? '¡Diana! ' : ''}+${pts}`, '#7dffcf', x, y - 18); Musica.aplasta(Math.min(e.racha, 6));
  }

  // ---------- Sorpresas de la noche ----------
  function sorpresa(tipo) {
    if (tipo === 'movil') { e.evento = { tipo, x: L.x + 30, y: L.suelo - 30, x0: 0, y0: 0, x1: 0, y1: 0, salto: 0, vidas: 3, t: 0 }; brinca(); dice('manza', '¡Que perdemos el bus!'); }
    if (tipo === 'visita') { e.evento = { tipo, fase: 'aviso', t: 0 }; Musica.puerta(); }
    if (tipo === 'monstruo') { const q = e.manza.nivel > e.sergio.nivel ? 'manza' : 'sergio'; e[q].nivel = 1; e.dedo = null; e.evento = { tipo, q, t: 0, puesta: 0, cx: 0, cy: 0 }; e.temblor = .5; }
  }
  function brinca() {
    const ev = e.evento; ev.x0 = ev.x; ev.y0 = ev.y; let i = 0;
    do { ev.x1 = L.x + 20 + Math.random() * (L.w - 40); ev.y1 = L.manza.y + 98 + Math.random() * Math.max(6, L.suelo - L.manza.y - 122); } while (i++ < 12 && (Math.hypot(ev.x1 - ev.x, ev.y1 - ev.y) < 45 || Math.abs(ev.x1 - L.yo[0]) < 26));
    ev.salto = 0;
  }
  function cazaMovil() {
    const ev = e.evento; ev.vidas--; Musica.aplasta(3 - ev.vidas); e.temblor = .06;
    if (ev.vidas > 0) { letrero('¡Se escapa!', '#ffe06b', ev.x, ev.y - 16); brinca(); return; }
    puntos += 300; letrero('¡Apagado! +300', '#7dffcf', ev.x, ev.y - 14); e.evento = null; dice('alberto', '¡Una alarma a estas horas, cagaprisas!'); Musica.premio();
  }
  function pillado() { const ev = e.evento; ev.fase = 'pillado'; ev.t = 0; e.dedo = null; e.ruido += 20; e.racha = 0; e.temblor = .3; Musica.pillado(); }
  // En la visión de cerca: tamaño y sitio de la cara y de la nariz
  function primerPlano() {
    const ev = e.evento, k = Math.max(3, Math.min(5, Math.floor(Math.min(L.w / 40, (L.suelo - L.y) / 46)))), vaiven = 10 + 12 * Math.min(1, noche / 3 + .3), sx = Math.sin(ev.t * 2.3) * vaiven, sy = Math.sin(ev.t * 3.7) * 5;
    const x = L.x + L.w / 2 - 16 * k + sx, y = L.y + (L.suelo - L.y) * .52 - 17 * k + sy; return { k, x, y, nariz: [x + 21 * k, y + 19.5 * k] };
  }

  // ---------- Reglas ----------
  function paso(dt) {
    tEstado += dt; e.temblor = Math.max(0, e.temblor - dt); e.textos.forEach(x => x.t += dt); e.textos = e.textos.filter(x => x.t < 1);
    if (e.bocadillo && (e.bocadillo.t -= dt) <= 0) e.bocadillo = null;
    e.caidos.forEach(c => c.t += dt); e.caidos = e.caidos.filter(c => c.t < 1.2);
    if (estado !== 'juego') return;
    const ev = e.evento, visita = ev && ev.tipo === 'visita' && ev.fase !== 'aviso', cerca = ev && ev.tipo === 'monstruo';
    e.t += cerca ? dt * .35 : dt; const f = e.t / NOCHE; let molesta = 0;
    for (const q of ['manza', 'sergio']) {
      const p = e[q]; p.golpe = Math.max(0, p.golpe - dt);
      if (p.calma > 0) { if ((p.calma -= dt) <= 0) p.puesto = null; } else if (!visita && !(cerca && ev.q !== q)) p.nivel = Math.min(1, p.nivel + dt * subida(noche, f) * (q === 'sergio' ? 1.08 : 1));
      p.giro = Math.sin(e.t * (1.3 + noche * .25) + (q === 'manza' ? 0 : 2)) * (3 + 8 * p.nivel + Math.min(4, noche));
      if (p.nivel > UMBRAL) molesta += p.nivel - UMBRAL;
      // el volumen sube con el nivel del ronquido
      const antes = p.ciclo; p.ciclo = (p.ciclo + dt / 1.55) % 1; if (p.ciclo < antes && p.nivel > .06) Musica.ronquido(.1 + 1.15 * p.nivel ** 1.4, q === 'manza' ? 92 : 68);
      p.tope = p.nivel >= 1 ? p.tope + dt : 0; if (p.tope > 2.2 && !ev) { p.tope = 0; sorpresa('monstruo'); }
    }
    for (const k in e.armas) e.armas[k] = Math.max(0, e.armas[k] - dt); e.tira = Math.max(0, e.tira - dt);
    e.vuelan.forEach(v => { v.t += dt / ARMAS[v.k].vuelo; if (v.t >= 1) aterriza(v); }); e.vuelan = e.vuelan.filter(v => v.t < 1);

    // párpados
    if (!e.frito && !cerca && !visita) { e.parpado = Math.min(1, e.parpado + dt * sueno(noche)); if (e.parpado >= 1) { e.frito = true; e.dedo = null; e.racha = 0; Musica.castigo(); } }

    // sorpresas
    if (!e.evento && e.sorpresas.length && f > e.sorpresas[0][0] && !e.frito && !e.vuelan.length) sorpresa(e.sorpresas.shift()[1]);
    else if (ev) {
      const antes = ev.t; ev.t += dt;
      if (ev.tipo === 'movil') { ev.salto = Math.min(1, ev.salto + dt * 3); ev.x = ev.x0 + (ev.x1 - ev.x0) * ev.salto; ev.y = ev.y0 + (ev.y1 - ev.y0) * ev.salto; molesta += .4; if (Math.floor(antes / .75) !== Math.floor(ev.t / .75) || antes === 0) Musica.alarma(); if (ev.t % 2.4 < antes % 2.4) brinca(); }
      if (ev.tipo === 'visita') {
        if (ev.fase === 'aviso' && ev.t > AVISO) { ev.fase = 'mira'; ev.t = 0; if (e.dedo) pillado(); }
        else if (ev.fase === 'mira' && ev.t > MIRA) { e.evento = null; e.ruido = Math.max(0, e.ruido - 18); puntos += 250; letrero('¡Ha colado! +250', '#7dffcf', L.x + L.w / 2, L.y + 74); Musica.premio(); }
        else if (ev.fase === 'pillado' && ev.t > 1.3) e.evento = null;
      }
      if (ev.tipo === 'monstruo') {
        if (e.dedo) { const { nariz } = primerPlano(), bien = Math.hypot(e.dedo.x - nariz[0], e.dedo.y - 20 - nariz[1]) < 17; ev.puesta = bien ? ev.puesta + dt : Math.max(0, ev.puesta - dt * 2); } else ev.puesta = 0;
        if (ev.puesta > .4) { e.evento = null; e.dedo = null; e[ev.q].puesto = 'pinza'; e.racha++; Musica.pinza(); calla(ev.q, 8, 400); e.ruido = Math.max(0, e.ruido - 8); }
        else if (ev.t > 6) { e.evento = null; e.dedo = null; e.ruido += 16; e[ev.q].nivel = .7; e.racha = 0; letrero('¡Qué bestia!', '#ff9aa8', L.x + L.w / 2, L.y + 74); Musica.choque(); }
      }
    }
    if (visita) molesta = 0;
    if (cerca) molesta *= .5;
    e.ruido = Math.max(0, e.ruido + (molesta > 0 ? molesta * RUIDO : -CALMA) * dt);
    const v = Math.min(VECINOS, Math.floor(e.ruido / 100 * VECINOS + .001)); if (v > e.vecinos) Musica.vecino(); e.vecinos = v;
    Musica.modo(e.ruido > 60 ? 'hotelprisa' : 'hotel');
    if (!e.bocadillo && !e.evento && (e.prox -= dt) < 0) { e.prox = 5 + Math.random() * 4; const q = Math.random() < .5 ? 'alberto' : alAzar(['manza', 'sergio']); if (!(q === 'alberto' && e.frito)) dice(q, alAzar(q === 'alberto' ? QUEJAS : SUENOS[q])); }
    if (e.ruido >= 100) termina(false); else if (e.t >= NOCHE) termina(true);
  }
  function termina(bien) {
    e.dedo = null; e.evento = null; e.bocadillo = null; e.vuelan = [];
    if (bien) { puntos += Math.round((100 - e.ruido) * 10); ayuda = false; guarda('hotel.ayuda', '1'); Musica.victoria(); } else { e.vecinos = VECINOS; Musica.derrota(); }
    e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('hotel.record', record); }
    e.pulla = alAzar(bien ? AL_GANAR : AL_PERDER); pasaA(bien ? 'victoria' : 'derrota'); Musica.modo('menu');
  }

  // ---------- Dibujo ----------
  const COSAS = {
    almohada: contorno(lienzo(24, 16, r => { r(1, 1, 22, 14, '#fff'); r(0, 0, 3, 3, '#fff'); r(21, 0, 3, 3, '#fff'); r(0, 13, 3, 3, '#fff'); r(21, 13, 3, 3, '#fff'); r(2, 11, 20, 3, '#cfc4e0'); r(6, 4, 9, 1, '#e4dcf0'); })),
    zapatilla: contorno(lienzo(20, 12, r => { r(1, 1, 8, 8, '#e2364f'); r(8, 4, 8, 5, '#e2364f'); r(15, 5, 4, 4, '#fff'); r(9, 4, 2, 1, '#fff'); r(11, 5, 2, 1, '#fff'); r(1, 1, 7, 2, '#ff7f86'); r(0, 9, 20, 3, '#fff1dc'); })),
    calcetin: contorno(lienzo(16, 19, r => { r(3, 0, 8, 12, '#d9e06b'); r(3, 0, 8, 3, '#fff'); r(3, 4, 8, 1, '#5fa04a'); r(3, 6, 8, 1, '#5fa04a'); r(3, 11, 12, 7, '#d9e06b'); r(12, 12, 4, 5, '#5fa04a'); r(3, 14, 4, 4, '#b0b84a'); })),
    pinza: contorno(lienzo(11, 22, r => { r(1, 0, 4, 20, '#e8b36a'); r(6, 0, 4, 20, '#cf8a58'); r(0, 8, 11, 3, '#cfc4e0'); r(2, 19, 3, 3, '#cf8a58'); r(6, 19, 3, 3, '#a5603a'); }))
  };
  const pon = (img, x, y, k = 1) => g.drawImage(img, Math.floor(x - img.width * k / 2), Math.floor(y - img.height * k / 2), Math.round(img.width * k), Math.round(img.height * k));
  // El hotel por fuera: cada ventana encendida es un vecino despierto.
  function fachada() {
    const { x, y, w, h } = L.fachada, cols = L.ancha ? 2 : 4, filas = VECINOS / cols, cw = Math.floor((w - 8) / cols), ch = Math.floor((h - 16) / filas), a = azar(31);
    caja(x, y + 9, w, h - 9, TINTA); caja(x + 1, y + 10, w - 2, h - 11, '#5b3a63'); for (let k = 0; k < h - 14; k += 5) for (let j = (k / 5 % 2) * 6; j < w - 8; j += 12) caja(x + 2 + j, y + 12 + k, 8, 1, '#6b4873');
    caja(x - 4, y + 3, w + 8, 8, TINTA); caja(x - 3, y + 2, w + 6, 7, '#f4ecff'); caja(x + 6, y, w - 12, 3, '#f4ecff'); for (let j = 4; j < w; j += 15) caja(x + j, y + 9, 6, 2 + j % 3, '#d9ccff');
    for (let i = 0; i < VECINOS; i++) {
      // se van encendiendo en un orden salpicado
      const orden = [5, 2, 7, 0, 3, 6, 1, 4].indexOf(i), luz = orden < e.vecinos, vx = x + 4 + (i % cols) * cw + Math.floor((cw - 26) / 2), vy = y + 14 + Math.floor(i / cols) * ch, vh = Math.min(26, ch - 5), pelo = ['#3a2a2a', '#c9c2bf', '#a5603a', '#1e1a26'][Math.floor(a() * 4)], piel = ['#ecb497', '#a86b4c', '#f2c7a6'][Math.floor(a() * 3)];
      caja(vx - 1, vy - 1, 28, vh + 2, TINTA); caja(vx, vy, 26, vh, luz ? '#ffd873' : '#1b2150'); caja(vx - 2, vy + vh, 30, 3, '#f4ecff');
      if (luz) { const s = Math.floor(t * 9 + i) % 2, by = vy + vh; caja(vx + 7, by - 14 + s, 12, 14, piel); caja(vx + 6, by - 17 + s, 14, 5, pelo); caja(vx + 9, by - 10 + s, 2, 2, TINTA); caja(vx + 15, by - 10 + s, 2, 2, TINTA); caja(vx + 8, by - 12 + s, 4, 1, TINTA); caja(vx + 14, by - 12 + s, 4, 1, TINTA); caja(vx + 11, by - 6 + s, 4, 2, TINTA); }
      else { caja(vx + 13, vy, 1, vh, '#343c7c'); caja(vx + 2, vy + 2, 5, 1, '#343c7c'); }
    }
  }
  function habitacion() {
    const { x, y, w, h, puerta: d } = L, pared = 46, r = caja, ev = e.evento, abierta = ev && ev.tipo === 'visita' && ev.fase !== 'aviso';
    r(x, y - 3, w, 3, TINTA); r(x, y, w, pared, '#30356e'); for (let j = 0; j < w; j += 14) r(x + j, y, 5, pared, '#363c7a'); r(x, y + pared - 4, w, 4, '#22264f');
    r(x, y + pared, w, h - pared, '#5a3d68'); for (let k = 0; k * 11 < h - pared; k++) { r(x, y + pared + k * 11, w, 1, '#4b3159'); for (let j = (k % 2) * 34 + 12; j < w; j += 68) r(x + j, y + pared + k * 11, 1, 11, '#4b3159'); }
    // puerta, con el recepcionista cuando viene
    const toc = ev && ev.tipo === 'visita' && ev.fase === 'aviso' && ev.t % .4 < .12 ? 1 : 0;
    r(d.x - 3, d.y - 3, d.w + 6, d.h + 1, TINTA); r(d.x - 2, d.y - 2, d.w + 4, d.h, '#cf8a58');
    if (abierta) {
      const a = d.x + d.w / 2, m = ev.fase === 'pillado'; r(d.x, d.y, d.w, d.h - 2, '#ffe9a8'); r(a - 11, d.y + 26, 22, 22, '#a81f45'); r(a - 1, d.y + 26, 2, 22, '#ffd34d'); r(a - 7, d.y + 9, 14, 17, '#e9b18f'); r(a - 9, d.y + 4, 18, 6, '#a81f45'); r(a - 9, d.y + 9, 18, 2, '#ffd34d');
      r(a - 5, d.y + 14, 3, 3, TINTA); r(a + 3, d.y + 14, 3, 3, TINTA); r(a - 6, d.y + (m ? 13 : 12), 5, 1, TINTA); r(a + 2, d.y + (m ? 13 : 12), 5, 1, TINTA); r(a - 4, d.y + 19, 8, 2, '#6b3b22'); if (m) r(a - 3, d.y + 21, 6, 4, TINTA);
    } else { r(d.x + toc, d.y, d.w, d.h - 2, '#a5603a'); r(d.x + 4 + toc, d.y + 4, d.w - 8, 16, '#8a4c2e'); r(d.x + 4 + toc, d.y + 25, d.w - 8, 18, '#8a4c2e'); r(d.x + d.w - 6 + toc, d.y + 22, 3, 3, '#ffd98a'); }
    // cama de Alberto
    const [ax, ay] = L.yo; r(ax - 48, ay - 18, 96, 28, TINTA); r(ax - 47, ay - 17, 94, 26, '#e9e2f5'); r(ax + 20, ay - 15, 24, 18, '#fff'); r(ax - 47, ay - 3, 94, 12, '#d9713a'); r(ax - 47, ay - 5, 94, 4, '#ffb07a'); for (let i = 0; i < 6; i++) r(ax - 40 + i * 16, ay + 1, 7, 8, '#b85526');
  }
  function cama(q) {
    const p = e[q], o = L[q], fuerte = estado === 'juego' && p.nivel > .6, sx = fuerte ? Math.round(Math.sin(t * 50) * (p.nivel - .4) * 2) : 0, x = o.x + sx, y = o.y, [c, luz, osc] = q === 'manza' ? ['#1f8f9b', '#4fc4c8', '#16697a'] : ['#8b4f9e', '#b57cc6', '#663a7c'];
    const ronca = p.nivel > .06 && p.ciclo < .5, sopla = Math.round(Math.sin(p.ciclo * 6.28) * (1 + p.nivel * 2)), gx = Math.round(p.giro);
    caja(x - 1, y - 1, 60, 84, TINTA); caja(x, y, 58, 11, '#a5603a'); caja(x, y, 58, 2, '#cf8a58'); caja(x, y + 9, 58, 71, '#e9e2f5'); caja(x, y + 78, 58, 4, '#7a4227'); caja(x + 3, y + 9, 52, 22, '#ffffff'); caja(x + 3, y + 29, 52, 2, '#cfc4e0');
    g.drawImage(PERSONAJES[q][ronca ? 'ronca' : 'dormido'], x + 13 + gx, y + 5 + (p.golpe > 0 ? 3 : 0));
    caja(x + 1, y + 38 - sopla, 56, 40 + sopla, c); caja(x + 1, y + 36 - sopla, 56, 6, luz); for (let i = 0; i < 3; i++) caja(x + 1, y + 49 + i * 10, 56, 2, i % 2 ? luz : osc); caja(x + 18, y + 45 - sopla, 22, 2, luz); caja(x + 1, y + 74, 56, 4, osc);
    // lo que se le ha quedado encima
    if (p.puesto === 'almohada') pon(COSAS.almohada, x + 30 + gx, y + 27, 1.15);
    if (p.puesto === 'calcetin') { pon(COSAS.calcetin, x + 33 + gx, y + 25, 1.1); g.fillStyle = '#b6e06b'; for (let i = 0; i < 3; i++) { const f = (t * .8 + i / 3) % 1; g.fillRect(Math.floor(x + 22 + i * 10 + gx + Math.sin(f * 8) * 3), Math.floor(y + 10 - f * 16), 2, 4); } }
    if (p.puesto === 'pinza') pon(COSAS.pinza, x + 34 + gx, y + 30, .8);
    if (p.golpe > 0) for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 5; caja(x + 28 + gx + Math.cos(a) * 20, y + 18 + Math.sin(a) * 11, 3, 3, '#ffe06b'); }
    // termómetro del ronquido
    const bx = q === 'manza' ? o.x + 61 : o.x - 9, alto = 50, n = Math.round(p.nivel * alto); caja(bx - 1, y + 5, 8, alto + 2, TINTA); caja(bx, y + 6, 6, alto, '#3a2d59'); caja(bx, y + 6 + alto - n, 6, n, p.nivel > .7 ? '#ff4f5e' : p.nivel > UMBRAL ? '#ffb03a' : '#5fe0a8'); caja(bx, y + 6 + alto - Math.round(UMBRAL * alto), 6, 1, '#fff');
    if (estado !== 'juego') return;
    // ondas y zetas que crecen con el volumen
    if (p.nivel > .06) { const lado = q === 'manza' ? 1 : -1, gr = p.nivel > .7; for (let i = 0; i < 3; i++) { const f = (t * .75 + i / 3) % 1; if (f < .85) txt(gr ? 'Z' : 'z', o.x + 29 + lado * (14 + f * 14), y + 14 - f * 30, gr ? '#ff9aa8' : '#d8fbff', gr ? 16 : 8); } }
    if (p.nivel > .5 && ronca) { g.fillStyle = p.nivel > .7 ? '#ff9aa8' : '#ffe06b'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = 21 + i * 5 + p.ciclo * 8, m = 5 + i * 3; g.fillRect(Math.floor(x + 29 + gx + s * k), Math.floor(y + 21 - m), 2, m * 2); } }
  }
  function alberto() {
    const [x, y] = L.yo, ev = e.evento, finge = ev && ev.tipo === 'visita' && ev.fase === 'mira';
    if (e.frito || finge) { g.drawImage(PERSONAJES.dormido, x - 34, y - 45); if (e.frito) for (let i = 0; i < 2; i++) { const f = (t * .7 + i / 2) % 1; txt('z', x + 14 + f * 14, y - 44 - f * 18, '#d8fbff'); } return; }
    const asusta = e.ruido > 60 || (ev && ev.tipo !== 'movil') || estado === 'derrota', cara = estado === 'victoria' ? 'feliz' : asusta ? 'panico' : 'normal', pie = e.tira > 0 || (e.dedo && e.dedo.y - e.dedo.y0 > 7) ? 'salto' : 'quieto';
    g.drawImage(e.parpado > .5 && !asusta ? cansado(pie) : PERSONAJES.alberto[cara + pie], x - 24, y - 57);
    if (estado === 'juego' && e.armas[e.arma] <= 0) { const tira = e.dedo && e.dedo.y - e.dedo.y0 > 7, dx = tira ? Math.max(-12, Math.min(12, (e.dedo.x - e.dedo.x0) * .3)) : 14, dy = tira ? Math.min(14, (e.dedo.y - e.dedo.y0) * .3) : 0; pon(COSAS[e.arma], x + dx, y - (tira ? 56 : 22) + dy); }
  }
  // Alberto con los párpados caídos
  const cansados = {};
  const cansado = pie => cansados[pie] || (cansados[pie] = recorta(lienzo(ANCHO, ALTO, (r, c) => { pintaCuerpo(r, c, 'alberto', pie, 'normal'); for (const x of [19, 27]) { r(x, 17, 5, 3, '#c17f5e'); r(x, 20, 5, 1, TINTA); } r(20, 25, 12, 6, '#5a4038'); r(22, 27, 6, 2, '#8d3b35'); })));

  // Trayectoria prevista mientras se apunta
  function mira() {
    const d = e.dedo; if (!d || estado !== 'juego' || e.frito || (e.evento && e.evento.tipo !== 'movil') || d.y - d.y0 <= 7) return;
    const [x0, y0] = mano(), [x, y] = destino(), listo = e.armas[e.arma] <= 0, r = ARMAS[e.arma].r, c = listo ? '#fff8ea' : '#8d79bd';
    for (let i = 1; i < 12; i++) { const f = (i + t * 3 % 1) / 12, s = i % 3 ? 2 : 3; caja(x0 + (x - x0) * f - 1, y0 + (y - y0) * f - Math.sin(f * Math.PI) * 34 - 1, s + 1, s + 1, TINTA); caja(x0 + (x - x0) * f - 1, y0 + (y - y0) * f - Math.sin(f * Math.PI) * 34 - 1, s, s, c); }
    const k = Math.round(r * .7); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = x + a * k, py = y + b * k; caja(px - (a > 0 ? 6 : 1), py - 1, 8, 4, TINTA); caja(px - 1, py - (b > 0 ? 6 : 1), 4, 8, TINTA); caja(px - (a > 0 ? 5 : 0), py, 6, 2, '#ff4f5e'); caja(px, py - (b > 0 ? 5 : 0), 2, 6, '#ff4f5e'); }
    // goma del tirachinas, bajo el dedo
    const n = Math.min(1, Math.hypot(d.x - d.x0, d.y - d.y0) / TIRON_MAX); g.globalAlpha = .6; caja(d.x0 - 3, d.y0 - 3, 6, 6, '#fff8ea'); for (let i = 1; i < 6; i++) caja(d.x0 + (d.x - d.x0) * i / 6 - 1, d.y0 + (d.y - d.y0) * i / 6 - 1, 3, 3, n > .98 ? '#ff4f5e' : '#fff8ea'); g.globalAlpha = 1;
  }
  function proyectiles() {
    for (const c of e.caidos) { g.globalAlpha = Math.max(0, 1 - c.t); pon(COSAS[c.k], c.x, c.y); g.globalAlpha = 1; }
    for (const v of e.vuelan) { const x = v.x0 + (v.x - v.x0) * v.t, y = v.y0 + (v.y - v.y0) * v.t; caja(x - 7, y + 4, 14, 3, 'rgba(23,11,43,.35)'); g.save(); g.translate(Math.floor(x), Math.floor(y - Math.sin(v.t * Math.PI) * 34)); g.rotate(Math.round(v.t * 6) * Math.PI / 2); pon(COSAS[v.k], 0, 0, 1 + Math.sin(v.t * Math.PI) * .35); g.restore(); }
  }
  function movil() {
    const ev = e.evento; if (!ev || ev.tipo !== 'movil') return; const x = Math.floor(ev.x + Math.sin(t * 60) * 2), y = Math.floor(ev.y - Math.sin(ev.salto * Math.PI) * 24);
    caja(ev.x - 9, ev.y + 11, 18, 3, 'rgba(23,11,43,.4)'); caja(x - 9, y - 12, 18, 24, TINTA); caja(x - 8, y - 11, 16, 22, '#3a2d59'); caja(x - 7, y - 9, 14, 17, t % .3 < .15 ? '#ff4f5e' : '#fff'); caja(x - 3, y - 5, 6, 7, '#fff8ea'); caja(x - 1, y - 4, 1, 4, TINTA); caja(x - 1, y - 1, 3, 1, TINTA);
    for (const k of [13, 18]) { caja(x - k, y - 6, 2, 11, '#ffe06b'); caja(x + k - 2, y - 6, 2, 11, '#ffe06b'); } if (t % .5 < .36) txt('¡Tócalo!', Math.max(L.x + 36, Math.min(W - 36, x)), y - 26, '#ffe06b');
  }
  // Linterna del recepcionista barriendo la habitación
  function linterna() {
    const ev = e.evento; if (!ev || ev.tipo !== 'visita' || ev.fase === 'aviso') return; const x0 = L.puerta.x + 17, y0 = L.puerta.y + 34, m = ev.fase === 'pillado', fx = m ? L.yo[0] : L.x + L.w / 2 + Math.sin(ev.t * 3.2) * L.w * .4, fy = L.suelo - 12;
    g.fillStyle = 'rgba(13,6,32,.5)'; const d = L.puerta, bajo = d.y + d.h - 3; g.fillRect(L.x, L.y, d.x - 2 - L.x, bajo - L.y); g.fillRect(d.x + d.w + 2, L.y, W - d.x - d.w - 2, bajo - L.y); g.fillRect(L.x, bajo, L.w, L.suelo - bajo); g.save(); g.beginPath(); g.moveTo(x0 - 3, y0); g.lineTo(fx - 38, fy); g.lineTo(fx + 38, fy); g.lineTo(x0 + 3, y0); g.closePath(); g.fillStyle = m ? 'rgba(255,120,130,.5)' : 'rgba(255,240,170,.42)'; g.fill(); g.restore();
  }
  function monstruo() {
    const ev = e.evento; if (!ev || ev.tipo !== 'monstruo') return; const { k, x, y, nariz } = primerPlano(), cx = L.x + L.w / 2, cy = L.y + (L.suelo - L.y) * .5, h = L.suelo - L.y + L.barra;
    caja(L.x, L.y, L.w, h, ev.q === 'manza' ? '#123f52' : '#3f2257'); g.save(); g.beginPath(); g.rect(L.x, L.y, L.w, h); g.clip();
    for (let i = 0; i < 12; i += 2) { const a = i * Math.PI / 6 + t * .5, b = a + Math.PI / 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 400, cy + Math.sin(a) * 400); g.lineTo(cx + Math.cos(b) * 400, cy + Math.sin(b) * 400); g.closePath(); g.fillStyle = ev.q === 'manza' ? '#1a5c70' : '#5c3478'; g.fill(); }
    const ronca = e[ev.q].ciclo < .5, s = ronca ? Math.round(Math.sin(t * 55) * 2) : 0; g.drawImage(PERSONAJES[ev.q][ronca ? 'ronca' : 'dormido'], Math.floor(x + s), Math.floor(y), 32 * k, 34 * k);
    if (ronca) for (let i = 0; i < 3; i++) { const f = (t * 1.3 + i / 3) % 1; txt('Z', cx + (i - 1) * 50 + f * 14, y - 4 - f * 14, '#ff9aa8', 16); }
    // la nariz marcada y la pinza, un poco por encima del dedo para que se vea
    const p = Math.round(Math.sin(t * 9) * 2); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { caja(nariz[0] + a * (17 + p) - 3, nariz[1] + b * (17 + p) - 3, 6, 6, TINTA); caja(nariz[0] + a * (17 + p) - 2, nariz[1] + b * (17 + p) - 2, 4, 4, '#ffe06b'); }
    pon(COSAS.pinza, e.dedo ? e.dedo.x : cx + 50, e.dedo ? e.dedo.y - 20 : L.suelo - 14, 2); g.restore();
    txt('¡Ronquido monstruo!', cx, L.y + 7, '#ff9aa8', 8); txt('Lleva la pinza a la nariz', cx, L.y + 19, '#fff8ea');
    const bw = Math.min(150, L.w - 20); caja(cx - bw / 2 - 1, L.y + 31, bw + 2, 8, TINTA); caja(cx - bw / 2, L.y + 32, bw * Math.max(0, 1 - ev.t / 6), 6, ev.t > 4 ? '#ff4f5e' : '#ffe06b'); if (ev.puesta > 0) { caja(nariz[0] - 21, nariz[1] + 26, 42, 7, TINTA); caja(nariz[0] - 20, nariz[1] + 27, 40 * Math.min(1, ev.puesta / .4), 5, '#5fe0a8'); }
  }
  function parpados() {
    if (estado !== 'juego' || (e.evento && e.evento.tipo === 'monstruo')) return; const k = e.frito ? .62 + e.parpado * .25 : Math.max(0, e.parpado - .3) * .85, alto = L.suelo - L.y;
    if (k > 0) { g.fillStyle = 'rgba(13,6,32,.94)'; for (let x = 0; x < L.w; x += 4) { const u = (x / L.w - .5) * 2, h = Math.floor(alto / 2 * Math.min(1, k * (.72 + .45 * u * u) + Math.sin(t * 2) * .02)); g.fillRect(L.x + x, L.y, 4, h); g.fillRect(L.x + x, L.suelo - h, 4, h); } }
    if (e.parpado > .52 || e.frito) {
      const cx = L.x + L.w / 2, y = L.y + 58, s = Math.floor(t * 14 % 10); if (e.frito) txt('¡Se ha dormido!', cx, y - 14, '#ff9aa8');
      if (e.frito || t % .7 < .5) { txt('Desliza hacia arriba', cx, y, '#ffe06b'); for (const dx of [-26, 0, 26]) for (let i = 0; i < 6; i++) caja(cx + dx - i - 1, y + 24 - s + i, 2 + i * 2, 1, '#ffe06b'); }
    }
  }
  function arsenal() {
    caja(L.x, L.suelo, L.w, H - L.suelo, TINTA); caja(L.x, L.suelo, L.w, 1, '#57468a');
    for (const a of L.armas) {
      const sel = e.arma === a.k, falta = e.armas[a.k], lista = falta <= 0; caja(a.x, a.y, a.w, a.h, sel ? '#ffc23d' : '#3a2d59'); caja(a.x + 2, a.y + 2, a.w - 4, a.h - 4, lista ? (sel ? '#fff8ea' : '#6d5a9e') : '#2a1b4d');
      g.globalAlpha = lista ? 1 : .35; pon(COSAS[a.k], a.x + a.w / 2, a.y + a.h / 2); g.globalAlpha = 1; if (!lista) { const f = falta / (ARMAS[a.k].espera + ARMAS[a.k].vuelo); caja(a.x + 4, a.y + a.h - 7, a.w - 8, 3, TINTA); caja(a.x + 4, a.y + a.h - 7, (a.w - 8) * (1 - f), 3, '#5fe0a8'); }
    }
  }
  function marcador() {
    const y = arriba + 8, min = 120 + Math.floor(Math.min(1, e.t / NOCHE) * 60) * 5, tope = L.ancha ? L.fachada.w + 8 : W - 10;
    txt(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, 10, y, '#ffe9a8', 16, 'left'); if (!L.ancha) txt('de 7:00', 84, y + 7, '#ffd9f0', 8, 'left');
    txt(L.ancha ? `Vecinos ${e.vecinos}/8` : `Vecinos ${e.vecinos}/${VECINOS}`, 10, y + (L.ancha ? 25 : 19), e.vecinos > 5 ? '#ff9aa8' : '#fff4e0', 8, 'left'); txt(puntos, tope, y + (L.ancha ? 38 : 19), '#fff4e0', 8, 'right');
    if (e.racha > 1) txt(`x${Math.min(5, e.racha)}`, L.ancha ? 10 : 122, y + (L.ancha ? 38 : 19), '#7dffcf', 8, 'left');
  }
  // Mano fantasma que enseña a lanzar hasta el primer tiro
  function leccion() {
    if (e.tirado || e.evento || noche || !ayuda) return; const [x, y] = mano(), f = Math.min(1, t * .7 % 1 * 1.5), px = x + 46 + 14 * f, py = y - 40 + 44 * f;
    const ty = Math.min(L.manza.y + 92, L.yo[1] - 86); txt('Tira hacia abajo,', L.x + L.w / 2, ty, '#fff4e0'); txt('apunta y suelta', L.x + L.w / 2, ty + 12, '#ffe06b');
    for (let i = 0; i < 6; i++) caja(x + 46 + 14 * f * i / 6, y - 40 + 44 * f * i / 6, 3, 3, '#fff8ea'); dedito(px - 5, py - 5);
  }
  function pinta() {
    g.drawImage(cielo(W, H, Math.min(1, e.t / NOCHE) * .8), 0, 0); g.save(); if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2));
    fachada(); habitacion(); cama('manza'); cama('sergio'); proyectiles(); linterna(); alberto(); movil(); mira(); arsenal(); parpados(); if (!(e.evento && e.evento.tipo === 'monstruo')) leccion(); monstruo();
    const ev = e.evento, cx = L.x + L.w / 2;
    if (ev && ev.tipo === 'visita') { const y = L.y + 60; if (ev.fase === 'aviso') { txt('¡Toc, toc!', cx, y, '#ffe06b', 16 * 10 > L.w ? 8 : 16); txt('Suelta y no toques nada', cx, y + 20, '#fff8ea'); } else if (ev.fase === 'mira') { txt('Hazte el dormido', cx, y, '#fff8ea'); const w = 100; caja(cx - w / 2 - 1, y + 13, w + 2, 7, TINTA); caja(cx - w / 2, y + 14, w * Math.min(1, ev.t / MIRA), 5, '#5fe0a8'); } else txt('¡Te ha pillado!', cx, y, '#ff9aa8'); }
    if (e.bocadillo && !e.frito && !ev) { const q = e.bocadillo.quien; if (q === 'alberto') globo(e.bocadillo, L.yo[0], L.yo[1] - 60); else globo(e.bocadillo, L[q].x + 29, L[q].y + 2); }
    for (const x of e.textos) { const m = Math.min(L.w / 2 - 4, x.texto.length * 4 + 4); txt(x.texto, Math.max(L.x + m, Math.min(W - m, x.x)), Math.max(L.y + 4, x.y - x.t * 22), x.c); }
    g.restore(); marcador();
    if (estado === 'juego' && e.t < 1.8 && !e.evento && (noche || !ayuda)) txt(`Noche ${noche + 1}`, cx, L.manza.y + 98, '#fff4e0', 16);
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > 1) cartel('¡Son las 7!', `Nadie os ha echado. ${e.pulla}`, marcas, [['Seguir a la pista', () => ve('esqui')], ['Otra noche', () => { noche++; empieza(true); }]]);
    if (estado === 'derrota' && tEstado > 1.2) cartel('¡A la calle!', `Todo el hotel despierto. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  ESCENAS.hotel = { mide, entra: () => empieza(false), paso, pinta, pulsa, mueve, suelta, jugando: () => estado === 'juego',
    congela: () => { const c = [e, estado, tEstado, puntos, noche, ayuda]; return () => { [e, estado, tEstado, puntos, noche, ayuda] = c; }; } };
  // ---------- Guía: escenas del propio juego que se juegan solas ----------
  function escenario(manza = 0, sergio = 0) { noche = 0; puntos = 0; empieza(true); ayuda = false; e.sorpresas = []; e.prox = 999; e.tirado = true; for (const [q, n] of [['manza', manza], ['sergio', sergio]]) { e[q].nivel = n; e[q].calma = n ? 0 : 99; } }
  // Un lanzamiento completo con el dedo: apoya, estira apuntando a la cabeza y suelta
  const tira = (D, T, t0, q) => { const [x0, y0] = [L.yo[0] + 44, L.yo[1] - 58]; D.arrastra(T, t0, t0 + 1.1, () => [x0, y0], () => { const [hx, hy] = cabeza(q), [mx, my] = mano(); return [x0 + (mx - hx) / L.tiron, y0 + (my - hy) / L.tiron]; }); };
  const arma = k => { const a = L.armas.find(a => a.k === k); return [a.x + a.w / 2, a.y + a.h / 2]; };
  GUIAS.hotel = {
    titulo: '¡Que nos echan!', color: '#8b4f9e', sitio: 'arriba', debe: () => [...Object.keys(ARMAS), 'movil', 'visita', 'monstruo', 'parpados', 'vecinos'],
    demos: [
      { k: ['vecinos'], t: 'Que no os echen', x: () => `Si roncan fuerte, se despiertan los vecinos. Con ${VECINOS}, a la calle.`, sitio: 'centro', dur: 5, prepara: () => { escenario(.75, .9); e.ruido = 14; } },
      { k: ['almohada'], t: 'Estira y suelta', x: () => 'Tira hacia abajo y acierta en la cara.', dur: 6, prepara: () => escenario(.4, .7), cada: (T, D) => { tira(D, T, .7, 'sergio'); tira(D, T, 3.4, 'manza'); } },
      { k: ['zapatilla', 'calcetin'], t: 'Elige qué tirar', x: () => 'Zapatilla: calma más, pero no falles. Calcetín: el que más calma.', dur: 7.4, prepara: () => escenario(.3, .7), cada: (T, D) => { D.una(T, .6, () => D.toca(...arma('zapatilla'))); tira(D, T, 1.3, 'sergio'); D.una(T, 3.6, () => D.toca(...arma('calcetin'))); tira(D, T, 4.3, 'manza'); } },
      { k: ['parpados'], t: '¡Que se duerme!', x: () => 'Desliza hacia arriba para abrirle los ojos.', dur: 5.4, prepara: () => { escenario(); e.parpado = .78; }, cada: (T, D) => { const x = L.yo[0] + 40, y = L.yo[1] - 40; D.arrastra(T, 1.6, 2.1, () => [x, y], () => [x, y - 52]); if (T > 2.6 && T < 2.65) e.parpado = .62; D.arrastra(T, 3.6, 4.1, () => [x, y], () => [x, y - 52]); } },
      { k: ['movil'], t: 'La alarma de Manza', x: () => 'Caza el móvil: tócalo 3 veces.', dur: 5.2, prepara: () => { escenario(); sorpresa('movil'); e.bocadillo = null; }, cada: (T, D) => { const v = e.evento; if (v && v.salto >= 1 && T > .8 && D.libre(1)) D.toca(v.x, v.y); } },
      { k: ['visita'], t: '¡Toc, toc!', x: () => 'Suelta todo y no toques nada hasta que se vaya.', dur: 5, prepara: () => { escenario(); e.ruido = 30; }, cada: (T, D) => D.una(T, .5, () => sorpresa('visita')) },
      { k: ['monstruo'], t: 'Ronquido monstruo', x: () => 'Lleva la pinza a la nariz y aguanta.', dur: 5, prepara: () => { escenario(0, .9); sorpresa('monstruo'); }, cada: (T, D) => { if (e.evento) { const n = primerPlano().nariz; D.arrastra(T, .9, 2.9, () => [L.x + L.w / 2 + 44, L.suelo - 6], () => [n[0], n[1] + 20]); } } }
    ]
  };
  window.HOTEL = { pulsa, mueve, suelta, sorpresa, cabeza, mano, primerPlano, get e() { return e; }, get L() { return L; }, get estado() { return estado; }, get puntos() { return puntos; }, noche: n => { ve('hotel'); noche = n; empieza(true); } };
})();
