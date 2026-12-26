// Misión 1, llegar al autobús: Manza (el jugador) va delante y Alberto repite sus saltos.
(() => {
  // ---------- Ajustes de dificultad ----------
  const GRAVEDAD = 1000, SALTO = -325, PICADO = 430, REBOTE = -235, SEPARACION = 44;
  const TIEMPO_LIMPIO = 40;                              // segundos de un viaje sin fallos
  const velocidadDe = v => Math.min(150, 94 + v * 7);    // v = número de viaje, desde 0
  const margenDe = v => Math.max(-2, 9 - v * 1.8);       // segundos de sobra sin aplastar nada (cada aplastada suma 1)
  const PAUSA = { golpe: .75, tentacion: 1.15 };
  const DORMIDO = { dura: 5, suelo: .55, aire: .88, salto: .6 };   // segundos, velocidad en tierra y en el aire, y lo que le despierta cada salto
  const FUMADO = { dura: 5.5, suelo: .5, aire: .85, separacion: 33 }; // Alberto va agarrado a la mochila; se le pasa antes si se aplasta otra cosa
  const CABALLITO = { dura: 3.6, velocidad: 1.6 };
  // Qué puede salir al aplastar cada tentación: [probabilidad, efecto]
  const SORTEO = {
    cafe: [[.45, 'caballito'], [.55, '+1']],
    cama: [[.55, 'dormido'], [.45, '+3']],
    porro: [[.65, 'fumado'], [.35, '+3']],
    movil: [[.35, '-3'], [.65, '+2']],
    mando: [[.25, '-3'], [.25, 'caballito'], [.5, '+2']]
  };
  const CASTIGO = { movil: 'Un audio de siete minutos…', mando: '¡Que no había guardado!' };
  // Conversaciones: M = Manza, A = Alberto. Unos 13 caracteres por línea.
  const CHARLAS = [
    // Alberto se mete con Manza
    ['M¡Venga, que se va!', 'ATranqui, cagaprisas'], ['M¡Corre, Alberto!', 'AYa está el agonías'], ['M¡No llegamos!', 'ALlevas así desde ayer'],
    ['M¡Siempre igual!', 'A¿Has dormido en la parada?'], ['M¡Que son menos cinco!', 'ASobra media hora'], ['ACagaprisas nivel experto'], ['ARespira, Manza, que te da algo'],
    ['A¿Pusiste diez alarmas?', 'M¡Doce!'], ['M¡El conductor nos mira!', 'ASalúdale, cagaprisas'], ['AEl bus no tiene alas, tío'],
    // Manza se mete con Alberto
    ['MTu reloj es de adorno', 'AEs vintage'], ['M«Ya salgo», y estabas en la ducha', 'ASaliendo de la ducha'], ['MLlegas tarde hasta a tu cumple', 'AMe esperan siempre'],
    ['M¿Cinco minutos de qué planeta?'], ['MTe cité una hora antes', 'APor eso vengo relajado'], ['MTortugas nos adelantan', 'ACagaprisas también'],
    ['MNaciste con retraso', 'AY tú con el abrigo puesto'], ['M¡Tardón profesional!', 'A¡Agonías titulado!'], ['MEres la siesta con patas'], ['MContigo caduca hasta el forfait']
  ];
  const AL_GANAR = ['Alberto: «¿Ves? Sobraba tiempo, cagaprisas»', 'Alberto: «Tanto correr para esto»', 'Alberto: «Me daba tiempo a otro café»', 'Manza: «Un día te dejo en tierra, tardón»', 'Manza: «A la vuelta te cito ayer»'];
  const AL_PERDER = ['Alberto: «Bueno, hay otro a las once»', 'Alberto: «Con tanta prisa me has liado»', 'Manza: «Te voy a regalar un reloj»', 'Manza: «La próxima vez voy con tu madre»'];

  let suelo = 290, e, estado = 'juego', viaje = 0, puntos = 0, record = +lee('record') || 0, tEstado = 0, ayuda = !lee('ayuda');
  const mide = () => { suelo = Math.floor(H * (H > W ? .73 : .8)); };

  // ---------- Partida ----------
  function nuevoViaje() {
    const v0 = velocidadDe(viaje), largo = v0 * 1.12 * TIEMPO_LIMPIO, lista = [];
    const golpes = ['maleta', 'cono', 'valla', 'hielo'], tent = ['cama', 'cafe', 'movil', 'mando', 'porro'];
    const elige = l => l[Math.floor(Math.random() * l.length)];
    let d = v0 * 2.2, previo = '', n = 0;
    while (d < largo - v0 * 1.6) {
      const primero = viaje === 0 && n < 4;
      let tipo; do { tipo = primero ? [golpes[0], tent[1], golpes[1], tent[0]][n] : elige(Math.random() < .48 ? tent : golpes); } while (tipo === previo && !primero);
      lista.push({ tipo, o: OBSTACULOS[tipo], d, vivo: true, n });
      previo = tipo; n++;
      const min = Math.max(1, 1.3 - viaje * .06), rango = Math.max(.35, .65 - viaje * .05);
      d += v0 * (1 + .25 * d / largo) * (primero ? 2 : min + Math.random() * rango);
    }
    e = { d: 0, v0, v: v0, largo, lista, y: 0, vy: 0, ya: 0, vya: 0, rastro: [], tiempo: TIEMPO_LIMPIO + margenDe(viaje), parado: 0, inmune: 0,
      racha: 0, mejorRacha: 0, aplastadas: 0, fallos: 0, trozos: [], textos: [], bocadillo: null, temblor: 0, tic: 99, picando: false, prox: viaje ? 2 : 3.5, cola: [], charlas: [], dormido: 0, fumado: 0, caballito: 0 };
    e.total = e.tiempo;
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  function empieza(seguir) {
    if (!seguir) { viaje = 0; puntos = 0; }
    nuevoViaje(); pasaA('juego'); Musica.modo('juego');
  }
  function toca() {
    if (estado !== 'juego' || e.parado > 0) return;
    if (e.y === 0) { e.vy = SALTO; if (e.dormido > 0) e.dormido = Math.max(.01, e.dormido - DORMIDO.salto); e.picando = false; Musica.salto(); polvo(0, 5); }
    else if (!e.picando) { e.vy = PICADO; e.picando = true; Musica.picado(); }
  }
  function polvo(dx, n, color = '#f4ecff', y = 0) {
    for (let i = 0; i < n; i++) e.trozos.push({ x: e.d + dx + Math.random() * 10 - 5, y, vx: Math.random() * 90 - 30, vy: -Math.random() * 110 - 20, vida: .35 + Math.random() * .35, c: color, s: Math.random() > .6 ? 3 : 2 });
  }
  const letrero = (texto, c) => e.textos.push({ texto, c, t: 0 });

  function choca(ob) {
    ob.vivo = false; e.fallos++; e.racha = 0; e.temblor = .3; e.parado = PAUSA[ob.o.tipo]; e.v = 0; e.picando = false;
    const tentado = ob.o.tipo === 'tentacion' && e.dormido <= 0; e.cola = [];
    e.bocadillo = { quien: tentado ? 'alberto' : 'manza', texto: ob.o.tipo === 'tentacion' && !tentado ? '¡Ay!' : ob.o.frase, t: e.parado + .25 };
    polvo(ob.d - e.d + ob.o.w / 2, 12, tentado ? '#ee8af0' : '#ffc23d', ob.o.h / 2); Musica.choque();
  }
  function aplasta(ob) {
    ob.vivo = false; e.racha++; e.mejorRacha = Math.max(e.mejorRacha, e.racha); e.aplastadas++;
    e.vy = REBOTE; e.picando = false; e.temblor = .1; e.fumado = 0; efecto(sortea(ob), ob.tipo);
    polvo(ob.d - e.d + ob.o.w / 2, 14, '#ee8af0', ob.o.h / 2); Musica.aplasta(e.racha);
  }

  function sortea(ob) {
    if (viaje === 0 && ayuda && ob.n === 1) return 'caballito';   // en el tutorial se enseña un premio y un castigo
    if (viaje === 0 && ayuda && ob.n === 3) return 'dormido';
    let a = Math.random(); for (const [p, ef] of SORTEO[ob.tipo]) if ((a -= p) < 0) return ef;
    return '+1';
  }
  function dice(quien, texto) { e.cola = []; e.bocadillo = { quien, texto, t: .9 + texto.length * .05 }; }
  function efecto(ef, tipo) {
    if (ef === 'dormido' && e.dormido > 0) ef = '+1';
    if (ef === 'fumado') { e.fumado = FUMADO.dura; e.dormido = 0; letrero('¡Va fumado!', '#ff9aa8'); dice('manza', '¡Tira eso, que no llegamos!'); e.cola = ['ANo corras tanto, cagaprisas']; Musica.castigo(); return; }
    if (ef === 'dormido') { e.dormido = DORMIDO.dura; letrero('¡Dormido!', '#ff9aa8'); dice('manza', '¡No me lo puedo creer!'); Musica.castigo(); return; }
    if (ef === '-3') { e.tiempo = Math.max(1, e.tiempo - 3); letrero('-3s', '#ff9aa8'); if (e.dormido <= 0) dice('alberto', CASTIGO[tipo]); Musica.castigo(); return; }
    puntos += 50 * Math.min(e.racha, 5);
    if (ef === 'caballito') { e.caballito = CABALLITO.dura; e.dormido = 0; letrero('¡A caballito!', '#7dffcf'); dice('alberto', '¡Arre, cagaprisas!'); Musica.premio(); return; }
    e.tiempo += +ef; letrero(ef + 's' + (e.racha > 1 ? `  x${Math.min(e.racha, 5)}` : ''), '#7dffcf');
  }

  function pasoFisico(dt) {
    tEstado += dt;
    for (const p of e.trozos) { p.x += p.vx * dt; p.y -= p.vy * dt; p.vy += 420 * dt; p.vida -= dt; if (p.y < 0) { p.y = 0; p.vy *= -.3; } }
    e.trozos = e.trozos.filter(p => p.vida > 0); e.textos.forEach(x => x.t += dt); e.textos = e.textos.filter(x => x.t < .9);
    if (e.bocadillo && (e.bocadillo.t -= dt) <= 0) e.bocadillo = null;
    e.temblor = Math.max(0, e.temblor - dt);
    // altura de Manza (y = píxeles sobre el suelo)
    if (e.y > 0 || e.vy < 0) {
      e.vy += GRAVEDAD * dt; e.y -= e.vy * dt;
      if (e.y <= 0) { if (e.picando) polvo(0, 6); e.y = 0; e.vy = 0; e.picando = false; }
    }
    if (estado !== 'juego') { cae(dt); if (estado === 'subiendo' && tEstado > 1.5) gana(); return; }

    e.tiempo -= dt; e.inmune = Math.max(0, e.inmune - dt);
    if (e.tiempo < 10) { Musica.modo('prisa'); const s = Math.ceil(e.tiempo); if (s !== e.tic && s > 0) { e.tic = s; Musica.tic(); } } else Musica.modo('juego');
    if (e.parado > 0) { e.parado -= dt; cae(dt); if (e.parado <= 0) e.inmune = .55; }
    else {
      const lastre = e.caballito > 0 ? CABALLITO.velocidad : e.dormido > 0 ? (e.y > 0 ? DORMIDO.aire : DORMIDO.suelo) : e.fumado > 0 ? (e.y > 0 ? FUMADO.aire : FUMADO.suelo) : 1, sep = e.fumado > 0 ? FUMADO.separacion : SEPARACION;
      const meta = e.v0 * (1 + .25 * e.d / e.largo) * lastre;
      if (e.dormido > 0) { if (e.y > 0) e.v = Math.max(e.v, meta); if ((e.dormido -= dt) <= 0) { letrero('¡Despierto!', '#7dffcf'); dice('alberto', '¿Ya hemos llegado?'); } }
      if (e.fumado > 0) { if (e.y > 0) e.v = Math.max(e.v, meta); if ((e.fumado -= dt) <= 0) { letrero('¡Ya espabila!', '#7dffcf'); dice('alberto', 'Tengo un hambre…'); e.cola = ['M¡En el bus comes!']; } }
      if (e.caballito > 0 && (e.caballito -= dt) <= 0) { e.inmune = .9; e.rastro = []; e.ya = e.y; }
      e.v += (meta - e.v) * Math.min(1, dt * 7); e.d += e.v * dt;
      e.rastro.push([e.d, e.y]); while (e.rastro.length > 1 && e.rastro[1][0] <= e.d - sep) e.rastro.shift();
      const objetivo = e.caballito > 0 ? e.y : e.rastro[0][0] <= e.d - sep + 3 ? e.rastro[0][1] : 0;
      e.ya += (objetivo - e.ya) * Math.min(1, dt * 40); e.vya = 0;
      if (!e.bocadillo && e.cola.length) { const f = e.cola.shift(), cola = e.cola; dice(f[0] === 'M' ? 'manza' : 'alberto', f.slice(1)); e.cola = cola; }
      if (!e.bocadillo && e.dormido <= 0 && e.fumado <= 0 && e.caballito <= 0 && (e.prox -= dt) < 0) {
        if (!e.charlas.length) e.charlas = [...CHARLAS].sort(() => Math.random() - .5);
        e.prox = 2.5 + Math.random() * 2.5; e.cola = [...e.charlas.pop()];
      }
    }
    if (e.inmune <= 0 && e.parado <= 0) for (const ob of e.lista) {
      const dx = ob.d - e.d; if (!ob.vivo || dx > 10 || dx + ob.o.w < -8) continue;
      if (e.y < ob.o.h - 3) {
        if (e.caballito > 0) { ob.vivo = false; puntos += 25; e.temblor = .12; polvo(dx + ob.o.w / 2, 14, '#ffe06b', ob.o.h / 2); Musica.aplasta(6); }
        else if (ob.o.tipo === 'tentacion' && e.vy > 0 && e.y > ob.o.h * .3) aplasta(ob); else choca(ob);
        break;
      }
    }
    if (e.d >= e.largo) { pasaA('subiendo'); Musica.claxon(); e.bocadillo = { quien: 'manza', texto: '¡LLEGAMOS!', t: 1.2 }; e.dormido = e.fumado = e.caballito = 0; }
    else if (e.tiempo <= 0) { e.tiempo = 0; pasaA('derrota'); Musica.modo('menu'); Musica.claxon(); Musica.derrota(); marca(); e.bocadillo = { quien: 'manza', texto: '¡ALBERTOOO!', t: 99 }; e.dormido = e.fumado = e.caballito = 0; e.pulla = alAzar(AL_PERDER); }
  }
  function cae(dt) { if (e.ya > 0) { e.vya += GRAVEDAD * dt; e.ya = Math.max(0, e.ya - e.vya * dt); } }
  function marca() { puntos = Math.round(puntos); e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('record', record); } }
  function gana() {
    e.bonus = Math.ceil(e.tiempo) * 100; puntos += e.bonus; marca(); e.pulla = alAzar(AL_GANAR); pasaA('victoria'); Musica.modo('menu'); Musica.victoria();
    ayuda = false; guarda('ayuda', '1');
  }

  // ---------- Dibujo ----------
  function mosaico(img, cam, factor, y) { let x = -Math.floor((cam * factor) % img.width); for (; x < W; x += img.width) g.drawImage(img, x, Math.floor(y)); }
  function fondo(cam, avance) {
    g.drawImage(cielo(W, suelo, avance), 0, 0);
    mosaico(MONTES_LEJOS, cam, .06, suelo - 44 - 120); mosaico(CIUDAD_LEJOS, cam, .16, suelo - 90); mosaico(CIUDAD_CERCA, cam, .38, suelo - 74);
    for (let k = Math.floor(cam * .75 / 150); k * 150 - cam * .75 < W; k++) { const x = Math.floor(k * 150 - cam * .75); if (k % 2) g.drawImage(ARBOL, x + 20, suelo - 46); else g.drawImage(FAROLA, x + 20, suelo - 77); }
    // acera nevada, bordillo y carretera
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.floor(x), y, w, h); };
    r(0, suelo, W, H - suelo, '#2a1b4d'); r(0, suelo, W, 5, '#f4ecff'); r(0, suelo + 5, W, 3, '#c5b5ea'); r(0, suelo + 8, W, 12, '#6d5a9e');
    for (let x = -(cam % 26); x < W; x += 26) r(x, suelo + 8, 1, 12, '#57468a');
    for (let x = -(cam % 37); x < W; x += 37) { r(x + 6, suelo + 5, 9, 2, '#f4ecff'); r(x + 24, suelo + 6, 5, 1, '#f4ecff'); }
    r(0, suelo + 20, W, 3, '#d9ccff'); r(0, suelo + 23, W, 3, '#8d79bd');
    const linea = suelo + 26 + Math.floor((H - suelo - 26) * .42);
    if (H > W) for (let x = -((cam * 1.15) % 48); x < W; x += 48) r(x, linea, 26, 3, '#ffc23d');
    const nieve = H - 12; r(0, nieve, W, 12, '#f4ecff'); for (let x = -((cam * 1.4) % 34); x < W; x += 34) { r(x, nieve - 3, 20, 3, '#f4ecff'); r(x + 4, nieve - 5, 10, 2, '#f4ecff'); r(x + 22, nieve + 4, 8, 2, '#c5b5ea'); }
  }
  function copos(cam) { g.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const s = i % 5 ? 1 : 2, x = ((i * 53.7 - cam * (.5 + (i % 3) * .3) + Math.sin(t + i) * 6) % W + W) % W, y = (i * 91.3 + t * (18 + (i % 4) * 9)) % H; g.fillRect(Math.floor(x), Math.floor(y), s, s); } }
  function persona(q, x, y, paso, gesto) { const s = PERSONAJES[q][gesto + paso]; g.fillStyle = 'rgba(23,11,43,.3)'; const m = Math.max(4, 11 - y / 9); g.fillRect(Math.floor(x - m), suelo + 1, Math.floor(m * 2), 3); g.drawImage(s, Math.floor(x - 24), Math.floor(suelo - y - 55)); }
  function dormilon(x, y) {
    g.fillStyle = 'rgba(23,11,43,.3)'; g.fillRect(Math.floor(x - 66), suelo + 1, 52, 3);
    g.drawImage(PERSONAJES.dormido, Math.floor(x - 72), Math.floor(suelo - y - 37));
    g.fillStyle = TINTA; g.fillRect(Math.floor(x - 17), Math.floor(suelo - y - 17), 9, 5); g.fillStyle = '#4a4759'; g.fillRect(Math.floor(x - 17), Math.floor(suelo - y - 16), 9, 3);
    for (let i = 0; i < 3; i++) { const f = (t * .7 + i / 3) % 1; txt('z', x - 34 - f * 22, suelo - y - 40 - f * 26, '#d8fbff', 8); }
  }
  // Brazo de Alberto tirando de la mochila de Manza, y humo
  function agarrado(ax, mx) {
    const x0 = ax + 6, x1 = mx - 11, y0 = suelo - e.ya - 17, y1 = suelo - e.y - 15, n = x1 - x0;
    for (const [c, m] of [[TINTA, 1], ['#e6dccd', 0]]) { g.fillStyle = c; for (let i = -m; i <= n + m; i++) g.fillRect(x0 + i, Math.round(y0 + (y1 - y0) * i / n) - m, 1, 4 + 2 * m); }
    g.fillStyle = '#e3a37d'; g.fillRect(x1 - 2, Math.round(y1) - 1, 5, 5);
    for (let i = 0; i < 7; i++) { const f = (t * .45 + i / 7) % 1, s = 2 + Math.floor(f * 5); g.globalAlpha = .75 * (1 - f); g.fillStyle = i % 2 ? '#e4ecdf' : '#b9cdb8'; g.fillRect(Math.floor(ax + 15 - f * 40 + Math.sin(f * 9 + i) * 4), Math.floor(suelo - e.ya - 30 - f * 44), s, s); }
    g.globalAlpha = 1;
  }
  function aCaballito(x, y, paso) {
    g.fillStyle = 'rgba(23,11,43,.3)'; g.fillRect(Math.floor(x - 14), suelo + 1, 28, 3);
    g.fillStyle = '#fff8ea'; for (let i = 0; i < 6; i++) { const l = 14 + (i * 7) % 16, k = (t * 260 + i * 31) % (enX() + 10); g.fillRect(Math.floor(x - 24 - k), Math.floor(suelo - y - 8 - i * 12), l, 1); }
    if (e.caballito > .8 || t % .16 < .1) g.drawImage(PERSONAJES.caballito[paso], Math.floor(x - 36), Math.floor(suelo - y - 86));
  }
  const enX = () => Math.floor(Math.min(W * .38, 120));

  function marcador() {
    const y = arriba + 10, prisa = e.tiempo < 10, seg = Math.ceil(e.tiempo);
    txt('Sale en', 10, y, '#ffd9f0', 8, 'left'); txt(`0:${String(Math.min(59, seg)).padStart(2, '0')}`, 10, y + 12, prisa && t % .5 < .25 ? '#ff6b73' : '#ffe9a8', 16, 'left');
    // recorrido hasta el autobús
    const x0 = 12, x1 = W - 22, by = y + 40, f = Math.min(1, e.d / e.largo);
    g.fillStyle = TINTA; g.fillRect(x0 - 1, by - 1, x1 - x0 + 2, 6); g.fillStyle = '#57468a'; g.fillRect(x0, by, x1 - x0, 4); g.fillStyle = '#ee5fa7'; g.fillRect(x0, by, Math.floor((x1 - x0) * f), 4);
    g.fillStyle = TINTA; g.fillRect(x1, by - 6, 19, 14); g.fillStyle = '#fff8ea'; g.fillRect(x1 + 1, by - 5, 17, 10); g.fillStyle = '#5fd0de'; g.fillRect(x1 + 3, by - 3, 13, 4); g.fillStyle = '#e2364f'; g.fillRect(x1 + 1, by + 2, 17, 2); g.fillStyle = '#cfc4e0'; g.fillRect(x1 + 3, by + 5, 3, 3); g.fillRect(x1 + 12, by + 5, 3, 3);
    g.drawImage(PERSONAJES.manza.cara, Math.floor(x0 - 10 + (x1 - x0 - 18) * f), by - 15);
    txt(puntos, W - 12, y + 22, '#fff4e0', 8, 'right');
  }

  function pinta() {
    const cam = e.d - enX(), avance = Math.min(1, e.d / e.largo); g.save();
    if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2));
    fondo(cam, avance);
    const llegada = estado === 'subiendo' || estado === 'victoria';
    // autobús en la meta
    const busX = e.largo + 44 - cam;
    if (busX < W + 10) {
      const marcha = estado === 'victoria' ? tEstado * tEstado * 60 : 0;
      if (estado !== 'derrota') g.drawImage(estado === 'victoria' ? BUS_LLENO : BUS, Math.floor(busX - 22 + marcha), suelo - 73 + (Math.floor(t * 8) % 2));
    }
    for (const ob of e.lista) {
      const x = Math.floor(ob.d - cam); if (!ob.vivo || x > W || x < -40) continue;
      const tent = ob.o.tipo === 'tentacion', sube = tent ? Math.round(Math.sin(t * 6 + ob.n) * 1.5) + 1 : 0;
      g.drawImage(ob.o.dibujo, x - 1, suelo - ob.o.h - 1 + 1 - Math.max(0, sube));
      if (tent) { const fx = x + Math.floor(ob.o.w / 2), fy = suelo - ob.o.h - 15 + Math.round(Math.sin(t * 8) * 2); if (ob.o.riesgo) { txt('?', fx + 1, fy - 3, '#ffe06b'); continue; } g.fillStyle = TINTA; g.fillRect(fx - 5, fy - 1, 11, 5); g.fillRect(fx - 3, fy + 3, 7, 3); g.fillRect(fx - 1, fy + 5, 3, 3); g.fillStyle = '#ff8af0'; g.fillRect(fx - 4, fy, 9, 3); g.fillRect(fx - 2, fy + 3, 5, 2); g.fillRect(fx, fy + 5, 1, 2); }
    }
    const mx = enX(), ax = mx - (e.fumado > 0 ? FUMADO.separacion : SEPARACION), fase = d => Math.floor(d / 13) % 4;
    // los bocadillos van detrás de los personajes, para no tapar el juego
    if (e.bocadillo && !llegada) { const m = e.bocadillo.quien === 'manza'; const alto = e.caballito > 0 ? 85 : !m && e.dormido > 0 ? 40 : 55; globo(e.bocadillo, m ? mx : e.caballito > 0 ? mx - 14 : ax, suelo - (m || e.caballito > 0 ? e.y : e.ya) - alto); }
    const panico = e.tiempo < 10 || e.parado > 0;
    if (estado === 'juego') {
      const pie = e.parado > 0 ? 'quieto' : null;
      if (e.dormido > 0) dormilon(mx, e.ya); else if (e.caballito <= 0) persona('alberto', ax, e.ya, pie || (e.ya > 2 ? 'salto' : fase(e.d + 20)), e.fumado > 0 ? 'fumado' : 'normal');
      if (e.caballito > 0) aCaballito(mx, e.y, e.y > 0 ? 'salto' : fase(e.d)); else if (!(e.inmune > 0 && t % .16 < .07)) persona('manza', mx, e.y, e.y > 0 ? 'salto' : pie || fase(e.d), panico || e.dormido > 0 || e.fumado > 0 ? 'panico' : 'normal');
      if (e.fumado > 0) agarrado(ax, mx);
      if ((panico || e.dormido > 0 || e.fumado > 0) && e.caballito <= 0 && e.parado <= 0) { g.fillStyle = '#8df0ff'; const s = Math.floor(t * 12) % 4; g.fillRect(mx - 19 - s, Math.floor(suelo - e.y - 48 + s), 2, 3); g.fillRect(mx + 17 + s, Math.floor(suelo - e.y - 50 + s), 2, 3); }
    } else if (estado === 'subiendo') {
      // corren hasta la puerta y suben de uno en uno
      const puerta = busX + 80, xm = Math.min(puerta, mx + tEstado * 130), xa = Math.min(puerta, ax + tEstado * 130);
      if (xa < puerta) persona('alberto', xa, e.ya, fase(tEstado * 130), 'feliz'); if (xm < puerta) persona('manza', xm, e.y, e.y > 0 ? 'salto' : fase(tEstado * 130), 'feliz');
    } else if (estado === 'derrota') {
      persona('alberto', ax, e.ya, 'quieto', 'normal'); persona('manza', mx, e.y, 'salto', 'panico');
      // el autobús se va por la carretera, delante de sus narices
      g.drawImage(BUS, Math.floor(-150 + tEstado * 170), suelo - 32);
    }
    for (const p of e.trozos) { g.fillStyle = p.c; g.fillRect(Math.floor(p.x - cam), Math.floor(suelo - p.y - p.s), p.s, p.s); }
    copos(cam);
    for (const x of e.textos) txt(x.texto, mx + 6, suelo - e.y - 100 - x.t * 22, x.c);
    g.restore();
    marcador();
    if (estado === 'juego' && viaje === 0 && ayuda) consejo();
    if (estado === 'juego' && tEstado < 1.6 && !(viaje === 0 && ayuda)) { txt(`Viaje ${viaje + 1}`, W / 2, suelo - 150, '#ffe9a8', 16); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > .9) cartel('¡Conseguido!', `Os sobran ${Math.ceil(e.tiempo)} segundos. ${e.pulla}`, marcas, [['Seguir al hotel', () => ve('hotel')], ['Otro viaje', () => { viaje++; empieza(true); }]]);
    if (estado === 'derrota' && tEstado > 1.3) cartel('Se ha ido', `Os faltaba el ${Math.max(1, Math.round(100 - 100 * e.d / e.largo))}% del camino. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  function consejo() {
    const s = e.lista.find(o => o.vivo && o.d > e.d - 10); if (!s || s.n > 3) return;
    const y = suelo + 40, c = '#fff4e0';
    if (s.o.tipo === 'golpe') { txt('Toca para saltar', W / 2, y, c); }
    else { txt('Toca y, en el aire,', W / 2, y - 3, c); txt('toca otra vez', W / 2, y + 9, '#ff8af0'); txt(s.o.riesgo ? '? = premio o castigo' : 'para aplastarlo', W / 2, y + 21, s.o.riesgo ? '#ffe06b' : c); }
  }
  ESCENAS.bus = { mide, entra: () => empieza(false), paso: pasoFisico, pinta, pulsa: toca, tecla: toca, jugando: () => estado === 'juego' };
  // ---------- Guía (los números salen de los ajustes de arriba) ----------
  const ico = k => (x, y) => { const d = OBSTACULOS[k].dibujo; g.drawImage(d, Math.floor(x - d.width / 2) - 1, Math.floor(y - d.height / 2)); }, pct = (k, ...ef) => Math.round(100 * SORTEO[k].filter(s => ef.includes(s[1])).reduce((a, s) => a + s[0], 0));
  const cara = (q, gesto = 'cara') => (x, y) => g.drawImage(PERSONAJES[q][gesto], x - 16, y - 17);
  GUIAS.bus = {
    titulo: '¡Que perdemos el bus!', color: '#e2364f', debe: () => [...Object.keys(OBSTACULOS), 'dormido', 'fumado', 'caballito', '-3'],
    datos: () => [`Récord: ${record}`],
    partes: [
      ['La misión', [[cara('manza'), 'Eres Manza', () => `Alberto llega tarde y te sigue repitiendo tus saltos. Llegad al bus antes de que acabe el reloj: ${TIEMPO_LIMPIO + margenDe(0)} segundos en el primer viaje, y cada vez con menos margen.`]]],
      ['Controles', [[(x, y) => { const k = Math.abs(Math.sin(t * 4)) * 8; dedito(x - 5, y - k, '#ecb497'); }, 'Toca', () => 'Saltas. En ordenador, barra espaciadora.'], [(x, y) => { const k = t * 2 % 1 * 12; dedito(x - 5, y - 10 + k, '#ff8af0'); }, 'Toca en el aire', () => 'Caes en picado para aplastar lo que tengas debajo.']]],
      ['Solo se pueden saltar', ['maleta', 'cono', 'valla', 'hielo'].map(k => [ico(k), { maleta: 'Maleta', cono: 'Cono', valla: 'Valla de obra', hielo: 'Placa de hielo' }[k], () => `Si chocas, pierdes ${PAUSA.golpe} segundos y el impulso.`, k])],
      ['Se pueden aplastar', [
        [ico('cafe'), 'Café', () => `Siempre es bueno: +1 segundo o, un ${pct('cafe', 'caballito')}% de las veces, a caballito.`, 'cafe'], [ico('cama'), 'Cama', () => `${pct('cama', 'dormido')}%: Alberto se duerme. Si no, +3 segundos.`, 'cama'], [ico('movil'), 'Móvil', () => `${pct('movil', '-3')}%: un audio eterno, -3 segundos. Si no, +2.`, 'movil'], [ico('mando'), 'Consola', () => `${pct('mando', '-3')}%: -3 segundos. ${pct('mando', 'caballito')}%: a caballito. Si no, +2.`, 'mando'], [ico('porro'), 'Porro', () => `${pct('porro', 'fumado')}%: Alberto va fumado. Si no, +3 segundos.`, 'porro'],
        [(x, y) => txt('?', x, y - 8, '#e09a00', 16, 'center', null), 'La interrogación', () => 'Avisa de que puede salir mal. Siempre puedes saltarlo y no arriesgar.']]],
      ['Premios y castigos', [[(x, y) => { const s = PERSONAJES.caballito[0]; g.drawImage(s, 0, 0, s.width, 40, x - 32, y - 20, s.width, 40); }, 'A caballito', () => `${CABALLITO.dura} segundos a ${CABALLITO.velocidad} veces la velocidad, y arrolláis todo.`, 'caballito'], [cara('alberto', 'dormido'), 'Alberto dormido', () => `Lo arrastras ${DORMIDO.dura} segundos al ${DORMIDO.suelo * 100}% de velocidad. Cada salto lo despierta un poco antes.`, 'dormido'], [cara('alberto'), 'Alberto fumado', () => `Se agarra a tu mochila ${FUMADO.dura} segundos al ${FUMADO.suelo * 100}%. Aplasta otra cosa y se le pasa.`, 'fumado'], [(x, y) => txt('-3s', x, y - 4, '#d8353b', 8, 'center', null), 'Menos 3 segundos', () => 'Alberto se entretiene. No hay más remedio que correr.', '-3']]],
      ['Trucos', [[(x, y) => txt('x5', x, y - 4, '#1f9a62', 8, 'center', null), 'Encadena', () => 'Aplastar varias seguidas sin chocar multiplica los puntos hasta x5.'], [(x, y) => txt('+', x, y - 8, '#1f6fd0', 16, 'center', null), 'Saltos largos', () => 'Cuando arrastras a Alberto, en el aire vas casi a velocidad normal: salta mucho.']]]
    ]
  };
  // Acceso para las pruebas automáticas (ver pruebas/probar.py)
  window.PRUEBA_BUS = { toca, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, viaje: n => { ve('bus'); viaje = n; empieza(true); }, efecto };
})();
