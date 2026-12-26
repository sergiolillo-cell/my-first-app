// Misión 3, la bajada: Fran (antes Paco) hace eslalon esquivando gluten. Se arrastra para girar y se toca para saltar.
(() => {
  // ---------- Ajustes de dificultad (n = pista, desde 0) ----------
  const DURA = 60, PISTAS = ['Pista verde', 'Pista azul', 'Pista roja', 'Pista negra'];
  const velocidad = (n, f) => Math.min(205, 92 + n * 8 + (42 + n * 3) * f);   // píxeles por segundo (f = 0..1 de la bajada)
  const SALTO = 158, GRAVEDAD = 430, LIBRA = 6;                              // impulso, gravedad y altura a la que ya no se toca la comida
  const DIGIERE = 1.1, APRETON = 60, PEDO = { alivio: 9, minimo: 20, traiciona: 78, castigo: 7, impulso: 135 };
  const CAIDA = .95, PUERTA = 100, GRAN_SALTO = 200;
  // Con gluten: g = cuánto sube el medidor. Sin gluten: g negativo, lo baja.
  const COMIDA = {
    pan: { nombre: 'Barra de pan', g: 20, r: 11 }, croissant: { nombre: 'Cruasán', g: 16, r: 10 }, pizza: { nombre: 'Pizza', g: 24, r: 11 }, cerveza: { nombre: 'Cerveza', g: 18, r: 9 }, rosquilla: { nombre: 'Rosquilla rodante', g: 16, r: 9 }, picos: { nombre: 'Picos del camarero', g: 9, r: 8 },
    manzana: { nombre: 'Manzana', g: -9, r: 12 }, tortilla: { nombre: 'Tortilla de patata', g: -14, r: 13 }, maiz: { nombre: 'Mazorca', g: -9, r: 12 }
  };
  const MURO = 26;                                                           // gluten de chocar con la muralla de pan
  const CON = Object.keys(COMIDA).filter(k => COMIDA[k].g > 0 && k !== 'picos' && k !== 'rosquilla'), SIN = Object.keys(COMIDA).filter(k => COMIDA[k].g < 0);

  const CHISTES = [
    ['Paco ha muerto. ¡Viva Fran!'], ['Fran: como Paco, pero sin gluten'], ['Soy Paco 2.0, ahora sin trigo'], ['Lo de Paco ya es caca pasada'], ['¿Paco? No me suena. Me suena la tripa'], ['Me llamo Fran. Fran-camente mejor'], ['¡Esto es Fran-tástico!'],
    ['Sin gluten y sin frenos'], ['¿Qué siente Fran en una panadería?', '¡Pan-ico!'], ['¿Qué hace una caca esquiando?', '¡Descenso libre!'], ['Bajo más rápido que una caca por un tobogán'], ['Si huele raro, era Paco'], ['Paco comía pan. Fran come pista'],
    ['No soy trigo limpio: soy sin trigo'], ['De Paco a Fran: me actualicé en el baño'], ['¿El colmo de Fran?', 'Quedarse sin miga de gracia'], ['¿Qué le dice Paco a Fran?', '¡Me has dejado a pan y agua!'], ['Esta chaqueta es del 72. Los chistes, también'], ['Voy cagando leches. ¡Sin lactosa!'], ['¿Cómo caga un esquiador?', 'En eslalon: ahora sí, ahora no']
  ];
  const AY = ['¡Eso lo pidió Paco!', '¡Llevaba trigo!', '¡Traición con miga!', 'Uy… mensaje de Paco', '¡Mi tripa ha dicho Paco!'], RICO = ['¡Apto para Fran!', '¡Esto sí!', 'Fran aprueba'], PINO = ['Nunca mejor dicho: un pino', '¡He plantado un pino!'], AIRE = ['¡Prrrt! Ha sido Paco', '¡Propulsión Fran-cesa!', '¡Turbo sin gluten!'];
  const AL_GANAR = ['Manza: «Llegas tarde, Paco». Fran: «¡Que soy Fran!»', 'Fran: «Paco no habría llegado limpio»', 'Alberto: «¿Celebramos con unas cañas?». Fran: «…»', 'Sergio: «Qué bien baja Paco». Fran: «¡FRAN!»'];
  const AL_PERDER = ['Fran: «Esto ha sido cosa de Paco»', 'Alberto: «Paco siempre vuelve… por detrás»', 'Manza: «¡Que perdemos la cabina!»', 'Sergio: «Yo ahí no entro en una hora»'];

  let e, estado = 'juego', tEstado = 0, pista = 0, puntos = 0, record = +lee('esqui.record') || 0, ayuda = !lee('esqui.ayuda'), fy = 130, izq = 20, der = 176;
  function mide() { fy = arriba + (W > H ? 96 : Math.max(122, Math.min(142, Math.floor(H * .34)))); const m = W > H ? Math.max(20, (W - 300) / 2) : 18; izq = m; der = W - m; if (e) e.x = Math.max(izq, Math.min(der, e.x)); }

  // ---------- Pista ----------
  function trazado(largo) {
    const o = [], az = (a, b) => a + Math.random() * (b - a), xs = m => az(izq + m, der - m), pon = (k, d, x, mas) => o.push({ k, d, x, ...mas }), con = () => alAzar(CON), sin = () => alAzar(SIN), ap = Math.max(.78, 1 - pista * .045);
    let d = 240, lado = 1, antes = '';
    const tramos = {
      puertas() { const hueco = Math.max(44, 58 - pista * 4), amp = (der - izq) * .23; for (let i = 0; i < 4; i++) { lado = -lado; const x = (izq + der) / 2 + lado * az(amp * .5, amp); pon('puerta', d, x, { hueco }); if (i) pon(con(), d - 52 * ap, (izq + der) / 2 - lado * az(0, 20)); d += 118 * ap; } },
      campo() { for (let i = 0; i < 6; i++) { pon(con(), d, xs(10)); if (Math.random() < .35) pon(con(), d + 14, xs(10)); d += 54 * ap; } pon(sin(), d, xs(20)); d += 50; },
      muro() { pon('muro', d, 0); pon(sin(), d + 70, xs(24)); d += 150; if (Math.random() < .5 + pista * .1) { pon('muro', d, 0); d += 110; } },
      rampa() { const x = xs(34); pon('rampa', d, x); for (let i = 0; i < 4; i++) pon(con(), d + 44 + i * 26, x + az(-26, 26)); pon(sin(), d + 190, x); d += 240; },
      rodantes() { for (let i = 0; i < 4; i++) { const s = Math.random() < .5 ? 1 : -1; pon('rosquilla', d, s > 0 ? izq : der, { vx: s * az(46, 70 + pista * 8) }); d += 74 * ap; } },
      pinos() { for (let i = 0; i < 4; i++) { const x = xs(16); pon(Math.random() < .3 ? 'muneco' : 'pino', d, x); const y = x < (izq + der) / 2 ? der - az(10, 50) : izq + az(10, 50); if (Math.random() < .7) pon(Math.random() < .3 ? sin() : con(), d + 26, y); d += 74 * ap; } }
    };
    const guion = pista === 0 ? ['campo', 'puertas', 'muro', 'rampa', 'pinos'] : [];
    while (d < largo - 300) { let k = guion.shift(); if (!k) do k = alAzar(Object.keys(tramos)); while (k === antes); antes = k; tramos[k](); d += 34; }
    return o.sort((a, b) => a.d - b.d);
  }
  function empieza(seguir) {
    if (!seguir) { pista = 0; puntos = 0; }
    let largo = 0; for (let i = 0; i < DURA; i++) largo += velocidad(pista, i / DURA);
    e = { d: 0, v: 40, largo, x: (izq + der) / 2, vx: 0, z: 0, vz: 0, gluten: 0, racha: 0, puertas: 0, pedos: 0, caido: 0, turbo: 0, inmune: 0, objetos: trazado(largo), estela: [], trozos: [], nubes: [], textos: [], bocadillo: null, cola: [], prox: 2.5, chistes: [], temblor: 0, dedo: null, saltado: false, girado: false, rampa: false, gruñe: 0, visitas: pista === 0 ? [.55] : [.3, .7], camarero: null };
    estado = 'juego'; tEstado = 0; Musica.modo('esqui');
  }
  const letrero = (texto, c, x = e.x, y = fy - 62) => e.textos.push({ texto, c, x, y, t: 0 });
  const dice = (texto, quien = 'fran') => { e.cola = []; e.bocadillo = { quien, texto, ancho: 140, t: 1 + texto.length * .045 }; };
  const nieve = (n, x = e.x, c = '#ffffff') => { for (let i = 0; i < n; i++) e.trozos.push({ x: x + Math.random() * 14 - 7, d: e.d + 6, z: 1, vx: Math.random() * 120 - 60, vd: Math.random() * 60 - 10, vz: 30 + Math.random() * 80, vida: .35 + Math.random() * .3, c }); };

  // ---------- Controles ----------
  function pulsa(x, y, id) { if (estado !== 'juego') return; if (e.dedo) return salta(); e.dedo = { id, x0: x, y0: y, ex: e.x, bajo: y, t: 0, mov: 0, x }; }
  function mueve(x, y, id) {
    const d = e && e.dedo; if (!d || d.id !== id) return; d.x = x; d.mov = Math.max(d.mov, Math.abs(x - d.x0), Math.abs(y - d.y0)); if (d.mov > 8) e.girado = true; d.bajo = Math.max(d.bajo, y);
    if (d.bajo - y > 20) { salta(); d.bajo = y; d.mov = 99; }
  }
  function suelta(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; if (estado === 'juego' && d.t < .24 && d.mov < 8) salta(); e.dedo = null; }
  function salta() {
    if (estado !== 'juego' || e.caido > 0) return; e.saltado = true;
    if (e.z <= 0) { e.vz = SALTO; e.z = .1; e.rampa = false; Musica.salto(); nieve(6); } else pedo();
  }
  // Segundo salto en el aire: propulsión natural. Alivia, salvo que la cosa esté muy cargada.
  function pedo() {
    if (e.turbo > 0) return; if (e.gluten < PEDO.minimo) { letrero('Sin gas…', '#ffe06b'); e.turbo = .3; return; }
    e.turbo = .55; e.vz = PEDO.impulso; e.pedos++; Musica.pedo(); for (let i = 0; i < 9; i++) e.nubes.push({ x: e.x + Math.random() * 16 - 8, d: e.d - 4 - Math.random() * 14, z: e.z, t: Math.random() * .15, s: 4 + Math.random() * 5 });
    if (e.gluten > PEDO.traiciona) { e.gluten += PEDO.castigo; letrero(`¡Casi! +${PEDO.castigo}`, '#ff5f6e'); } else { e.gluten = Math.max(0, e.gluten - PEDO.alivio); letrero(`-${PEDO.alivio} gluten`, '#1f9a62'); if (Math.random() < .5) dice(alAzar(AIRE)); }
  }

  // ---------- Reglas ----------
  function come(k, x) {
    const c = COMIDA[k]; if (c.g < 0) { e.gluten = Math.max(0, e.gluten + c.g); puntos += 50; letrero(`${c.g} gluten`, '#1f9a62', x); Musica.rico(); if (Math.random() < .3) dice(alAzar(RICO)); return; }
    traga(c.g, x); 
  }
  function traga(g, x) { e.gluten += g; e.racha = 0; e.temblor = .18; letrero(`+${g} gluten`, '#e2364f', x); Musica.crujido(); nieve(8, x, '#e0a453'); if (e.gluten < 100) dice(alAzar(AY)); }
  function cae(k) { e.caido = CAIDA; e.v = 0; e.vx = 0; e.racha = 0; e.temblor = .3; e.inmune = CAIDA + .8; Musica.choque(); nieve(22); dice(k === 'pino' ? alAzar(PINO) : '¡Perdón, señor de nieve!'); }

  function paso(dt) {
    tEstado += dt; e.temblor = Math.max(0, e.temblor - dt); e.textos.forEach(x => x.t += dt); e.textos = e.textos.filter(x => x.t < 1);
    for (const p of e.trozos) { p.x += p.vx * dt; p.d += p.vd * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 260 * dt; p.vida -= dt; } e.trozos = e.trozos.filter(p => p.vida > 0);
    for (const n of e.nubes) n.t += dt; e.nubes = e.nubes.filter(n => n.t < 1);
    if (e.bocadillo && (e.bocadillo.t -= dt) <= 0) e.bocadillo = null;
    if (estado !== 'juego') return final(dt);

    const f = Math.min(1, e.d / e.largo), corre = velocidad(pista, f) * (W > H ? .8 : 1) * (e.turbo > .1 ? 1.25 : 1); if (e.dedo) e.dedo.t += dt;
    e.turbo = Math.max(0, e.turbo - dt); e.inmune = Math.max(0, e.inmune - dt);
    if (e.caido > 0) e.caido -= dt; else {
      e.v += (corre - e.v) * Math.min(1, dt * 2.6); let vx = 0; const dir = teclas.has('ArrowRight') - teclas.has('ArrowLeft');
      if (dir) { vx = dir * 150; e.girado = true; } else if (e.dedo) vx = Math.max(-210, Math.min(210, (Math.max(izq, Math.min(der, e.dedo.ex + (e.dedo.x - e.dedo.x0) * 1.5)) - e.x) * 10));
      if (e.gluten > APRETON) vx += Math.sin(t * 6) * (e.gluten - APRETON) * 1.3;           // con apretón cuesta ir recto
      e.vx += (vx - e.vx) * Math.min(1, dt * (e.z > 0 ? 6 : 14)); e.x = Math.max(izq, Math.min(der, e.x + e.vx * dt)); e.d += e.v * dt;
    }
    if (e.z > 0 || e.vz > 0) { e.vz -= GRAVEDAD * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; e.vz = 0; Musica.aterriza(); nieve(e.rampa ? 18 : 8); if (e.rampa) { e.rampa = false; puntos += GRAN_SALTO; letrero(`¡Salto a lo Paquito! +${GRAN_SALTO}`, '#1f6fd0'); } } }
    if (e.z <= 0 && !e.caido) { e.estela.push([e.x, e.d]); if (e.estela.length > 260) e.estela.shift(); if (Math.abs(e.vx) > 110 && Math.random() < .3) nieve(1, e.x - Math.sign(e.vx) * 6); }
    Musica.esqui(e.z > 0 || e.caido > 0 ? 0 : Math.min(1, e.v / 170), Math.min(1, Math.abs(e.vx) / 190));

    // tripas
    e.gluten = Math.max(0, e.gluten - DIGIERE * dt); if (e.gluten > APRETON && (e.gruñe -= dt) < 0) { e.gruñe = 2.6 - (e.gluten - APRETON) / 30; Musica.tripas(); }
    Musica.modo(e.gluten > APRETON || f > .85 ? 'esquiprisa' : 'esqui');

    for (const o of e.objetos) {
      if (o.d > e.d + H) break; if (o.vx) { o.x += o.vx * dt; if (o.x < izq || o.x > der) { o.vx = -o.vx; o.x = Math.max(izq, Math.min(der, o.x)); } }
      if (o.hecho || o.d - e.d > 9 || o.d - e.d < -9) { if (o.k === 'puerta' && !o.hecho && o.d < e.d - 9) o.hecho = 1; continue; }
      const dx = Math.abs(o.x - e.x);
      if (o.k === 'puerta') { if (o.d > e.d) continue; o.hecho = 1; if (dx < o.hueco / 2 + 2) { o.bien = true; e.racha++; e.puertas++; const p = PUERTA * Math.min(5, e.racha); puntos += p; letrero(`+${p}`, '#1f6fd0', o.x); Musica.puertaBien(Math.min(8, e.racha)); } else { e.racha = 0; letrero('¡Fuera!', '#e2364f'); Musica.falla(); } }
      else if (o.k === 'rampa') { if (dx < 20 && e.z < 4 && !e.caido) { o.hecho = 1; e.z = 1; e.vz = SALTO * 1.7; e.rampa = true; Musica.premio(); nieve(12); } }
      else if (o.k === 'muro') { if (e.z < LIBRA + 1 && e.inmune <= 0) { o.hecho = o.roto = 1; traga(MURO, e.x); e.v *= .5; } else if (o.d < e.d - 6) { o.hecho = 1; puntos += 100; letrero('+100', '#1f6fd0'); } }
      else if (o.k === 'pino' || o.k === 'muneco') { if (dx < 11 && e.z < 24 && e.inmune <= 0) { o.hecho = 1; cae(o.k); } }
      else if (dx < COMIDA[o.k].r + 4 && e.z < (COMIDA[o.k].g < 0 ? 40 : LIBRA)) { o.hecho = o.comido = 1; come(o.k, o.x); }
    }
    // el camarero despistado esquía por delante y va soltando picos
    if (e.visitas.length && f > e.visitas[0]) { e.visitas.shift(); e.camarero = { x: izq - 20, t: 0, cae: 1 }; dice('¡Paco, unos picos, que no es nada!', 'camarero'); Musica.falla(); }
    const c = e.camarero; if (c) {
      c.t += dt; c.d = e.d + Math.min(170, (H - fy) * .62); c.x = c.t > 8.5 ? c.x + 130 * dt : izq + 20 + (der - izq - 40) * (.5 + .5 * Math.sin(c.t * 1.5 - 1.57));
      if (c.t < 8 && (c.cae -= dt) < 0) { c.cae = Math.max(.5, .85 - pista * .08); e.objetos.push({ k: 'picos', d: c.d - 4, x: c.x }); e.objetos.sort((a, b) => a.d - b.d); }
      if (c.t > 2.1 && !c.resp) { c.resp = 1; dice('¡QUE SOY FRAN!'); } if (c.x > W + 30) e.camarero = null;
    }
    // chistes malos
    if (!e.bocadillo && e.cola.length) { const x = e.cola.shift(), r = e.cola; dice(x); e.cola = r; if (!r.length) Musica.chiste(); }
    if (!e.bocadillo && (e.prox -= dt) < 0) { e.prox = 2.2 + Math.random() * 2; if (!e.chistes.length) e.chistes = [...CHISTES].sort(() => Math.random() - .5); e.cola = [...e.chistes.pop()]; }

    if (e.gluten >= 100) { e.gluten = 100; acaba('derrota'); } else if (e.d >= e.largo) acaba('meta');
  }
  function acaba(s) {
    estado = s; tEstado = 0; e.dedo = null; e.camarero = null; e.cola = []; Musica.esqui(0, 0);
    if (s === 'meta') { const limpio = Math.round((100 - e.gluten) * 10); puntos += limpio; e.pulla = alAzar(AL_GANAR); ayuda = false; guarda('esqui.ayuda', '1'); dice('¡Fran campeón! ¡Ni una miga!'); Musica.victoria(); }
    else { e.pulla = alAzar(AL_PERDER); dice('¡PACO HA VUELTO!'); Musica.tripas(); }
    Musica.modo('menu'); e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('esqui.record', record); }
  }
  // Finales: en la meta frena; si pierde, corre a la cabina… y la cabina despega.
  function final(dt) {
    if (estado === 'meta') { e.v = Math.max(0, e.v - 90 * dt); e.d += e.v * dt; e.z = Math.max(0, e.z - 60 * dt); e.vx = e.v > 5 ? 120 : 0; if (e.v > 20 && Math.random() < .5) nieve(2); return; }
    e.z = Math.max(0, e.z - 60 * dt); const c = [(izq + der) / 2, e.d + 84]; if (tEstado > .8 && tEstado < 1.7) { e.x += (c[0] - e.x) * dt * 6; }
    const antes = tEstado - dt; if (antes < 1.7 && tEstado >= 1.7) Musica.puerta(); for (const s of [2, 2.35, 2.6]) if (antes < s && tEstado >= s) { Musica.pedo(); e.temblor = .3; } if (antes < 2.9 && tEstado >= 2.9) { Musica.despega(); e.temblor = 1.4; }
    if (tEstado > 2.9 && tEstado < 4.6) for (let i = 0; i < 1; i++) e.nubes.push({ x: c[0] + Math.random() * 26 - 13, d: c[1] - 330 * (tEstado - 2.9) ** 2 + Math.random() * 20, z: 0, t: 0, s: 7 + Math.random() * 9, c: alAzar(['#a8794a', '#8d6239', '#c99a5f', '#b9c46b']) });
  }

  // ---------- Dibujos ----------
  const D = {
    pan: r => { r(2, 6, 26, 7, '#d9913f'); r(0, 8, 30, 4, '#d9913f'); r(4, 6, 20, 2, '#f0b96b'); for (let i = 0; i < 4; i++) { r(5 + i * 6, 7, 2, 3, '#ffe3ae'); r(6 + i * 6, 9, 2, 2, '#ffe3ae'); } r(3, 12, 24, 1, '#a5632a'); },
    croissant: r => { r(4, 3, 16, 7, '#e09a45'); r(1, 7, 7, 7, '#e09a45'); r(16, 7, 7, 7, '#e09a45'); r(6, 3, 12, 2, '#f7c77f'); r(8, 4, 1, 6, '#a5632a'); r(12, 4, 1, 6, '#a5632a'); r(16, 5, 1, 6, '#a5632a'); r(4, 8, 1, 5, '#a5632a'); r(20, 8, 1, 5, '#a5632a'); },
    pizza: r => { r(0, 0, 24, 5, '#d9913f'); r(1, 0, 22, 2, '#f0b96b'); for (let i = 0; i < 8; i++) r(2 + i, 5 + i * 2, 20 - i * 2, 2, '#ffd04f'); r(6, 6, 5, 4, '#d8353b'); r(14, 7, 5, 4, '#d8353b'); r(10, 13, 4, 4, '#d8353b'); r(12, 5, 2, 2, '#3f9a4a'); },
    cerveza: r => { r(2, 5, 13, 16, '#f2a922'); r(3, 6, 3, 14, '#ffd36b'); r(1, 1, 15, 6, '#fffaf0'); r(3, 0, 6, 2, '#fffaf0'); r(15, 8, 5, 2, '#d8e6f2'); r(18, 9, 2, 8, '#d8e6f2'); r(15, 16, 4, 2, '#d8e6f2'); r(2, 20, 13, 2, '#c8851a'); r(7, 6, 2, 5, '#fffaf0'); },
    rosquilla: r => { r(4, 0, 12, 20, '#d9913f'); r(0, 4, 20, 12, '#d9913f'); r(2, 2, 16, 16, '#d9913f'); r(4, 1, 12, 16, '#ee6fae'); r(1, 5, 18, 9, '#ee6fae'); r(3, 3, 14, 12, '#ee6fae'); r(7, 7, 6, 6, '#eef3ff'); for (const [x, y, c] of [[5, 4, '#fff'], [13, 3, '#ffe06b'], [3, 9, '#5fd0de'], [15, 10, '#fff'], [8, 15, '#ffe06b']]) r(x, y, 2, 1, c); },
    picos: r => { for (const [x, y] of [[0, 6], [5, 1], [9, 8]]) { r(x, y, 9, 4, '#e0a453'); r(x + 1, y, 6, 1, '#ffd9a0'); } },
    manzana: r => { r(2, 4, 14, 11, '#e2364f'); r(4, 3, 4, 13, '#e2364f'); r(10, 3, 4, 13, '#e2364f'); r(4, 5, 3, 4, '#ff8f98'); r(8, 0, 2, 5, '#6b3b22'); r(10, 0, 5, 3, '#4fae4a'); },
    tortilla: r => { r(3, 1, 20, 12, '#ffcf4a'); r(0, 4, 26, 7, '#ffcf4a'); r(3, 1, 20, 3, '#e0a02c'); r(1, 4, 24, 2, '#e0a02c'); r(0, 10, 26, 3, '#d98f22'); r(5, 6, 3, 2, '#fff0a6'); r(12, 7, 4, 2, '#fff0a6'); r(19, 6, 3, 2, '#fff0a6'); },
    maiz: r => { r(5, 0, 8, 18, '#ffd23d'); for (let y = 1; y < 17; y += 3) for (let x = 5; x < 13; x += 3) r(x, y, 1, 2, '#d99a1f'); r(2, 8, 4, 12, '#4fae4a'); r(12, 8, 4, 12, '#4fae4a'); r(5, 15, 8, 6, '#3a8a3c'); },
    muneco: r => { r(5, 0, 14, 3, '#2b2145'); r(8, -4, 8, 6, '#2b2145'); r(6, 3, 12, 11, '#fff'); r(2, 14, 20, 16, '#fff'); r(4, 27, 16, 3, '#c5d0f0'); r(9, 6, 2, 2, TINTA); r(14, 6, 2, 2, TINTA); r(12, 9, 5, 2, '#ff8a3c'); r(4, 13, 16, 3, '#e2364f'); r(11, 19, 2, 2, TINTA); r(11, 24, 2, 2, TINTA); },
    rampa: r => { r(2, 0, 36, 4, '#8fb4ee'); r(0, 4, 40, 14, '#5b8fe0'); for (let i = 0; i < 3; i++) { r(16 - i * 5, 6 + i * 4, 4, 2, '#fff'); r(20 + i * 5, 6 + i * 4, 4, 2, '#fff'); r(18 - i * 5 + 2, 5 + i * 4, 4, 2, '#fff'); } r(0, 17, 40, 4, '#2f5fb0'); },
    cabina: r => { r(2, 0, 36, 5, '#e8f4ff'); r(0, 5, 40, 58, '#2f86c9'); r(0, 5, 4, 58, '#1f649c'); r(7, 11, 27, 48, '#4aa3e0'); r(9, 13, 23, 3, '#8fd0ff'); r(12, 19, 16, 9, '#fff8ea'); r(29, 34, 3, 6, '#fff8ea'); r(16, 21, 2, 5, TINTA); r(19, 21, 3, 5, TINTA); r(20, 22, 1, 3, '#fff8ea'); r(9, 50, 23, 1, '#2f86c9'); r(9, 53, 23, 1, '#2f86c9'); r(2, 63, 6, 3, '#1f3a5c'); r(32, 63, 6, 3, '#1f3a5c'); }
  };
  const TAM = { pan: [30, 14], croissant: [24, 15], pizza: [24, 21], cerveza: [20, 22], rosquilla: [20, 20], picos: [18, 13], manzana: [18, 16], tortilla: [26, 13], maiz: [18, 21], muneco: [24, 34], rampa: [40, 21], cabina: [40, 66] };
  const COSA = {}; for (const k in D) COSA[k] = contorno(lienzo(...TAM[k], (r, g) => { if (k === 'muneco') g.translate(0, 4); D[k](r); }));

  // Fran con los esquís, visto de frente. giro = -2..2; las cabezas miran hacia donde gira.
  function esquiador(giro, gesto, aire) {
    return recorta(lienzo(66, 78, (r, g) => {
      const c = 33, p = ROPA.fran, a = Math.abs(giro), s = Math.sign(giro) || 1, sube = aire ? 3 : 0;
      for (const k of [-11, 6]) for (let i = 0; i < 31; i++) { const x = c + k + Math.round((i - 14) * giro * .5), y = 45 + i - (aire ? 2 : 0), punta = i > 27 ? 1 : 0; r(x + punta, y, 5 - punta * 2, 1, i > 25 ? '#e2364f' : '#ffc23d'); if (i < 26) r(x + 2, y, 1, 1, i % 6 < 3 ? '#fff8ea' : '#e2364f'); }
      // bastones, piernas flexionadas
      for (const k of [-1, 1]) for (let i = 0; i < 18; i++) r(c + k * (15 + Math.round(i * .3)) - 1, 40 - sube + i, 1, 1, '#5b6480');
      for (const k of [-10, 3]) { r(c + k, 46 - sube, 7, 7 + sube, p.pantalon); r(c + k, 46 - sube, 2, 7 + sube, '#3a4f8a'); r(c + k - 1, 53 - (aire ? 2 : 0), 9, 6, p.bota); r(c + k - 1, 55 - (aire ? 2 : 0), 9, 1, '#e2364f'); }
      // chaqueta roja de los setenta: franjas en el pecho y en las mangas
      const y = 33 - sube; r(c - 11, y, 22, 14, p.abrigo); r(c - 10, y, 4, 13, p.luz); r(c - 11, y + 5, 22, 2, '#fff'); r(c - 11, y + 7, 22, 2, '#1f2f5c'); r(c - 11, y + 9, 22, 1, '#ffc23d'); r(c, y, 1, 14, '#8f1420'); r(c - 11, y + 12, 22, 2, '#1f2f5c');
      for (const k of [-1, 1]) { const x = k < 0 ? c - 16 : c + 11, dy = k === s ? a : -a; r(x, y + 1 + dy, 5, 8, p.manga); r(x, y + 4 + dy, 5, 1, '#fff'); r(x, y + 8 + dy, 5, 4, '#1f2f5c'); }
      g.save(); g.translate(c, 1 - sube + 2); if (giro < 0) g.scale(-1, 1); g.translate(-16, 0); CABEZAS.fran(r, gesto); g.restore();
      r(c - 11, y - 3, 22, 4, '#6f8fb4'); r(c - 9, y - 3, 6, 1, '#a9c0da'); r(c - s * 11 - 3, y - 1, 5, 9, '#5d7da3'); 
    }));
  }
  const cache = {}, fran = (giro, gesto, aire) => cache[giro + gesto + aire] || (cache[giro + gesto + aire] = esquiador(giro, gesto, aire));
  const CAMARERO = recorta(lienzo(44, 60, (r, g) => {
    for (const k of [12, 24]) { r(k, 46, 4, 13, '#8a5230'); } r(12, 40, 7, 8, '#241a2e'); r(23, 40, 7, 8, '#241a2e'); r(10, 23, 22, 18, '#fff'); r(10, 23, 6, 18, '#241a2e'); r(26, 23, 6, 18, '#241a2e'); r(18, 23, 6, 3, '#e2364f'); r(10, 36, 22, 6, '#fff8ea');
    r(12, 5, 18, 18, '#d99a74'); r(12, 2, 18, 5, '#3a2a2a'); r(10, 6, 3, 6, '#3a2a2a'); r(15, 11, 3, 3, TINTA); r(23, 11, 3, 3, TINTA); r(14, 16, 14, 3, '#3a2a2a'); r(18, 19, 6, 2, '#fff'); r(32, 20, 4, 10, '#fff'); r(28, 17, 16, 2, '#cfd6e6'); r(30, 13, 5, 4, '#e0a453'); r(36, 12, 6, 5, '#e0a453');
  }));

  function ponEn(img, x, y) { g.drawImage(img, Math.floor(x - img.width / 2), Math.floor(y - img.height)); }
  function halo(x, y, w, malo) { const k = Math.round(Math.sin(t * 7) * 1.5), c = malo ? '#ff8d96' : '#86e0ac'; caja(x - w / 2 - k, y - 4, w + k * 2, 6, c); caja(x - w / 2 + 3 - k, y - 6, w - 6 + k * 2, 10, c); }
  function ladera(cam) {
    caja(0, 0, W, H, '#edf2ff'); const a0 = Math.floor(cam / 46) - 1;
    for (let k = a0; k * 46 - cam < H + 46; k++) { const y = k * 46 - cam, u = (k * 7919) % 97 / 97, v = (k * 104729) % 89 / 89; caja(izq + u * (der - izq - 40), y, 34, 3, '#dbe4fb'); caja(izq + u * (der - izq - 40) + 5, y + 3, 24, 2, '#e4ebfd'); caja(izq + v * (der - izq - 20), y + 24, 14, 2, '#d3def8'); caja(izq + ((u + v) % 1) * (der - izq), y + 13, 2, 2, '#c5d3f5'); }
    caja(0, 0, izq - 8, H, '#d3def8'); caja(der + 8, 0, W - der, H, '#d3def8'); for (let k = Math.floor(cam / 12) - 1; k * 12 - cam < H; k++) { const m = k % 2 * 3; caja(izq - 10 + m, k * 12 - cam, 4, 12, '#d3def8'); caja(der + 6 - m, k * 12 - cam, 4, 12, '#d3def8'); }
    // sol y luz de la mañana según se avanza
    g.globalAlpha = .1; caja(0, 0, W, H, mezcla('#7a6cff', '#ffb24a', Math.min(1, e.d / e.largo))); g.globalAlpha = 1;
  }
  const PINO_IMG = ARBOL;
  function bosque(cam) { for (let k = Math.floor(cam / 38) - 1; k * 38 - cam < H + 60; k++) { const y = k * 38 - cam, u = (k * 7919) % 13; for (let x = izq - 24; x > -20; x -= 26) ponEn(PINO_IMG, x - u, y + (x % 7)); for (let x = der + 24; x < W + 20; x += 26) ponEn(PINO_IMG, x + u, y + 17 + (x % 5)); } }
  
  function objeto(o, cam) {
    const y = fy + o.d - e.d;
    if (o.k === 'puerta') { const c = o.bien ? '#1f9a62' : Math.floor(o.d) % 2 ? '#e2364f' : '#2b62b8'; for (const s of [-1, 1]) { const x = o.x + s * o.hueco / 2; caja(x - 2, y - 27, 4, 30, TINTA); caja(x - 1, y - 26, 2, 28, '#fff'); const w = 13, bx = s < 0 ? x - w : x + 1, m = Math.round(Math.sin(t * 8 + o.d)); caja(bx - 1, y - 27 + m, w + 2, 12, TINTA); caja(bx, y - 26 + m, w, 10, c); caja(bx, y - 22 + m, w, 2, '#fff'); } return; }
    if (o.k === 'muro') { if (o.roto) return; for (let x = izq - 4, i = 0; x < der + 4; x += 22, i++) { ponEn(COSA.pan, x + 11, y + 3 - i % 2 * 2); } for (let x = izq + 6; x < der - 10; x += 26) ponEn(COSA.pan, x + 11, y - 7); if (!e.saltado || pista === 0 && ayuda) txt('¡Salta!', (izq + der) / 2, y - 32, '#ffe06b'); return; }
    if (o.k === 'rampa') return ponEn(COSA.rampa, o.x, y + 8); if (o.k === 'pino') { caja(o.x - 12, y - 1, 24, 4, '#c3d0f2'); return ponEn(PINO_IMG, o.x, y + 3); } if (o.k === 'muneco') return ponEn(COSA.muneco, o.x, y + 3);
    if (o.comido) return; const c = COSA[o.k], malo = COMIDA[o.k].g > 0; halo(o.x, y, c.width + 2, malo);
    if (o.k === 'rosquilla') { g.save(); g.translate(Math.floor(o.x), Math.floor(y - 11)); g.rotate(Math.round(o.x / 9) * Math.PI / 2); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else ponEn(c, o.x, y + 1 - (malo ? 0 : Math.round(Math.abs(Math.sin(t * 5 + o.d)) * 4)));
    if (!malo) { const x = o.x + c.width / 2 - 2, yy = y - c.height - 3; caja(x - 1, yy - 1, 10, 9, TINTA); caja(x, yy, 8, 7, '#1f9a62'); caja(x + 1, yy + 3, 2, 2, '#fff'); caja(x + 3, yy + 4, 1, 2, '#fff'); caja(x + 4, yy + 2, 1, 3, '#fff'); caja(x + 5, yy + 1, 2, 2, '#fff'); }
  }
  function dibujaFran() {
    if (estado === 'derrota' && tEstado > 1.65) return; const corre = estado === 'derrota' && tEstado > .8, y = fy + (corre ? Math.min(1, (tEstado - .8) / .85) * 80 : 0);
    caja(e.x - 13 + e.z * .1, y - 1, 26 - e.z * .2, 4, 'rgba(60,80,150,.28)');
    if (e.caido > 0) { g.save(); g.translate(Math.floor(e.x), Math.floor(y - 14)); g.rotate(Math.PI / 2 * (1 + Math.floor((CAIDA - e.caido) * 5) % 4)); const s = fran(0, 'panico', false); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); return; }
    if (e.inmune > 0 && t % .16 < .07) return;
    const apuro = e.gluten > APRETON, gesto = estado === 'derrota' ? 'panico' : estado === 'meta' ? 'feliz' : apuro ? 'apurado' : e.z > 4 ? 'feliz' : 'normal', giro = Math.max(-2, Math.min(2, Math.round(e.vx / 62))), tiembla = apuro ? Math.round(Math.sin(t * 45)) : 0, s = fran(corre ? 0 : giro, gesto, e.z > 3);
    g.drawImage(s, Math.floor(e.x - s.width / 2 + tiembla), Math.floor(y - 58 - e.z));
    if (apuro) for (const k of [-1, 1]) { const f = (t * 2 + (k > 0 ? .5 : 0)) % 1; caja(e.x + k * (18 + f * 7), y - 52 - e.z + f * 8, 2, 3, '#4aa9d6'); }
  }
  function marcador() {
    const y = arriba + 8, w = Math.min(112, W - 96), k = Math.min(1, e.gluten / 100), alto = k > .6; caja(0, 0, W, arriba + 46, 'rgba(27,16,53,.82)'); caja(0, arriba + 46, W, 2, '#ffc23d'); txt('Gluten', 10, y, '#fff4e0', 8, 'left');
    caja(9, y + 11, w + 2, 11, TINTA); caja(10, y + 12, w, 9, '#fff8ea'); caja(10, y + 12, w * k, 9, alto && t % .4 < .2 ? '#ffb03a' : alto ? '#d8353b' : k > .3 ? '#e09a45' : '#5fc98a'); caja(10 + w * .6, y + 11, 1, 11, TINTA);
    const m = Math.max(0, Math.round((e.largo - e.d) / 10)); txt(`${m} m`, 10, y + 27, '#ffe06b', 8, 'left'); txt(puntos, W - 10, y + 27, '#fff4e0', 8, 'right'); if (e.racha > 1) txt(`x${Math.min(5, e.racha)}`, 74, y + 27, '#7dffcf', 8, 'left');
  }
  function pinta() {
    const cam = e.d - fy; g.save(); if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2)); ladera(cam);
    // huellas de los esquís
    g.fillStyle = '#b4c3ee'; for (const [x, d] of e.estela) { const y = Math.floor(fy + d - e.d); if (y > -4) { g.fillRect(Math.floor(x - 6), y, 3, 3); g.fillRect(Math.floor(x + 5), y, 3, 3); } }
    // meta, con los amigos esperando
    const my = fy + e.largo - e.d; if (my < H + 90) { for (let i = 0; i * 8 < der - izq + 12; i++) for (let j = 0; j < 2; j++) caja(izq - 6 + i * 8, my + j * 6, 8, 6, (i + j) % 2 ? TINTA : '#fff'); [['alberto', -58], ['manza', 0], ['sergio', 58]].forEach(([q, dx]) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = Math.abs(Math.sin(t * 7 + dx)) * 4; g.drawImage(s, Math.floor((izq + der) / 2 + dx - 24), Math.floor(my + 150 - b)); }); }
    const cola = e.objetos.filter(o => o.d - e.d < H - fy + 50 && o.d - e.d > -fy - 40), hace = o => () => objeto(o, cam), lista = cola.map(o => [o.d - (o.k === 'rampa' ? 14 : 0), hace(o)]); lista.push([e.d + .5, dibujaFran]);
    const c = e.camarero; if (c && c.d) lista.push([c.d, () => { caja(c.x - 12, fy + c.d - e.d - 1, 24, 4, 'rgba(60,80,150,.28)'); ponEn(CAMARERO, c.x, fy + c.d - e.d + 4); }]);
    if (estado === 'derrota' && tEstado > .3) { const s = tEstado > 1.7 && tEstado < 2.9 ? Math.round(Math.sin(t * 60) * 2) : 0, sube = tEstado > 2.9 ? 330 * (tEstado - 2.9) ** 2 : 0; lista.push([e.d + 84, () => { caja((izq + der) / 2 - 20, fy + 84, 40, 4, 'rgba(60,80,150,.3)'); ponEn(COSA.cabina, (izq + der) / 2 + s, fy + 88 - sube); }]); }
    // primero lo que ya ha pasado, luego bosque, marcador y bocadillo, y por delante Fran y lo que viene
    lista.sort((a, b) => a[0] - b[0]); for (const x of lista) if (x[0] < e.d) x[1]();
    if (my < H + 90) { for (const x of [izq - 6, der + 2]) { caja(x - 1, my - 47, 6, 50, TINTA); caja(x, my - 46, 4, 48, '#e2364f'); } caja(izq - 7, my - 56, der - izq + 14, 18, TINTA); caja(izq - 6, my - 55, der - izq + 12, 16, '#e2364f'); txt('META', (izq + der) / 2, my - 51, '#fff'); }
    bosque(cam); marcador();
    const b = e.bocadillo; if (b && b.quien === 'fran') { if (W > H) globo(b, e.x + (e.x > W / 2 ? -104 : 104), fy - 8); else globo(b, e.x, fy - 57); }
    for (const x of lista) if (x[0] >= e.d) x[1]();
    for (const n of e.nubes) { g.globalAlpha = .8 * (1 - n.t); const s = n.s * (1 + n.t); caja(n.x - s / 2, fy + n.d - e.d - n.z - s / 2 - 10, s, s, n.c || (Math.round(n.s) % 2 ? '#b9c46b' : '#d3dc92')); } g.globalAlpha = 1;
    for (const p of e.trozos) { caja(p.x, fy + p.d - e.d - p.z, 2, 2, p.c === '#ffffff' ? '#a9bbea' : p.c); }
    if (b && b.quien === 'camarero' && c && c.d) globo(b, c.x, fy + c.d - e.d - 58);
    for (const x of e.textos) { const m = Math.min(W / 2 - 4, x.texto.length * 4 + 4); txt(x.texto, Math.max(m, Math.min(W - m, x.x)), x.y + 74 - x.t * 20, x.c, 8, 'center', '#ffffff'); }
    g.restore();
    if (estado === 'juego') {
      const cx = W / 2, y = Math.min(H - 60, fy + 120); if (e.d < 210 && !(pista === 0 && ayuda)) txt(PISTAS[Math.min(3, pista)], cx, y, '#ffe06b', 16);
      if (pista === 0 && ayuda) { if (!e.girado) { txt('Arrastra el dedo', cx, y, '#fff4e0'); txt('para girar', cx, y + 12, '#ffe06b'); const x = cx + Math.sin(t * 3) * 34; dedito(x - 6, y + 28); } else if (!e.saltado && e.d > 230) { txt('Toca para saltar', cx, H - 50, '#fff4e0'); } }
    }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'meta' && tEstado > 2.2) cartel('¡Meta!', `${PISTAS[Math.min(3, pista)]} superada con ${Math.round(e.gluten)}% de gluten. ${e.pulla}`, marcas, [['Siguiente pista', () => { pista++; empieza(true); }], ['Misiones', () => ve('menu')]]);
    if (estado === 'derrota' && tEstado > 4.7) cartel('¡Apretón!', `La cabina ha despegado a ${Math.max(1, Math.round((e.largo - e.d) / 10))} m de la meta. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  ESCENAS.esqui = { mide, entra: () => empieza(false), paso, pinta, pulsa, mueve, suelta, tecla: salta, jugando: () => estado === 'juego', retrato: (giro, gesto) => fran(giro, gesto, false), cosas: COSA };
  window.ESQUI = { salta, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, get bordes() { return [izq, der]; }, COMIDA, pista: n => { ve('esqui'); pista = n; empieza(true); }, acaba };

  // ---------- Guía (los números salen de los ajustes de arriba) ----------
  const ico = k => (x, y) => { const c = COSA[k], m = Math.min(1, 26 / Math.max(c.width, c.height)); g.drawImage(c, Math.floor(x - c.width * m / 2), Math.floor(y - c.height * m / 2), Math.round(c.width * m), Math.round(c.height * m)); };
  GUIAS.esqui = {
    titulo: '¡Sin gluten!', color: '#2b62b8', debe: () => [...Object.keys(COMIDA), 'muro', 'puerta', 'rampa', 'pino', 'camarero', 'pedo'],
    datos: () => [`Récord: ${record}`, `Hoy: ${PISTAS[Math.min(3, pista)]}`],
    partes: [
      ['La misión', [[(x, y) => { const s = fran(Math.round(Math.sin(t * 2) * 2), 'normal', false); g.drawImage(s, 0, 0, s.width, 38, Math.floor(x - s.width / 2), y - 18, s.width, 38); }, 'Fran, antes Paco', () => `Intolerante al gluten y versión renovada de sí mismo. Llévale a la meta en ${DURA} segundos de bajada sin llenar el medidor.`]]],
      ['Controles', [[(x, y) => { const k = Math.sin(t * 3) * 7; dedito(x + k - 5, y - 5, '#ecb497'); caja(x - 13, y + 9, 26, 2, '#8d79bd'); }, 'Arrastra', () => 'Mueve el dedo a los lados para girar. En ordenador, flechas.'], [(x, y) => { const k = t % 1 < .5 ? 0 : 6; dedito(x - 5, y - k, '#ecb497'); }, 'Toca', () => 'Salta. También vale deslizar hacia arriba o tocar con otro dedo mientras giras.'], [(x, y) => { for (let i = 0; i < 5; i++) caja(x - 11 + i * 5, y - 5 + (i * 7 + t * 9) % 9, 6, 6, i % 2 ? '#b9c46b' : '#d3dc92'); }, 'Toca en el aire', () => `Propulsión natural: otro salto y ${PEDO.alivio} menos de gluten. Necesitas al menos ${PEDO.minimo}. Por encima de ${PEDO.traiciona} te traiciona.`, 'pedo']]],
      ['Con gluten: esquiva o salta', [...['pan', 'croissant', 'pizza', 'cerveza', 'rosquilla', 'picos'].map(k => [ico(k), COMIDA[k].nombre, () => `+${COMIDA[k].g} de gluten.` + (k === 'rosquilla' ? ' Cruza la pista de lado a lado.' : ''), k]), [(x, y) => { ico('pan')(x - 5, y + 4); ico('pan')(x + 5, y - 4); }, 'Muralla de pan', () => `Ocupa toda la pista: hay que saltarla. +${MURO} si chocas.`, 'muro'], [(x, y) => g.drawImage(CAMARERO, 8, 0, 32, 30, x - 16, y - 15, 32, 30), 'El camarero', () => 'Esquía delante y suelta picos «porque no es nada». Ve por donde no pase él.', 'camarero']]],
      ['Sin gluten: a por ello', SIN.map(k => [ico(k), COMIDA[k].nombre, () => `${COMIDA[k].g} de gluten y 50 puntos.`, k])],
      ['En la pista', [[(x, y) => { for (const s of [-1, 1]) { caja(x + s * 11, y - 12, 2, 25, '#2b2145'); caja(s < 0 ? x - 10 : x + 3, y - 12, 8, 8, '#e2364f'); } }, 'Puertas', () => `+${PUERTA} por puerta, y se multiplica hasta x5 si las encadenas.`, 'puerta'], [ico('rampa'), 'Rampas', () => `Vuelas por encima de todo. +${GRAN_SALTO} al aterrizar.`, 'rampa'], [ico('muneco'), 'Pinos y muñecos', () => 'No se pueden saltar. Te caes y pierdes tiempo, pero no suman gluten.', 'pino']]],
      ['Trucos', [[(x, y) => { caja(x - 12, y - 4, 24, 9, TINTA); caja(x - 11, y - 3, 22, 7, '#fff8ea'); caja(x - 11, y - 3, 11 + Math.sin(t * 2) * 9, 7, '#d8353b'); }, 'El apretón', () => `Desde ${APRETON} de gluten a Fran le cuesta ir recto. A los 100, corre a la cabina… y la cabina despega.`], [(x, y) => txt('…', x, y - 4, '#2a1b4d', 16, 'center', null), 'La digestión', () => `El gluten baja solo ${DIGIERE} por segundo. Si vas cargado, esquiva y espera.`]]]
    ]
  };
})();
