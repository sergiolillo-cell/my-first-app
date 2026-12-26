// Misión 1, llegar al autobús: plataformas. Manza (el jugador) va delante y Alberto repite lo que hace.
// Tocar = saltar. Deslizar hacia abajo = agacharse (o bajar de una plataforma). Las tentaciones se aplastan cayendo encima.
(() => {
  // ---------- Ajustes de dificultad ----------
  const GRAVEDAD = 1000, SALTO = -355, REBOTE = -260, SEPARACION = 44;
  const TIEMPO_LIMPIO = 46;                              // segundos de un viaje sin fallos
  const velocidadDe = v => Math.min(140, 88 + v * 8);    // al empezar el viaje (v = número de viaje, desde 0)
  const ACELERA = .55;                                   // cuánto más rápido se acaba respecto a como se empieza
  const margenDe = v => Math.max(-6, 6 - v * 1.8);       // segundos de sobra sin aplastar nada
  const AGACHADO = .62, ALTURA = { pie: 48, agachado: 36 }, PISOS = [54, 98];   // lo que dura el deslizamiento; altura del cuerpo; altura de las plataformas
  const FORFAITS = { puntos: 10, cada: 20, segundos: 2 };
  const ZONAS = ['El barrio', 'El centro', 'La estación'];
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
  // El recorrido se compone de piezas. q = dificultad: crece durante el viaje y de un viaje a otro, y va dando paso a piezas más complejas.
  function recorrido(v0, largo) {
    const lista = [], plataformas = [], forfaits = []; let n = 0;
    const az = (a, b) => a + Math.random() * (b - a), GOLPE = ['maleta', 'cono', 'valla', 'hielo'], TENT = ['cama', 'cafe', 'movil', 'mando', 'porro'], BAJO = ['toldo', 'andamio'], RUEDA = ['patinete', 'bolanieve'], VUELA = ['paloma', 'dron'];
    let previo = ''; const de = l => { let k; do k = alAzar(l); while (k === previo && l.length > 1); return previo = k; };
    const pon = (tipo, d, mas) => { const o = OBSTACULOS[tipo]; lista.push({ tipo, o, d, cita: d, vivo: true, n: n++, base: 0, ...mas }); };
    const fila = (a, b, y) => { for (let d = a; d <= b; d += 15) forfaits.push({ d, y }); }, arco = (d, base = 0) => { for (let i = -2; i <= 2; i++) forfaits.push({ d: d + i * 13, y: base + 62 - i * i * 6 }); };
    const piso = (a, b, i) => plataformas.push({ d0: a, d1: b, h: PISOS[i] });
    const PIEZAS = {
      salta: [0, (d) => { pon(de(GOLPE), d); if (Math.random() < .5) arco(d + 8); return 0; }],
      aplasta: [0, (d) => { pon(de(TENT), d); return 0; }],
      agacha: [.15, (d) => { pon(de(BAJO), d); fila(d - 6, d + 48, 8); return 40; }],
      plataforma: [.3, (d, v, q) => { const l = v * az(2.3, 3); piso(d, d + l, 0); fila(d + 24, d + l - 20, PISOS[0] + 12); pon(de(GOLPE), d + v * .95); pon(q > .9 ? de(RUEDA) : de(GOLPE), d + v * 2); if (Math.random() < .75) pon(de(TENT), d + l * .62, { base: PISOS[0] }); return l; }],
      rueda: [.45, (d) => { pon(de(RUEDA), d); return 0; }],
      vuela: [.75, (d) => { pon(de(VUELA), d); return 0; }],
      doble: [.95, (d, v) => { piso(d, d + v * 1.7, 0); piso(d + v * 1.05, d + v * 3.1, 1); fila(d + 20, d + v * .9, PISOS[0] + 12); fila(d + v * 1.3, d + v * 3, PISOS[1] + 12); fila(d + v * 1.6, d + v * 2.8, PISOS[1] + 28); pon('cafe', d + v * 2.3, { base: PISOS[1] }); pon(de(GOLPE), d + v * .9); pon(de(RUEDA), d + v * 1.9); pon(de(GOLPE), d + v * 2.9); return v * 3.1; }],
      saltaAgacha: [.8, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(BAJO), d + v * h); return v * h + 40; }],
      agachaSalta: [1, (d, v, q, h) => { pon(de(VUELA), d); pon(de(GOLPE), d + v * h); return v * h; }],
      dosSaltos: [1.1, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(RUEDA), d + v * h * 1.05); return v * h; }],
      arribaConTrampa: [1.35, (d, v) => { const l = v * 3; piso(d, d + l, 0); fila(d + 20, d + l - 20, PISOS[0] + 12); pon(de(GOLPE), d + v * 1.2, { base: PISOS[0] }); pon(de(TENT), d + v * 2.2, { base: PISOS[0] }); pon(de(RUEDA), d + v * 1); pon(de(GOLPE), d + v * 2.1); return l; }],
      trio: [1.7, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(VUELA), d + v * h); pon(de(RUEDA), d + v * h * 2); return v * h * 2; }]
    };
    const guion = viaje === 0 ? ['salta', 'tuto1', 'agacha', 'aplasta', 'plataforma', 'rueda'] : []; let d = v0 * 2.4, ant = '';
    while (d < largo - v0 * 3.4) {
      const f = d / largo, v = v0 * (1 + ACELERA * f), q = viaje * .5 + f * 1.7, hueco = Math.max(.84, 1.06 - q * .06); let k = guion.shift();
      if (k === 'tuto1') { pon('cafe', d, { fijo: '+1' }); k = 'aplasta'; } else {
        // las piezas recién desbloqueadas salen más, y las más simples van desapareciendo
        if (!k) { const l = Object.keys(PIEZAS).filter(x => PIEZAS[x][0] <= q && x !== ant); let s = l.map(x => 1 / (1 + Math.max(0, q - PIEZAS[x][0]) * .9)), a = Math.random() * s.reduce((x, y) => x + y, 0), i = 0; while ((a -= s[i]) > 0 && i < l.length - 1) i++; k = l[i]; }
        d += PIEZAS[k][1](d, v, q, hueco);
      }
      ant = k; d += v * Math.max(.88, 1.5 - q * .24) * az(.92, 1.15);
    }
    return { lista, plataformas, forfaits };
  }
  function nuevoViaje() {
    const v0 = velocidadDe(viaje), largo = v0 * TIEMPO_LIMPIO * ACELERA / Math.log(1 + ACELERA);
    e = { d: 0, v0, v: v0, largo, ...recorrido(v0, largo), y: 0, vy: 0, apoyo: 0, baja: 0, agacha: 0, pideAgacha: 0, pideSalto: 0, ya: 0, vya: 0, aAgacha: false, rastro: [], tiempo: TIEMPO_LIMPIO + margenDe(viaje), parado: 0, inmune: 0, dedo: null,
      racha: 0, mejorRacha: 0, aplastadas: 0, fallos: 0, cogidos: 0, nota: 0, zona: -1, tZona: 9, trozos: [], textos: [], bocadillo: null, temblor: 0, tic: 99, prox: viaje ? 2 : 3.5, cola: [], charlas: [], dormido: 0, fumado: 0, caballito: 0 };
    e.total = e.tiempo;
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  function empieza(seguir) {
    if (!seguir) { viaje = 0; puntos = 0; }
    nuevoViaje(); pasaA('juego'); Musica.modo('juego');
  }
  // ---------- Controles ----------
  // Al apoyar el dedo aún no se sabe si es toque o deslizamiento: se espera un instante mínimo y, si luego baja, el salto se corrige.
  const ESPERA = .055;
  function pulsa(x, y, id) { if (estado !== 'juego') return; e.dedo = { id, y, t: 0, hecho: false, abajo: false }; }
  function mueve(x, y, id) {
    const d = e && e.dedo; if (!d || d.id !== id || d.abajo) return;
    if (y - d.y > 9) { d.abajo = true; if (d.hecho && d.t < .26 && e.apoyo === null && e.vy < 0) { e.vy = 0; e.y = d.desde; e.apoyo = d.desde; } d.hecho = true; agachate(); }
    else if (d.y - y > 9 && !d.hecho) { d.hecho = true; d.desde = e.apoyo || 0; salta(); }
  }
  function suelta(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; if (!d.hecho) salta(); e.dedo = null; }
  function salta() {
    if (estado !== 'juego' || e.parado > 0) return;
    if (e.apoyo === null) { e.pideSalto = .13; return; }
    e.vy = SALTO; e.apoyo = null; e.agacha = 0; e.pideSalto = 0; if (e.dormido > 0) e.dormido = Math.max(.01, e.dormido - DORMIDO.salto); Musica.salto(); polvo(0, 5, '#f4ecff', e.y);
  }
  function agachate() {
    if (estado !== 'juego' || e.parado > 0) return;
    if (e.apoyo === null) { e.pideAgacha = .4; return; }
    if (e.apoyo > 0) { e.baja = e.apoyo; e.apoyo = null; e.vy = 90; e.pideAgacha = 0; Musica.desliza(); return; }   // de una plataforma se baja
    e.agacha = AGACHADO; e.pideAgacha = 0; Musica.desliza(); polvo(-6, 7);
  }
  // Suelo o plataforma que hay bajo unos pies a la altura y
  const plataforma = (d, h) => e.plataformas.some(p => p.h === h && d > p.d0 - 9 && d < p.d1 + 9);
  const sosten = (d, y) => { let h = 0; for (const p of e.plataformas) if (p.h <= y + 1 && p.h > h && d > p.d0 - 9 && d < p.d1 + 9) h = p.h; return h; };
  function polvo(dx, n, color = '#f4ecff', y = 0) {
    for (let i = 0; i < n; i++) e.trozos.push({ x: e.d + dx + Math.random() * 10 - 5, y, vx: Math.random() * 90 - 30, vy: -Math.random() * 110 - 20, vida: .35 + Math.random() * .35, c: color, s: Math.random() > .6 ? 3 : 2 });
  }
  const letrero = (texto, c) => e.textos.push({ texto, c, t: 0 });

  function choca(ob) {
    ob.vivo = false; e.fallos++; e.racha = 0; e.temblor = .3; e.parado = PAUSA[ob.o.tipo]; e.v = 0; e.agacha = 0;
    const tentado = ob.o.tipo === 'tentacion' && e.dormido <= 0; e.cola = [];
    e.bocadillo = { quien: tentado ? 'alberto' : 'manza', texto: ob.o.tipo === 'tentacion' && !tentado ? '¡Ay!' : ob.o.frase, t: e.parado + .25 };
    polvo(ob.d - e.d + ob.o.w / 2, 12, tentado ? '#ee8af0' : '#ffc23d', e.y + 14); Musica.choque();
  }
  function aplasta(ob) {
    ob.vivo = false; e.racha++; e.mejorRacha = Math.max(e.mejorRacha, e.racha); e.aplastadas++;
    e.vy = REBOTE; e.apoyo = null; e.temblor = .1; e.fumado = 0; efecto(sortea(ob), ob.tipo);
    polvo(ob.d - e.d + ob.o.w / 2, 14, '#ee8af0', ob.base + ob.o.h / 2); Musica.aplasta(e.racha);
  }

  function sortea(ob) {
    if (ob.fijo) return ob.fijo;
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
    // altura de Manza (y = píxeles sobre la calle; apoyo = altura de lo que pisa, o null si está en el aire)
    if (e.apoyo !== null && e.apoyo > 0 && !plataforma(e.d, e.apoyo)) { e.apoyo = null; e.vy = 0; }
    if (e.apoyo === null) {
      const antes = e.y; e.vy += GRAVEDAD * dt; e.y -= e.vy * dt;
      if (e.vy > 0) { let h = 0; for (const p of e.plataformas) if (p.h !== e.baja && p.h > h && antes >= p.h - .5 && e.y <= p.h && e.d > p.d0 - 9 && e.d < p.d1 + 9) h = p.h; if (h || e.y <= 0) { e.y = e.apoyo = h; e.vy = 0; e.baja = 0; polvo(0, 3, '#f4ecff', h); if (e.pideSalto > 0 && estado === 'juego') salta(); else if (e.pideAgacha > 0 && !h) agachate(); } }
    }
    if (estado !== 'juego') { cae(dt); if (estado === 'subiendo' && tEstado > 1.5) gana(); return; }

    e.tiempo -= dt; e.inmune = Math.max(0, e.inmune - dt); e.pideSalto -= dt; e.pideAgacha -= dt; e.tZona += dt; e.nota = Math.max(0, e.nota - dt * 1.5);
    if (e.dedo) { e.dedo.t += dt; if (!e.dedo.hecho && e.dedo.t > ESPERA) { e.dedo.hecho = true; e.dedo.desde = e.apoyo || 0; salta(); } }
    if (e.agacha > 0) { e.agacha -= dt; if (e.agacha <= 0 && ((e.dedo && e.dedo.abajo) || teclas.has('ArrowDown'))) e.agacha = .02; }   // si se mantiene, sigue agachado
    const zona = Math.min(2, Math.floor(e.d / e.largo * 3)); if (zona !== e.zona) { e.zona = zona; e.tZona = 0; if (zona) Musica.premio(); }
    if (e.tiempo < 10) { Musica.modo('prisa'); const s = Math.ceil(e.tiempo); if (s !== e.tic && s > 0) { e.tic = s; Musica.tic(); } } else Musica.modo('juego');
    if (e.parado > 0) { e.parado -= dt; cae(dt); if (e.parado <= 0) e.inmune = .55; }
    else {
      const lastre = e.caballito > 0 ? CABALLITO.velocidad : e.dormido > 0 ? (e.apoyo === null ? DORMIDO.aire : DORMIDO.suelo) : e.fumado > 0 ? (e.apoyo === null ? FUMADO.aire : FUMADO.suelo) : 1, sep = e.fumado > 0 ? FUMADO.separacion : SEPARACION;
      const meta = e.v0 * (1 + ACELERA * Math.min(1, e.d / e.largo)) * lastre;
      if (e.dormido > 0) { if (e.apoyo === null) e.v = Math.max(e.v, meta); if ((e.dormido -= dt) <= 0) { letrero('¡Despierto!', '#7dffcf'); dice('alberto', '¿Ya hemos llegado?'); } }
      if (e.fumado > 0) { if (e.apoyo === null) e.v = Math.max(e.v, meta); if ((e.fumado -= dt) <= 0) { letrero('¡Ya espabila!', '#7dffcf'); dice('alberto', 'Tengo un hambre…'); e.cola = ['M¡En el bus comes!']; } }
      if (e.caballito > 0 && (e.caballito -= dt) <= 0) { e.inmune = .9; e.rastro = []; e.ya = e.y; }
      e.v += (meta - e.v) * Math.min(1, dt * 7); e.d += e.v * dt;
      e.rastro.push([e.d, e.y, e.agacha > 0]); while (e.rastro.length > 1 && e.rastro[1][0] <= e.d - sep) e.rastro.shift();
      const objetivo = e.caballito > 0 ? e.y : e.rastro[0][0] <= e.d - sep + 3 ? e.rastro[0][1] : sosten(e.d - sep, e.ya); e.aAgacha = e.rastro[0][2] && e.caballito <= 0;
      e.ya += (objetivo - e.ya) * Math.min(1, dt * 40); e.vya = 0;
      if (!e.bocadillo && e.cola.length) { const f = e.cola.shift(), cola = e.cola; dice(f[0] === 'M' ? 'manza' : 'alberto', f.slice(1)); e.cola = cola; }
      if (!e.bocadillo && e.dormido <= 0 && e.fumado <= 0 && e.caballito <= 0 && (e.prox -= dt) < 0) {
        if (!e.charlas.length) e.charlas = [...CHARLAS].sort(() => Math.random() - .5);
        e.prox = 2.5 + Math.random() * 2.5; e.cola = [...e.charlas.pop()];
      }
    }
    // lo que viene de frente: su posición depende de lo que falta para la cita, así siempre se cruza en el sitio previsto
    for (const ob of e.lista) if (ob.o.movil) ob.d = ob.cita + (ob.cita - e.d) * ob.o.movil;
    for (const c of e.forfaits) if (!c.no && Math.abs(c.d - e.d) < 13 && c.y > e.y - 6 && c.y < e.y + 58) {
      c.no = true; e.cogidos++; e.nota = Math.min(8, e.nota + 1); puntos += FORFAITS.puntos; Musica.puertaBien(Math.floor(e.nota)); if (e.cogidos % FORFAITS.cada === 0) { e.tiempo += FORFAITS.segundos; letrero(`+${FORFAITS.segundos}s`, '#7dffcf'); Musica.premio(); }
    }
    if (e.inmune <= 0 && e.parado <= 0) for (const ob of e.lista) {
      const dx = ob.d - e.d; if (!ob.vivo || dx > 9 || dx + ob.o.w < -7 || (ob.base && e.y < ob.base - 6)) continue;
      const ry = e.y - ob.base, z0 = ob.o.z0 || 0, z1 = ob.o.z1 || ob.o.h - 3; if (ry >= z1 || ry + (e.agacha > 0 ? ALTURA.agachado : ALTURA.pie) <= z0) continue;
      if (e.caballito > 0) { ob.vivo = false; puntos += 25; e.temblor = .12; polvo(dx + ob.o.w / 2, 14, '#ffe06b', e.y + 14); Musica.aplasta(6); }
      else if (ob.o.tipo === 'tentacion' && e.apoyo === null && e.vy > 0 && ry > ob.o.h * .25) aplasta(ob); else choca(ob);
      break;
    }
    if (e.d >= e.largo) { pasaA('subiendo'); Musica.claxon(); e.bocadillo = { quien: 'manza', texto: '¡LLEGAMOS!', t: 1.2 }; e.dormido = e.fumado = e.caballito = 0; }
    else if (e.tiempo <= 0) { e.tiempo = 0; pasaA('derrota'); Musica.modo('menu'); Musica.claxon(); Musica.derrota(); marca(); e.bocadillo = { quien: 'manza', texto: '¡ALBERTOOO!', t: 99 }; e.dormido = e.fumado = e.caballito = 0; e.pulla = alAzar(AL_PERDER); }
  }
  function cae(dt) { const s = sosten(e.d - SEPARACION, e.ya); if (e.ya > s) { e.vya += GRAVEDAD * dt; e.ya = Math.max(s, e.ya - e.vya * dt); } }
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
  function persona(q, x, y, paso, gesto) { const s = PERSONAJES[q][gesto + paso], b = e ? sosten(e.d - enX() + x, y) : 0; g.fillStyle = 'rgba(23,11,43,.3)'; const m = Math.max(4, 11 - (y - b) / 9); g.fillRect(Math.floor(x - m), suelo - b + 1, Math.floor(m * 2), 3); g.drawImage(s, Math.floor(x - 24), Math.floor(suelo - y - 55)); }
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
  const enX = () => Math.floor(Math.min(Math.max(66, W * .31), 130));

  function marcador() {
    const y = arriba + 10, prisa = e.tiempo < 10, seg = Math.ceil(e.tiempo);
    txt('Sale en', 10, y, '#ffd9f0', 8, 'left'); txt(`0:${String(Math.min(59, seg)).padStart(2, '0')}`, 10, y + 12, prisa && t % .5 < .25 ? '#ff6b73' : '#ffe9a8', 16, 'left');
    // recorrido hasta el autobús
    const x0 = 12, x1 = W - 22, by = y + 40, f = Math.min(1, e.d / e.largo);
    g.fillStyle = TINTA; g.fillRect(x0 - 1, by - 1, x1 - x0 + 2, 6); g.fillStyle = '#57468a'; g.fillRect(x0, by, x1 - x0, 4); g.fillStyle = '#ee5fa7'; g.fillRect(x0, by, Math.floor((x1 - x0) * f), 4);
    g.fillStyle = TINTA; g.fillRect(x1, by - 6, 19, 14); g.fillStyle = '#fff8ea'; g.fillRect(x1 + 1, by - 5, 17, 10); g.fillStyle = '#5fd0de'; g.fillRect(x1 + 3, by - 3, 13, 4); g.fillStyle = '#e2364f'; g.fillRect(x1 + 1, by + 2, 17, 2); g.fillStyle = '#cfc4e0'; g.fillRect(x1 + 3, by + 5, 3, 3); g.fillRect(x1 + 12, by + 5, 3, 3);
    g.drawImage(PERSONAJES.manza.cara, Math.floor(x0 - 10 + (x1 - x0 - 18) * f), by - 15);
    txt(puntos, W - 12, y + 22, '#fff4e0', 8, 'right');
    txt(`${e.cogidos % FORFAITS.cada}/${FORFAITS.cada}`, W - 12, y + 54, "#8fd0ff", 8, "right"); g.drawImage(FORFAIT, W - 66, y + 50);
  }

  // Plataforma: tablones con nieve sobre puntales
  function andamiaje(p, cam) {
    const a = Math.floor(p.d0 - cam), b = Math.floor(p.d1 - cam), y = suelo - p.h; for (let x = a + 5; x < b - 3; x += 46) { caja(x, y + 6, 4, p.h - 6, TINTA); caja(x + 1, y + 6, 2, p.h - 6, '#8d79bd'); caja(x - 3, suelo - 3, 10, 3, TINTA); if (x + 46 < b) for (let i = 0; i < 12; i++) caja(x + 5 + i * 3.6, y + 12 + i * 3, 3, 2, '#57468a'); }
    caja(a - 2, y - 1, b - a + 4, 10, TINTA); caja(a - 1, y + 3, b - a + 2, 5, '#c07a3e'); for (let x = a + 14; x < b; x += 24) caja(x, y + 3, 1, 5, '#8a4c2e'); caja(a - 1, y, b - a + 2, 4, '#f4ecff'); caja(a - 1, y + 3, b - a + 2, 1, '#c5b5ea'); for (let x = a + 6; x < b - 6; x += 19) caja(x, y + 4, 7, 2, '#f4ecff');
  }
  function obstaculo(ob, cam) {
    const o = ob.o, x = Math.floor(ob.d - cam), piso = suelo - ob.base; if (!ob.vivo || x < -60) return;
    if (x > W) { // aviso de lo que viene de frente
      if (o.movil && x < W + 170 && t % .3 < .2) { const y = piso - (o.alza || 0) - 14; caja(W - 15, y - 3, 13, 15, TINTA); caja(W - 14, y - 2, 11, 13, '#e2364f'); txt('!', W - 8, y + 1, '#fff', 8, 'center', null); } return;
    }
    const tent = o.tipo === 'tentacion', y = piso - o.h - (o.alza || 0), bota = tent ? Math.max(0, Math.round(Math.sin(t * 6 + ob.n) * 1.5) + 1) : o.movil && !o.gira ? Math.round(Math.sin(t * 14 + ob.n)) : 0;
    if (o.gira) { g.save(); g.translate(x + 13, y + 13); g.rotate(-Math.floor(t * 9) * Math.PI / 2); g.drawImage(o.dibujo, -14, -14); g.restore(); caja(x + 24, piso - 4, 8, 3, '#f4ecff'); } else g.drawImage(o.dibujo, x - 1, y - bota);
    if (o.alas) { const u = Math.floor(t * 14) % 2; caja(x + 9, y - bota + (u ? -7 : 8), 9, 9, TINTA); caja(x + 10, y - bota + (u ? -6 : 8), 7, 8, '#cfcbe0'); }
    if (o.helices) { const w = Math.floor(t * 30) % 2 ? 13 : 7; for (const k of [5, 29]) caja(x + k - w / 2, y - bota, w, 2, '#d8fbff'); }
    if (o.z0 && !o.alza) { const k = Math.floor(t * 6) % 3; for (let i = 0; i < 4; i++) { caja(x + o.w / 2 - 6 + i, piso - 26 + k + i, 3, 2, '#ffe06b'); caja(x + o.w / 2 + 4 - i, piso - 26 + k + i, 3, 2, '#ffe06b'); } }
    if (o.movil && ob.d > e.d) for (let i = 0; i < 3; i++) caja(x + o.w + 5 + i * 3, y + 5 + i * 5, 9 - i * 2, 1, '#f4ecff');
    if (!tent) return; const fx = x + Math.floor(o.w / 2), fy = piso - o.h - 15 + Math.round(Math.sin(t * 8) * 2); if (o.riesgo) return txt('?', fx + 1, fy - 3, '#ffe06b');
    caja(fx - 5, fy - 1, 11, 5, TINTA); caja(fx - 3, fy + 3, 7, 3, TINTA); caja(fx - 1, fy + 5, 3, 3, TINTA); caja(fx - 4, fy, 9, 3, '#ff8af0'); caja(fx - 2, fy + 3, 5, 2, '#ff8af0'); caja(fx, fy + 5, 1, 2, '#ff8af0');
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
    for (const p of e.plataformas) if (p.d1 > cam - 10 && p.d0 < cam + W + 10) andamiaje(p, cam);
    for (const c of e.forfaits) { const x = c.d - cam; if (!c.no && x > -10 && x < W + 10) { const k = Math.abs(Math.cos(t * 4 + c.d * .03)), w = Math.max(2, Math.round(11 * k)); g.drawImage(FORFAIT, Math.floor(x - w / 2), Math.floor(suelo - c.y - 8 + Math.sin(t * 5 + c.d * .05) * 1.5), w, 15); } }
    for (const ob of e.lista) obstaculo(ob, cam);
    const mx = enX(), ax = mx - (e.fumado > 0 ? FUMADO.separacion : SEPARACION), fase = d => Math.floor(d / 13) % 4;
    // los bocadillos van detrás de los personajes, para no tapar el juego
    if (e.bocadillo && !llegada) { const m = e.bocadillo.quien === 'manza'; const alto = e.caballito > 0 ? 85 : !m && e.dormido > 0 ? 40 : 55; globo(e.bocadillo, m ? mx : e.caballito > 0 ? mx - 14 : ax, suelo - (m || e.caballito > 0 ? e.y : e.ya) - alto); }
    const panico = e.tiempo < 10 || e.parado > 0;
    if (estado === 'juego') {
      const pie = e.parado > 0 ? 'quieto' : null;
      if (e.dormido > 0) dormilon(mx, e.ya); else if (e.caballito <= 0) persona('alberto', ax, e.ya, pie || (e.aAgacha ? 'agachado' : e.ya > sosten(e.d - SEPARACION, e.ya) + 3 ? 'salto' : fase(e.d + 20)), e.fumado > 0 ? 'fumado' : 'normal');
      if (e.caballito > 0) aCaballito(mx, e.y, e.apoyo === null ? 'salto' : fase(e.d)); else if (!(e.inmune > 0 && t % .16 < .07)) persona('manza', mx, e.y, e.apoyo === null ? 'salto' : pie || (e.agacha > 0 ? 'agachado' : fase(e.d)), panico || e.dormido > 0 || e.fumado > 0 ? 'panico' : 'normal');
      if (e.fumado > 0 && !(e.agacha > 0)) agarrado(ax, mx);
      if ((panico || e.dormido > 0 || e.fumado > 0) && e.caballito <= 0 && e.parado <= 0 && e.agacha <= 0) { g.fillStyle = '#8df0ff'; const s = Math.floor(t * 12) % 4; g.fillRect(mx - 19 - s, Math.floor(suelo - e.y - 48 + s), 2, 3); g.fillRect(mx + 17 + s, Math.floor(suelo - e.y - 50 + s), 2, 3); }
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
    if (estado === 'juego' && e.tZona < 1.7 && e.prox < 900) { txt(ZONAS[e.zona] || ZONAS[0], W / 2, suelo - 190, '#ffe9a8', 16); txt(e.zona ? '¡Más deprisa!' : `Viaje ${viaje + 1}`, W / 2, suelo - 168, '#ffd9f0'); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > .9) cartel('¡Conseguido!', `Os sobran ${Math.ceil(e.tiempo)} segundos. ${e.pulla}`, marcas, [['Seguir al hotel', () => ve('hotel')], ['Otro viaje', () => { viaje++; empieza(true); }]]);
    if (estado === 'derrota' && tEstado > 1.3) cartel('Se ha ido', `Os faltaba el ${Math.max(1, Math.round(100 - 100 * e.d / e.largo))}% del camino. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  function consejo() {
    const s = e.lista.find(o => o.vivo && o.d > e.d - 10), p = e.plataformas.find(p => p.d0 > e.d && p.d0 - e.d < 190); if (e.d > e.largo * .45) return; const y = suelo + 38, c = '#fff4e0';
    if (p) { txt('Salta y sube:', W / 2, y, c); txt('hay premio arriba', W / 2, y + 12, '#8fd0ff'); } else if (!s || s.d - e.d > 230) return;
    else if (s.o.z0) { txt('Desliza hacia abajo', W / 2, y, c); txt('para agacharte', W / 2, y + 12, '#ffe06b'); } else if (s.o.tipo === 'tentacion') { txt('Salta y cae encima', W / 2, y, c); txt(s.o.riesgo ? '? = premio o castigo' : 'para aplastarlo', W / 2, y + 12, s.o.riesgo ? '#ffe06b' : '#ff8af0'); } else txt('Toca para saltar', W / 2, y, c);
  }
  ESCENAS.bus = { mide, entra: () => empieza(false), paso: pasoFisico, pinta, pulsa, mueve, suelta, tecla: salta, abajo: agachate, jugando: () => estado === 'juego',
    congela: () => { const c = [e, estado, tEstado, puntos, viaje, ayuda]; return () => { [e, estado, tEstado, puntos, viaje, ayuda] = c; }; } };
  // ---------- Piloto automático: lo usan la guía y las pruebas. Dice qué hacer ahora: 'salta', 'agacha' o nada ----------
  function piloto({ aplasta = () => true, sube = () => true, ignora = () => false } = {}) {
    if (e.parado > 0 || e.apoyo === null) return ''; const nivel = e.apoyo;
    const p = e.plataformas.find(p => p.d0 > e.d - 4 && p.h > nivel && p.h - nivel < 60 && p.d0 - e.d < e.v * .33); if (p && sube(p)) return 'salta';
    for (const o of e.lista) {
      if (!o.vivo || Math.abs(o.base - nivel) > 8 || o.d + o.o.w < e.d - 7 || ignora(o)) continue; const v = e.v * (1 + (o.o.movil || 0)), dx = o.d - e.d, tc = (dx - 9) / v; if (tc > .8) continue;
      if (o.o.z0) { if (tc < .2 && e.agacha < .12) return 'agacha'; continue; }
      if (o.o.tipo === 'tentacion' && aplasta(o)) { if ((dx + o.o.w / 2) / v < .655) return 'salta'; } else if (tc < .16) return 'salta';
    }
    return '';
  }

  // ---------- Guía: escenas del propio juego que se juegan solas ----------
  // cosas: [obstáculo, segundos hasta él, efecto fijo, altura]; pisos: [desde, hasta, nivel] en segundos
  function escenario(cosas, pisos = [], filas = []) {
    viaje = 0; puntos = 0; nuevoViaje(); pasaA('juego'); ayuda = false; e.zona = 0; e.prox = 999; e.largo = 1e5; e.d = 300; e.v = e.v0; const en = s => e.d + e.v0 * s;
    e.lista = cosas.map(([tipo, seg, fijo, base = 0]) => ({ tipo, o: OBSTACULOS[tipo], d: en(seg), cita: en(seg), vivo: true, n: 9, fijo, base })); e.plataformas = pisos.map(([a, b, i]) => ({ d0: en(a), d1: en(b), h: PISOS[i] })); e.forfaits = []; for (const [a, b, y] of filas) for (let d = en(a); d <= en(b); d += 15) e.forfaits.push({ d, y });
  }
  const juega = op => (T, D) => { if (!D.libre(.25)) return; const k = piloto(op), x = W / 2, y = suelo + 52; if (k === 'salta') D.toca(x, y); else if (k === 'agacha') D.desliza(x, y - 8); };
  GUIAS.bus = {
    titulo: '¡Que perdemos el bus!', color: '#e2364f', sitio: 'medio', debe: () => [...Object.keys(OBSTACULOS), 'dormido', 'fumado', 'caballito', '-3', 'choque', 'plataforma', 'forfait'],
    demos: [
      { k: ['maleta', 'cono', 'valla', 'hielo'], t: 'Toca para saltar', x: () => 'Eres Manza. Alberto repite lo que haces.', dur: 6.4, prepara: () => escenario([['maleta', 1.5], ['cono', 2.9], ['valla', 4.3], ['hielo', 5.7]]), cada: juega() },
      { k: ['toldo', 'andamio'], t: 'Desliza abajo: agáchate', x: () => 'Mantén el dedo para seguir agachado.', dur: 5.4, prepara: () => escenario([['toldo', 1.7], ['andamio', 3.7]]), cada: juega() },
      { k: ['cafe'], t: 'Cae encima y aplasta', x: () => 'Salta para aterrizar justo sobre ello. El café siempre es bueno.', dur: 5.6, prepara: () => escenario([['cafe', 1.7, '+1'], ['cafe', 3.9, '+1']]), cada: juega() },
      { k: ['cama', 'movil', 'mando', 'porro'], t: '? = premio o castigo', x: () => 'Arriésgate a aplastarlo… o sáltalo y listo.', dur: 7.6, prepara: () => escenario([['movil', 1.7, '+2'], ['mando', 3.6, '+2'], ['cama', 5.3], ['porro', 6.9]]), cada: juega({ aplasta: o => !!o.fijo }) },
      { k: ['plataforma', 'forfait'], t: 'Dos caminos', x: () => `Arriba hay forfaits: cada ${FORFAITS.cada}, ${FORFAITS.segundos} segundos más. Desliza abajo para bajar.`, dur: 7, prepara: () => escenario([['valla', 2.4], ['maleta', 3.3], ['cono', 4.4]], [[1.5, 5.3, 0], [2.9, 5, 1]], [[1.8, 2.7, PISOS[0] + 12], [3.2, 4.8, PISOS[1] + 12]]), cada: (T, D) => { if (e.apoyo > 60 && T > 4.7 && D.libre(1.2)) D.desliza(W / 2, suelo + 44); else juega()(T, D); } },
      { k: ['patinete', 'bolanieve', 'paloma', 'dron'], t: 'Vienen de frente', x: () => 'Si va por el suelo, salta. Si vuela, agáchate.', dur: 7.4, prepara: () => escenario([['patinete', 1.7], ['paloma', 3.3], ['bolanieve', 4.9], ['dron', 6.5]]), cada: juega() },
      { k: ['caballito'], t: 'Premio: a caballito', x: () => 'Vais a toda velocidad y lo arrolláis todo.', dur: 5.6, prepara: () => escenario([['cafe', 1.4, 'caballito'], ['maleta', 3], ['toldo', 4], ['valla', 5], ['patinete', 6]]), cada: (T, D) => { if (e.caballito <= 0 && T < 3) juega()(T, D); } },
      { k: ['dormido'], t: 'Castigo: se duerme', x: () => 'Lo arrastras. ¡Salta, que así se despierta!', dur: 6.4, prepara: () => escenario([['cama', 1.4, 'dormido']]), cada: (T, D) => { if (e.dormido > 0) { if (e.apoyo === 0 && D.libre(.9)) D.toca(W / 2, suelo + 52); } else juega()(T, D); } },
      { k: ['fumado'], t: 'Castigo: va fumado', x: () => 'Tira de ti. Aplasta otra cosa y se le pasa.', dur: 6.8, prepara: () => escenario([['porro', 1.4, 'fumado'], ['cafe', 3.7, '+1']]), cada: juega() },
      { k: ['-3'], t: 'Castigo: pierdes tiempo', x: () => 'Alberto se entretiene: 3 segundos menos.', dur: 4.4, prepara: () => escenario([['movil', 1.5, '-3']]), cada: juega() },
      { k: ['choque'], t: 'No choques', x: () => 'Cada golpe os para. ¡Y cada zona va más rápida!', dur: 5, prepara: () => { escenario([['valla', 1.3], ['toldo', 3.1]]); e.tiempo = 14; } }
    ]
  };
  // Acceso para las pruebas automáticas (ver pruebas/probar.py)
  window.PRUEBA_BUS = { salta, agachate, piloto, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, viaje: n => { ve('bus'); viaje = n; empieza(true); }, efecto };
})();
