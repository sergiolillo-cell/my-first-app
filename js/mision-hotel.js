// Misión 2, dormir en el hotel: Alberto (el jugador) corre de cama en cama para callar a Manza y a Sergio.
(() => {
  // ---------- Ajustes de dificultad ----------
  const NOCHE = 70;                                                        // segundos; en el juego, de las 2:00 a las 7:00
  const subida = (n, f) => 1 / Math.max(3.2, 8.2 - 3.6 * f - n * .45);      // lo rápido que crece un ronquido (n = noche, f = 0..1 de la noche)
  const calmaDe = n => Math.max(1.4, 2.6 - n * .15) + Math.random() * 1.6;   // segundos de silencio tras callarle
  const UMBRAL = .38, RUIDO = 13, CALMA = 4;                             // desde qué nivel molesta, cuánto suma y cuánto baja en silencio
  const cansa = n => 100 / Math.max(20, 27 - n);                       // energía que pierde Alberto por segundo
  const CAFE = { energia: 60, beber: .8, hacer: 9 }, PASO = 195, VERDE = [.55, .86], VECINOS = 8;

  const SUENOS = { manza: ['¡Que perdemos el bus!', 'Zzz… son menos cinco…', 'Zzz… ¡Alberto, corre!'], sergio: ['Zzz… otra, otra…', 'Zzz… súbeme el volumen…', 'Zzz… cinco minutos más…'] };
  const QUEJAS = ['Esto es una motosierra', 'Manza, cagaprisas hasta roncando', 'Sergio ronca en estéreo', 'Y luego el tardón soy yo', 'Mañana duermo en el bus', '¿Quién eligió triple?', 'He dormido en obras más tranquilas'];
  const HECHO = ['Shhh… buen chico', 'Así, calladito', '¡Uno menos!', 'Ea, ea, ea'];
  const AL_GANAR = ['Manza: «He dormido genial, ¡venga, a esquiar!»', 'Sergio: «¿Ronqué? Yo no ronco»', 'Alberto: «Cinco minutitos…»', 'Manza: «Tardón, ¿aún en la cama?»'];
  const AL_PERDER = ['Sergio: «¿Quién hacía ese ruido?»', 'Manza: «Así llegamos antes a las pistas»', 'Alberto: «Os odio a los dos»'];

  let e, L, estado = 'juego', tEstado = 0, noche = 0, puntos = 0, record = +lee('hotel.record') || 0, ayuda = !lee('hotel.ayuda');

  // La habitación tiene un objetivo en cada esquina, para que Alberto no pare de cruzarla.
  function mide() {
    const ancha = W > H, fy = arriba + 60, fw = ancha ? Math.floor(W * .28) : W - 16, fh = ancha ? H - fy - 12 : Math.floor(Math.min(84, H * .19));
    const x = ancha ? fw + 18 : 0, y = ancha ? arriba + 32 : fy + fh + 6, b = H - Math.max(4, abajo * .6);
    L = { ancha, fachada: { x: 8, y: fy, w: fw, h: fh }, x, y, w: W - x, h: H - y,
      manza: { x: x + 9, y: y + 16, w: 58, h: 80 }, sergio: { x: W - 67, y: b - 84, w: 58, h: 80 },
      cafe: { x: W - 50, y: y + 14, w: 42, h: 44 }, alarma: { x: x + 9, y: b - 46, w: 36, h: 40 } };
    L.sitio = { manza: [L.manza.x + 76, L.manza.y + 70], sergio: [L.sergio.x - 19, L.sergio.y + 72], cafe: [L.cafe.x - 10, L.cafe.y + 56], alarma: [L.alarma.x + 54, L.alarma.y + 38] };
    L.centro = [x + L.w / 2, y + L.h * .56];
  }

  function empieza(seguir) {
    if (!seguir) { noche = 0; puntos = 0; }
    const [x, y] = L.centro;
    e = { t: 0, ruido: 0, vecinos: 0, cafe: 1, sonando: false, tAlarma: 0, avisado: false, racha: 0, callados: 0, textos: [], bocadillo: null, prox: 6, gesto: null, dedo: null, temblor: 0,
      a: { x, y, dest: null, en: null, mira: -1, energia: 100, dormido: 0, bebe: 0, anda: 0 },
      manza: { nivel: .12, calma: 0, ciclo: 0, ultimo: '' }, sergio: { nivel: 0, calma: 4, ciclo: .8, ultimo: '' },
      alarmas: noche === 0 ? [.55] : noche === 1 ? [.35, .75] : [.25, .5, .8] };
    pasaA('juego'); Musica.modo('hotel');
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  const letrero = (texto, c, x, y) => e.textos.push({ texto, c, x, y, t: 0 });
  const dice = (quien, texto) => { e.bocadillo = { quien, texto, t: 1 + texto.length * .05 }; };
  const dentro = (o, x, y, m) => x > o.x - m && x < o.x + o.w + m && y > o.y - m && y < o.y + o.h + m;

  // ---------- Controles ----------
  function pulsa(x, y) {
    if (estado !== 'juego') return;
    const a = e.a;
    if (a.dormido > 0) { a.dormido--; e.temblor = .08; Musica.tic(); if (!a.dormido) { a.energia = 40; dice('alberto', '¡Estoy, estoy!'); Musica.premio(); } return; }
    const cual = ['manza', 'sergio', 'cafe', 'alarma'].find(k => dentro(L[k], x, y, 7)); if (!cual || a.bebe > 0) return;
    if (a.en === cual && e.gesto) { e.dedo = { x, y }; if (e.gesto.tipo === 'almohada') almohadazo(cual); }
    else if (a.en !== cual || cual === 'cafe') { a.dest = cual; a.en = null; e.gesto = null; e.dedo = null; }
  }
  function mueve(x, y) {
    if (estado !== 'juego' || !e.dedo || !e.gesto || e.gesto.tipo !== 'gira') return;
    const dx = x - e.dedo.x; if (Math.abs(dx) < 20) return;
    e.dedo = null; if (Math.sign(dx) === e.gesto.dir) calla(e.a.en); else falla(e.a.en, '¡Al otro lado!');
  }
  function suelta() {
    if (estado !== 'juego' || !e.dedo) return; e.dedo = null;
    const gs = e.gesto; if (!gs || gs.tipo !== 'chista') return;
    if (gs.f >= VERDE[0] && gs.f <= VERDE[1]) calla(e.a.en); else { if (gs.f > .12) letrero('¡Un poco más!', '#ffe06b', ...L.sitio[e.a.en]); gs.f = 0; }
  }
  function almohadazo(q) { const gs = e.gesto; gs.n++; e.temblor = .06; gs.golpe = .12; Musica.almohada(); if (gs.n >= 5) calla(q); }
  function calla(q) {
    const p = e[q]; e.racha = p.nivel < .8 ? e.racha + 1 : 1; e.callados++; const pts = 100 * Math.min(e.racha, 5); puntos += pts;
    p.nivel = 0; p.calma = calmaDe(noche); e.gesto = null; e.dedo = null; letrero(`+${pts}`, '#7dffcf', L[q].x + 29, L[q].y); Musica.aplasta(Math.min(e.racha, 6)); if (Math.random() < .3) dice('alberto', alAzar(HECHO));
  }
  function falla(q, texto) { const p = e[q]; e.racha = 0; p.nivel = Math.min(1, p.nivel + .15); e.ruido += 5; if (e.gesto) e.gesto.f = 0; letrero(texto, '#ff9aa8', L[q].x + 29, L[q].y); Musica.choque(); }
  function nuevoGesto(q) {
    let tipo; do tipo = alAzar(['gira', 'chista', 'almohada']); while (tipo === e[q].ultimo); e[q].ultimo = tipo;
    e.gesto = { tipo, dir: Math.random() < .5 ? -1 : 1, f: 0, n: 0, golpe: 0 };
  }

  // ---------- Reglas ----------
  function paso(dt) {
    tEstado += dt; e.temblor = Math.max(0, e.temblor - dt); e.textos.forEach(x => x.t += dt); e.textos = e.textos.filter(x => x.t < 1);
    if (e.bocadillo && (e.bocadillo.t -= dt) <= 0) e.bocadillo = null;
    if (estado !== 'juego') return;
    e.t += dt; const f = e.t / NOCHE, a = e.a;
    let molesta = 0;
    for (const q of ['manza', 'sergio']) {
      const p = e[q]; if (p.calma > 0) p.calma -= dt; else p.nivel = Math.min(1, p.nivel + dt * subida(noche, f) * (q === 'sergio' ? 1.08 : 1));
      if (p.nivel > UMBRAL) molesta += p.nivel - UMBRAL;
      const antes = p.ciclo; p.ciclo = (p.ciclo + dt / 1.55) % 1; if (p.ciclo < antes && p.nivel > .15) Musica.ronquido(.12 + p.nivel * .4, q === 'manza' ? 190 : 135);
    }
    if (e.alarmas.length && f > e.alarmas[0]) { e.alarmas.shift(); e.sonando = true; e.tAlarma = 0; dice('manza', '¡Que perdemos el bus!'); }
    if (e.sonando) { molesta += .55; const n = Math.floor(e.tAlarma / .7); e.tAlarma += dt; if (n !== Math.floor(e.tAlarma / .7) || e.tAlarma <= dt) Musica.alarma(); }
    e.ruido = Math.max(0, e.ruido + (molesta > 0 ? molesta * RUIDO : -CALMA) * dt);
    const v = Math.min(VECINOS, Math.floor(e.ruido / 100 * VECINOS + .001)); if (v > e.vecinos) Musica.vecino(); e.vecinos = v;
    if (e.ruido > 68 && !e.avisado) { e.avisado = true; letrero('¡Que nos echan!', '#ff9aa8', W / 2, L.y + 26); }
    if (e.ruido < 40) e.avisado = false;
    Musica.modo(e.ruido > 60 ? 'hotelprisa' : 'hotel');

    // Alberto: camina, bebe café, hace el gesto o se queda frito
    e.cafe = Math.min(1, e.cafe + dt / CAFE.hacer);
    if (a.bebe > 0) { if ((a.bebe -= dt) <= 0) { a.energia = Math.min(100, a.energia + CAFE.energia); letrero('¡Despejado!', '#7dffcf', a.x, a.y - 60); } }
    else if (!a.dormido) {
      a.energia -= cansa(noche) * dt;
      if (a.energia <= 0) { a.energia = 0; a.dormido = 7; a.dest = a.en = null; e.gesto = e.dedo = null; e.racha = 0; Musica.castigo(); }
    }
    if (a.dest && !a.dormido) {
      const [x, y] = L.sitio[a.dest], dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), v = PASO * (a.energia < 25 ? .72 : 1) * dt;
      if (Math.abs(dx) > 2) a.mira = Math.sign(dx); a.anda += v;
      if (d <= v) { a.x = x; a.y = y; a.en = a.dest; a.dest = null; llega(a.en); } else { a.x += dx / d * v; a.y += dy / d * v; }
    }
    if ((a.en === 'manza' || a.en === 'sergio') && !e.gesto && !a.dormido && e[a.en].nivel > .1) nuevoGesto(a.en);
    const gs = e.gesto; if (gs) {
      gs.golpe = Math.max(0, gs.golpe - dt);
      if (gs.tipo === 'chista' && e.dedo) { const antes = gs.f; gs.f += dt / 1.1; if (antes === 0 || Math.floor(antes * 4) !== Math.floor(gs.f * 4)) Musica.chist(); if (gs.f > 1) { e.dedo = null; falla(a.en, '¡Te has pasado!'); } }
    }
    if (!e.bocadillo && (e.prox -= dt) < 0) { e.prox = 4 + Math.random() * 3.5; const q = Math.random() < .5 ? 'alberto' : alAzar(['manza', 'sergio']); if (!(q === 'alberto' && a.dormido)) dice(q, alAzar(q === 'alberto' ? QUEJAS : SUENOS[q])); }

    if (e.ruido >= 100) { termina(false); } else if (e.t >= NOCHE) termina(true);
  }
  function llega(q) {
    const a = e.a; a.mira = q === 'manza' || q === 'alarma' ? -1 : 1;
    if (q === 'cafe') { if (e.cafe >= 1) { e.cafe = 0; a.bebe = CAFE.beber; Musica.sorbo(); } else { letrero('Aún no está', '#ffe06b', a.x, a.y - 60); a.en = null; } }
    if (q === 'alarma' && e.sonando) { e.sonando = false; puntos += 150; letrero('+150', '#7dffcf', a.x, a.y - 60); dice('alberto', '¡Una alarma a estas horas, cagaprisas!'); Musica.premio(); }
  }
  function termina(bien) {
    e.gesto = e.dedo = null; e.sonando = false; e.a.dest = null; e.bocadillo = null;
    if (bien) { puntos += Math.round((100 - e.ruido) * 10); ayuda = false; guarda('hotel.ayuda', '1'); Musica.victoria(); } else { e.vecinos = VECINOS; Musica.derrota(); }
    e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('hotel.record', record); }
    e.pulla = alAzar(bien ? AL_GANAR : AL_PERDER); pasaA(bien ? 'victoria' : 'derrota'); Musica.modo('menu');
  }

  // ---------- Dibujo ----------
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
    const { x, y, w, h } = L, pared = 38, r = caja, f = Math.min(1, e.t / NOCHE);
    r(x, y - 3, w, 3, TINTA); r(x, y, w, pared, '#30356e'); for (let j = 0; j < w; j += 14) r(x + j, y, 5, pared, '#363c7a'); r(x, y + pared - 4, w, 4, '#22264f');
    r(x, y + pared, w, h - pared, '#5a3d68'); for (let k = 0; k * 11 < h - pared; k++) { r(x, y + pared + k * 11, w, 1, '#4b3159'); for (let j = (k % 2) * 34 + 12; j < w; j += 68) r(x + j, y + pared + k * 11, 1, 11, '#4b3159'); }
    // ventana: de la luna al amanecer
    const vx = Math.floor(x + w / 2 - 22 + (L.ancha ? 0 : 6)); r(vx - 3, y + 2, 46, 32, '#e9e2f5'); r(vx, y + 5, 40, 26, mezcla('#141a48', '#f58a7a', Math.max(0, f * 1.6 - .6)));
    if (f < .8) { r(vx + 26, y + 8, 7, 7, '#fff3c9'); r(vx + 24, y + 8, 4, 5, '#141a48'); } else r(vx + 13, y + 40 - f * 18, 13, 6, '#fff0a6');
    r(vx, y + 27, 40, 4, '#f4ecff'); for (let i = 0; i < 7; i++) r(vx + (i * 17 + t * 5) % 39, y + 5 + (i * 11 + t * 9) % 22, 1, 1, '#fff'); r(vx + 19, y + 5, 2, 26, '#e9e2f5');
    // alfombra y luz de luna
    const cx = x + w / 2, cy = y + h * .56; r(cx - 38, cy - 15, 76, 34, '#a33a5b'); r(cx - 42, cy - 10, 84, 24, '#a33a5b'); r(cx - 34, cy - 11, 68, 26, '#c9506b'); r(cx - 28, cy - 6, 56, 16, '#a33a5b');
    g.globalAlpha = .12; r(vx - 6, y + pared, 24, 60, '#dfe6ff'); r(vx + 22, y + pared, 24, 60, '#dfe6ff'); g.globalAlpha = 1;
  }
  function cama(q) {
    const p = e[q], o = L[q], fuerte = estado === 'juego' && p.nivel > .6, sx = fuerte ? Math.round(Math.sin(t * 50) * (p.nivel - .4) * 2) : 0, x = o.x + sx, y = o.y, [c, luz, osc] = q === 'manza' ? ['#1f8f9b', '#4fc4c8', '#16697a'] : ['#8b4f9e', '#b57cc6', '#663a7c'];
    const ronca = p.nivel > .12 && p.ciclo < .5, sopla = Math.round(Math.sin(p.ciclo * 6.28) * (1 + p.nivel * 2));
    caja(x - 1, y - 1, 60, 84, TINTA); caja(x, y, 58, 11, '#a5603a'); caja(x, y, 58, 2, '#cf8a58'); caja(x, y + 9, 58, 71, '#e9e2f5'); caja(x, y + 78, 58, 4, '#7a4227'); caja(x + 5, y + 9, 48, 22, '#ffffff'); caja(x + 5, y + 29, 48, 2, '#cfc4e0');
    const gira = e.gesto && e.a.en === q && e.gesto.tipo === 'almohada' && e.gesto.golpe > 0 ? 2 : 0;
    g.drawImage(PERSONAJES[q][estado === 'victoria' ? 'caraFeliz' : ronca ? 'ronca' : 'dormido'] || PERSONAJES[q].dormido, x + 13 + gira, y + 5 + gira);
    caja(x + 1, y + 38 - sopla, 56, 40 + sopla, c); caja(x + 1, y + 36 - sopla, 56, 6, luz); for (let i = 0; i < 3; i++) caja(x + 1, y + 49 + i * 10, 56, 2, i % 2 ? luz : osc); caja(x + 18, y + 45 - sopla, 22, 2, luz); caja(x + 1, y + 74, 56, 4, osc);
    // termómetro del ronquido
    const bx = q === 'manza' ? o.x + 61 : o.x - 9, alto = 50, n = Math.round(p.nivel * alto); caja(bx - 1, y + 5, 8, alto + 2, TINTA); caja(bx, y + 6, 6, alto, '#3a2d59'); caja(bx, y + 6 + alto - n, 6, n, p.nivel > .7 ? '#ff4f5e' : p.nivel > UMBRAL ? '#ffb03a' : '#5fe0a8'); caja(bx, y + 6 + alto - Math.round(UMBRAL * alto), 6, 1, '#fff');
    if (estado !== 'juego') return;
    if (p.nivel > .12) for (let i = 0; i < 3; i++) { const f = (t * .75 + i / 3) % 1, tam = p.nivel > .7 ? 16 : 8, lado = q === 'manza' ? 1 : -1; if (f < .85) txt(p.nivel > .7 ? 'Z' : 'z', o.x + 29 + lado * (14 + f * 14), y + 14 - f * 30, p.nivel > .7 ? '#ff9aa8' : '#d8fbff', tam); }
    if (p.nivel > UMBRAL && e.a.en !== q && e.a.dest !== q && t % .5 < .32) { txt('¡Toca!', o.x + 29, y + 56, '#ffe06b'); }
  }
  function cafetera() {
    const { x, y } = L.cafe, lista = e.cafe >= 1; caja(x - 1, y + 21, 44, 26, TINTA); caja(x, y + 22, 42, 24, '#a5603a'); caja(x, y + 22, 42, 3, '#cf8a58'); caja(x + 4, y + 28, 34, 14, '#8a4c2e'); caja(x + 19, y + 33, 4, 2, '#ffd98a');
    caja(x + 7, y - 1, 24, 24, TINTA); caja(x + 8, y, 22, 22, '#d6455c'); caja(x + 8, y, 22, 3, '#ff7f86'); caja(x + 11, y + 7, 16, 13, '#33254d'); const n = Math.round(e.cafe * 9); caja(x + 13, y + 9, 11, 10, '#d8fbff'); caja(x + 13, y + 19 - n, 11, n, '#6b3b22'); caja(x + 24, y + 11, 2, 5, '#d8fbff');
    if (lista) { for (let i = 0; i < 2; i++) { const f = (t * .7 + i / 2) % 1; caja(x + 15 + i * 5 + Math.sin(f * 7) * 2, y - 2 - f * 10, 2, 3, '#f3e6ff'); } }
  }
  function mesilla() {
    const { x, y } = L.alarma, s = e.sonando ? Math.round(Math.sin(t * 60) * 2) : 0; caja(x - 1, y + 13, 38, 28, TINTA); caja(x, y + 14, 36, 26, '#a5603a'); caja(x, y + 14, 36, 3, '#cf8a58'); caja(x + 4, y + 21, 28, 14, '#8a4c2e'); caja(x + 16, y + 27, 4, 2, '#ffd98a');
    caja(x + 9 + s, y - 5, 18, 20, TINTA); caja(x + 10 + s, y - 4, 16, 18, '#3a2d59'); caja(x + 11 + s, y - 3, 14, 15, e.sonando ? (t % .3 < .15 ? '#ff4f5e' : '#fff') : '#1f8f9b'); caja(x + 15 + s, y + 1, 6, 6, '#fff8ea'); caja(x + 17 + s, y + 2, 1, 3, TINTA); caja(x + 17 + s, y + 4, 3, 1, TINTA);
    if (e.sonando) { for (const k of [6, 11]) { caja(x + 9 - k, y - 2, 2, 9, '#ffe06b'); caja(x + 26 + k, y - 2, 2, 9, '#ffe06b'); } if (t % .4 < .26) txt('¡Apágala!', Math.max(x + 40, L.x + 40), y - 17, '#ffe06b'); }
  }
  function alberto() {
    const a = e.a, x = Math.floor(a.x), y = Math.floor(a.y); caja(x - 11, y - 1, 22, 3, 'rgba(23,11,43,.35)');
    if (a.dormido) { g.drawImage(PERSONAJES.dormido, x - 30, y - 42); return; }
    const gs = e.gesto, brazos = gs && gs.tipo === 'almohada' && gs.golpe > 0, pie = a.dest ? Math.floor(a.anda / 11) % 4 : brazos ? 'salto' : 'quieto';
    const cara = estado === 'victoria' ? 'feliz' : estado === 'derrota' || e.ruido > 60 ? 'panico' : a.energia < 30 ? 'fumado0' : 'normal', img = cara === 'fumado0' ? cansado(pie) : PERSONAJES.alberto[cara + pie];
    g.save(); g.translate(x, 0); if (a.mira < 0) g.scale(-1, 1); g.drawImage(img, -24, y - 57);
    if (gs && gs.tipo === 'almohada') { const k = gs.golpe > 0; caja(k ? 14 : 6, y - (k ? 34 : 62), 22, 15, TINTA); caja(k ? 15 : 7, y - (k ? 33 : 61), 20, 13, '#fff'); caja(k ? 15 : 7, y - (k ? 23 : 51), 20, 3, '#cfc4e0'); }
    if (a.bebe > 0) { caja(14, y - 29, 10, 9, TINTA); caja(15, y - 28, 8, 7, '#fff'); }
    g.restore();
  }
  // Alberto con los párpados caídos (sin nada en la boca)
  const cansados = {};
  const cansado = pie => cansados[pie] || (cansados[pie] = recorta(lienzo(ANCHO, ALTO, (r, c) => { pintaCuerpo(r, c, 'alberto', pie, 'normal'); const y = pie === 1 || pie === 3 ? 3 : 4; for (const x of [19, 27]) { r(x, y + 13, 5, 3, '#c17f5e'); r(x, y + 16, 5, 1, TINTA); } r(20, y + 21, 12, 6, '#5a4038'); r(22, y + 23, 6, 2, '#8d3b35'); })));

  // Instrucción del gesto, en el hueco entre las dos camas
  function indicacion() {
    const gs = e.gesto; if (!gs || estado !== 'juego') return;
    const w = 142, h = 38, q = e.a.en, x = Math.floor(Math.max(L.x + 4, Math.min(W - w - 4, L.x + (L.w - w) / 2))), y = Math.floor(q === 'manza' ? Math.min(L.manza.y + 86, L.y + L.h - h - 4) : Math.max(L.y + 6, L.sergio.y - h - 10));
    caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x, y, w, h, '#fff8ea'); const c = '#2a1b4d';
    if (gs.tipo === 'gira') {
      txt('Gírale: desliza', x + w / 2, y + 6, c, 8, 'center', null); const d = gs.dir, m = x + w / 2 + d * (t * 40 % 16 - 8);
      caja(m - 22, y + 22, 44, 6, '#e2364f'); for (let i = 0; i < 9; i++) caja(m + d * (22 + i) - (d < 0 ? 1 : 0), y + 16 + i, 1, 18 - i * 2, '#e2364f');
    } else if (gs.tipo === 'chista') {
      txt(e.dedo ? 'Shhhhhh…' : 'Chístale: mantén', x + w / 2, y + 6, c, 8, 'center', null); const bw = w - 16;
      caja(x + 7, y + 19, bw + 2, 13, TINTA); caja(x + 8, y + 20, bw, 11, '#d9ccee'); caja(x + 8 + bw * VERDE[0], y + 20, bw * (VERDE[1] - VERDE[0]), 11, '#5fe0a8'); caja(x + 8 + Math.min(1, gs.f) * (bw - 3), y + 17, 4, 17, '#e2364f');
    } else {
      txt('Almohadazo:', x + w / 2, y + 5, c, 8, 'center', null); txt('¡toca rápido!', x + w / 2, y + 15, '#e2364f', 8, 'center', null); for (let i = 0; i < 5; i++) { caja(x + 26 + i * 19, y + 26, 14, 8, TINTA); caja(x + 27 + i * 19, y + 27, 12, 6, i < gs.n ? '#5fe0a8' : '#d9ccee'); }
    }
  }
  // A Alberto se le cierran los ojos: dos párpados que bajan y suben por la habitación.
  function parpados() {
    const a = e.a; if (estado !== 'juego') return; let k = a.dormido ? .8 : a.energia < 32 ? (1 - a.energia / 32) * .45 + Math.max(0, Math.sin(t * 2.2)) * .12 : 0; if (k <= 0) return;
    const mitad = L.h / 2; g.fillStyle = 'rgba(13,6,32,.94)';
    for (let x = 0; x < L.w; x += 4) { const u = (x / L.w - .5) * 2, h = Math.floor(mitad * Math.min(1, k * (.72 + .5 * u * u))); g.fillRect(L.x + x, L.y, 4, h); g.fillRect(L.x + x, L.y + L.h - h, 4, h); }
    if (a.dormido) { const by = L.y + L.h * .82; txt('¡Se duerme!', L.x + L.w / 2, L.y + L.h * .13, '#ff9aa8', 16 * 11 > L.w ? 8 : 16); txt('Toca rápido', L.x + L.w / 2, by, '#fff4e0'); for (let i = 0; i < 7; i++) { caja(L.x + L.w / 2 - 49 + i * 14, by + 14, 11, 7, TINTA); caja(L.x + L.w / 2 - 48 + i * 14, by + 15, 9, 5, i < 7 - a.dormido ? '#5fe0a8' : '#57468a'); } }
  }
  function marcador() {
    const y = arriba + 8, min = 120 + Math.floor(Math.min(1, e.t / NOCHE) * 60) * 5;
    txt(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, 10, y, '#ffe9a8', 16, 'left'); if (!L.ancha) txt('de 7:00', 84, y + 7, '#ffd9f0', 8, 'left');
    // energía de Alberto
    const tope = L.ancha ? L.fachada.w + 8 : W - 10, x = 60, w = Math.min(116, tope - 62), k = Math.max(0, e.a.energia / 100); txt('Sueño', 10, y + 25, '#fff4e0', 8, 'left'); caja(x - 1, y + 23, w + 2, 11, TINTA); caja(x, y + 24, w, 9, '#3a2d59');
    caja(x, y + 24, w * (1 - k), 9, k < .3 && t % .4 < .2 ? '#fff' : k < .3 ? '#ff4f5e' : '#9a7bff'); txt('Vecinos', 10, y + 39, '#fff4e0', 8, 'left'); txt(`${e.vecinos}/${VECINOS}`, 72, y + 39, e.vecinos > 5 ? '#ff9aa8' : '#ffe9a8', 8, 'left'); txt(puntos, tope, y + (L.ancha ? 7 : 39), '#fff4e0', 8, 'right');
  }
  function pinta() {
    g.drawImage(cielo(W, H, Math.min(1, e.t / NOCHE) * .8), 0, 0);
    g.save(); if (e.temblor > 0) g.translate(Math.round(Math.random() * 2 - 1), Math.round(Math.random() * 2 - 1));
    fachada(); habitacion(); cafetera();
    // de atrás hacia delante según la altura en la habitación
    [[L.manza.y + 82, () => cama('manza')], [L.sergio.y + 60, () => cama('sergio')], [L.alarma.y + 30, mesilla], [e.a.y, alberto]].sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
    indicacion(); parpados();
    if (estado === 'juego' && e.a.energia < 45 && !e.a.dormido && e.cafe >= 1 && t % .5 < .34) txt('¡Café!', L.cafe.x + 20, L.cafe.y + 51, '#ffe06b');
    if (e.bocadillo && !e.a.dormido) { const q = e.bocadillo.quien; if (q === 'alberto') globo(e.bocadillo, e.a.x, e.a.y - 58); else globo(e.bocadillo, L[q].x + 29, L[q].y + 2); }
    for (const x of e.textos) txt(x.texto, Math.max(48, Math.min(W - 48, x.x)), x.y - x.t * 22, x.c);
    g.restore(); marcador();
    if (estado === 'juego' && e.t < 3.2 && !e.gesto) { const l = noche || !ayuda ? [`Noche ${noche + 1}`] : ['Toca a quien ronque', 'y haz el gesto']; l.forEach((s, i) => txt(s, L.x + L.w / 2, L.y + L.h * .7 + i * 13, '#fff4e0', l.length > 1 ? 8 : 16)); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > 1) cartel('¡Son las 7!', `Nadie os ha echado. ${e.pulla}`, marcas, [['Otra noche', () => { noche++; empieza(true); }], ['Misiones', () => ve('menu')]]);
    if (estado === 'derrota' && tEstado > 1.2) cartel('¡A la calle!', `Todo el hotel despierto. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  ESCENAS.hotel = { mide, entra: () => empieza(false), paso, pinta, pulsa, mueve, suelta, jugando: () => estado === 'juego' };
  window.HOTEL = { pulsa, mueve, suelta, get e() { return e; }, get L() { return L; }, get estado() { return estado; }, get puntos() { return puntos; }, noche: n => { ve('hotel'); noche = n; empieza(true); } };
})();
