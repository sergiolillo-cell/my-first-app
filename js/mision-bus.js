// Misión 1, llegar al autobús: plataformas. Manza (el jugador) va delante y Alberto repite lo que hace.
// Tocar = saltar. Deslizar hacia abajo = agacharse (o bajar de una plataforma). Deslizar hacia atrás = volver a por Alberto cuando se para.
// Los forfaits dorados son premio y los rojos castigo. Al final, el autobús arranca y hay que alcanzarlo.
(() => {
  // ---------- Ajustes de dificultad ----------
  const GRAVEDAD = 1000, SALTO = -355, SEPARACION = 44;
  const TIEMPO_LIMPIO = 46;                              // segundos de un viaje sin fallos
  const velocidadDe = v => Math.min(140, 88 + v * 8);    // al empezar el viaje (v = número de viaje, desde 0)
  const ACELERA = .55;                                   // cuánto más rápido se acaba respecto a como se empieza
  const margenDe = v => Math.max(-9, 2 - v * 1.7);       // segundos de sobra sin aplastar nada
  const AGACHADO = .62, ALTURA = { pie: 48, agachado: 36 }, PISOS = [54, 98];   // lo que dura el deslizamiento; altura del cuerpo; altura de las plataformas
  const FORFAITS = { puntos: 10, cada: 20, segundos: 2 };
  const ZONAS = ['El barrio', 'El centro', 'La estación'];
  const PAUSA = .75;                                     // segundos parados al chocar
  const DORMIDO = { dura: 5, suelo: .55, aire: .88, salto: .6 };   // segundos, velocidad en tierra y en el aire, y lo que le despierta cada salto
  const FUMADO = { dura: 5.5, suelo: .5, aire: .85, separacion: 33 }; // Alberto va agarrado a la mochila; se le pasa antes si se coge un premio
  const CABALLITO = { dura: 3.6, velocidad: 1.6 };
  const SELFI = { paciencia: 4.5, multa: 4 };           // segundos que espera antes de venir solo, y lo que cuesta
  const CAZA = { inicio: .7, acerca: .066, golpe: .12, aleja: .08, cada: v => Math.max(1.02, 1.7 - v * .11) };   // persecución del autobús (0 = alcanzado, 1 = perdido)
  const MEDALLAS = { nombres: ['Llegar', 'Sin chocar', 'Forfaits'], forfaits: .85, puntos: 500 };
  const PREMIO = 100;
  const POSES = ['¡Espera, un selfi!', '¡Con las montañas detrás!', '¡Una para el grupo!', 'Esta sale movida, otra'];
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

  // Un fallo ya corregido sumaba puntos sin parar al ganar: se borra, una sola vez, el récord imposible que pudo dejar guardado
  if (!lee('record.revisado')) { if (+lee('record') > 60000) guarda('record', 0); guarda('record.revisado', 1); }
  let suelo = 290, e, estado = 'juego', viaje = 0, puntos = 0, record = +lee('record') || 0, tEstado = 0, ayuda = !lee('ayuda');
  const mide = () => { suelo = Math.floor(H * (H > W ? .73 : .8)); };

  // ---------- Partida ----------
  // El recorrido se compone de piezas. q = dificultad: crece durante el viaje y de un viaje a otro, y va dando paso a piezas más complejas.
  function recorrido(v0, largo) {
    const lista = [], plataformas = [], forfaits = [], especiales = [], selfis = []; let n = 0;
    const az = (a, b) => a + Math.random() * (b - a), GOLPE = ['maleta', 'cono', 'valla', 'hielo'], BUENO = ['cafe', 'reloj', 'reloj'], MALO = ['cama', 'porro', 'movil'], BAJO = ['toldo', 'andamio'], RUEDA = ['patinete', 'bolanieve'], VUELA = ['paloma', 'dron'];
    let previo = ''; const de = l => { let k; do k = alAzar(l); while (k === previo && l.length > 1); return previo = k; };
    const pon = (tipo, d, mas) => { const o = OBSTACULOS[tipo]; lista.push({ tipo, o, d, cita: d, vivo: true, n: n++, base: 0, ...mas }); };
    const fila = (a, b, y) => { for (let d = a; d <= b; d += 15) forfaits.push({ d, y }); }, arco = (d, base = 0) => { for (let i = -2; i <= 2; i++) forfaits.push({ d: d + i * 13, y: base + 62 - i * i * 6 }); };
    const especial = (l, d, y) => especiales.push({ k: de(l), d, y });
    const piso = (a, b, i) => plataformas.push({ d0: a, d1: b, h: PISOS[i] });
    const PIEZAS = {
      salta: [0, (d) => { pon(de(GOLPE), d); if (Math.random() < .5) arco(d + 8); return 0; }],
      // en la calle: un castigo en la línea de forfaits (se salta) y un premio en alto
      linea: [.1, (d, v) => { fila(d, d + v * .45, 12); especial(MALO, d + v * .75, 14); fila(d + v * 1.05, d + v * 1.4, 12); if (Math.random() < .6) especial(BUENO, d + v * 1.95, 66); return v * 2; }],
      agacha: [.15, (d) => { pon(de(BAJO), d); fila(d - 6, d + 48, 8); return 40; }],
      // dos caminos: el premio está en uno y el castigo en el otro
      eleccion: [.3, (d, v) => { const l = v * az(2.3, 2.8), arriba = Math.random() < .6, x = d + l * .62; piso(d, d + l, 0); fila(d + 24, x - 26, PISOS[0] + 12); especial(arriba ? BUENO : MALO, x, PISOS[0] + 14); if (arriba) fila(x + 26, d + l - 10, PISOS[0] + 12); especial(arriba ? MALO : BUENO, x, 14); pon(de(GOLPE), d + v * .8); return l; }],
      plataforma: [.4, (d, v, q) => { const l = v * az(2.3, 3); piso(d, d + l, 0); fila(d + 24, d + l - 20, PISOS[0] + 12); pon(de(GOLPE), d + v * .95); pon(q > .9 ? de(RUEDA) : de(GOLPE), d + v * 2); return l; }],
      rueda: [.45, (d) => { pon(de(RUEDA), d); return 0; }],
      vuela: [.75, (d) => { pon(de(VUELA), d); return 0; }],
      doble: [.95, (d, v) => { piso(d, d + v * 1.7, 0); piso(d + v * 1.05, d + v * 3.1, 1); fila(d + 20, d + v * .9, PISOS[0] + 12); fila(d + v * 1.3, d + v * 3, PISOS[1] + 12); especial(BUENO, d + v * 2.4, PISOS[1] + 14); especial(MALO, d + v * 1.45, PISOS[0] + 14); pon(de(GOLPE), d + v * .9); pon(de(RUEDA), d + v * 1.9); pon(de(GOLPE), d + v * 2.9); return v * 3.1; }],
      saltaAgacha: [.8, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(BAJO), d + v * h); return v * h + 40; }],
      agachaSalta: [1, (d, v, q, h) => { pon(de(VUELA), d); pon(de(GOLPE), d + v * h); return v * h; }],
      dosSaltos: [1.1, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(RUEDA), d + v * h * 1.05); return v * h; }],
      arribaConTrampa: [1.35, (d, v) => { const l = v * 3; piso(d, d + l, 0); fila(d + 20, d + l - 20, PISOS[0] + 12); pon(de(GOLPE), d + v * 1.2, { base: PISOS[0] }); especial(Math.random() < .5 ? BUENO : MALO, d + v * 2.3, PISOS[0] + 14); pon(de(RUEDA), d + v * 1); pon(de(GOLPE), d + v * 2.1); return l; }],
      trio: [1.7, (d, v, q, h) => { pon(de(GOLPE), d); pon(de(VUELA), d + v * h); pon(de(RUEDA), d + v * h * 2); return v * h * 2; }]
    };
    const guion = viaje === 0 ? ['salta', 'linea', 'agacha', 'eleccion', 'salta', 'rueda'] : [], paradas = viaje === 0 ? [.42, .76] : [.24, .5, .8]; let d = v0 * 2.4, ant = '';
    while (d < largo - v0 * 3.4) {
      const f = d / largo, v = v0 * (1 + ACELERA * f), q = viaje * .5 + f * 1.7, hueco = Math.max(.84, 1.06 - q * .06); let k = guion.shift();
      if (paradas.length && f > paradas[0]) { paradas.shift(); selfis.push(d); d += v * 2.9; continue; }   // Alberto se para: tramo despejado para volver a por él
      // las piezas recién desbloqueadas salen más, y las más simples van desapareciendo
      if (!k) { const l = Object.keys(PIEZAS).filter(x => PIEZAS[x][0] <= q && x !== ant), s = l.map(x => 1 / (1 + Math.max(0, q - PIEZAS[x][0]) * .9)); let a = Math.random() * s.reduce((x, y) => x + y, 0), i = 0; while ((a -= s[i]) > 0 && i < l.length - 1) i++; k = l[i]; }
      d += PIEZAS[k][1](d, v, q, hueco);
      ant = k; d += v * Math.max(.88, 1.5 - q * .24) * az(.92, 1.15);
    }
    return { lista, plataformas, forfaits, especiales, selfis };
  }
  function nuevoViaje() {
    const v0 = velocidadDe(viaje), largo = v0 * TIEMPO_LIMPIO * ACELERA / Math.log(1 + ACELERA);
    e = { d: 0, v0, v: v0, largo, ...recorrido(v0, largo), y: 0, vy: 0, apoyo: 0, baja: 0, agacha: 0, pideAgacha: 0, pideSalto: 0, ya: 0, vya: 0, aAgacha: false, rastro: [], tiempo: TIEMPO_LIMPIO + margenDe(viaje), parado: 0, inmune: 0, dedo: null,
      fallos: 0, selfi: null, libre: 0, caza: null, culo: null, medallas: null, cogidos: 0, nota: 0, zona: -1, tZona: 9, trozos: [], textos: [], bocadillo: null, temblor: 0, tic: 99, prox: viaje ? 2 : 3.5, cola: [], charlas: [], dormido: 0, fumado: 0, caballito: 0 };
    e.total = e.forfaits.length;
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  function empieza(seguir) {
    if (!seguir) { viaje = 0; puntos = 0; }
    nuevoViaje(); pasaA('juego'); Musica.modo('juego');
  }
  // ---------- Controles ----------
  // Al apoyar el dedo aún no se sabe si es toque o deslizamiento: se espera un instante mínimo y, si luego baja, el salto se corrige.
  const ESPERA = .055;
  function pulsa(x, y, id) { if (estado !== 'juego') return; e.dedo = { id, x, y, t: 0, hecho: false, abajo: false }; }
  function mueve(x, y, id) {
    const d = e && e.dedo; if (!d || d.id !== id || d.abajo) return;
    const corrige = () => { if (d.hecho && d.t < .26 && e.apoyo === null && e.vy < 0) { e.vy = 0; e.y = d.desde; e.apoyo = d.desde; } d.hecho = d.abajo = true; };
    if (e.selfi && d.x - x > 12 && d.x - x > Math.abs(y - d.y)) { corrige(); vuelve(); }
    else if (y - d.y > 9) { corrige(); agachate(); }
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
  function vuelve() { if (estado === 'juego' && e.selfi && !e.selfi.vuelve) { e.selfi.vuelve = true; e.agacha = 0; Musica.desliza(); dice('manza', alAzar(['¡Que no hay tiempo!', '¡Trae ese móvil!', '¡ALBERTO!'])); } }
  // Suelo o plataforma que hay bajo unos pies a la altura y
  const plataforma = (d, h) => e.plataformas.some(p => p.h === h && d > p.d0 - 9 && d < p.d1 + 9);
  const sosten = (d, y) => { let h = 0; for (const p of e.plataformas) if (p.h <= y + 1 && p.h > h && d > p.d0 - 9 && d < p.d1 + 9) h = p.h; return h; };
  function polvo(dx, n, color = '#f4ecff', y = 0) {
    for (let i = 0; i < n; i++) e.trozos.push({ x: e.d + dx + Math.random() * 10 - 5, y, vx: Math.random() * 90 - 30, vy: -Math.random() * 110 - 20, vida: .35 + Math.random() * .35, c: color, s: Math.random() > .6 ? 3 : 2 });
  }
  const letrero = (texto, c) => e.textos.push({ texto, c, t: 0 });

  function choca(ob) {
    ob.vivo = false; e.fallos++; e.temblor = .3; e.parado = PAUSA; e.v = 0; e.agacha = 0; e.cola = []; if (e.caza) e.caza.gap += CAZA.golpe;
    e.bocadillo = { quien: 'manza', texto: ob.o.frase, t: e.parado + .25 }; polvo(ob.d - e.d + ob.o.w / 2, 12, '#ffc23d', e.y + 14); Musica.choque();
  }
  function coge(c) {
    const x = ESPECIALES[c.k]; c.no = true; if (!x.bueno && e.caballito > 0) { polvo(c.d - e.d, 12, '#ffe06b', c.y); Musica.aplasta(6); return; }   // a caballito no hay castigo que valga
    if (x.bueno) { puntos += PREMIO; e.fumado = 0; } polvo(c.d - e.d, 14, x.bueno ? '#ffe06b' : '#ff4f5e', c.y); e.temblor = .1; efecto(x.efecto);
  }
  function dice(quien, texto) { e.cola = []; e.bocadillo = { quien, texto, t: .9 + texto.length * .05 }; }
  function efecto(ef) {
    if (ef === 'fumado') { e.fumado = FUMADO.dura; e.dormido = 0; letrero('¡Va fumado!', '#ff9aa8'); dice('manza', '¡Tira eso, que no llegamos!'); e.cola = ['ANo corras tanto, cagaprisas']; Musica.castigo(); }
    if (ef === 'dormido') { e.dormido = DORMIDO.dura; e.fumado = 0; letrero('¡Dormido!', '#ff9aa8'); dice('manza', '¡No me lo puedo creer!'); Musica.castigo(); }
    if (ef === '-3') { e.tiempo = Math.max(1, e.tiempo - 3); letrero('-3s', '#ff9aa8'); if (e.dormido <= 0) dice('alberto', 'Un audio de siete minutos…'); Musica.castigo(); }
    if (ef === 'caballito') { e.caballito = CABALLITO.dura; e.dormido = 0; letrero('¡A caballito!', '#7dffcf'); dice('alberto', '¡Arre, cagaprisas!'); Musica.premio(); }
    if (ef === '+3') { e.tiempo += 3; letrero('+3s', '#7dffcf'); Musica.premio(); }
  }

  // ---------- Selfi: Alberto se para y hay que volver a por él ----------
  function pasoSelfi(dt) {
    const s = e.selfi, antes = s.t; s.t += dt; e.ya = 0; if (Math.floor(antes / .9) !== Math.floor(s.t / .9)) { Musica.foto(); s.flash = .12; } s.flash = Math.max(0, (s.flash || 0) - dt);
    if (s.vuelve) { e.v = 0; e.d -= e.v0 * 2.1 * dt; if (e.d <= s.d + 24) { e.d = s.d + 24; junta(); letrero('¡Vamos!', '#7dffcf'); Musica.premio(); dice('manza', '¡Tira, que nos deja!'); e.cola = ['AHa salido genial, cagaprisas']; } return; }
    s.max = e.d = e.d + e.v0 * .85 * dt; e.v = e.v0 * .85;
    if (s.t > SELFI.paciencia) { e.tiempo = Math.max(1, e.tiempo - SELFI.multa); letrero(`-${SELFI.multa}s`, '#ff9aa8'); Musica.castigo(); junta(); dice('alberto', '¡Ya voy, ya voy!'); }
  }
  function junta() { e.libre = e.selfi.max; e.selfi = null; e.rastro = []; e.ya = 0; e.inmune = .3; }

  // ---------- Persecución final ----------
  const lejos = gap => 74 + gap * (W - enX() - 74);                                  // distancia en píxeles hasta el autobús
  const culo = () => e.culo !== null ? e.culo : e.caza ? e.d + lejos(e.caza.gap) : e.largo + lejos(CAZA.inicio);   // parte trasera del autobús
  function empiezaCaza() { if (e.selfi) junta(); e.dormido = e.fumado = e.caballito = 0; e.caza = { gap: CAZA.inicio, prox: 1.5, carga: null, t: 0 }; Musica.claxon(); Musica.motor(); e.temblor = .3; dice('manza', '¡QUE ARRANCA!'); e.cola = ['AAhora sí que corro']; }
  function pasoCaza(dt) {
    const c = e.caza; c.t += dt; c.gap += (e.parado > 0 ? CAZA.aleja : -CAZA.acerca * (1 - Math.max(0, c.t - 20) / 12)) * dt;   // si se alarga, el autobús acelera
    if (Math.random() < .3) e.trozos.push({ x: culo() + 2, y: 8 + Math.random() * 6, vx: -20 - Math.random() * 40, vy: -30, vida: .5, c: Math.random() < .5 ? '#a99cc4' : '#6d5a9e', s: 3 });
    if ((c.prox -= dt) < .5 && !c.carga) { c.carga = alAzar(viaje || c.t > 4 ? ['maleta', 'maleta', 'esquis'] : ['maleta']); Musica.tic(); }
    if (c.prox <= 0) { const k = .32, cita = e.d + lejos(c.gap) / (1 + k); if (c.gap > .06) e.lista.push({ tipo: c.carga, o: OBSTACULOS[c.carga], d: culo(), cita, k, vivo: true, n: 900 + e.lista.length, base: 0 }); Musica.falla(); c.carga = null; c.prox = CAZA.cada(viaje); }
    if (c.gap <= 0 && e.apoyo === 0 && e.parado <= 0) { e.culo = e.d + lejos(0); e.lista = []; pasaA('subiendo'); Musica.claxon(); e.bocadillo = { quien: 'manza', texto: '¡LO TENEMOS!', t: 1.2 }; }
    else if (c.gap >= 1) pierde();
  }
  function pierde() {
    if (!e.caza) e.tiempo = 0; e.culo = culo(); e.selfi = null; pasaA('derrota'); Musica.modo('menu'); Musica.claxon(); Musica.derrota(); marca(); e.bocadillo = { quien: 'manza', texto: '¡ALBERTOOO!', t: 99 }; e.dormido = e.fumado = e.caballito = 0; e.pulla = alAzar(AL_PERDER);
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

    if (!e.caza) e.tiempo -= dt; e.inmune = Math.max(0, e.inmune - dt); e.pideSalto -= dt; e.pideAgacha -= dt; e.tZona += dt; e.nota = Math.max(0, e.nota - dt * 1.5);
    if (e.dedo) { e.dedo.t += dt; if (!e.dedo.hecho && e.dedo.t > ESPERA) { e.dedo.hecho = true; e.dedo.desde = e.apoyo || 0; salta(); } }
    if (e.agacha > 0) { e.agacha -= dt; if (e.agacha <= 0 && ((e.dedo && e.dedo.abajo) || teclas.has('ArrowDown'))) e.agacha = .02; }   // si se mantiene, sigue agachado
    const zona = Math.min(2, Math.floor(e.d / e.largo * 3)); if (zona !== e.zona) { e.zona = zona; e.tZona = 0; if (zona) Musica.premio(); }
    if (e.caza) Musica.modo('prisa'); else if (e.tiempo < 10) { Musica.modo('prisa'); const s = Math.ceil(e.tiempo); if (s !== e.tic && s > 0) { e.tic = s; Musica.tic(); } } else Musica.modo('juego');
    if (!e.caza && !e.selfi && e.selfis.length && e.d > e.selfis[0]) {
      if (e.apoyo === 0 && e.parado <= 0 && e.dormido <= 0 && e.fumado <= 0 && e.caballito <= 0) { e.selfis.shift(); e.agacha = 0; e.selfi = { d: e.d - SEPARACION, t: 0, max: e.d, vuelve: false }; Musica.foto(); dice('alberto', alAzar(POSES)); } else if (e.d > e.selfis[0] + e.v0) e.selfis.shift();
    }
    if (e.parado > 0) { e.parado -= dt; cae(dt); if (e.parado <= 0) e.inmune = .55; }
    else if (e.selfi) pasoSelfi(dt);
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
    for (const ob of e.lista) { const k = ob.k || ob.o.movil; if (k) ob.d = ob.cita + (ob.cita - e.d) * k; }
    for (const c of e.forfaits) if (!c.no && Math.abs(c.d - e.d) < 13 && c.y > e.y - 6 && c.y < e.y + 58) {
      c.no = true; e.cogidos++; e.nota = Math.min(8, e.nota + 1); puntos += FORFAITS.puntos; Musica.puertaBien(Math.floor(e.nota)); if (e.cogidos % FORFAITS.cada === 0) { e.tiempo += FORFAITS.segundos; letrero(`+${FORFAITS.segundos}s`, '#7dffcf'); Musica.premio(); }
    }
    const alto = e.agacha > 0 ? ALTURA.agachado : ALTURA.pie; for (const c of e.especiales) if (!c.no && !e.selfi && e.parado <= 0 && Math.abs(c.d - e.d) < 14 && c.y > e.y - 8 && c.y < e.y + alto + 6) coge(c);
    if (e.inmune <= 0 && e.parado <= 0 && !(e.selfi && e.selfi.vuelve) && e.d >= e.libre) for (const ob of e.lista) {
      const dx = ob.d - e.d; if (!ob.vivo || dx > 9 || dx + ob.o.w < -7 || (ob.base && e.y < ob.base - 6)) continue;
      const ry = e.y - ob.base, z0 = ob.o.z0 || 0, z1 = ob.o.z1 || ob.o.h - 3; if (ry >= z1 || ry + (e.agacha > 0 ? ALTURA.agachado : ALTURA.pie) <= z0) continue;
      if (e.caballito > 0) { ob.vivo = false; puntos += 25; e.temblor = .12; polvo(dx + ob.o.w / 2, 14, '#ffe06b', e.y + 14); Musica.aplasta(6); }
      else choca(ob);
      break;
    }
    if (e.caza) pasoCaza(dt); else if (e.d >= e.largo) empiezaCaza(); else if (e.tiempo <= 0) pierde();
  }
  function cae(dt) { const s = sosten(e.d - SEPARACION, e.ya); if (e.ya > s) { e.vya += GRAVEDAD * dt; e.ya = Math.max(s, e.ya - e.vya * dt); } }
  function marca() { puntos = Math.round(puntos); e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('record', record); } }
  function gana() {
    e.medallas = [true, e.fallos === 0, e.cogidos >= e.total * MEDALLAS.forfaits]; puntos += Math.ceil(e.tiempo) * 100 + e.medallas.filter(Boolean).length * MEDALLAS.puntos; marca();
    sumaVictoria('bus'); anotaMedallas('medallas', viaje, e.medallas); e.pulla = alAzar(AL_GANAR); pasaA('victoria'); Musica.modo('menu'); Musica.victoria();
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
  function persona(q, x, y, paso, gesto, izquierda) { const s = PERSONAJES[q][gesto + paso], b = e ? sosten(e.d - enX() + x, y) : 0; g.fillStyle = 'rgba(23,11,43,.3)'; const m = Math.max(4, 11 - (y - b) / 9); g.fillRect(Math.floor(x - m), suelo - b + 1, Math.floor(m * 2), 3); if (izquierda) { g.save(); g.translate(Math.floor(x), 0); g.scale(-1, 1); g.drawImage(s, -24, Math.floor(suelo - y - 55)); g.restore(); } else g.drawImage(s, Math.floor(x - 24), Math.floor(suelo - y - 55)); }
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
  // Alberto haciéndose fotos; si se queda fuera de la pantalla, un aviso dice cuánto hay que volver
  function posando(cam) {
    const s = e.selfi, x = s.d - cam; persona('alberto', x, 0, 'quieto', 'feliz'); caja(x + 15, suelo - 41, 9, 15, TINTA); caja(x + 16, suelo - 40, 7, 13, '#8df0e0'); caja(x + 13, suelo - 28, 7, 4, '#e3a37d');
    if (s.flash > 0) { g.globalAlpha = .55; caja(x - 22, suelo - 60, 60, 60, '#fff'); g.globalAlpha = 1; }
    if (x < 6) { const y = suelo - 84, m = Math.round(Math.abs(Math.sin(t * 6)) * 3); caja(3 - m + 3, y, 47, 38, TINTA); caja(4 - m + 3, y + 1, 45, 36, '#ffc23d'); g.drawImage(PERSONAJES.alberto.cara, 18 - m, y + 2); for (let i = 0; i < 6; i++) caja(9 - m + i, y + 18 - i, 1, 1 + i * 2, TINTA); }
    if (!s.vuelve) { txt('¡Desliza hacia atrás!', W / 2, suelo + 38, '#ffe06b'); for (let k = 0; k < 3; k++) { const x0 = W / 2 + 26 - k * 20 - (t * 40 % 20); for (let i = 0; i < 6; i++) { caja(x0 + i, suelo + 58 - i, 3, 2, '#ffe06b'); caja(x0 + i, suelo + 58 + i, 3, 2, '#ffe06b'); } } }
  }
  function aCaballito(x, y, paso) {
    g.fillStyle = 'rgba(23,11,43,.3)'; g.fillRect(Math.floor(x - 14), suelo + 1, 28, 3);
    g.fillStyle = '#fff8ea'; for (let i = 0; i < 6; i++) { const l = 14 + (i * 7) % 16, k = (t * 260 + i * 31) % (enX() + 10); g.fillRect(Math.floor(x - 24 - k), Math.floor(suelo - y - 8 - i * 12), l, 1); }
    if (e.caballito > .8 || t % .16 < .1) g.drawImage(PERSONAJES.caballito[paso], Math.floor(x - 36), Math.floor(suelo - y - 86));
  }
  const enX = () => Math.floor(Math.min(Math.max(66, W * .31), 130));

  function marcador() {
    const y = arriba + 10, prisa = e.tiempo < 10, seg = Math.ceil(e.tiempo);
    if (e.caza) { txt('¡Que se va!', 10, y, '#ffd9f0', 8, 'left'); txt('¡Corre!', 10, y + 12, t % .4 < .2 ? '#ff6b73' : '#ffe9a8', 16, 'left'); } else { txt('Sale en', 10, y, '#ffd9f0', 8, 'left'); txt(`0:${String(Math.min(59, seg)).padStart(2, '0')}`, 10, y + 12, prisa && t % .5 < .25 ? '#ff6b73' : '#ffe9a8', 16, 'left'); }
    // recorrido hasta el autobús
    const x0 = 12, x1 = W - 22, by = y + 40, f = e.caza ? Math.max(0, Math.min(1, 1 - e.caza.gap)) : Math.min(1, e.d / e.largo);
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
  function especial(c, cam) {
    const x = Math.floor(c.d - cam); if (c.no || x < -30 || x > W + 30) return; const o = ESPECIALES[c.k], y = Math.floor(suelo - c.y - 10 + Math.sin(t * 5 + c.d) * 2), k = Math.floor(t * 6) % 2;
    if (o.bueno) { g.globalAlpha = .55; for (let i = 0; i < 8; i++) { const a = i * .785 + t * 1.6; caja(x + Math.cos(a) * (23 + k) - 2, y + Math.sin(a) * (25 + k) - 2, 4, 4, '#fff3b0'); } g.globalAlpha = 1; } else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(x + a * (19 + k) - 2, y + b * (22 + k) - 2, 4, 4, '#ff4f5e');
    g.drawImage(o.dibujo, x - 16, y - 20);
  }
  function obstaculo(ob, cam) {
    const o = ob.o, x = Math.floor(ob.d - cam), piso = suelo - ob.base; if (!ob.vivo || x < -60) return;
    if (x > W) { // aviso de lo que viene de frente
      if (o.movil && x < W + 170 && t % .3 < .2) { const y = piso - (o.alza || 0) - 14; caja(W - 15, y - 3, 13, 15, TINTA); caja(W - 14, y - 2, 11, 13, '#e2364f'); txt('!', W - 8, y + 1, '#fff', 8, 'center', null); } return;
    }
    const y = piso - o.h - (o.alza || 0), bota = ob.k ? Math.round(Math.abs(Math.sin(t * 9 + ob.n)) * (o.alza ? 2 : 5)) : o.movil && !o.gira ? Math.round(Math.sin(t * 14 + ob.n)) : 0;
    if (o.gira) { g.save(); g.translate(x + 13, y + 13); g.rotate(-Math.floor(t * 9) * Math.PI / 2); g.drawImage(o.dibujo, -14, -14); g.restore(); caja(x + 24, piso - 4, 8, 3, '#f4ecff'); } else g.drawImage(o.dibujo, x - 1, y - bota);
    if (o.alas) { const u = Math.floor(t * 14) % 2; caja(x + 9, y - bota + (u ? -7 : 8), 9, 9, TINTA); caja(x + 10, y - bota + (u ? -6 : 8), 7, 8, '#cfcbe0'); }
    if (o.helices) { const w = Math.floor(t * 30) % 2 ? 13 : 7; for (const k of [5, 29]) caja(x + k - w / 2, y - bota, w, 2, '#d8fbff'); }
    if (o.z0 && !o.alza) { const k = Math.floor(t * 6) % 3; for (let i = 0; i < 4; i++) { caja(x + o.w / 2 - 6 + i, piso - 26 + k + i, 3, 2, '#ffe06b'); caja(x + o.w / 2 + 4 - i, piso - 26 + k + i, 3, 2, '#ffe06b'); } }
    if (o.movil && ob.d > e.d) for (let i = 0; i < 3; i++) caja(x + o.w + 5 + i * 3, y + 5 + i * 5, 9 - i * 2, 1, '#f4ecff');
  }

  // Lo que necesita saber el pintor en 3D (bus-3d.js), leído en directo
  D3.registra('bus', { get e() { return e; }, get estado() { return estado; }, get tEstado() { return tEstado; }, get puntos() { return puntos; }, get suelo() { return suelo; }, FUMADO, SEPARACION, FORFAITS, enX: () => enX(), culo: () => culo(), sosten: (d, y) => sosten(d, y) });
  function pinta() { if (!bonito()) pintaPixel(); else if (!D3.pinta('bus')) return; pintaTextos(); }
  function pintaPixel() {
    const cam = e.d - enX(), avance = Math.min(1, e.d / e.largo); g.save();
    if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2));
    fondo(cam, avance);
    const llegada = estado === 'subiendo' || estado === 'victoria';
    // autobús en la meta
    const busX = culo() + 22 - cam;
    if (busX < W + 40) {
      const huye = estado === 'victoria' || (estado === 'derrota' && e.caza), marcha = huye ? tEstado * tEstado * (estado === 'victoria' ? 60 : 150) : 0, bx = Math.floor(busX - 22 + marcha), by = suelo - 73 + (Math.floor(t * (e.caza ? 16 : 8)) % 2);
      if (estado !== 'derrota' || e.caza) g.drawImage(estado === 'victoria' ? BUS_LLENO : BUS, bx, by);
      if (e.caza && estado === 'juego') { // maletero abierto, con lo que está a punto de caer
        caja(bx - 1, by + 30, 6, 30, TINTA); caja(bx - 9, by + 25, 12, 5, TINTA); caja(bx - 8, by + 26, 10, 3, '#e2364f'); const k = e.caza.carga; if (k) { const o = OBSTACULOS[k], m = Math.round(Math.sin(t * 40)); g.drawImage(o.dibujo, bx - 14 + m, k === 'esquis' ? by + 18 : by + 42); caja(bx - 14, by - 2, 13, 15, TINTA); caja(bx - 13, by - 1, 11, 13, '#e2364f'); txt('!', bx - 7, by + 2, '#fff', 8, 'center', null); }
      }
    }
    for (const p of e.plataformas) if (p.d1 > cam - 10 && p.d0 < cam + W + 10) andamiaje(p, cam);
    for (const c of e.forfaits) { const x = c.d - cam; if (!c.no && x > -10 && x < W + 10) { const k = Math.abs(Math.cos(t * 4 + c.d * .03)), w = Math.max(2, Math.round(11 * k)); g.drawImage(FORFAIT, Math.floor(x - w / 2), Math.floor(suelo - c.y - 8 + Math.sin(t * 5 + c.d * .05) * 1.5), w, 15); } }
    for (const c of e.especiales) especial(c, cam);
    for (const ob of e.lista) obstaculo(ob, cam);
    const mx = enX(), ax = mx - (e.fumado > 0 ? FUMADO.separacion : SEPARACION), fase = d => Math.floor(d / 13) % 4;
    // los bocadillos van detrás de los personajes, para no tapar el juego
    if (e.bocadillo && !llegada) { const m = e.bocadillo.quien === 'manza'; const alto = e.caballito > 0 ? 85 : !m && e.dormido > 0 ? 40 : 55; globo(e.bocadillo, m ? mx : e.caballito > 0 ? mx - 14 : e.selfi ? Math.max(20, e.selfi.d - cam) : ax, suelo - (m || e.caballito > 0 ? e.y : e.ya) - alto - (!m && e.selfi && e.selfi.d - cam < 6 ? 34 : 0)); }
    const panico = e.tiempo < 10 || e.parado > 0;
    if (estado === 'juego') {
      const pie = e.parado > 0 ? 'quieto' : null;
      if (e.selfi) posando(cam); else if (e.dormido > 0) dormilon(mx, e.ya); else if (e.caballito <= 0) persona('alberto', ax, e.ya, pie || (e.aAgacha ? 'agachado' : e.ya > sosten(e.d - SEPARACION, e.ya) + 3 ? 'salto' : fase(e.d + 20)), e.fumado > 0 ? 'fumado' : 'normal');
      if (e.caballito > 0) aCaballito(mx, e.y, e.apoyo === null ? 'salto' : fase(e.d)); else if (!(e.inmune > 0 && t % .16 < .07)) persona('manza', mx, e.y, e.apoyo === null ? 'salto' : pie || (e.agacha > 0 ? 'agachado' : fase(e.d)), panico || e.dormido > 0 || e.fumado > 0 || e.selfi || e.caza ? 'panico' : 'normal', e.selfi && e.selfi.vuelve);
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
    g.restore();
    marcador();
  }
  // Letreros y carteles, comunes a los dos estilos
  function pintaTextos() {
    for (const x of e.textos) txt(x.texto, enX() + 6, suelo - e.y - 100 - x.t * 22, x.c, bonito() ? 11 : 8);
    if (estado === 'juego' && viaje === 0 && ayuda) consejo();
    if (estado === 'juego' && e.tZona < 1.7 && e.prox < 900) { txt(ZONAS[e.zona] || ZONAS[0], W / 2, suelo - 190, '#ffe9a8', 16); txt(e.zona ? '¡Más deprisa!' : `Viaje ${viaje + 1}`, W / 2, suelo - 168, '#ffd9f0'); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > .9) cartel('¡Conseguido!', e.pulla, [...marcas, ...lineaCarga()], [...botonFinal(), ['Seguir al hotel', () => ve('hotel')], ['Otro viaje', () => { viaje++; empieza(true); }]], podio(['Llegar', 'Sin chocar', `${e.cogidos}/${Math.ceil(e.total * MEDALLAS.forfaits)}`], e.medallas, tEstado));
    if (estado === 'derrota' && tEstado > 1.3) cartel('Se ha ido', `${e.caza ? '¡Lo teníais a tiro!' : `Os faltaba el ${Math.max(1, Math.round(100 - 100 * e.d / e.largo))}% del camino.`} ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  function consejo() {
    if (e.d > e.largo * .45 || e.selfi || e.caza) return; const y = suelo + 38, c = '#fff4e0', cerca = d => d > e.d - 10 && d - e.d < 220, s = e.lista.find(o => o.vivo && cerca(o.d)), p = e.plataformas.find(p => p.d0 > e.d && p.d0 - e.d < 200), x = e.especiales.find(c => !c.no && cerca(c.d));
    if (p && e.apoyo === 0) { txt('Dos caminos: elige', W / 2, y, c); txt('¡coge el dorado!', W / 2, y + 12, '#ffc23d'); } else if (x && (!s || x.d < s.d)) { if (ESPECIALES[x.k].bueno) txt('Dorado: ¡cógelo!', W / 2, y, '#ffc23d'); else txt('Rojo: ¡esquívalo!', W / 2, y, '#ff9aa8'); }
    else if (s && s.o.z0) { txt('Desliza hacia abajo', W / 2, y, c); txt('para agacharte', W / 2, y + 12, '#ffe06b'); } else if (s) txt('Toca para saltar', W / 2, y, c);
  }
  ESCENAS.bus = { bonito: () => !D3.falla, tres: 'bus', mide, entra: () => empieza(false), paso: pasoFisico, pinta, pulsa, mueve, suelta, tecla: salta, abajo: agachate, atras: vuelve, medallas: () => cuentaMedallas('medallas'), jugando: () => estado === 'juego',
    congela: () => { const c = [e, estado, tEstado, puntos, viaje, ayuda]; return () => { [e, estado, tEstado, puntos, viaje, ayuda] = c; }; } };
  // ---------- Piloto automático: lo usan la guía y las pruebas. Dice qué hacer ahora: 'salta', 'agacha', 'atras' o nada ----------
  function piloto({ sube = null, ignora = () => false } = {}) {
    if (e.parado > 0) return ''; if (e.selfi) return !e.selfi.vuelve && e.selfi.t > .5 ? 'atras' : ''; if (e.apoyo === null) return ''; const nivel = e.apoyo;
    const p = e.plataformas.find(p => p.d0 > e.d - 4 && p.h > nivel && p.h - nivel < 60 && p.d0 - e.d < e.v * .33);
    // sube si arriba no hay castigo, o si lo que hay abajo es peor
    if (p) { const en = (a, b) => e.especiales.filter(c => !c.no && c.d > p.d0 && c.d < p.d1 && c.y > a && c.y < b).map(c => ESPECIALES[c.k].bueno ? 1 : -1).reduce((a, b) => a + b, 0); if (sube ? sube(p) : en(p.h, p.h + 40) >= en(nivel, nivel + 40)) return 'salta'; }
    for (const o of e.lista) {
      if (!o.vivo || Math.abs(o.base - nivel) > 8 || o.d + o.o.w < e.d - 7 || ignora(o)) continue; const v = e.v * (1 + (o.k || o.o.movil || 0)), tc = (o.d - e.d - 9) / v; if (tc > .5) continue;
      if (o.o.z0) { if (tc < .2 && e.agacha < .12) return 'agacha'; } else if (tc < .16) return 'salta';
    }
    for (const c of e.especiales) { const dx = c.d - e.d; if (c.no || dx < -10 || dx > e.v * .6 || ignora(c)) continue; const b = ESPECIALES[c.k].bueno; if (!b && Math.abs(c.y - 14 - nivel) < 8 && dx < e.v * .22 + 8) return 'salta'; if (b && c.y > nivel + 54 && c.y < nivel + 80 && dx < e.v * .34) return 'salta'; }
    return '';
  }

  // ---------- Guía: escenas del propio juego que se juegan solas ----------
  // cosas: [obstáculo, segundos hasta él]; pisos: [desde, hasta, nivel]; filas: [desde, hasta, altura]; esp: [especial, segundos, altura]
  function escenario({ cosas = [], pisos = [], filas = [], esp = [] }) {
    viaje = 0; puntos = 0; nuevoViaje(); pasaA('juego'); ayuda = false; e.zona = 0; e.prox = 999; e.selfis = []; e.largo = 1e5; e.d = 300; e.v = e.v0; const en = s => e.d + e.v0 * s;
    e.lista = cosas.map(([tipo, seg]) => ({ tipo, o: OBSTACULOS[tipo], d: en(seg), cita: en(seg), vivo: true, n: 9, base: 0 })); e.plataformas = pisos.map(([a, b, i]) => ({ d0: en(a), d1: en(b), h: PISOS[i] })); e.forfaits = []; for (const [a, b, y] of filas) for (let d = en(a); d <= en(b); d += 15) e.forfaits.push({ d, y }); e.especiales = esp.map(([k, seg, y = 14]) => ({ k, d: en(seg), y }));
  }
  const juega = op => (T, D) => { if (!D.libre(.25)) return; const k = piloto(op), x = W / 2, y = suelo + 52; if (k === 'salta') D.toca(x, y); else if (k === 'agacha') D.desliza(x, y - 8); else if (k === 'atras' && D.libre(1.2)) D.desliza(x + 24, y + 22, -48, 0); };
  const P0 = PISOS[0], P1 = PISOS[1];
  GUIAS.bus = {
    titulo: '¡Que perdemos el bus!', color: '#e2364f', sitio: 'medio', debe: () => [...Object.keys(OBSTACULOS), ...Object.keys(ESPECIALES), 'choque', 'plataforma', 'forfait', 'selfi', 'caza', 'medallas'],
    demos: [
      { k: ['maleta', 'cono', 'valla', 'hielo'], t: 'Toca para saltar', x: () => 'Eres Manza. Alberto repite lo que haces.', dur: 6.4, prepara: () => escenario({ cosas: [['maleta', 1.5], ['cono', 2.9], ['valla', 4.3], ['hielo', 5.7]] }), cada: juega() },
      { k: ['toldo', 'andamio'], t: 'Desliza abajo: agáchate', x: () => 'Mantén el dedo para seguir agachado.', dur: 5.4, prepara: () => escenario({ cosas: [['toldo', 1.7], ['andamio', 3.7]] }), cada: juega() },
      { k: ['patinete', 'bolanieve', 'paloma', 'dron'], t: 'Vienen de frente', x: () => 'Si va por el suelo, salta. Si vuela, agáchate.', dur: 7.4, prepara: () => escenario({ cosas: [['patinete', 1.7], ['paloma', 3.3], ['bolanieve', 4.9], ['dron', 6.5]] }), cada: juega() },
      { k: ['forfait', 'plataforma'], t: 'Sube a las plataformas', x: () => `Cada ${FORFAITS.cada} forfaits, ${FORFAITS.segundos} segundos más. Desliza abajo para bajar.`, dur: 7, prepara: () => escenario({ cosas: [['valla', 2.4], ['maleta', 3.3], ['cono', 4.4]], pisos: [[1.5, 5.3, 0], [2.9, 5, 1]], filas: [[1.8, 2.7, P0 + 12], [3.2, 4.8, P1 + 12]] }), cada: (T, D) => { if (e.apoyo > 60 && T > 4.7 && D.libre(1.2)) D.desliza(W / 2, suelo + 44); else juega()(T, D); } },
      { k: ['reloj', 'cama', 'porro', 'movil'], t: 'Dorado sí, rojo no', x: () => 'Elige el camino del premio y evita el castigo.', dur: 7.4, prepara: () => escenario({ pisos: [[1.4, 3.6, 0], [5, 7.4, 0]], esp: [['reloj', 2.8, P0 + 14], ['cama', 2.8], ['movil', 4.5], ['porro', 6.5, P0 + 14], ['reloj', 6.5]], filas: [[1.8, 2.5, P0 + 12], [5.3, 6.2, 12]] }), cada: juega() },
      { k: ['cafe'], t: 'Premio: a caballito', x: () => 'Vais a toda velocidad y lo arrolláis todo.', dur: 5.6, prepara: () => escenario({ cosas: [['maleta', 3], ['toldo', 4], ['valla', 5], ['patinete', 6]], esp: [['cafe', 1.4]] }), cada: (T, D) => { if (e.caballito <= 0 && T < 3) juega()(T, D); } },
      { k: ['cama'], t: 'Castigo: se duerme', x: () => 'Lo arrastras. ¡Salta, que así se despierta!', dur: 6.2, prepara: () => escenario({ esp: [['cama', 1.3]] }), cada: (T, D) => { if (e.dormido > 0 && e.apoyo === 0 && D.libre(.9)) D.toca(W / 2, suelo + 52); } },
      { k: ['porro'], t: 'Castigo: va fumado', x: () => 'Tira de ti. Coge un premio y se le pasa.', dur: 6.4, prepara: () => escenario({ esp: [['porro', 1.3], ['reloj', 3.6]] }) },
      { k: ['selfi'], t: '¡Un selfi!', x: () => 'Alberto se para. Desliza hacia atrás para ir a por él.', dur: 6, prepara: () => { escenario({}); e.selfis = [e.d + e.v0 * .8]; }, cada: (T, D) => { if (e.selfi && !e.selfi.vuelve && e.selfi.t > 1.3) juega()(T, D); } },
      { k: ['caza', 'esquis'], t: '¡Que arranca!', x: () => 'Alcanza el bus. Esquiva lo que cae del maletero.', dur: 8.5, prepara: () => { escenario({}); e.largo = e.d + e.v0 * .9; }, cada: (T, D) => { if (e.caza && e.caza.t > 3.2 && !e.caza.esq) { e.caza.esq = 1; e.caza.carga = 'esquis'; e.caza.prox = .45; } if (e.caza) e.caza.gap = Math.max(.2, e.caza.gap); juega()(T, D); } },
      { k: ['medallas'], t: 'Tres medallas', x: () => `Llegar, no chocar y coger el ${MEDALLAS.forfaits * 100}% de los forfaits.`, dur: 4.4, prepara: () => escenario({ filas: [[.8, 5, 12]] }), sobre: () => medallas3(W / 2, suelo - 116) },
      { k: ['choque'], t: 'No choques', x: () => 'Cada golpe os para. ¡Y cada zona va más rápida!', dur: 5, prepara: () => { escenario({ cosas: [['valla', 1.3], ['toldo', 3.1]] }); e.tiempo = 14; } }
    ]
  };
  // Acceso para las pruebas automáticas (ver pruebas/probar.py)
  window.PRUEBA_BUS = { salta, agachate, vuelve, piloto, empiezaCaza, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, viaje: n => { ve('bus'); viaje = n; empieza(true); }, efecto };
})();
