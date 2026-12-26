// Misión 3, la bajada: Fran (antes Paco) hace eslalon esquivando gluten. Se arrastra para girar y se toca para saltar.
(() => {
  // ---------- Ajustes de dificultad (n = pista, desde 0) ----------
  const DURA = 60, PISTAS = ['Pista verde', 'Pista azul', 'Pista roja', 'Pista negra'];
  const velocidad = (n, f) => Math.min(205, 92 + n * 8 + (42 + n * 3) * f);   // píxeles por segundo (f = 0..1 de la bajada)
  const SALTO = 176, GRAVEDAD = 400, LIBRA = 4;                              // impulso, gravedad y altura a la que ya no se toca la comida
  const DIGIERE = 1.1, APRETON = 60;
  // Turbo: se carga jugando bien (0..100) y, lleno, se gasta entero durante `dura` segundos. Con apretón no carga y se va vaciando (`fuga` por segundo).
  const TURBO = { dura: 2.4, corre: 1.7, impulso: 95, puerta: 13, verde: 11, rampa: 16, muro: 7, camarero: 30, fuga: 16, arrasa: 75, camareroVuela: 500 };
  const CAIDA = .95, PUERTA = 100, GRAN_SALTO = 200;
  // Con gluten: g = cuánto sube el medidor. Sin gluten: g negativo, lo baja.
  const COMIDA = {
    pan: { nombre: 'Barra de pan', g: 20, r: 11 }, croissant: { nombre: 'Cruasán', g: 16, r: 10 }, pizza: { nombre: 'Pizza', g: 24, r: 11 }, cerveza: { nombre: 'Cerveza', g: 18, r: 9 }, rosquilla: { nombre: 'Rosquilla rodante', g: 16, r: 9 }, picos: { nombre: 'Picos del camarero', g: 9, r: 8 },
    manzana: { nombre: 'Manzana', g: -9, r: 12 }, tortilla: { nombre: 'Tortilla de patata', g: -14, r: 13 }, maiz: { nombre: 'Mazorca', g: -9, r: 12 }
  };
  const MURO = 18, SALTO_CAMARERO = 300, INVITA = 12;                                                           // gluten de chocar con la barra gigante; puntos por saltar al camarero y gluten si te pilla
  const CON = Object.keys(COMIDA).filter(k => COMIDA[k].g > 0 && k !== 'picos' && k !== 'rosquilla'), SIN = Object.keys(COMIDA).filter(k => COMIDA[k].g < 0);

  const CHISTES = [
    ['Paco ha muerto. ¡Viva Fran!'], ['Fran: como Paco, pero sin gluten'], ['Soy Paco 2.0, ahora sin trigo'], ['Lo de Paco ya es caca pasada'], ['¿Paco? No me suena. Me suena la tripa'], ['Me llamo Fran. Fran-camente mejor'], ['¡Esto es Fran-tástico!'],
    ['Sin gluten y sin frenos'], ['¿Qué siente Fran en una panadería?', '¡Pan-ico!'], ['¿Qué hace una caca esquiando?', '¡Descenso libre!'], ['Bajo más rápido que una caca por un tobogán'], ['Paco era de trigo. Yo soy de letras'], ['Paco comía pan. Fran come pista'],
    ['No soy trigo limpio: soy sin trigo'], ['De Paco a Fran: me actualicé en el baño'], ['¿El colmo de Fran?', 'Quedarse sin miga de gracia'], ['¿Qué le dice Paco a Fran?', '¡Me has dejado a pan y agua!'], ['Esta chaqueta es del 72. Los chistes, también'], ['Voy cagando leches. ¡Sin lactosa!'], ['¿Cómo caga un esquiador?', 'En eslalon: ahora sí, ahora no']
  ];
  const OFRECE = ['¡Paco, unos picos, que no es nada!', '¡Paco! ¿Pan de la casa?', '¡Si solo lleva trazas!', '¡Paco, un cruasancito!', '¡Pero si el pan tostado no cuenta!'], REPLICA = ['¡QUE SOY FRAN!', '¡Paco no está! ¡Soy Fran!', '¡Las trazas me trazan!', '¡F-R-A-N!', '¡Díselo a mi tripa!'];
  const AY = ['¡Eso lo pidió Paco!', '¡Llevaba trigo!', '¡Traición con miga!', 'Uy… mensaje de Paco', '¡Mi tripa ha dicho Paco!'], RICO = ['¡Apto para Fran!', '¡Esto sí!', 'Fran aprueba'], PINO = ['Nunca mejor dicho: un pino', '¡He plantado un pino!'], AIRE = ['¡Propulsión Fran-cesa!', '¡Turbo sin gluten!', '¡Paco no corría tanto!', '¡Apartad, que voy limpio!'];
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
      rampa() { const x = xs(34); pon('rampa', d, x); for (let i = 0; i < 4; i++) pon(con(), d + 38 + i * 22, x + az(-26, 26)); pon(sin(), d + 190, x); d += 240; },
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
    e = { d: 0, v: 40, largo, x: (izq + der) / 2, vx: 0, z: 0, vz: 0, gluten: 0, racha: 0, puertas: 0, turbos: 0, arrasados: 0, caido: 0, carga: 0, turbo: 0, inmune: 0, objetos: trazado(largo), estela: [], trozos: [], nubes: [], textos: [], bocadillo: null, cola: [], prox: 2.5, chistes: [], temblor: 0, dedo: null, saltado: false, girado: false, rampa: false, gruñe: 0, visitas: pista === 0 ? [.4, .78] : [.22, .5, .8], camarero: null };
    estado = 'juego'; tEstado = 0; Musica.modo('esqui');
  }
  const letrero = (texto, c, x = e.x, y = fy - 62) => e.textos.push({ texto, c, x, y, t: 0 });
  const dice = (texto, quien = 'fran') => { e.cola = []; e.bocadillo = { quien, texto, ancho: 140, t: 1 + texto.length * .045 }; };
  const nieve = (n, x = e.x, c = '#ffffff') => { for (let i = 0; i < n; i++) e.trozos.push({ x: x + Math.random() * 14 - 7, d: e.d + 6, z: 1, vx: Math.random() * 120 - 60, vd: Math.random() * 60 - 10, vz: 30 + Math.random() * 80, vida: .35 + Math.random() * .3, c }); };

  // ---------- Controles ----------
  function pulsa(x, y, id) { if (estado !== 'juego') return; if (e.dedo) return salta(); e.dedo = { id, x0: x, y0: y, ex: e.x, bajo: y, t: 0, mov: 0, x };
    // con algo que saltar justo delante, basta con posar el dedo: no se espera a que se levante
    const ya = e.objetos.some(o => o.k === 'muro' && !o.hecho && o.d > e.d && o.d - e.d < e.v * .72) || (e.camarero && e.camarero.viene && e.camarero.d - e.d < 80 && e.camarero.d > e.d); if (ya && e.z <= 0) { salta(); e.dedo.mov = 99; }
  }
  function mueve(x, y, id) {
    const d = e && e.dedo; if (!d || d.id !== id) return; d.x = x; d.mov = Math.max(d.mov, Math.abs(x - d.x0), Math.abs(y - d.y0)); if (d.mov > 8) e.girado = true; d.bajo = Math.max(d.bajo, y);
    if (d.bajo - y > 13) { if (e.z <= 0) salta(); d.bajo = y; d.mov = 99; }   // deslizar solo salta: el turbo pide un toque
  }
  function suelta(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; if (estado === 'juego' && d.t < .24 && d.mov < 8) salta(); e.dedo = null; }
  function salta() {
    if (estado !== 'juego' || e.caido > 0) return; e.saltado = true;
    if (e.z <= 0) { e.vz = SALTO; e.z = .1; e.rampa = false; Musica.salto(); nieve(6); } else turbo();
  }
  // Toque en el aire con la barra llena: turbo. Corre más, se lleva por delante lo que pille y el gluten no le afecta.
  function turbo() {
    if (e.turbo > 0) return; if (e.carga < 100) { if (!e.aviso) { e.aviso = 1; letrero(e.gluten > APRETON ? '¡Demasiado gluten!' : 'Turbo sin cargar', '#c0288f'); } return; }
    e.turbo = TURBO.dura; e.vz = TURBO.impulso; e.turbos++; e.arrasados = 0; e.temblor = .25; Musica.turbo(); letrero('¡TURBO!', '#c0288f', e.x, fy - 28); nieve(20); e.bocadillo = null; e.cola = []; e.prox = TURBO.dura + 2;
  }
  function carga(n) { if (e.turbo > 0 || e.gluten > APRETON || e.carga >= 100) return; e.carga = Math.min(100, e.carga + n); if (e.carga >= 100) { Musica.cargado(); letrero('¡Turbo listo!', '#1f6fd0', e.x, fy - 78); } }
  function arrasa(o, x, color, premio = TURBO.arrasa) { e.arrasados++; const p = premio * Math.min(4, e.arrasados); puntos += p; letrero(`+${p}`, '#1f6fd0', x); e.temblor = .14; Musica.aplasta(e.arrasados); nieve(14, x, color); if (o) o.hecho = o.volado = 1; }

  // ---------- Reglas ----------
  function come(k, x) {
    const c = COMIDA[k]; if (c.g < 0) { e.gluten = Math.max(0, e.gluten + c.g); puntos += 50; letrero(`${c.g} gluten`, '#1f9a62', x); Musica.rico(); carga(TURBO.verde); if (Math.random() < .3) dice(alAzar(RICO)); return; }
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

    const f = Math.min(1, e.d / e.largo), corre = velocidad(pista, f) * (W > H ? .8 : 1) * (e.turbo > 0 ? TURBO.corre : 1); if (e.dedo) e.dedo.t += dt;
    if (e.turbo > 0) { e.turbo -= dt; e.carga = Math.max(0, 100 * e.turbo / TURBO.dura); if (e.turbo <= 0) { e.turbo = 0; e.inmune = .7; dice(alAzar(AIRE)); } if (Math.random() < .7) nieve(1, e.x + Math.random() * 12 - 6, '#5fd0de'); }
    else if (e.gluten > APRETON) e.carga = Math.max(0, e.carga - TURBO.fuga * dt);      // la ventaja se pierde con el gluten alto
    if (e.z <= 0) e.aviso = 0; e.inmune = Math.max(0, e.inmune - dt);
    if (e.caido > 0) e.caido -= dt; else {
      e.v += (corre - e.v) * Math.min(1, dt * (e.turbo > 0 ? 7 : 2.6)); let vx = 0; const dir = teclas.has('ArrowRight') - teclas.has('ArrowLeft');
      if (dir) { vx = dir * 150; e.girado = true; } else if (e.dedo) vx = Math.max(-210, Math.min(210, (Math.max(izq, Math.min(der, e.dedo.ex + (e.dedo.x - e.dedo.x0) * 1.5)) - e.x) * 10));
      if (e.gluten > APRETON) vx += Math.sin(t * 6) * (e.gluten - APRETON) * 1.3;           // con apretón cuesta ir recto
      e.vx += (vx - e.vx) * Math.min(1, dt * (e.z > 0 ? 6 : 14)); e.x = Math.max(izq, Math.min(der, e.x + e.vx * dt)); e.d += e.v * dt;
    }
    if (e.z > 0 || e.vz > 0) { e.vz -= GRAVEDAD * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; e.vz = 0; Musica.aterriza(); nieve(e.rampa ? 18 : 8); if (e.rampa) { e.rampa = false; carga(TURBO.rampa); puntos += GRAN_SALTO; letrero(`¡Salto a lo Paquito! +${GRAN_SALTO}`, '#1f6fd0'); } } }
    if (e.z <= 0 && !e.caido) { e.estela.push([e.x, e.d]); if (e.estela.length > 260) e.estela.shift(); if (Math.abs(e.vx) > 110 && Math.random() < .3) nieve(1, e.x - Math.sign(e.vx) * 6); }
    Musica.esqui(e.z > 0 || e.caido > 0 ? 0 : Math.min(1, e.v / 170), Math.min(1, Math.abs(e.vx) / 190));

    // tripas
    e.gluten = Math.max(0, e.gluten - DIGIERE * dt); if (e.gluten > APRETON && (e.gruñe -= dt) < 0) { e.gruñe = 2.6 - (e.gluten - APRETON) / 30; Musica.tripas(); }
    Musica.modo(e.gluten > APRETON || f > .85 ? 'esquiprisa' : 'esqui');

    for (const o of e.objetos) {
      if (o.d > e.d + H) break; if (o.vx) { o.x += o.vx * dt; if (o.x < izq || o.x > der) { o.vx = -o.vx; o.x = Math.max(izq, Math.min(der, o.x)); } }
      if (o.hecho || o.d - e.d > 9 || o.d - e.d < -9) { if (o.k === 'puerta' && !o.hecho && o.d < e.d - 9) o.hecho = 1; continue; }
      const dx = Math.abs(o.x - e.x);
      if (o.k === 'puerta') { if (o.d > e.d) continue; o.hecho = 1; if (dx < o.hueco / 2 + 2) { o.bien = true; e.racha++; e.puertas++; const p = PUERTA * Math.min(5, e.racha); puntos += p; carga(TURBO.puerta); letrero(`+${p}`, '#1f6fd0', o.x); Musica.puertaBien(Math.min(8, e.racha)); } else { e.racha = 0; letrero('¡Fuera!', '#e2364f'); Musica.falla(); } }
      else if (o.k === 'rampa') { if (dx < 20 && e.z < 4 && !e.caido) { o.hecho = 1; e.z = 1; e.vz = SALTO * 1.35; e.rampa = true; Musica.premio(); nieve(12); } }
      else if (o.k === 'muro' && e.turbo > 0) { if (o.d <= e.d + 4) { arrasa(null, e.x, '#e0a453'); o.hecho = o.roto = 1; o.rx = e.x; } }
      else if (e.turbo > 0 && !(COMIDA[o.k] && COMIDA[o.k].g < 0)) { if (dx < 17) arrasa(o, o.x, o.k === 'pino' ? '#3f8a5a' : o.k === 'muneco' ? '#ffffff' : '#e0a453'); }
      else if (o.k === 'muro') { if (Math.abs(o.d - e.d) < 5 && e.z < LIBRA && e.inmune <= 0) { o.hecho = o.roto = 1; o.rx = e.x; traga(MURO, e.x); e.v *= .5; } else if (o.d < e.d - 6) { o.hecho = 1; carga(TURBO.muro); puntos += 100; letrero('+100', '#1f6fd0'); } }
      else if (o.k === 'pino' || o.k === 'muneco') { if (dx < 9 && e.z < 26 && e.inmune <= 0) { o.hecho = 1; cae(o.k); } }
      else if (dx < COMIDA[o.k].r + 1 && e.z < (COMIDA[o.k].g < 0 ? 40 : LIBRA)) { o.hecho = o.comido = 1; come(o.k, o.x); }
    }
    // el camarero despistado esquía por delante y va soltando picos
    if (e.visitas.length && f > e.visitas[0]) { e.visitas.shift(); const i = Math.floor(Math.random() * OFRECE.length); e.camarero = { x: izq - 20, t: 0, cae: 1, i }; dice(OFRECE[i], 'camarero'); Musica.falla(); }
    const c = e.camarero; if (c) {
      const vuela = (premio, voz) => { c.caido = .01; e.temblor = .2; for (let i = 0; i < 12; i++) nieve(1, c.x, '#e0a453'); dice(voz, 'camarero'); if (premio) arrasa(null, c.x, '#e0a453', premio); };
      c.t += dt; const lejos = Math.min(165, (H - fy) * .6);
      if (c.caido) { c.caido += dt; if (c.d < e.d - fy - 40) e.camarero = null; }
      else if (!c.viene) {
        c.d = e.d + lejos; c.x = izq + 20 + (der - izq - 40) * (.5 + .5 * Math.sin(c.t * 1.5 - 1.57));
        if ((c.cae -= dt) < 0) { c.cae = Math.max(.5, .85 - pista * .08); e.objetos.push({ k: Math.random() < .25 ? 'croissant' : 'picos', d: c.d - 4, x: c.x }); e.objetos.sort((a, b) => a.d - b.d); }
        if (c.t > 2.1 && !c.resp) { c.resp = 1; dice(REPLICA[c.i]); }
        if (c.t > 7) { c.viene = 1; c.dist = lejos; dice('¡Que invita la casa!', 'camarero'); Musica.falla(); }
      } else {
        // se da la vuelta y va a por Fran: hay que saltarlo
        c.dist -= 105 * dt; c.d = e.d + c.dist; c.x += Math.max(-55, Math.min(55, (e.x - c.x) * 4)) * dt;
        if (Math.abs(c.dist) < 7 && Math.abs(c.x - e.x) < 16 && !c.dado) { c.dado = 1; if (e.turbo > 0) { c.fuerte = 1; vuela(TURBO.camareroVuela, '¡Mis picoooos!'); } else if (e.z < 7) { traga(INVITA, e.x); dice('¡Me ha colado un pico!'); } else { c.caido = .01; carga(TURBO.camarero); puntos += SALTO_CAMARERO; letrero(`¡Camarero al suelo! +${SALTO_CAMARERO}`, '#1f6fd0'); Musica.aplasta(6); e.temblor = .2; for (let i = 0; i < 12; i++) nieve(1, c.x, '#e0a453'); } }
        if (c.dist < -fy - 40) e.camarero = null;
      }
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
    const antes = tEstado - dt; if (antes < 1.7 && tEstado >= 1.7) Musica.puerta(); for (const s of [2, 2.35, 2.6]) if (antes < s && tEstado >= s) { Musica.tripas(); e.temblor = .3; } if (antes < 2.9 && tEstado >= 2.9) { Musica.despega(); e.temblor = 1.4; }
    if (tEstado > 2.9 && tEstado < 4.6) for (let i = 0; i < 1; i++) e.nubes.push({ x: c[0] + Math.random() * 26 - 13, d: c[1] - 330 * (tEstado - 2.9) ** 2 + Math.random() * 20, z: 0, t: 0, s: 7 + Math.random() * 9, c: alAzar(['#a8794a', '#8d6239', '#c99a5f', '#ffffff']) });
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

  // Fran con los esquís, visto de frente. giro = -2..2; mira hacia donde gira. Va a menor escala que en el resto del juego.
  function carita(r, gesto) {
    const piel = '#ebb795', luz = '#f8d2b6', sombra = '#c78d6d', pelo = '#2c211f', barba = '#46362f', susto = gesto === 'panico' || gesto === 'apurado';
    r(3, 5, 15, 11, piel); r(4, 15, 13, 3, piel); r(6, 18, 9, 1, piel); r(3, 1, 14, 5, pelo); r(5, 0, 10, 1, pelo); r(2, 3, 3, 7, pelo); r(16, 3, 2, 6, pelo); r(5, 5, 8, 2, pelo); r(5, 7, 3, 1, pelo); r(6, 2, 6, 1, '#54413b'); r(2, 10, 2, 4, piel); r(2, 11, 1, 2, sombra);
    r(4, 14, 1, 3, barba); r(5, 16, 2, 2, barba); r(6, 18, 9, 1, barba); r(5, 17, 12, 1, barba); r(16, 14, 1, 3, barba); r(8, 13, 8, 1, barba);
    for (const x of [8, 13]) { r(x, susto ? 8 : 9, 3, susto ? 3 : 2, '#fff'); r(x + 1, 9, susto ? 1 : 2, 2, TINTA); r(x - (x < 10 ? 1 : 0), susto ? 6 : 7, 4, 1, pelo); }
    r(12, 11, 2, 2, luz); r(11, 12, 1, 1, sombra); r(6, 12, 2, 1, '#f09a86');
    if (gesto === 'panico') { r(9, 14, 6, 4, TINTA); r(10, 14, 4, 1, '#fff'); } else if (gesto === 'apurado') { r(8, 14, 8, 3, TINTA); for (let i = 0; i < 4; i++) r(9 + i * 2, 14, 1, 3, '#fff'); } else { r(8, 14, 8, gesto === 'feliz' ? 2 : 1, '#fff'); r(9, gesto === 'feliz' ? 16 : 15, 6, 1, '#b5574f'); }
  }
  function esquiador(giro, gesto, aire) {
    return recorta(lienzo(48, 58, (r, g) => {
      const c = 24, p = ROPA.fran, a = Math.abs(giro), s = Math.sign(giro) || 1, u = aire ? 2 : 0;
      for (const k of [-8, 4]) for (let i = 0; i < 23; i++) { const x = c + k + Math.round((i - 10) * giro * .5), y = 33 + i, punta = i > 20 ? 1 : 0; r(x + punta, y, 4 - punta * 2, 1, i > 18 ? '#e2364f' : '#ffc23d'); if (i < 19 && i % 4 < 2) r(x + 1, y, 2, 1, '#fff8ea'); }
      for (const k of [-1, 1]) for (let i = 0; i < 13; i++) r(c + k * (11 + Math.round(i * .3)), 29 - u + i, 1, 1, '#5b6480');
      for (const k of [-7, 2]) { r(c + k, 33 - u, 5, 6 + u, p.pantalon); r(c + k - 1, 38, 7, 4, p.bota); r(c + k - 1, 39, 7, 1, '#e2364f'); }
      const y = 23 - u; r(c - 8, y, 16, 10, p.abrigo); r(c - 7, y, 3, 9, p.luz); r(c - 8, y + 3, 16, 1, '#fff'); r(c - 8, y + 4, 16, 2, '#1f2f5c'); r(c - 8, y + 6, 16, 1, '#ffc23d'); r(c - 8, y + 9, 16, 1, '#1f2f5c');
      for (const k of [-1, 1]) { const x = k < 0 ? c - 12 : c + 8, dy = k === s ? a : -a; r(x, y + 1 + dy, 4, 6, p.manga); r(x, y + 3 + dy, 4, 1, '#fff'); r(x, y + 6 + dy, 4, 3, '#1f2f5c'); }
      g.save(); g.translate(c, 3 - u); if (giro < 0) g.scale(-1, 1); g.translate(-10, 0); carita(r, gesto); g.restore();
      r(c - 8, y - 2, 16, 3, '#6f8fb4'); r(c - 6, y - 2, 5, 1, '#a9c0da'); r(c - s * 8 - 2, y, 4, 6, '#5d7da3');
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
    if (o.volado) return; if (o.k === 'muro') return barraGigante(o, y);
    if (o.k === 'rampa') return ponEn(COSA.rampa, o.x, y + 8); if (o.k === 'pino') { caja(o.x - 12, y - 1, 24, 4, '#c3d0f2'); return ponEn(PINO_IMG, o.x, y + 3); } if (o.k === 'muneco') return ponEn(COSA.muneco, o.x, y + 3);
    if (o.comido) return; const c = COSA[o.k], malo = COMIDA[o.k].g > 0; halo(o.x, y, c.width + 2, malo);
    if (o.k === 'rosquilla') { g.save(); g.translate(Math.floor(o.x), Math.floor(y - 11)); g.rotate(Math.round(o.x / 9) * Math.PI / 2); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); } else ponEn(c, o.x, y + 1 - (malo ? 0 : Math.round(Math.abs(Math.sin(t * 5 + o.d)) * 4)));
    if (!malo) { const x = o.x + c.width / 2 - 2, yy = y - c.height - 3; caja(x - 1, yy - 1, 10, 9, TINTA); caja(x, yy, 8, 7, '#1f9a62'); caja(x + 1, yy + 3, 2, 2, '#fff'); caja(x + 3, yy + 4, 1, 2, '#fff'); caja(x + 4, yy + 2, 1, 3, '#fff'); caja(x + 5, yy + 1, 2, 2, '#fff'); }
  }
  // Flechas en la nieve que marcan dónde saltar; van en el suelo, debajo de todo
  function flechas() {
    const luz = Math.floor(t * 8) % 3; for (const o of e.objetos) if (o.k === 'muro' && !o.hecho && o.d > e.d && o.d - e.d < H) { const y = fy + o.d - e.d; for (let k = 0; k < 3; k++) for (let x = izq + 22; x < der - 10; x += 38) for (let i = 0; i < 6; i++) { const c = k === luz ? '#ff8a3c' : '#ffc98f', yy = y - 34 - k * 13; caja(x - 7 + i, yy + i, 3, 3, c); caja(x + 5 - i, yy + i, 3, 3, c); } }
  }
  // Una sola barra de pan que cruza la pista, con flechas en la nieve que marcan dónde saltar
  function barraGigante(o, y) {
    const a = izq - 10, b = der + 10, trozo = (x0, x1) => {
      if (x1 - x0 < 8) return; caja(x0 + 3, y + 1, x1 - x0 - 2, 4, 'rgba(60,80,150,.3)'); caja(x0 + 2, y - 16, x1 - x0 - 4, 18, TINTA); caja(x0, y - 13, x1 - x0, 12, TINTA); caja(x0 + 3, y - 15, x1 - x0 - 6, 16, '#d9913f'); caja(x0 + 1, y - 12, x1 - x0 - 2, 10, '#d9913f'); caja(x0 + 4, y - 14, x1 - x0 - 8, 3, '#f3c27a'); caja(x0 + 3, y - 2, x1 - x0 - 6, 2, '#a5632a');
      for (let x = x0 + 12; x < x1 - 12; x += 19) for (let i = 0; i < 5; i++) { caja(x + 5 - i, y - 12 + i * 2, 5, 2, '#ffe8ba'); caja(x + 4 - i, y - 11 + i * 2, 1, 2, '#a5632a'); }
    };
    if (o.roto) { trozo(a, o.rx - 15); trozo(o.rx + 15, b); for (let i = 0; i < 6; i++) caja(o.rx - 12 + i * 4, y - 3 - i * 5 % 7, 3, 2, i % 2 ? '#ffe8ba' : '#d9913f'); return; }
    trozo(a, b); if (!o.hecho && o.d - e.d < 190) txt('¡Salta!', (izq + der) / 2, y - 29, '#ffe06b');
  }
  function dibujaFran() {
    if (estado === 'derrota' && tEstado > 1.65) return; const corre = estado === 'derrota' && tEstado > .8, y = fy + (corre ? Math.min(1, (tEstado - .8) / .85) * 80 : 0);
    caja(e.x - 10 + e.z * .08, y, 20 - e.z * .16, 4, 'rgba(60,80,150,.28)');
    if (e.caido > 0) { g.save(); g.translate(Math.floor(e.x), Math.floor(y - 12)); g.rotate(Math.PI / 2 * (1 + Math.floor((CAIDA - e.caido) * 5) % 4)); const s = fran(0, 'panico', false); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); return; }
    if (e.inmune > 0 && t % .16 < .07) return;
    if (e.turbo > 0) {                                                                    // estela de fuego azul y rayas de velocidad
      const base = y - 20 - e.z, fuerza = Math.min(1, e.turbo * 2); for (const [k, n, a] of [[-13, 7, 8], [13, 7, 8], [0, 11, 14]]) for (let i = 0; i < n * fuerza; i++) { const w = Math.max(3, a - i * a / n + Math.random() * 3); caja(e.x + k * (1 - i / n * .5) - w / 2 + Math.sin(t * 30 + i) * 1.5, base - i * 8 - Math.random() * 3, w, 9, ['#ffffff', '#c9f4ff', '#7de3f2', '#3fb6e8', '#2b7fd8', '#6a5ae0'][Math.min(5, Math.floor(i / n * 6))]); }
      for (let i = 0; i < 7; i++) { const u = (i * 37 % 100) / 100; caja(izq + u * (der - izq), H - ((t * 520 + i * 131) % (H + 60)), 2, 26, '#9fc4f5'); }
    }
    const apuro = e.gluten > APRETON, gesto = estado === 'derrota' ? 'panico' : estado === 'meta' ? 'feliz' : apuro ? 'apurado' : e.z > 4 ? 'feliz' : 'normal', giro = Math.max(-2, Math.min(2, Math.round(e.vx / 62))), tiembla = apuro ? Math.round(Math.sin(t * 45)) : 0, s = fran(corre ? 0 : giro, gesto, e.z > 3);
    g.drawImage(s, Math.floor(e.x - s.width / 2 + tiembla), Math.floor(y - 46 - e.z));
    if (apuro) for (const k of [-1, 1]) { const f = (t * 2 + (k > 0 ? .5 : 0)) % 1; caja(e.x + k * (13 + f * 7), y - 42 - e.z + f * 8, 2, 3, '#4aa9d6'); }
  }
  function marcador() {
    const y = arriba + 8, w = Math.min(112, W - 96), k = Math.min(1, e.gluten / 100), alto = k > .6; caja(0, 0, W, arriba + 46, 'rgba(27,16,53,.82)'); caja(0, arriba + 46, W, 2, '#ffc23d');
    // dos barras con el nombre dentro: gluten (mala) y turbo (buena)
    const barra = (yy, k, c, nombre, cn) => { caja(9, yy - 1, w + 2, 13, TINTA); caja(10, yy, w, 11, '#4a3a78'); caja(10, yy, w * k, 11, c); txt(nombre, 14, yy + 2, cn, 8, 'left'); };
    barra(y - 3, k, alto && t % .4 < .2 ? '#ffb03a' : alto ? '#d8353b' : k > .3 ? '#d98a35' : '#3fa56c', 'Gluten', '#fff4e0'); caja(10 + w * .6, y - 4, 1, 13, '#fff4e0');
    const listo = e.carga >= 100 && !e.turbo, luz = t % .5 < .25; barra(y + 11, e.carga / 100, e.turbo > 0 ? (luz ? '#3fb6e8' : '#6a5ae0') : listo ? (luz ? '#ffc23d' : '#e58a1f') : '#2f86c9', alto && !e.turbo ? 'Sin turbo' : listo ? '¡Doble toque!' : 'Turbo', alto && !e.turbo ? '#ff9aa4' : '#fff4e0');
    const m = Math.max(0, Math.round((e.largo - e.d) / 10)); txt(`${m} m`, 10, y + 27, '#ffe06b', 8, 'left'); txt(puntos, W - 10, y + 27, '#fff4e0', 8, 'right'); if (e.racha > 1) txt(`x${Math.min(5, e.racha)}`, 74, y + 27, '#7dffcf', 8, 'left');
  }
  function pinta() {
    const cam = e.d - fy; g.save(); if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2)); ladera(cam);
    // huellas de los esquís
    g.fillStyle = '#b4c3ee'; for (const [x, d] of e.estela) { const y = Math.floor(fy + d - e.d); if (y > -4) { g.fillRect(Math.floor(x - 6), y, 2, 3); g.fillRect(Math.floor(x + 5), y, 2, 3); } }
    flechas();
    // meta, con los amigos esperando
    const my = fy + e.largo - e.d; if (my < H + 90) { for (let i = 0; i * 8 < der - izq + 12; i++) for (let j = 0; j < 2; j++) caja(izq - 6 + i * 8, my + j * 6, 8, 6, (i + j) % 2 ? TINTA : '#fff'); [['alberto', -58], ['manza', 0], ['sergio', 58]].forEach(([q, dx]) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = Math.abs(Math.sin(t * 7 + dx)) * 4; g.drawImage(s, Math.floor((izq + der) / 2 + dx - 24), Math.floor(my + 150 - b)); }); }
    const cola = e.objetos.filter(o => o.d - e.d < H - fy + 50 && o.d - e.d > -fy - 40), hace = o => () => objeto(o, cam), lista = cola.map(o => [o.d - (o.k === 'rampa' ? 14 : 0), hace(o)]); lista.push([e.d + .5, dibujaFran]);
    const c = e.camarero; if (c && c.d) lista.push([c.d, () => { caja(c.x - 12, fy + c.d - e.d - 1, 24, 4, 'rgba(60,80,150,.28)'); const yy = fy + c.d - e.d; if (c.caido) { g.save(); g.translate(Math.floor(c.x), Math.floor(yy - 14 - Math.max(0, Math.sin(Math.min(1, c.caido * 1.6) * Math.PI)) * 26)); g.rotate(Math.PI / 2 * (1 + Math.floor(Math.min(c.caido, .6) * 9) % 4)); g.drawImage(CAMARERO, -24, -32); g.restore(); return; } ponEn(CAMARERO, c.x, yy + 4 - (c.viene ? Math.abs(Math.sin(t * 12)) * 3 : 0)); if (c.viene && c.dist > 0) txt('¡Salta!', c.x, yy - 70, '#ffe06b'); }]);
    if (estado === 'derrota' && tEstado > .3) { const s = tEstado > 1.7 && tEstado < 2.9 ? Math.round(Math.sin(t * 60) * 2) : 0, sube = tEstado > 2.9 ? 330 * (tEstado - 2.9) ** 2 : 0; lista.push([e.d + 84, () => { caja((izq + der) / 2 - 20, fy + 84, 40, 4, 'rgba(60,80,150,.3)'); ponEn(COSA.cabina, (izq + der) / 2 + s, fy + 88 - sube); }]); }
    // primero lo que ya ha pasado, luego bosque, marcador y bocadillo, y por delante Fran y lo que viene
    lista.sort((a, b) => a[0] - b[0]); for (const x of lista) if (x[0] < e.d) x[1]();
    if (my < H + 90) { for (const x of [izq - 6, der + 2]) { caja(x - 1, my - 47, 6, 50, TINTA); caja(x, my - 46, 4, 48, '#e2364f'); } caja(izq - 7, my - 56, der - izq + 14, 18, TINTA); caja(izq - 6, my - 55, der - izq + 12, 16, '#e2364f'); txt('META', (izq + der) / 2, my - 51, '#fff'); }
    bosque(cam); marcador();
    const b = e.bocadillo; if (b && b.quien === 'fran') { if (W > H) globo(b, e.x + (e.x > W / 2 ? -104 : 104), fy - 8); else globo(b, e.x, fy - 47); }
    for (const x of lista) if (x[0] >= e.d) x[1]();
    for (const n of e.nubes) { g.globalAlpha = .8 * (1 - n.t); const s = n.s * (1 + n.t); caja(n.x - s / 2, fy + n.d - e.d - n.z - s / 2 - 10, s, s, n.c); } g.globalAlpha = 1;
    for (const p of e.trozos) { caja(p.x, fy + p.d - e.d - p.z, 2, 2, p.c === '#ffffff' ? '#a9bbea' : p.c); }
    if (b && b.quien === 'camarero' && c && c.d) globo(b, c.x, fy + c.d - e.d - (c.viene ? 72 : 58));
    for (const x of e.textos) { const m = Math.min(W / 2 - 4, x.texto.length * 4 + 4); txt(x.texto, Math.max(m, Math.min(W - m, x.x)), x.y + 74 - x.t * 20, x.c, 8, 'center', '#ffffff'); }
    g.restore();
    if (estado === 'juego') {
      const cx = W / 2, y = Math.min(H - 60, fy + 120); if (e.d < 210 && e.prox < 900 && !(pista === 0 && ayuda)) txt(PISTAS[Math.min(3, pista)], cx, y, '#ffe06b', 16);
      if (pista === 0 && ayuda) { if (!e.girado) { txt('Arrastra el dedo', cx, y, '#fff4e0'); txt('para girar', cx, y + 12, '#ffe06b'); const x = cx + Math.sin(t * 3) * 34; dedito(x - 6, y + 28); } else if (!e.saltado && e.d > 230) { txt('Toca para saltar', cx, H - 50, '#fff4e0'); } }
    }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'meta' && tEstado > 2.2) cartel('¡Meta!', `${PISTAS[Math.min(3, pista)]} superada con ${Math.round(e.gluten)}% de gluten. ${e.pulla}`, marcas, [['Siguiente pista', () => { pista++; empieza(true); }], ['Misiones', () => ve('menu')]]);
    if (estado === 'derrota' && tEstado > 4.7) cartel('¡Apretón!', `La cabina ha despegado a ${Math.max(1, Math.round((e.largo - e.d) / 10))} m de la meta. ${e.pulla}`, marcas, [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  ESCENAS.esqui = { mide, entra: () => empieza(false), paso, pinta, pulsa, mueve, suelta, tecla: salta, jugando: () => estado === 'juego', retrato: (giro, gesto) => fran(giro, gesto, false), cosas: COSA,
    congela: () => { const c = [e, estado, tEstado, puntos, pista, ayuda]; return () => { [e, estado, tEstado, puntos, pista, ayuda] = c; }; } };
  window.ESQUI = { salta, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, get bordes() { return [izq, der]; }, COMIDA, pista: n => { ve('esqui'); pista = n; empieza(true); }, acaba };

  // ---------- Guía: escenas del propio juego que se juegan solas ----------
  function escenario(gluten = 0, objetos = []) {
    pista = 0; empieza(true); puntos = 0; ayuda = false; Object.assign(e, { gluten, prox: 999, visitas: [], v: 96, largo: 7400, girado: true, saltado: true }); const m = (izq + der) / 2, k = (der - izq) / 160;
    e.objetos = objetos.map(([k2, d, x = 0, mas]) => ({ k: k2, d: e.d + d, x: m + x * k, ...(k2 === 'puerta' && { hueco: 56 }), ...mas }));
  }
  // El dedo lleva a Fran por una lista de posiciones [distancia recorrida, x]
  const lleva = ruta => (T, D) => { const m = (izq + der) / 2, k = (der - izq) / 160, y = fy + 96; let x = 0; for (const [d, px] of ruta) if (e.d >= d) x = px; D.pos(m + x * k / 1.5 * .9, y, m, dt => .12); };
  GUIAS.esqui = {
    titulo: '¡Sin gluten!', color: '#2b62b8', sitio: 'abajo', debe: () => [...Object.keys(COMIDA), 'muro', 'puerta', 'rampa', 'pino', 'camarero', 'carga', 'turbo', 'fuga', 'cabina'],
    demos: [
      { k: ['puerta'], t: 'Arrastra para girar', x: () => 'Pasa entre las banderas. Seguidas valen más.', dur: 6.4, prepara: () => escenario(0, [['puerta', 170, -38], ['puerta', 290, 38], ['puerta', 410, -38], ['puerta', 530, 38]]), cada: lleva([[30, -38], [180, 38], [300, -38], [420, 38]]) },
      { k: ['pan', 'croissant', 'pizza', 'cerveza', 'rosquilla'], t: 'Rojo: lleva gluten', x: () => 'Esquívalo. Si se llena la barra, pierdes.', dur: 7, prepara: () => escenario(0, [['pizza', 160, -30], ['pan', 164, 0], ['cerveza', 270, 34], ['croissant', 274, 4], ['rosquilla', 400, -60, { vx: 40 }], ['pizza', 500, 0], ['croissant', 506, -34]]), cada: lleva([[20, 48], [175, -46], [300, -50], [420, 48]]) },
      { k: SIN, t: 'Verde: sin gluten', x: () => 'Cógelo: baja la barra y da puntos.', dur: 5.6, prepara: () => escenario(58, [['manzana', 150, -40], ['tortilla', 260, 36], ['maiz', 370, -36], ['tortilla', 470, 30]]), cada: lleva([[20, -40], [160, 36], [270, -36], [380, 30]]) },
      { k: ['muro'], t: 'Toca para saltar', x: () => 'La barra gigante cruza toda la pista.', dur: 6, prepara: () => escenario(0, [['muro', 190], ['muro', 370], ['muro', 530]]), cada: (T, D) => { if (e.z <= 0 && e.objetos.some(o => o.k === 'muro' && !o.hecho && o.d > e.d && o.d - e.d < 40)) D.toca(W / 2, fy + 96); } },
      { k: ['rampa'], t: 'Busca las rampas', x: () => `Vuelas por encima de todo: +${GRAN_SALTO}.`, dur: 5, prepara: () => escenario(0, [['rampa', 170, 30], ['pan', 205, 24], ['pizza', 228, 36], ['cerveza', 250, 26], ['manzana', 380, 30]]), cada: lleva([[20, 30]]) },
      { k: ['pino'], t: 'Pinos y muñecos', x: () => 'No se pueden saltar. Te caes y pierdes tiempo.', dur: 4.6, prepara: () => escenario(0, [['pino', 190, 0], ['muneco', 330, 40], ['pino', 350, -44]]) },
      { k: ['camarero', 'picos'], t: 'El camarero', x: () => 'Esquiva lo que suelta. Cuando venga a por ti, ¡sáltalo!', dur: 8.4, prepara: () => { escenario(0); e.camarero = { x: izq, t: 1.6, cae: .3, i: 0, d: e.d + 160 }; dice(OFRECE[0], 'camarero'); }, cada: (T, D) => { const c = e.camarero; if (c && T > 4 && !c.viene) c.t = Math.max(c.t, 7); if (c && c.viene && c.dist < 36 && c.dist > 0 && e.z <= 0) D.toca(W / 2, fy + 96); } },
      { k: ['carga'], t: 'Carga el turbo', x: () => 'Con banderas, comida verde y rampas.', dur: 6, prepara: () => { escenario(0, [['puerta', 150, -36], ['tortilla', 215, 0], ['puerta', 290, 36], ['manzana', 360, 0], ['puerta', 430, -36]]); e.carga = 40; }, cada: lleva([[10, -36], [155, 0], [220, 36], [295, 0], [365, -36]]) },
      { k: ['turbo'], t: '¡Turbo!', x: () => 'Barra llena: toca dos veces y arrasa con todo.', dur: 5.4, prepara: () => { escenario(0, [['muro', 260], ['pino', 340, 0], ['pizza', 390, 6], ['muneco', 440, -4], ['muro', 520]]); e.carga = 100; }, cada: (T, D) => { if (e.z <= 0 && T > 1 && e.carga >= 100) D.toca(W / 2, fy + 96); else if (e.z > 0 && e.vz < 90 && e.carga >= 100 && D.libre(.2)) D.toca(W / 2, fy + 96); } },
      { k: ['fuga'], t: 'Con mucho gluten…', x: () => 'El turbo se vacía. Come verde para recuperarlo.', dur: 5.4, prepara: () => { escenario(52, [['pizza', 130, 0], ['tortilla', 330, 0], ['tortilla', 390, 0], ['manzana', 440, 0]]); e.carga = 90; } },
      { k: ['cabina'], t: 'Si se llena…', x: () => 'Paco ha vuelto. Y la cabina despega.', dur: 4.6, prepara: () => { escenario(100); estado = 'derrota'; tEstado = 0; dice('¡PACO HA VUELTO!'); Musica.tripas(); } }
    ]
  };
})();
