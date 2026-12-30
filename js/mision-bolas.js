// Juego extra, aparte de las misiones: guerra de bolas de nieve contra los pijos. Batalla de cartas en tiempo real: se arrastra una carta al campo y el personaje pelea solo.
(() => {
  // ---------- Ajustes ----------
  // El campo mide siempre 200 x 300 unidades, sea cual sea la pantalla. Bando 0 = nosotros (abajo), bando 1 = los pijos (arriba).
  const DURA = 180, FINAL = 60, PRORROGA = 40, CHOCO = { tope: 10, empieza: 5, cada: 2.8 };          // segundos por taza; en el minuto final, el doble de rápido
  const FUERTE = { vida: 5600, dano: 40, cada: .8, alcance: 62, y: 38 }, RIO = 150, PUENTES = [46, 154], VISTA = 52;
  // FUERTE.y: distancia del centro de cada fuerte a su borde del campo. Es el centro del torreón y también el del círculo de defensa, igual en los dos bandos
  const MEDALLAS = { fuerte: 60, puntos: 500 };
  // c: tazas que cuesta. vida, dano, cada (segundos entre golpes), vel (unidades por segundo), alc (alcance), nace (segundos hasta aparecer)
  const CARTAS = {
    manza: { nombre: 'Manza', c: 2, vida: 235, dano: 36, cada: .6, vel: 29, alc: 10, nace: .3 },
    alberto: { nombre: 'Alberto', c: 4, vida: 520, dano: 135, cada: 1.4, vel: 17, alc: 12, nace: 3.2 },
    sergio: { nombre: 'Sergio', c: 5, vida: 1000, dano: 60, cada: 1.4, vel: 11, alc: 12, nace: .8, ronca: { cada: 5, radio: 32, duerme: 1.7 } },
    fran: { nombre: 'Fran', c: 4, vida: 700, dano: 150, cada: 1.3, vel: 25, alc: 10, nace: .6, alFuerte: true, arrolla: 60 },
    david: { nombre: 'David', c: 4, vida: 390, dano: 62, cada: .95, vel: 14, alc: 52, nace: .6, sonrie: { cada: 5.5, radio: 56, dura: 1.6 } },
    muneco: { nombre: 'Muñeco', c: 3, muro: true, vida: 800, dura: 28, nace: .5 },
    alud: { nombre: 'Alud', c: 4, hechizo: true, dano: 310, radio: 34, alFuerte: .3 },
    camarero: { nombre: 'Mozo', c: 2, hechizo: true, radio: 35, dura: 10, frena: .25 },
    botas: { nombre: 'Botas', c: 3, hechizo: true, radio: 32, dura: 6, veneno: 100, alFuerte: .3 },
    carla: { nombre: 'Carla', c: 4, vida: 380, dano: 72, cada: 1.25, vel: 15, alc: 49, nace: .6, atraviesa: 88, kms: { cada: 4, tope: 40, de: .75, a: 1.4 } },   // kms: unidades por kilómetro, tope y cuánto multiplica el daño sin rodar y con el tope
    tarugo: { nombre: 'Tarugo', c: 3, vida: 560, dano: 56, cada: .85, vel: 17, alc: 9, nace: .4, embiste: { vista: 48, corre: 2.4, dano: 2.2, cada: 4 } },
    charlas: { nombre: 'Charlas', c: 4, vida: 600, dano: 17, cada: .5, vel: 14, alc: 18, nace: .6, charla: { radio: 35, frena: .5 } },
    tiopaco: { nombre: 'Tío Paco', c: 4, vida: 430, dano: 56, cada: .9, vel: 17, alc: 11, nace: .6, carajillos: { radio: 40, dura: 6, prisa: 1.4, bajo: .4, cura: .5 } },
    obelix: { nombre: 'Obelix', c: 4, vida: 700, dano: 46, cada: 1.3, vel: 12, alc: 12, nace: .8, salpica: 20, guiso: { radio: 42, cada: 2.4, tope: 3, frena: [1, .72, .5, .32], dura: 7 } },   // salpica: el cucharonazo da también a los que estén así de cerca del golpeado. guiso: cada plato engorda un poco más, hasta el tope, y dura desde el último
    // Estructuras: no se mueven, pierden vida solas (dura) y el rival puede derribarlas
    remonte: { nombre: 'Remonte', c: 5, muro: true, casa: true, vida: 520, dura: 30, nace: .9, baja: { k: 'esquiador', n: 2, cada: 8, primera: 1.4, alCaer: 2 } },
    canon: { nombre: 'Cañón', c: 4, muro: true, casa: true, vida: 640, dura: 30, nace: .9, dispara: { cada: 1.1, dano: 48, alcance: 70, frio: 1.8, frena: .55 } },
    choco: { nombre: 'Choco', c: 5, muro: true, casa: true, vida: 540, dura: 43, nace: .9, da: { cada: 6 } },
    forfait: { nombre: 'Forfait', c: 3, muro: true, casa: true, vida: 980, dura: 36, nace: .4, cola: { radio: 46, espera: 5.4, caben: 4, cada: 1.5 } },
    iglu: { nombre: 'Iglú', c: 3, muro: true, casa: true, vida: 900, dura: 28, nace: .5, guarda: { entra: 22, caben: 2, vista: 46, cura: .1, animo: 7 } },
    esquiador: { nombre: 'Esquiador', c: 0, vida: 100, dano: 26, cada: .75, vel: 32, alc: 10, nace: .25 },
    // los pijos
    borja: { nombre: 'Borja', c: 2, vida: 215, dano: 32, cada: .6, vel: 27, alc: 10, nace: .3 },
    cayetana: { nombre: 'Cayetana', c: 4, vida: 360, dano: 57, cada: .95, vel: 14, alc: 52, nace: .6 },
    pelayo: { nombre: 'Pelayo', c: 5, vida: 1320, dano: 94, cada: 1.4, vel: 11, alc: 12, nace: .8 },
    tristan: { nombre: 'Tristán', c: 4, vida: 700, dano: 150, cada: 1.3, vel: 24, alc: 10, nace: .6, alFuerte: true, arrolla: 60 }
  };
  // Todas las cartas propias, con lo que se cuenta de ellas al elegir mazo. Se juega con ocho
  const CUENTA = {
    manza: 'Corre mucho y aguanta poco.', alberto: 'Llega tarde y pega fortísimo.', sergio: 'Aguanta y duerme a quien se acerca.', fran: 'Directo al fuerte, arrollando.', david: 'De lejos. Su sonrisa los atonta.',
    carla: 'Lanza bastones. Cuantos más kilómetros, más daño.', tarugo: 'Bajito y fuerte. Ve a uno y embiste.', charlas: 'Hablan tanto que frenan y dan dolor de cabeza.', tiopaco: 'Un carajillo anima al grupo. El otro lo cura.', obelix: 'Cocina tan rico que todos repiten: engordan y van lentos.',
    muneco: 'Un muro: todos se paran a pegarle.', alud: 'Golpe enorme donde caiga.', camarero: 'Reparte pan y frena a todos.', botas: 'De esquí y recién quitadas. Su olor envenena.',
    remonte: 'Van bajando miniesquiadores. Si cae, saltan dos más.', canon: 'Torre que dispara de lejos y deja helado.', choco: 'Va dando tazas. Protégela o la pierdes.', forfait: 'Los rivales se paran a hacer cola.',
    iglu: 'Esconde y cura a dos. Salen de golpe si viene alguien.'
  }, TODAS = Object.keys(CUENTA), POR_MAZO = 8;
  const MAZOS = [['manza', 'alberto', 'sergio', 'fran', 'david', 'carla', 'tarugo', 'botas'], ['borja', 'cayetana', 'pelayo', 'tristan', 'muneco', 'alud', 'remonte']];
  // Cómo de listo es el rival en cada ronda: lo que tarda en pensar, con qué frecuencia acierta y cuánto chocolate aprovecha (nunca más que tú)
  const LISTO = r => ({ piensa: Math.max(.9, 3 - r * .45), acierta: Math.min(.95, .3 + r * .16), choco: Math.min(.95, .72 + r * .047) });
  const PIJOS = ['O sea, esa mesa es mía', 'Mi padre es socio', '¡Qué fuerte, tía!', 'Súper cutre todo', '¡Mi jersey no!', 'Llamo a mi abogado', '¿Eso es de marca?', 'Qué pereza de gente'];
  const NUESTROS = { manza: '¡Venga, venga, venga!', alberto: 'Salgo ya. Casi.', sergio: 'Zzz… ¿a quién?', fran: '¡Que soy Fran!', david: 'Miradme y sufrid.', muneco: '¡De aquí no pasan!', alud: '¡Alud va!', camarero: '¿Alguien quiere pan?', botas: '¡Que me descalzo!', carla: ['¡La última y nos vamos!', 'Yo no paro a comer.', '¿Tú cuántos llevas?', '¡A primera silla!'], tarugo: '¡Ven aquí, valiente!', charlas: 'Pues como te decía…', tiopaco: '¡Ponme otros dos!', obelix: ['¿Un platito más?', '¡Que se enfría!', '¿Quién repite?', 'Hecho con cariño.'], remonte: '¡Subid las piernas!', canon: '¡Hoy nieva sí o sí!', choco: '¿Quién quiere churros?', forfait: '¡A la cola, majos!', iglu: '¡Chsss, que no nos vean!' };
  const AL_GANAR = ['Borja: «Total, esa terraza ya no se lleva».', 'Alberto: «¿Ya hemos ganado? Si acabo de llegar».', 'Cayetana: «Papá, ven a por mí».', 'Sergio: «Me pido la siesta en la mesa».', 'Camarero: «¿Os pongo pan?». Fran: «¡NO!»'];
  const AL_PERDER = ['Pelayo: «Traednos la carta de aguas».', 'Manza: «¡Si Alberto llega a su hora…!»', 'Cayetana: «Sube la foto, que salgo mona».', 'David: «Al menos perdimos guapos».'];

  let e, estado = 'juego', tEstado = 0, ronda = 0, puntos = 0, record = +lee('bolas.record') || 0, ayuda = !lee('bolas.ayuda'), L = {}, tapiz = null, mira = null, avisoMazo = 0;
  let mazo = (lee('bolas.mazo') || '').replace('monja', 'carla').split(',').filter((k, i, a) => TODAS.includes(k) && a.indexOf(k) === i); if (mazo.length !== POR_MAZO) mazo = [...MAZOS[0]];
  // El estilo dibujo lo pinta PINTOR_BOLAS, que lee de aquí el estado en directo
  const estadoBolas = { get e() { return e; }, get estado() { return estado; }, get tEstado() { return tEstado; }, get ronda() { return ronda; }, get puntos() { return puntos; }, get record() { return record; }, get ayuda() { return ayuda; }, get L() { return L; }, get mazo() { return mazo; }, get mira() { return mira; }, get avisoMazo() { return avisoMazo; },
    CARTAS, CUENTA, TODAS, POR_MAZO, MAZOS, FUERTE, RIO, PUENTES, CHOCO, MEDALLAS, alza: 20, px: x => px(x), py: y => py(y), aX: x => aX(x), aY: y => aY(y), botonesMazo: () => botonesMazo(), rotulos: () => rotulos(), sitio: (...a) => sitio(...a), enCampo: (...a) => enCampo(...a), radioDe: c => radioDe(c), previa: () => previa(), get PLANOS() { return PLANOS; }, cambia: k => cambia(k), jugar: () => jugar(), alGanar: () => alGanar(), alPerder: () => alPerder() };
  D3.registra('bolas', estadoBolas); const pintor = PINTOR_BOLAS(estadoBolas);
  const calma = () => estilo === 'dibujo' ? 'marcha' : 'menu';                               // lo que suena fuera de la batalla
  function mide() {
    const techo = arriba + 34, ancha = W > H, m = []; let c;
    if (ancha) { const an = 124, x0 = W - an; c = { x: 0, y: techo, w: x0, h: H - techo }; const w = 54, h = Math.min(62, Math.floor((H - techo - 40) / 2)); for (let i = 0; i < 4; i++) m.push({ x: x0 + 6 + (i % 2) * (w + 5), y: techo + 8 + (i >> 1) * (h + 5), w, h }); L = { techo, ancha, c, m, bx: x0 + 6, by: techo + 14 + 2 * (h + 5), bw: an - 12, py: techo, px: x0 }; }
    else { const alto = 76 + Math.floor(abajo * .7), y = H - alto, w = Math.floor((W - 8 - 9) / 4); c = { x: 0, y: techo, w: W, h: y - techo }; for (let i = 0; i < 4; i++) m.push({ x: 4 + i * (w + 3), y: y + 5, w, h: 50 }); L = { techo, ancha, c, m, bx: 4, by: y + 59, bw: W - 8, py: y, px: 0 }; }
    tapiz = null; pintor.mide();
  }
  const px = x => L.c.x + x / 200 * L.c.w, py = y => L.c.y + y / 300 * L.c.h, aX = x => (x - L.c.x) / L.c.w * 200, aY = y => (y - L.c.y) / L.c.h * 300;

  // ---------- Partida ----------
  const baraja = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function empieza(seguir) {
    if (!seguir) { ronda = 0; puntos = 0; }
    e = { tiempo: DURA, bandos: [0, 1].map(l => ({ vida: FUERTE.vida, choco: CHOCO.empieza, cola: baraja(l ? MAZOS[1].filter(k => k !== 'remonte' || ronda > 1) : mazo), tiro: 0, golpe: 0, usadas: {} })), tropas: [], bolas: [], efectos: [], trozos: [], textos: [], frase: null, prox: 6, elegida: -1, dedo: null, temblor: 0, piensa: 2.5, prisa: false, prorroga: false, jugadas: 0, cartel: 2.2, id: 0, rival: true };
    // la primera mano siempre trae a alguien barato
    const c = e.bandos[0].cola; const barata = k => !CARTAS[k].hechizo && CARTAS[k].c <= 3; if (!c.slice(0, 4).some(barata)) { const i = c.findIndex(barata); if (i > 0) [c[0], c[i]] = [c[i], c[0]]; }
    estado = 'juego'; tEstado = 0; Musica.modo('bolas'); di('borja', PIJOS[0]);
  }
  const di = (q, texto) => { e.frase = { q, texto, t: 1.3 + texto.length * .055 }; };
  const letrero = (texto, x, y, c = '#2a1b4d') => e.textos.push({ texto, x, y, c, t: 0 });
  const nieva = (n, x, y, c = '#ffffff') => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 8 + Math.random() * 40; e.trozos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: .25 + Math.random() * .4, c }); } };
  // Al pintar: lo que queda detrás de cada torre va antes que ella
  const PLANOS = [[-99, FUERTE.y - 2], [FUERTE.y - 2, 298 - FUERTE.y], [298 - FUERTE.y, 999]];
  // Carla: cuantos más kilómetros lleva, más fuerte lanza
  const rodada = u => u.c.kms ? u.c.kms.de + (u.c.kms.a - u.c.kms.de) * u.km / u.c.kms.tope : 1;
  // Los guisos de Obelix: cuántos platos lleva encima cada uno y cuánto le frenan
  const engorda = u => CARTAS.obelix.guiso.frena[u.kilos || 0];
  const mano = l => e.bandos[l].cola.slice(0, 4), mio = (l, y) => l ? y < RIO - 12 : y > RIO + 12;
  // Ajusta el sitio a donde se puede poner cada carta: las tropas, solo en la mitad propia
  // Los personajes también pueden salir por detrás de la torre; las estructuras no, porque ahí no habría quien las alcanzara
  function sitio(l, k, x, y) {
    const c = CARTAS[k]; x = Math.max(10, Math.min(190, x)); if (c.hechizo) return [x, Math.max(18, Math.min(282, y))];
    if (!c.muro) { const v = l ? y : 300 - y, d = v - FUERTE.y; let q = Math.max(18, Math.min(RIO - 16, v)); if (Math.abs(x - 100) < 18 && Math.abs(d) < 18) q = FUERTE.y + (d < 0 ? -20 : 18); return [x, l ? q : 300 - q]; }
    if (Math.abs(x - 100) < 18) y = l ? Math.max(FUERTE.y + 18, y) : Math.min(282 - FUERTE.y, y); return l ? [x, Math.max(34, Math.min(RIO - 16, y))] : [x, Math.max(RIO + 16, Math.min(266, y))]; }
  function juega(l, i, x, y) {
    const b = e.bandos[l], k = b.cola[i], c = CARTAS[k]; if (!c || i > 3 || b.choco < c.c || estado !== 'juego') return false;
    b.choco -= c.c; b.cola.push(b.cola[i]); b.cola[i] = b.cola[4]; b.cola.splice(4, 1); b.usadas[k] = (b.usadas[k] || 0) + 1; [x, y] = sitio(l, k, x, y); saca(l, k, x, y);
    if (!l) { e.jugadas++; Musica.carta(); if (Math.random() < .45 || k === 'alberto') di(k, alAzar([].concat(NUESTROS[k]))); } return true;
  }
  function saca(l, k, x, y) {
    const c = CARTAS[k]; if (c.hechizo) { e.efectos.push({ id: ++e.id, k, l, x, y, t: 0 }); return null; }
    const u = { id: ++e.id, k, l, x, y, c, vida: c.vida, nace: c.nace, cd: .3, dormido: 0, golpe: 0, anda: 0, esp: 2.2, dados: null, hizo: 0, animo: 0, vasos: c.carajillos ? 2 : 0, km: 0, kilos: 0, digiere: 0, frio: 0, encola: 0 }; if (c.baja) u.reloj = c.baja.primera; if (c.dispara) u.reloj = .5; if (c.da) u.reloj = c.da.cada; if (c.cola) { u.reloj = 0; u.vistos = new Set(); } if (c.guarda) u.dentro = []; if (c.embiste) u.esp = 0; if (c.arrolla) u.dados = new Set(); e.tropas.push(u); return u;
  }

  // ---------- Combate ----------
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), frente = (l, x) => ({ x: Math.max(93, Math.min(107, x)), y: l ? FUERTE.y + 8 : 292 - FUERTE.y, fuerte: l });
  const centro = l => ({ x: 100, y: l ? FUERTE.y : 300 - FUERTE.y });                             // desde donde dispara cada fuerte
  // En un duelo manda un solo móvil. El otro (espejo) repite la batalla para que se vea fluida, pero no decide vidas, bajas ni quién gana
  const espejo = () => !!e.duo && !e.duo.manda;
  function duele(o, n, de) {
    if (o.fuerte !== undefined) { const b = e.bandos[o.fuerte]; if (b.vida <= 0) return; if (!espejo()) b.vida = Math.max(0, b.vida - n); b.golpe = .12; if (!o.fuerte) e.temblor = Math.max(e.temblor, .12); nieva(3, o.x, o.y); if (!de) puntos += Math.round(n * .3); if (espejo()) return; if (b.vida <= 0 || e.prorroga) acaba(o.fuerte === 1); return; }
    if (o.vida <= 0) return; o.vida = espejo() ? Math.max(1, o.vida - n) : o.vida - n; o.golpe = .1; if (o.vida <= 0) { nieva(12, o.x, o.y); Musica.bolazo(1); if (o.l) puntos += o.c.c * 20; }
  }
  // Busca a quién pegar: lo más cercano a la vista y, si no hay nadie, el fuerte. Los que van directos al fuerte solo se paran con un muñeco.
  function objetivo(u) {
    let m = null, d = VISTA; for (const o of e.tropas) if (o.l !== u.l && o.vida > 0 && o.nace <= 0 && (!u.c.alFuerte || o.c.muro)) { const q = dist(u, o) - (o.k === 'muneco' ? 14 : 0); if (q < d) { d = q; m = o; } } return m || frente(1 - u.l, u.x);
  }
  // Camino: para cruzar el río hay que pasar por uno de los dos puentes
  function rumbo(u, o) {
    const lado = u.y > RIO ? 1 : -1, otro = o.y > RIO ? 1 : -1, enPuente = Math.abs(u.y - RIO) < 14; if (lado === otro && !enPuente) return o;
    const pu = u.puente ?? (u.puente = Math.abs(u.x - PUENTES[0]) < Math.abs(u.x - PUENTES[1]) ? 0 : 1), x = PUENTES[pu]; if (enPuente) return { x, y: RIO + otro * 20 }; return Math.abs(u.x - x) < 9 ? { x, y: RIO - lado * 14 } : { x, y: RIO + lado * 16 };
  }
  // Las torres no se atraviesan: quien se topa con una la rodea por el lado que le pilla más cerca
  function rodea(u, dt) { for (const l of [0, 1]) { if (e.bandos[l].vida <= 0) continue; const f = centro(l), dx = u.x - f.x, dy = u.y - f.y, d = Math.hypot(dx, dy); if (d >= 15) continue; const s = Math.abs(dx) > .5 ? Math.sign(dx) : u.l ? -1 : 1, q = Math.min(1, dt * 10); u.x += ((d > .1 ? dx / d : s) * (15 - d) + s * 5) * q; u.y += (d > .1 ? dy / d : 0) * (15 - d) * q; } }
  // Estructuras: el remonte suelta esquiadores, el cañón dispara y enfría, la máquina da chocolate y la caseta pone a la gente en cola
  function pasoCasa(u, dt) {
    const c = u.c; u.reloj = (u.reloj || 0) - dt; u.pega = Math.max(0, (u.pega || 0) - dt); u.hizo = Math.max(0, u.hizo - dt);
    if (c.guarda) return pasoIglu(u, dt);
    if (c.baja && u.reloj <= 0) { u.reloj = c.baja.cada; u.hizo = .5; sueltaEsquis(u, c.baja.n); }
    if (c.da && u.reloj <= 0) { u.reloj = c.da.cada; u.hizo = .7; const b = e.bandos[u.l]; b.choco = Math.min(CHOCO.tope, b.choco + 1); if (!u.l) { letrero('+1 taza', u.x, u.y - 16); Musica.salud(); } }
    if (c.dispara) { const o = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && dist(o, u) < c.dispara.alcance).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (o) { u.cara = o; if (u.reloj <= 0) { u.reloj = c.dispara.cada; u.pega = .2; e.bolas.push({ x: u.x, y: u.y - 8, a: o, n: c.dispara.dano, l: u.l, frio: c.dispara.frio }); Musica.tirito(); } } }
    if (c.cola && u.reloj <= 0) { const v = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && !u.vistos.has(o.id) && dist(o, u) < c.cola.radio).slice(0, c.cola.caben); if (v.length) { u.reloj = c.cola.cada; u.hizo = .6; for (const o of v) { u.vistos.add(o.id); o.dormido = Math.max(o.dormido, c.cola.espera); o.encola = c.cola.espera; o.carrera = 0; } letrero('¡A la cola!', u.x, u.y - 16); Musica.campana(); } }
  }
  // Iglú: los nuestros que pasan al lado se meten y se curan; si se acerca un rival, o si el iglú cae, salen de golpe y animados
  function pasoIglu(u, dt) {
    if (espejo()) return; const c = u.c.guarda, viene = e.tropas.some(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && dist(o, u) < c.vista); for (const o of u.dentro) o.vida = Math.min(o.c.vida, o.vida + o.c.vida * c.cura * dt);
    if (viene) return salen(u, true); if (u.dentro.length >= c.caben) return; const o = e.tropas.find(o => o.l === u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && o.dormido <= 0 && o.iglu !== u.id && dist(o, u) < c.entra); if (o) { o.iglu = u.id; o.escondido = true; o.carrera = 0; u.dentro.push(o); e.tropas = e.tropas.filter(q => q !== o); nieva(5, u.x, u.y); Musica.tic(); }
  }
  function salen(u, grita) { if (!u.dentro.length) return; u.dentro.forEach((o, i) => { o.escondido = false; o.x = u.x + (u.dentro.length > 1 ? i * 16 - 8 : 0); o.y = u.y + (u.l ? 12 : -12); o.animo = Math.max(o.animo, u.c.guarda.animo); o.puente = undefined; if (o.vida > 0) e.tropas.push(o); }); u.dentro = []; u.hizo = .6; nieva(12, u.x, u.y); if (grita) letrero('¡Sorpresa!', u.x, u.y - 16); Musica.salud(); }
  const sueltaEsquis = (u, n) => { if (!espejo()) for (let i = 0; i < n; i++) saca(u.l, u.c.baja.k, u.x + (i - (n - 1) / 2) * 13, u.y + (u.l ? 9 : -9)); };
  function pasoTropas(dt) {
    const freno = e.efectos.filter(f => f.k === 'camarero' && f.t > .4), loros = e.tropas.filter(o => o.c.charla && o.nace <= 0 && o.vida > 0 && o.dormido <= 0);
    for (const u of [...e.tropas]) {
      u.golpe = Math.max(0, u.golpe - dt); if (u.nace > 0) { u.nace -= dt; if (u.nace <= 0) { nieva(8, u.x, u.y); Musica.aterriza(); if (u.k === 'alberto') letrero('¡Ya estoy!', u.x, u.y - 24); } continue; }
      if (u.c.muro) { u.vida -= u.c.vida / u.c.dura * dt; if (espejo()) u.vida = Math.max(1, u.vida); if (u.c.casa && u.vida > 0) pasoCasa(u, dt); continue; } u.frio = Math.max(0, u.frio - dt); u.encola = Math.max(0, u.encola - dt); if (u.kilos && (u.digiere -= dt) <= 0) u.kilos = 0; u.lento = freno.some(f => dist(f, u) < CARTAS.camarero.radio); if (u.dormido > 0) { u.dormido -= dt; continue; } u.aburrido = loros.some(o => o.l !== u.l && dist(o, u) < o.c.charla.radio); u.animo = Math.max(0, u.animo - dt);
      const k = (u.lento ? CARTAS.camarero.frena : 1) * (u.aburrido ? CARTAS.charlas.charla.frena : 1) * (u.animo > 0 ? CARTAS.tiopaco.carajillos.prisa : 1) * (u.frio > 0 ? CARTAS.canon.dispara.frena : 1) * engorda(u); u.cd -= dt * k; u.esp -= dt;
      if (u.c.ronca && u.esp <= 0) { const v = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && dist(o, u) < u.c.ronca.radio); if (v.length) { u.esp = u.c.ronca.cada; u.hizo = .7; for (const o of v) o.dormido = u.c.ronca.duerme; e.efectos.push({ k: 'ronca', x: u.x, y: u.y, t: 0 }); Musica.ronquido(.5, 95); } }
      if (u.c.sonrie && u.esp <= 0) { const o = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && dist(o, u) < u.c.sonrie.radio).sort((a, b) => b.vida - a.vida)[0]; if (o) { u.esp = u.c.sonrie.cada; u.hizo = .7; o.dormido = u.c.sonrie.dura; o.prendado = u.c.sonrie.dura; e.efectos.push({ k: 'guiño', x: u.x, y: u.y, a: o, t: 0 }); Musica.sonrisa(); } }
      // Obelix: sirve a todos los de enfrente que tenga cerca, y todos repiten
      if (u.c.guiso && u.esp <= 0) { const G = u.c.guiso, v = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && dist(o, u) < G.radio); if (v.length) { u.esp = G.cada; u.hizo = .7; for (const o of v) { o.kilos = Math.min(G.tope, o.kilos + 1); o.digiere = G.dura; } const o = v[0]; letrero(['', '¡Ñam!', '¡Repito!', '¡Qué rico!'][o.kilos], o.x, o.y - 24); e.efectos.push({ k: 'guiso', x: u.x, y: u.y, l: u.l, a: v, t: 0 }); Musica.rico(); } }
      // Tío Paco: el primer carajillo lo comparte en cuanto tiene compañía; el segundo se lo toma él cuando está tocado
      if (u.vasos === 2) { const v = e.tropas.filter(o => o.l === u.l && o !== u && o.nace <= 0 && o.vida > 0 && !o.c.muro && dist(o, u) < u.c.carajillos.radio); if (v.length) { u.vasos = 1; for (const o of [u, ...v]) o.animo = u.c.carajillos.dura; e.efectos.push({ k: 'salud', x: u.x, y: u.y, t: 0 }); letrero('¡Salud!', u.x, u.y - 24); Musica.salud(); } }
      if (u.vasos && u.vida < u.c.vida * u.c.carajillos.bajo) { u.vasos--; u.vida = Math.min(u.c.vida, u.vida + u.c.vida * u.c.carajillos.cura); u.animo = u.c.carajillos.dura; letrero('¡Otro!', u.x, u.y - 24); Musica.salud(); }
      if (u.c.charla && u.cd <= 0) { u.cd = u.c.cada; const v = e.tropas.filter(o => o.l !== u.l && o.nace <= 0 && o.vida > 0 && dist(o, u) < u.c.charla.radio); for (const o of v) { duele(o, u.c.dano, u.l); o.golpe = 0; } const f = frente(1 - u.l, u.x), pegado = dist(u, f) < u.c.charla.radio; if (pegado) { duele(f, u.c.dano * 2.4, u.l); if (estado !== 'juego') return; } u.habla = v.length || pegado; if (u.habla && (u.voz = !u.voz)) Musica.bla(); }
      if (o_prendado(u)) u.prendado -= dt; u.hizo = Math.max(0, u.hizo - dt);
      if (u.dados) for (const o of e.tropas) if (o.l !== u.l && o.nace <= 0 && o.vida > 0 && !o.c.muro && !u.dados.has(o.id) && dist(o, u) < 12) { u.dados.add(o.id); duele(o, u.c.arrolla, u.l); o.dormido = Math.max(o.dormido, .7); o.y += (u.l ? 1 : -1) * 6; Musica.bolazo(0); }
      const o = objetivo(u), radio = o.fuerte !== undefined ? 6 : o.c.muro ? 10 : 6;
      const em = u.c.embiste; if (em) { if (o.fuerte !== undefined) u.carrera = 0; else if (!u.carrera && u.esp <= 0 && dist(u, o) < em.vista && dist(u, o) > 16) { u.carrera = 1; Musica.picado(); } }
      // al fuerte hay que pegarle desde dentro de su círculo: los que tiran de lejos también se arriesgan
      if (o.fuerte !== undefined && u.c.alc > 30 ? dist(u, centro(o.fuerte)) <= FUERTE.alcance - 5 : dist(u, o) <= u.c.alc + radio) { u.anda = 0; u.cara = o; if (u.c.charla) { /* habla por su cuenta, arriba */ } else if (u.carrera) { u.carrera = 0; u.esp = em.cada; u.cd = u.c.cada; u.pega = .25; duele(o, u.c.dano * em.dano, u.l); if (!o.c.muro) { o.y += (u.l ? 1 : -1) * 12; o.dormido = Math.max(o.dormido, .6); } nieva(12, o.x, o.y); Musica.bolazo(2); }
        else if (u.c.atraviesa && u.cd <= 0) { u.cd = u.c.cada; u.pega = .25; const d = dist(u, o) || 1; e.bolas.push({ palo: 1, x: u.x, y: u.y - 4, vx: (o.x - u.x) / d * 120, vy: (o.y - u.y + 4) / d * 120, queda: u.c.atraviesa, dados: new Set(), n: u.c.dano * rodada(u), l: u.l }); Musica.picado(); }
        else if (!u.c.atraviesa && u.cd <= 0) { u.cd = u.c.cada; u.pega = .18; if (u.c.alc > 30) { e.bolas.push({ x: u.x, y: u.y - 6, a: o, n: u.c.dano, l: u.l }); Musica.tirito(); } else { duele(o, u.c.dano, u.l); if (u.c.salpica && estado === 'juego') { for (const q of e.tropas) if (q !== o && q.l !== u.l && q.nace <= 0 && q.vida > 0 && dist(q, o) < u.c.salpica) duele(q, u.c.dano, u.l); nieva(14, o.x, o.y, '#e8883a'); } nieva(4, (u.x + o.x) / 2, (u.y + o.y) / 2); Musica.bolazo(u.c.dano > 100 ? 1 : 0); if (estado !== 'juego') return; } } }
      else { const r = rumbo(u, o), d = Math.hypot(r.x - u.x, r.y - u.y) || 1, v = u.c.vel * k * (u.carrera ? em.corre : 1); u.x += (r.x - u.x) / d * v * dt; u.y += (r.y - u.y) / d * v * dt; u.anda += dt * v / 8; if (u.c.kms) u.km = Math.min(u.c.kms.tope, u.km + v * dt / u.c.kms.cada); if (Math.abs(u.y - RIO) > 24) u.puente = undefined; } u.pega = Math.max(0, (u.pega || 0) - dt);
    }
    // que no se amontonen
    for (let i = 0; i < e.tropas.length; i++) for (let j = i + 1; j < e.tropas.length; j++) { const a = e.tropas[i], b = e.tropas[j]; if (a.nace > 0 || b.nace > 0) continue; const m = 9, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .1; if (d < m) { const f = (m - d) * .5 * Math.min(1, dt * 10), ux = d < .2 ? 1 : dx / d, uy = dy / d; if (!a.c.muro) { a.x -= ux * f; a.y -= uy * f; } if (!b.c.muro) { b.x += ux * f; b.y += uy * f; } } }
    for (const u of e.tropas) { u.x = Math.max(8, Math.min(192, u.x)); u.y = Math.max(16, Math.min(284, u.y)); if (!u.c.muro && u.nace <= 0) rodea(u, dt); } for (const u of [...e.tropas]) if (u.vida <= 0) { if (u.c.baja) sueltaEsquis(u, u.c.baja.alCaer); if (u.c.guarda) salen(u); } e.tropas = e.tropas.filter(u => u.vida > 0);
  }
  // Con una carta elegida (tocada, sin arrastrar) se enseña su zona en el centro de nuestra mitad. Una vez en el campo, las zonas no se ven
  const previa = () => { if (estado !== 'juego' || !e || e.elegida < 0 || (e.dedo && (e.dedo.mov > 7 || !e.dedo.deMano))) return null; const k = e.bandos[0].cola[e.elegida], c = CARTAS[k]; return { k, c, x: 100, y: 200, da: e.bandos[0].choco >= c.c, radio: radioDe(c) }; };
  const radioDe = c => c.radio || (c.charla || c.carajillos || c.ronca || c.cola || c.guiso || {}).radio || (c.guarda ? c.guarda.vista : c.dispara ? c.dispara.alcance : c.alc > 30 ? c.alc : 12);   // lo que se enseña al colocar la carta
  const o_prendado = u => u.prendado > 0;
  function pasoResto(dt) {
    for (const b of e.bolas) if (b.palo) { // bastón: sigue recto y da una vez a cada uno que pilla
      const q = Math.hypot(b.vx, b.vy) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if ((b.queda -= q) <= 0) b.fin = 1; for (const o of e.tropas) if (o.l !== b.l && o.nace <= 0 && o.vida > 0 && !b.dados.has(o.id) && dist(o, b) < 10) { b.dados.add(o.id); duele(o, b.n, b.l); Musica.bolazo(0); }
      const f = frente(1 - b.l, b.x); if (!b.dados.has('f') && dist(f, b) < 13) { b.dados.add('f'); b.fin = 1; duele(f, b.n, b.l); if (estado !== 'juego') return; }
    }
    for (const b of e.bolas) { if (b.palo) continue; const o = b.a; if (o.fuerte === undefined && (o.vida <= 0 || o.escondido)) { b.fin = 1; continue; } const d = Math.hypot(o.x - b.x, o.y - b.y), v = 140 * dt; if (d <= v + 3) { b.fin = 1; duele(o, b.n, b.l); if (b.frio && o.fuerte === undefined) o.frio = b.frio; nieva(4, o.x, o.y); Musica.bolazo(0); if (estado !== 'juego') return; } else { b.x += (o.x - b.x) / d * v; b.y += (o.y - b.y) / d * v; } } e.bolas = e.bolas.filter(b => !b.fin);
    // cada fuerte se defiende a bolazos
    e.bandos.forEach((b, l) => { b.golpe = Math.max(0, b.golpe - dt); b.alerta = Math.max(0, (b.alerta || 0) - dt); if ((b.tiro -= dt) > 0) return; const f = centro(l), o = e.tropas.filter(o => o.l !== l && o.nace <= 0 && dist(o, f) < FUERTE.alcance).sort((a, c) => dist(a, f) - dist(c, f))[0]; if (o) { b.tiro = FUERTE.cada; b.alerta = 1.1; e.bolas.push({ x: f.x, y: f.y, a: o, n: FUERTE.dano, l }); Musica.tirito(); } });
    for (const f of e.efectos) {
      f.t += dt; const c = CARTAS[f.k]; if (f.k === 'alud' && !f.ya && f.t > .75) { f.ya = 1; e.temblor = .3; Musica.retumba(.5); Musica.bolazo(2); nieva(36, f.x, f.y); for (const o of e.tropas) if (o.l !== f.l && o.nace <= 0 && dist(o, f) < c.radio + 5) { duele(o, c.dano, f.l); o.dormido = Math.max(o.dormido, .5); } const o = frente(1 - f.l, f.x); if (dist(o, f) < c.radio) { duele(o, c.dano * c.alFuerte, f.l); if (estado !== 'juego') return; } }
      if (f.k === 'camarero') { f.y += Math.sin(f.t * 1.7) * 5 * dt; f.x += Math.cos(f.t * 1.3) * 7 * dt; if (!f.dijo && f.t > .4) { f.dijo = 1; Musica.rico(); } }
      if (f.k === 'botas' && f.t > .55) { if (!f.ya) { f.ya = 1; f.tic = 0; nieva(10, f.x, f.y, '#9ccf4a'); Musica.bolazo(1); letrero('¡Puaj!', f.x, f.y - 20); }
        if ((f.tic -= dt) <= 0) { f.tic = .4; let da = false; for (const o of e.tropas) if (o.l !== f.l && o.nace <= 0 && o.vida > 0 && dist(o, f) < c.radio) { da = true; o.malo = .5; duele(o, c.veneno * .4, f.l); o.golpe = 0; } const o = frente(1 - f.l, f.x); if (dist(o, f) < c.radio) { duele(o, c.veneno * .4 * c.alFuerte, f.l); if (estado !== 'juego') return; } if (da) Musica.veneno(); } }
      f.fin = f.t > (f.k === 'camarero' || f.k === 'botas' ? c.dura : f.k === 'alud' ? 1.5 : .8);
    } e.efectos = e.efectos.filter(f => !f.fin);
  }

  // ---------- Rival automático (vale para los dos bandos: así se prueban las cartas) ----------
  function piensa(l, listo) {
    const b = e.bandos[l], m = mano(l), puede = k => m.includes(k) && b.choco >= CARTAS[k].c, pon = (k, x, y) => juega(l, b.cola.indexOf(k), x + Math.random() * 10 - 5, y), mi = l ? 1 : -1, casa = l ? 0 : 300, a = v => casa + mi * v;   // a(v): v unidades por delante de mi fuerte
    const suyas = e.tropas.filter(o => o.l !== l && o.nace <= 0), dentro = suyas.filter(o => l ? o.y < RIO + 14 : o.y > RIO - 14), caros = m.filter(k => b.choco >= CARTAS[k].c);
    if (!caros.length) return; const tropa = caros.filter(k => !CARTAS[k].hechizo && !CARTAS[k].muro);
    if (Math.random() > listo) { if (b.choco < 4 + Math.random() * 5) return; const k = alAzar(tropa.length ? tropa : caros), o = suyas[0]; if (CARTAS[k].hechizo && !o) return; return CARTAS[k].hechizo ? pon(k, o.x, o.y) : pon(k, alAzar(PUENTES), a(50 + Math.random() * 80)); }
    // defensa
    const cerca = dentro.sort((p, q) => l ? p.y - q.y : q.y - p.y)[0]; if (cerca) {
      const grupo = suyas.filter(o => dist(o, cerca) < 38), vida = grupo.reduce((s, o) => s + o.vida, 0); if (grupo.length >= 3 || (grupo.length === 2 && vida < 700)) { const x = grupo.reduce((s, o) => s + o.x, 0) / grupo.length, y = grupo.reduce((s, o) => s + o.y, 0) / grupo.length; if (puede('alud')) return pon('alud', x, y + mi * -4); if (puede('camarero')) return pon('camarero', x, y); }
      const hay = k => e.tropas.some(o => o.k === k && o.l === l), sx = Math.max(50, Math.min(150, cerca.x));
      if (puede('forfait') && !hay('forfait') && !cerca.c.muro && (grupo.length > 1 || cerca.vida > 500)) return pon('forfait', sx, l ? Math.min(RIO - 20, cerca.y - 26) : Math.max(RIO + 20, cerca.y + 26)); if (puede('canon') && !hay('canon') && vida > 350) return pon('canon', (sx + 100) / 2, a(66));
      if (puede('botas') && (grupo.length > 1 || cerca.vida > 650)) return pon('botas', cerca.x, cerca.y - mi * 8);
      const mias = e.tropas.filter(o => o.l === l && dist(o, cerca) < 60 && !o.c.muro), fuerza = mias.reduce((s, o) => s + o.c.c, 0); if (fuerza >= cerca.c.c + 1) { if (b.choco < 7) return; } else {
        if (cerca.c.alFuerte && puede('muneco')) return pon('muneco', 100, a(68)); const orden = cerca.vida > 600 ? ['alberto', 'obelix', 'borja', 'tarugo', 'charlas', 'manza', 'david', 'carla', 'cayetana', 'tiopaco', 'pelayo', 'sergio'] : cerca.c.alc > 30 ? ['tarugo', 'manza', 'borja', 'fran', 'tristan', 'tiopaco', 'obelix', 'alberto', 'sergio', 'pelayo', 'charlas', 'carla'] : ['tarugo', 'david', 'obelix', 'cayetana', 'charlas', 'carla', 'sergio', 'pelayo', 'tiopaco', 'manza', 'borja', 'alberto'];
        const k = orden.find(puede); if (k) { const y = l ? Math.min(RIO - 18, Math.max(40, cerca.y - 24)) : Math.max(RIO + 18, Math.min(260, cerca.y + 24)); return pon(k, cerca.x, y); } }
    }
    const tiene = k => e.tropas.some(o => o.k === k && o.l === l); if (!cerca && puede('choco') && !tiene('choco') && e.tiempo > 45) return pon('choco', 100, a(64)); if (!cerca && puede('remonte') && !tiene('remonte') && b.choco >= 6) return pon('remonte', alAzar(PUENTES), a(80)); if (!cerca && puede('iglu') && !tiene('iglu') && suyas.length && b.choco >= 6) return pon('iglu', suyas[0].x < 100 ? PUENTES[0] : PUENTES[1], a(76)); if (!cerca && b.choco >= 9 && puede('canon') && !tiene('canon')) return pon('canon', 100, a(84));
    // ataque: acompaña al que va delante o empieza un empujón cuando sobra chocolate
    const mias = e.tropas.filter(o => o.l === l && !o.c.muro), gordo = mias.find(o => o.c.vida > 800); if (gordo) { const k = ['tiopaco', 'obelix', 'carla', 'david', 'cayetana', 'charlas', 'alberto', 'tarugo', 'manza', 'borja'].find(puede); if (k && b.choco >= CARTAS[k].c + 1) return pon(k, gordo.x, a(Math.max(30, Math.min(130, Math.abs(gordo.y - casa) - 22)))); }
    if (b.choco < (mias.length ? 6 : 7.5)) return; const carga = PUENTES.map(x => suyas.filter(o => Math.abs(o.x - x) < 50).length), x = PUENTES[carga[0] === carga[1] ? Math.floor(Math.random() * 2) : carga[0] < carga[1] ? 0 : 1];
    const k = ['sergio', 'pelayo', 'fran', 'tristan', 'alberto', 'charlas', 'tiopaco', 'obelix', 'tarugo', 'david', 'cayetana', 'carla', 'manza', 'borja'].filter(puede); if (k.length) return pon(Math.random() < .6 ? k[0] : alAzar(k), x, CARTAS[k[0]].vida > 800 ? a(48) : a(110));
  }

  // ---------- Reglas ----------
  function paso(dt) {
    tEstado += dt; if (estado === 'mazo' || (estado === 'juego' && e.duo && !pasoDuo(dt))) return; e.temblor = Math.max(0, e.temblor - dt); for (const p of e.trozos) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.t -= dt; } e.trozos = e.trozos.filter(p => p.t > 0); for (const x of e.textos) x.t += dt; e.textos = e.textos.filter(x => x.t < 1); if (e.frase && (e.frase.t -= dt) <= 0) e.frase = null;
    if (estado !== 'juego') { for (const f of e.efectos) f.t += dt; if (tEstado < 1.6 && Math.random() < .2) { const l = estado === 'victoria' ? 1 : 0; nieva(10, 70 + Math.random() * 60, l ? 20 : 280); Musica.bolazo(1); } return; }
    e.cartel = Math.max(0, e.cartel - dt); e.tiempo -= dt; const rapido = e.tiempo < FINAL ? 2 : 1, s = LISTO(e.duo ? 3 : ronda);
    if (rapido === 2 && !e.prisa) { e.prisa = true; e.cartel2 = 2.4; Musica.modo('bolasprisa'); Musica.premio(); }
    e.bandos.forEach((b, l) => { b.choco = Math.min(CHOCO.tope, b.choco + dt / CHOCO.cada * rapido * (l && e.rival !== 'igual' && !e.duo ? s.choco : 1)); }); if (e.cartel2) e.cartel2 = Math.max(0, e.cartel2 - dt);
    if (e.rival && (e.piensa -= dt) <= 0) { e.piensa = s.piensa * (.7 + Math.random() * .6); piensa(1, s.acierta); if (estado !== 'juego') return; }
    pasoTropas(dt); if (estado !== 'juego') return; pasoResto(dt); if (estado !== 'juego') return;
    if ((e.prox -= dt) < 0) { e.prox = 13 + Math.random() * 9; if (!e.frase) di(alAzar(['borja', 'cayetana', 'pelayo', 'tristan']), alAzar(PIJOS)); }
    if (e.tiempo <= 0 && espejo()) e.tiempo = 0; else if (e.tiempo <= 0) { const [a, b] = e.bandos.map(b => Math.ceil(b.vida)); if (a !== b) return acaba(a > b); if (!e.prorroga) { e.prorroga = true; e.tiempo = PRORROGA; e.cartel3 = 2.4; Musica.alarma(); } else if (e.duo) acabaDuo(2); else acaba(false); } if (e.cartel3) e.cartel3 = Math.max(0, e.cartel3 - dt);
  }
  function acaba(gana) {
    if (estado !== 'juego') return; if (e.duo) return acabaDuo(gana ? 1 : 0); estado = gana ? 'victoria' : 'derrota'; tEstado = 0; e.dedo = null; e.elegida = -1; e.bolas = []; const vida = Math.round(100 * e.bandos[0].vida / FUERTE.vida); e.temblor = .6;
    if (gana) { const derribo = e.bandos[1].vida <= 0; e.medallas = [true, vida >= MEDALLAS.fuerte, derribo]; puntos += vida * 10 + (derribo ? Math.round(Math.max(0, e.tiempo)) * 10 : 0) + e.medallas.filter(Boolean).length * MEDALLAS.puntos; if (escena !== ESCENAS.guia) { anotaMedallas('bolas.medallas', ronda, e.medallas); guarda('bolas.ayuda', 1); } ayuda = false; e.pulla = alAzar(AL_GANAR); Musica.estrella(); Musica.victoria(); }
    else { e.pulla = alAzar(AL_PERDER); Musica.derrota(); }
    e.vida = vida; Musica.modo(calma()); e.nuevo = puntos > record && escena !== ESCENAS.guia; if (e.nuevo) { record = puntos; guarda('bolas.record', record); }
  }

  // ---------- Controles: arrastrar la carta al campo, o tocarla y luego tocar el sitio ----------
  // Pone una carta nuestra. En un duelo, si no manda este móvil, sale aquí al momento y se avisa al que manda, que la confirma
  function pone(i, x, y) {
    const k = e.bandos[0].cola[i], d = e.duo; if (d && DUELO.espera()) return false; const n0 = e.tropas.length + e.efectos.length; if (!juega(0, i, x, y)) return false; if (!d) return true; if (d.manda) { d.foto = 0; return true; }
    const o = CARTAS[k].hechizo ? e.efectos[e.efectos.length - 1] : e.tropas[e.tropas.length - 1]; o.n = ++d.mias; o.id = -o.n; o.prov = true; const c = { n: o.n, k: DUO.indexOf(k), x: dec(o.x), y: dec(o.y) }; d.pend.push({ ...c, t: 0 }); DUELO.manda('carta', { p: d.n, ...c }); return true;
  }
  const enCampo = (x, y) => x >= L.c.x && x <= L.c.x + L.c.w && y >= L.c.y && y <= L.c.y + L.c.h, alza = 20;      // la carta se ve por encima del dedo
  function pulsa(x, y, id) { if (estado !== 'juego' || e.dedo) return; const i = L.m.findIndex(m => x >= m.x - 2 && x <= m.x + m.w + 2 && y >= m.y - 4 && y <= m.y + m.h + 4); if (i < 0 && e.elegida < 0) return; e.dedo = { id, x, y, x0: x, y0: y, i: i < 0 ? e.elegida : i, deMano: i >= 0, mov: 0 }; if (i >= 0) Musica.tic(); }
  function mueve(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; d.x = x; d.y = y; d.mov = Math.max(d.mov, Math.hypot(x - d.x0, y - d.y0)); }
  function suelta(x, y, id) {
    const d = e && e.dedo; if (!d || d.id !== id) return; e.dedo = null; if (estado !== 'juego') return; if (d.deMano && d.mov < 8) { e.elegida = e.elegida === d.i ? -1 : d.i; return; } const yy = d.deMano ? y - alza : y; if (!enCampo(x, Math.min(yy, y)) || (d.deMano && yy > L.c.y + L.c.h)) return;
    const k = e.bandos[0].cola[d.i]; if (pone(d.i, aX(x), aY(yy))) e.elegida = -1; else if (!(e.duo && DUELO.espera())) { Musica.falla(); letrero(`Faltan ${Math.ceil(CARTAS[k].c - e.bandos[0].choco)}`, aX(x), aY(yy), '#c01f3a'); }
  }
  function tecla() { const m = mano(0), i = m.findIndex(k => !CARTAS[k].hechizo && CARTAS[k].c <= e.bandos[0].choco); if (i >= 0) pone(i, alAzar(PUENTES), 200); }

  // ---------- Dibujos: muñequitos de 26 x 30, vistos de frente ----------
  const TIPO = {
    manza: { piel: '#e0ab88', pelo: '#4a4648', barba: '#a9a4a2', ropa: '#2a2833', ropa2: '#454254', pierna: '#39405f' }, alberto: { piel: '#cf9970', pelo: '#17141a', barba: '#2e2428', ropa: '#f2eee4', ropa2: '#7d8fb0', pierna: '#2f3550', alto: 1 },
    sergio: { piel: '#d59c75', pelo: '#5a5556', barba: '#2f2628', ropa: '#f1e6cc', ropa2: '#7a4aa0', pierna: '#3a4a78', ancho: 3 }, fran: { piel: '#e6b18c', pelo: '#3a261c', barba: '#5c4032', ropa: '#d8353b', ropa2: '#ffc23d', pierna: '#23305c', esquis: '#2f86c9' },
    david: { piel: '#dda680', pelo: '#211b1e', barba: '#6b5244', ropa: '#6e4427', ropa2: '#ecdfc2', pierna: '#39507f' }, borja: { piel: '#f0bf9c', pelo: '#e3b552', ropa: '#f4a9c4', ropa2: '#8fc4f0', pierna: '#e8dcc0' },
    cayetana: { piel: '#f3c6a6', pelo: '#f0cf72', ropa: '#fbf7f2', ropa2: '#d9c9b8', pierna: '#2b2438' }, pelayo: { piel: '#eab391', pelo: '#6e3f22', ropa: '#2f6b4a', ropa2: '#4f9468', pierna: '#c9a878', ancho: 3 }, tristan: { piel: '#e2a884', pelo: '#8a5a2c', ropa: '#ffffff', ropa2: '#d9a520', pierna: '#f1eef8', esquis: '#ffc23d' },
    carla: { piel: '#f0c4a4', pelo: '#f0c34e', ropa: '#23202e', ropa2: '#5a566b', pierna: '#23202e', esquis: '#ff5f6e' }, tarugo: { piel: '#d89a70', pelo: '#2a1a14', barba: '#3a2418', ropa: '#e58a1f', ropa2: '#ffc23d', pierna: '#39405f', ancho: 5, bajo: 5 },
    obelix: { piel: '#eab391', pelo: '#3a2c28', barba: '#a07a66', ropa: '#24212e', ropa2: '#4a4658', pierna: '#2c2a38', ancho: 5, bajo: 2 }, tiopaco: { piel: '#e6a083', pelo: '#b9b3ad', ropa: '#5a7a4a', ropa2: '#7d9f68', pierna: '#4a4250' }, ella: { piel: '#f0bf9c', pelo: '#b0402c', ropa: '#2fb5a5', ropa2: '#7de3d5', pierna: '#4a3a78' }, el: { piel: '#dba27c', pelo: '#4a3220', ropa: '#e0b040', ropa2: '#ffe08a', pierna: '#39507f' }
  };
  function mini(q, paso) {
    const p = TIPO[q], a = p.ancho || 0, al = p.alto || 0;
    return recorta(lienzo(28, 32, r => {
      const y = paso === 1 ? 0 : 1, ba = p.bajo || 0, hy = 3 - al + y + ba, by = 15 + y + ba; if (ba) { r(9, 29, 4, paso === 2 ? 2 : 3, p.pierna); r(15, 29, 4, paso === 0 ? 2 : 3, p.pierna); } if (p.esquis) { r(6, 27, 3, 5, p.esquis); r(19, 27, 3, 5, p.esquis); }
      r(10 - (a >> 1), 24, 3, paso === 2 ? 4 : 6, p.pierna); r(15 + (a >> 1), 24, 3, paso === 0 ? 4 : 6, p.pierna); r(9 - a, by, 10 + a * 2, 10, p.ropa); r(6 - a, by + 1, 3, paso === 3 ? 4 : 7, p.ropa); r(19 + a, by + (paso === 3 ? -3 : 1), 3, 7, p.ropa); r(6 - a, by + 7, 3, 2, p.piel); r(19 + a, by + (paso === 3 ? -5 : 7), 3, 2, p.piel);
      r(8, hy + 2, 12, 11, p.piel); r(9, hy + 1, 10, 1, p.piel); r(7, hy + 6, 1, 3, p.piel); r(20, hy + 6, 1, 3, p.piel); r(8, hy, 12, 3, p.pelo); r(10, hy + 6, 2, 3, TINTA); r(16, hy + 6, 2, 3, TINTA); r(10, hy + 6, 1, 1, '#fff'); r(16, hy + 6, 1, 1, '#fff'); r(9, hy + 4, 4, 1, p.pelo); r(15, hy + 4, 4, 1, p.pelo);
      if (p.barba) { r(8, hy + 9, 1, 3, p.barba); r(19, hy + 9, 1, 3, p.barba); r(9, hy + 11, 10, 2, p.barba); r(12, hy + 10, 4, 1, '#fff'); } else r(12, hy + 10, 4, 1, '#a8504a');
      if (q === 'manza') { r(7, hy - 2, 14, 2, '#17151d'); r(5, hy + 3, 3, 6, '#17151d'); r(20, hy + 3, 3, 6, '#17151d'); r(6, hy + 4, 1, 3, '#5a576d'); r(12, by, 4, 3, p.ropa2); }
      if (q === 'alberto') { r(8, hy - 3, 11, 4, p.pelo); r(10, hy - 4, 8, 1, p.pelo); r(11, hy - 3, 5, 1, '#454052'); for (let i = 0; i < 4; i++) r(10 + i * 2, by + 3 + (i % 2) * 3, 1, 2, p.ropa2); r(12, by, 4, 2, p.ropa2); }
      if (q === 'sergio') { r(9, hy, 10, 1, '#8b8585'); r(10, by, 8, 2, p.ropa2); }
      if (q === 'fran') { r(8, hy, 8, 5, p.pelo); r(9, by - 1, 10, 3, '#2f86c9'); r(16, by + 2, 3, 4, '#2f86c9'); r(9, by + 5, 10, 1, p.ropa2); r(9, by + 7, 10, 1, '#fff'); }
      if (q === 'david') { r(9, hy + 5, 5, 4, '#1d2140'); r(15, hy + 5, 5, 4, '#1d2140'); r(9, hy + 5, 11, 1, '#ffcf5a'); r(10, hy + 6, 2, 1, '#9fe0ff'); r(16, hy + 6, 2, 1, '#9fe0ff'); r(9, by - 1, 10, 2, p.ropa2); r(13, by, 2, 8, '#fff8ea'); }
      if (q === 'borja') { r(8, hy - 1, 12, 2, p.pelo); r(18, hy, 2, 4, p.pelo); r(10, hy, 6, 1, '#fff0b8'); r(8, by, 12, 3, p.ropa2); r(11, by + 3, 2, 4, p.ropa2); r(15, by + 3, 2, 4, p.ropa2); }
      if (q === 'cayetana') { r(6, hy + 1, 3, 14, p.pelo); r(19, hy + 1, 3, 14, p.pelo); r(8, hy - 1, 12, 3, p.pelo); r(8, hy - 1, 5, 3, '#2b2438'); r(15, hy - 1, 5, 3, '#2b2438'); r(12, hy + 10, 4, 1, '#e2364f'); r(9, by - 1, 10, 2, p.ropa2); r(20, by + 3, 4, 6, '#2b2438'); r(21, by + 4, 2, 4, '#7de3f2'); }
      if (q === 'pelayo') { r(8, hy - 1, 12, 2, p.pelo); r(9, hy, 5, 1, '#a0643a'); r(12, by, 4, 10, '#dfe9ff'); for (let i = 0; i < 3; i++) { r(6, by + 2 + i * 3, 6, 1, p.ropa2); r(16, by + 2 + i * 3, 6, 1, p.ropa2); } }
      if (q === 'carla') { r(7, hy - 1, 14, 5, p.pelo); r(7, hy + 3, 2, 5, p.pelo); r(19, hy + 3, 2, 5, p.pelo); r(10, hy - 1, 6, 1, '#fff0b0'); r(8, hy + 1, 12, 3, '#fff'); r(9, hy + 1, 10, 2, '#ff5f6e'); r(10, hy + 1, 3, 1, '#ffd0a0'); r(9, by, 1, 9, p.ropa2); r(18, by, 1, 9, p.ropa2); r(13, by, 2, 7, p.ropa2); for (let i = 0; i < 4; i++) r(19 + (i % 2), hy + 8 + i * 3, 4 - (i > 2), 3, i % 2 ? '#d9a02c' : p.pelo); r(20, hy + 20, 2, 2, '#ff5f6e'); r(4, by + (paso === 3 ? 1 : 5), 1, 13, '#dfe7f5'); r(3, by + (paso === 3 ? 1 : 5), 3, 3, '#ff5f6e'); r(24, by - (paso === 3 ? 12 : -5), 1, 13, '#dfe7f5'); r(23, by + (paso === 3 ? -4 : 5), 3, 3, '#ff5f6e'); }
      if (q === 'tarugo') { r(8, hy - 2, 12, 4, '#2fa574'); r(8, hy + 2, 12, 1, '#7dffcf'); r(12, hy - 4, 4, 2, '#7dffcf'); r(9, hy + 4, 4, 2, p.pelo); r(15, hy + 4, 4, 2, p.pelo); r(4, by, 20, 2, p.ropa2); r(1, by + 2, 3, 2, p.piel); r(24, by + 2, 3, 2, p.piel); }
      if (q === 'obelix') { r(6, hy - 5, 16, 5, '#2b2836'); r(8, hy - 7, 5, 3, '#2b2836'); r(14, hy - 7, 6, 3, '#2b2836'); r(8, hy - 1, 12, 3, '#575268'); r(8, hy - 5, 4, 1, '#5d586e'); r(15, hy - 5, 4, 1, '#5d586e'); for (const x of [9, 15]) { r(x, hy + 5, 5, 5, TINTA); r(x + 1, hy + 6, 3, 3, '#e8f6ff'); r(x + 2, hy + 7, 1, 2, TINTA); } r(14, hy + 6, 1, 1, TINTA); for (let i = 0; i < 3; i++) { r(10, by + 2 + i * 3, 1, 1, '#fff'); r(16, by + 2 + i * 3, 1, 1, '#fff'); } r(13, by, 1, 10, p.ropa2); r(0, by + 6, 8, 6, '#e2564f'); r(0, by + 5, 8, 1, '#ffb08a'); r(1, by + 4, 6, 1, '#ffd36b'); const c = paso === 3 ? -9 : 0; r(24, by + 1 + c, 1, 8, '#cfd6e6'); r(22, by - 1 + c, 4, 3, '#eef2fb'); }
      if (q === 'tiopaco') { r(6, hy - 2, 16, 3, '#2b2438'); r(8, hy - 3, 11, 1, '#2b2438'); r(13, hy - 4, 2, 1, '#2b2438'); r(13, hy + 7, 3, 2, '#e2564f'); r(9, hy + 9, 10, 2, '#e4dfd8'); r(13, by, 2, 9, '#fff8ea'); for (const [x, d] of [[3, 0], [21, paso === 3 ? -11 : 0]]) { r(x, by + 3 + d, 5, 7, '#dff4ff'); r(x + 1, by + 6 + d, 3, 4, '#6b3f22'); r(x + 1, by + 5 + d, 3, 1, '#e0b080'); r(x + 2, by + 1 + d, 1, 2, '#7de3f2'); } }
      if (q === 'ella') { r(6, hy - 1, 16, 4, p.pelo); r(5, hy + 2, 3, 9, p.pelo); r(20, hy + 2, 3, 9, p.pelo); r(4, hy + 5, 2, 5, p.pelo); r(22, hy + 5, 2, 5, p.pelo); r(7, hy + 10, 1, 2, '#ffc23d'); r(20, hy + 10, 1, 2, '#ffc23d'); r(10, by + 4, 8, 1, p.ropa2); }
      if (q === 'el') { r(8, hy - 1, 12, 3, p.pelo); r(9, hy + 5, 4, 1, TINTA); r(15, hy + 5, 4, 1, TINTA); r(13, hy + 6, 2, 1, TINTA); r(12, by, 4, 3, '#fff'); r(9, by + 5, 10, 1, p.ropa2); }
      if (q === 'ella' || q === 'el') { const ab = (q === 'el') === (paso === 0 || paso === 3); r(12, hy + 9, 4, ab ? 4 : 2, TINTA); if (ab) r(12, hy + 11, 4, 1, '#e2564f'); }
      if (q === 'tristan') { r(8, hy + 2, 12, 2, p.ropa2); r(9, hy + 5, 10, 4, '#2b2438'); r(10, hy + 6, 4, 1, '#ff9ad0'); r(9, by + 4, 10, 1, p.ropa2); r(13, by, 2, 10, p.ropa2); }
    }));
  }
  const MINI = {}; for (const q in TIPO) { MINI[q] = [0, 1, 2, 3].map(i => mini(q, i)); }
  // Los Charlas van siempre juntos: los dos en un mismo muñeco
  MINI.charlas = [0, 1, 2, 3].map(i => { const a = MINI.ella[i], b = MINI.el[i]; return lienzo(a.width + b.width - 9, a.height, (r, g) => { g.drawImage(b, a.width - 9, 0); g.drawImage(a, 0, 0); }); }); delete MINI.ella; delete MINI.el;
  const blanca = c => lienzo(c.width, c.height, (r, g) => { g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; r(0, 0, c.width, c.height, '#ffffff'); }); for (const q in MINI) MINI[q].blanco = blanca(MINI[q][1]);
  const bola = (r, cx, cy, R, c) => { for (let y = -R; y <= R; y++) { const w = Math.round(Math.sqrt(R * R + R - y * y)); r(cx - w, cy + y, w * 2, 1, c); } };
  const MUNECO = [0, 1].map(l => recorta(lienzo(28, 36, r => { bola(r, 14, 26, 9, '#c9d6f2'); bola(r, 13, 25, 8, '#ffffff'); bola(r, 14, 12, 7, '#c9d6f2'); bola(r, 13, 11, 6, '#ffffff'); r(10, 9, 2, 2, TINTA); r(16, 9, 2, 2, TINTA); r(13, 11, 5, 2, '#ff8a3c'); r(8, 17, 12, 3, l ? '#d9a520' : '#e2364f'); r(17, 19, 3, 5, l ? '#d9a520' : '#e2364f'); r(13, 23, 2, 2, TINTA); r(13, 28, 2, 2, TINTA); if (l) { r(8, 0, 12, 5, '#2b2438'); r(6, 4, 16, 2, '#2b2438'); } else { r(8, 1, 12, 4, '#2f86c9'); r(12, -1, 4, 3, '#fff'); r(7, 4, 14, 2, '#fff'); } }))), MUNECO_B = blanca(MUNECO[0]);
  const ALUD = recorta(lienzo(30, 28, r => { bola(r, 9, 17, 8, '#b9c8ee'); bola(r, 20, 18, 8, '#b9c8ee'); bola(r, 15, 9, 8, '#b9c8ee'); bola(r, 9, 16, 7, '#fff'); bola(r, 20, 17, 7, '#fff'); bola(r, 15, 8, 7, '#fff'); r(11, 7, 3, 3, TINTA); r(17, 7, 3, 3, TINTA); r(10, 5, 4, 1, TINTA); r(17, 5, 4, 1, TINTA); r(12, 12, 7, 2, '#e2364f'); }));
  const MOZO = recorta(lienzo(32, 34, r => { r(11, 4, 11, 11, '#e6b18c'); r(11, 2, 11, 4, '#2a2126'); r(13, 9, 2, 2, TINTA); r(18, 9, 2, 2, TINTA); r(12, 12, 9, 2, '#2a2126'); r(9, 15, 15, 12, '#fff'); r(9, 15, 4, 12, '#2a2126'); r(20, 15, 4, 12, '#2a2126'); r(15, 16, 3, 2, '#e2364f'); r(11, 27, 4, 6, '#2a2126'); r(18, 27, 4, 6, '#2a2126'); r(23, 13, 3, 6, '#e6b18c'); r(20, 10, 12, 2, '#cfd6e6'); r(21, 6, 5, 4, '#d9913f'); r(26, 5, 5, 5, '#e0a453'); }));
  const BOTAS = recorta(lienzo(32, 30, r => { for (const [x, y] of [[1, 6], [15, 11]]) { r(x + 1, y, 9, 3, '#2b2440'); r(x + 3, y - 1, 5, 1, '#5a5470'); r(x, y + 2, 10, 9, '#d8432c'); r(x + 1, y + 3, 2, 8, '#ff7a52'); r(x, y + 9, 16, 6, '#d8432c'); r(x + 1, y + 10, 13, 1, '#ff7a52'); r(x, y + 14, 5, 3, '#2b2440'); r(x + 9, y + 14, 8, 3, '#2b2440'); r(x + 4, y + 14, 6, 1, '#2b2440'); for (const [bx, by] of [[4, 4], [4, 7], [8, 10], [11, 12]]) { r(x + bx, y + by, 6, 1, '#e8edf8'); r(x + bx, y + by, 2, 2, '#aeb9d2'); } } for (const [x, y] of [[4, 0], [10, 2], [20, 4], [26, 6], [15, 1]]) { r(x, y, 3, 3, '#9ccf4a'); r(x + 1, y - 1, 2, 1, '#d6f08a'); } }));
  // Estructuras y esquiadores, con el color de cada bando
  const EQ = l => l ? ['#ff5fa8', '#c0288f'] : ['#3fa9f0', '#1f5f9f'];
  const ESTR = {
    remonte: l => lienzo(44, 46, r => { const [a, b] = EQ(l); r(6, 42, 32, 3, '#c9d6f2'); r(10, 26, 24, 16, '#b07040'); r(10, 26, 24, 2, '#d9a066'); r(10, 32, 24, 1, '#7d4a26'); r(10, 37, 24, 1, '#7d4a26'); r(18, 31, 8, 11, '#2a1b4d'); r(8, 22, 28, 4, a); r(8, 25, 28, 1, b); r(10, 20, 24, 2, '#ffffff'); r(20, 6, 4, 15, '#6b7694'); r(21, 6, 1, 15, '#aeb9d2'); r(4, 4, 36, 3, '#4a5472'); r(4, 4, 36, 1, '#8d9abb'); r(18, 1, 8, 4, b); for (const x of [2, 33]) { r(x + 4, 7, 1, 7, '#4a5472'); r(x, 19, 9, 2, '#4a5472'); r(x, 12, 1, 8, '#4a5472'); r(x + 2, 13, 5, 6, a); r(x + 3, 9, 3, 4, '#e6b18c'); r(x + 3, 8, 3, 2, '#ffc23d'); r(x + 1, 21, 7, 1, '#ffc23d'); } }),
    canon: l => lienzo(38, 34, r => { const [a, b] = EQ(l); r(6, 31, 26, 2, '#c9d6f2'); r(9, 27, 4, 5, '#4a5472'); r(25, 27, 4, 5, '#4a5472'); r(12, 23, 14, 5, '#6b7694'); r(16, 18, 6, 6, '#4a5472'); r(7, 5, 23, 15, b); r(7, 5, 23, 12, a); r(7, 6, 23, 2, '#ffffff'); r(26, 3, 5, 19, '#e8edf8'); r(28, 5, 3, 15, '#2a1b4d'); r(29, 9, 1, 7, '#8d9abb'); r(5, 7, 3, 11, '#4a5472'); for (const [x, y] of [[32, 4], [34, 9], [33, 15], [36, 6], [36, 13]]) r(x, y, 2, 2, '#ffffff'); }),
    choco: l => lienzo(36, 44, r => { const [a, b] = EQ(l); r(4, 41, 28, 2, '#c9d6f2'); r(7, 12, 22, 29, '#6b3f22'); r(9, 12, 5, 29, '#8a5430'); r(7, 10, 22, 4, '#e8edf8'); r(9, 7, 18, 4, a); r(9, 9, 18, 2, b); r(15, 3, 6, 4, '#ffc23d'); r(10, 17, 16, 9, '#fff1dc'); r(12, 19, 12, 5, '#7a4322'); r(12, 19, 12, 1, '#c98a52'); r(16, 27, 4, 3, '#ffc23d'); r(11, 32, 12, 9, '#ffffff'); r(23, 34, 3, 5, '#ffffff'); r(24, 35, 1, 3, '#6b3f22'); r(12, 32, 10, 2, '#7a4322'); r(12, 36, 10, 2, a); r(9, 0, 2, 4, '#ffffff'); r(25, 1, 2, 4, '#ffffff'); }),
    forfait: l => lienzo(42, 40, r => { const [a, b] = EQ(l); r(3, 37, 36, 2, '#c9d6f2'); r(7, 13, 24, 25, '#d9a066'); for (let i = 0; i < 3; i++) r(7, 19 + i * 6, 24, 1, '#a8683a'); r(11, 17, 16, 10, '#2a1b4d'); r(12, 18, 14, 9, '#ffe9a8'); r(17, 19, 5, 5, '#e6b18c'); r(17, 18, 5, 2, '#6b3f22'); r(16, 24, 7, 3, b); r(9, 27, 20, 2, '#7d4a26'); for (let i = 0; i < 7; i++) r(5 + i * 4, 10, 4, 5, i % 2 ? '#ffffff' : a); r(4, 8, 30, 3, '#ffffff'); r(13, 1, 13, 7, b); r(14, 2, 11, 5, '#ffffff'); r(16, 3, 7, 1, b); r(16, 5, 5, 1, b); r(33, 27, 2, 11, '#ffc23d'); r(39, 27, 2, 11, '#ffc23d'); r(35, 30, 4, 2, '#e2364f'); })
  };
  ESTR.iglu = l => lienzo(42, 32, r => { const [a, b] = EQ(l); r(1, 29, 40, 2, '#c9d6f2'); r(4, 16, 32, 13, '#ffffff'); r(6, 11, 28, 6, '#ffffff'); r(9, 7, 22, 5, '#ffffff'); r(13, 4, 14, 4, '#ffffff'); r(31, 14, 5, 15, '#dfe8fd'); for (const [x, y, w] of [[13, 7, 14], [8, 12, 25], [5, 18, 31], [4, 24, 32]]) r(x, y, w, 1, '#a9bce6'); for (const [x, y] of [[18, 8], [25, 8], [12, 13], [29, 13], [8, 19], [31, 19], [6, 25], [33, 25]]) r(x, y, 1, 5, '#a9bce6'); r(12, 16, 16, 13, '#c9d6f2'); r(14, 18, 12, 11, '#2a1b4d'); r(16, 16, 8, 2, '#2a1b4d'); r(16, 22, 2, 2, '#ffffff'); r(21, 22, 2, 2, '#ffffff'); r(20, 0, 1, 5, '#7d4a26'); r(21, 0, 8, 4, a); r(21, 3, 8, 1, b); });
  const ESQUI = [0, 1].map(l => [0, 1].map(i => recorta(lienzo(20, 24, r => { const [a, b] = EQ(l); r(1, 21 + i, 8, 2, '#ffc23d'); r(11, 22 - i, 8, 2, '#ffc23d'); r(5, 16, 4, 5 + i, '#3a4a78'); r(11, 16, 4, 6 - i, '#3a4a78'); r(4, 10, 12, 7, a); r(4, 15, 12, 2, b); r(2, 11, 3, 4, a); r(15, 11, 3, 4, a); r(5, 2, 10, 9, '#e6b18c'); r(4, 0, 12, 5, b); r(5, 0, 8, 1, '#ffffff'); r(4, 4, 12, 3, '#2a1b4d'); r(5, 4, 4, 1, '#7dffcf'); r(8, 9, 4, 1, '#a8504a'); }))));
  const estr = {}, blancas = {}; for (const k in ESTR) estr[k] = [0, 1].map(l => recorta(ESTR[k](l))); estr.muneco = MUNECO; estr.esquiador = ESQUI.map(v => v[0]);
  const COSAS = (k, l) => estr[k][l], BLANCAS = (k, l) => (blancas[k + l] = blancas[k + l] || blanca(estr[k][l]));
  const figura = k => MINI[k] ? MINI[k][1] : estr[k] ? estr[k][0] : { alud: ALUD, botas: BOTAS }[k] || MOZO;
  // Los dos fuertes. En el nuestro, la mesa del bar por la que se pelea todo el mundo
  const FUERTES = [0, 1].map(l => recorta(lienzo(48, 48, r => {
    const a = l ? '#fdf6e6' : '#f4f8ff', b = l ? '#e2d3b4' : '#c5d3f2', c = l ? '#c9b488' : '#9fb2de', q = l ? '#ff5fa8' : '#2f86c9';
    r(9, 42, 30, 5, b); r(11, 18, 26, 28, b); r(13, 18, 21, 27, a); for (let f = 0; f < 4; f++) { r(13, 23 + f * 6, 21, 1, c); for (let i = 0; i < 3; i++) r(17 + i * 8 - (f % 2) * 4, 24 + f * 6, 1, 5, c); }
    r(18, 32, 12, 15, l ? '#7a5a2a' : '#4a3a6a'); r(20, 34, 8, 13, '#2a1b4d'); r(26, 40, 1, 2, '#ffc23d');
    if (l) { for (let i = 0; i < 9; i++) r(23 - i * 2 - 1, i * 2, i * 4 + 4, 2, i % 3 === 2 ? '#fff' : q); r(22, 0, 4, 2, '#ffc23d'); r(8, 17, 32, 3, '#ffffff'); r(21, 23, 6, 6, q); r(23, 25, 2, 2, '#ffc23d'); }
    else { r(8, 12, 32, 7, b); r(9, 13, 30, 5, a); for (let i = 0; i < 4; i++) { r(8 + i * 9, 7, 5, 6, b); r(8 + i * 9, 6, 5, 2, '#ffffff'); } r(23, 0, 2, 13, '#5b6480'); r(25, 0, 11, 6, q); r(28, 1, 4, 4, '#fff8ea'); r(28, 1, 4, 1, '#6b3f22'); r(16, 23, 16, 7, '#7d4a26'); r(17, 24, 14, 5, '#ffe9a8'); r(19, 25, 2, 3, '#7d4a26'); r(23, 25, 2, 3, '#7d4a26'); r(27, 25, 2, 3, '#7d4a26'); r(39, 38, 9, 2, '#a8683a'); r(43, 40, 2, 7, '#7d4a26'); r(41, 34, 4, 4, '#fff8ea'); r(41, 34, 4, 1, '#6b3f22'); }
  }))), FUERTES_B = FUERTES.map(blanca);

  function campo() {
    if (tapiz) return tapiz; const c = L.c; return tapiz = lienzo(c.w, c.h, r => {
      const X = x => Math.floor(x / 200 * c.w), Y = y => Math.floor(y / 300 * c.h); r(0, 0, c.w, c.h, '#e8efff'); r(0, 0, c.w, Y(RIO), '#fbe9f1'); for (let y = 0, f = 0; y < c.h; y += 14, f++) for (let x = (f % 2) * 14; x < c.w; x += 28) r(x, y, 14, 14, y < Y(RIO) ? '#f7e0eb' : '#dfe8fd');
      for (const q of PUENTES) { r(X(q) - 13, Y(46), 26, Y(208), 'rgba(160,170,215,.22)'); } r(X(46) + 13, Y(254) - 12, X(108) - 26, 12, 'rgba(160,170,215,.22)'); r(X(46) + 13, Y(46), X(108) - 26, 12, 'rgba(160,170,215,.22)');
      const pino = (x, y) => { x = X(x); y = Y(y); r(x - 7, y - 1, 14, 3, 'rgba(120,130,190,.35)'); r(x - 1, y - 3, 3, 4, '#7d4a26'); for (let i = 0; i < 3; i++) { r(x - 6 + i * 2, y - 7 - i * 5, 13 - i * 4, 5, '#1f6b5a'); r(x - 6 + i * 2, y - 7 - i * 5, 13 - i * 4, 2, '#ffffff'); r(x - 5 + i * 2, y - 4 - i * 5, 11 - i * 4, 2, '#17503f'); } }; for (const [x, y] of [[8, 92], [193, 112], [100, 116], [92, 128], [108, 188], [97, 200], [7, 196], [192, 214], [14, 28], [186, 30], [10, 284], [188, 288]]) pino(x, y);
      const monton = (x, y) => { r(X(x) - 7, Y(y), 14, 4, '#ffffff'); r(X(x) - 5, Y(y) - 3, 10, 4, '#ffffff'); r(X(x) - 7, Y(y) + 4, 14, 1, '#b9c8ee'); }; for (const [x, y] of [[22, 70], [178, 78], [76, 92], [124, 84], [20, 236], [180, 244], [78, 214], [126, 226]]) monton(x, y);
      const y0 = Y(RIO - 9), y1 = Y(RIO + 9), h = y1 - y0; r(0, y0 - 3, c.w, h + 6, '#ffffff'); r(0, y0, c.w, h, '#58b7dd'); r(0, y0, c.w, 3, '#3f97c4'); for (let i = 0; i < c.w / 17; i++) { r(i * 17 + 4, y0 + 6 + (i * 5) % Math.max(4, h - 10), 9, 1, '#b8ecff'); } for (const q of PUENTES) { const x = X(q) - 12; r(x - 1, y0 - 4, 26, h + 8, TINTA); r(x, y0 - 3, 24, h + 6, '#b07040'); for (let y = y0 - 3; y < y1 + 2; y += 5) r(x, y, 24, 1, '#7d4a26'); r(x, y0 - 3, 3, h + 6, '#d9a066'); r(x + 21, y0 - 3, 3, h + 6, '#d9a066'); }
    });
  }
  // En el campo van más pequeños que en las cartas: se reducen una vez, sin medias tintas en el borde
  const ESCALA = .66, chicos = new Map(), chico = im => { let c = chicos.get(im); if (!c) { c = document.createElement('canvas'); c.width = Math.round(im.width * ESCALA); c.height = Math.round(im.height * ESCALA); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; x.putImageData(d, 0, 0); chicos.set(im, c); } return c; };
  const pon = (img, x, y) => g.drawImage(img, Math.floor(x - img.width / 2), Math.floor(y - img.height)), aro = (x, y, r, c) => { const rx = r / 200 * L.c.w, ry = r / 300 * L.c.h; const n = Math.max(20, Math.round(rx)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; caja(x + Math.cos(a) * rx - 1, y + Math.sin(a) * ry, 2, 1, c); } };
  function dibujaTropa(u) {
    const x = px(u.x), y = py(u.y) + 6, c = u.l ? '#ff5fa8' : '#2f86c9';
    if (u.nace > 0) { const k = 1 - u.nace / u.c.nace; g.globalAlpha = .35; caja(x - 10, y - 3, 20, 5, c); g.globalAlpha = 1; if (u.c.nace > 1) { caja(x - 11, y - 22, 22, 15, TINTA); caja(x - 10, y - 21, 20, 13, '#fff8ea'); txt(Math.ceil(u.nace), x, y - 18, '#c0288f', 8, 'center', null); } else if (u.c.muro) { const im = chico(COSAS(u.k, u.l)); g.globalAlpha = .4 + k * .6; pon(im, x, y); g.globalAlpha = 1; } else { g.globalAlpha = k; pon(chico(MINI[u.k] ? MINI[u.k][1] : COSAS(u.k, u.l)), x, y - (1 - k) * 34); g.globalAlpha = 1; } return; }
    const an = u.c.charla ? 6 : 0; caja(x - 7 - an, y - 3, 14 + an * 2, 4, c); caja(x - 9 - an, y - 2, 18 + an * 2, 2, c); if (u.animo > 0) for (let i = 0; i < 3; i++) { const q = (t * 2 + i * .33) % 1; caja(x - 12 + i * 11, y - 4 - q * 26, 2, 5, q < .5 ? '#ffc23d' : '#ff8a3c'); } if (u.carrera) for (let i = 0; i < 3; i++) caja(x - 8 + i * 7, y + (u.l ? -30 : 2) + (t * 90 + i * 5) % 8, 2, 7, '#ffffff');
    const im = chico(u.c.muro ? (u.golpe > 0.05 ? BLANCAS(u.k, u.l) : COSAS(u.k, u.l)) : u.k === 'esquiador' ? (u.golpe > .05 ? BLANCAS(u.k, u.l) : ESQUI[u.l][u.dormido > 0 ? 0 : Math.floor(u.anda * 2) % 2]) : u.golpe > .05 ? MINI[u.k].blanco : MINI[u.k][u.dormido > 0 ? 1 : u.pega > 0 ? 3 : u.anda ? Math.floor(u.anda * 2) % 2 * 2 : 1]); if (u.kilos) { const w = Math.round(im.width * (1 + u.kilos * .27)); g.drawImage(im, Math.floor(x - w / 2), Math.floor(y - im.height), w, im.height); } else pon(im, x, y); const alto = im.height;
    const w = u.c.vida > 700 ? 20 : 14, k = Math.max(0, u.vida / u.c.vida); if (k < 1 || u.c.muro) { caja(x - w / 2 - 1, y - alto - 5, w + 2, 5, TINTA); caja(x - w / 2, y - alto - 4, w * k, 3, u.l ? '#ff5fa8' : '#3fa9f0'); }
    if (u.dentro) for (let i = 0; i < u.c.guarda.caben; i++) { caja(x - 6 + i * 7, y - alto - 11, 5, 5, TINTA); caja(x - 5 + i * 7, y - alto - 10, 3, 3, i < u.dentro.length ? '#ffc23d' : '#8a7fb0'); }
    if (u.c.kms) txt(`${Math.floor(u.km)}km`, x, y - alto - (k < 1 ? 14 : 9), u.km >= u.c.kms.tope ? '#ffe06b' : '#fff');
    if (u.encola > 0) { caja(x + 5, y - alto - 6, 9, 7, TINTA); caja(x + 6, y - alto - 5, 7, 5, '#7de3f2'); caja(x + 7, y - alto - 4, 3, 1, TINTA); } else if (u.dormido > 0) txt(u.prendado > 0 ? '♥' : 'z', x + 9 + Math.sin(t * 5) * 2, y - alto - 2, u.prendado > 0 ? '#ff5fa8' : '#fff'); if (u.frio > 0) for (let i = 0; i < 3; i++) caja(x - 9 + i * 7, y - 3 - (t * 14 + i * 5) % 14, 2, 2, i % 2 ? '#ffffff' : '#7de3f2'); if (u.lento && t % .5 < .3) caja(x - 13, y - 14, 5, 4, '#e0a453');
    if (u.aburrido && u.dormido <= 0) txt('…', x + 10, y - alto - 4, '#fff'); if (u.malo > 0) { u.malo -= 1 / 60; caja(x - 7 + Math.sin(t * 9) * 4, y - alto - 3 - t * 20 % 6, 3, 3, '#9ccf4a'); caja(x + 5, y - 10 - t * 26 % 9, 3, 3, '#d6f08a'); }
    if (u.c.charla && u.dormido <= 0) { const q = Math.floor(t * 3) % 2, bx = x + (q ? 14 : -14), by = y - alto - 13; caja(bx - 14, by, 28, 11, TINTA); caja(bx - 13, by + 1, 26, 9, '#fff8ea'); txt('bla', bx, by + 2, '#1f7a75', 8, 'center', null); }
  }
  // Alcance del fuerte: zona teñida con borde a rayas. Se enciende y gira cuando está disparando
  function alcance(l) {
    const b = e.bandos[l], f = centro(l); if (b.vida <= 0) return; const x = px(f.x), y = py(f.y), rx = FUERTE.alcance / 200 * L.c.w, ry = FUERTE.alcance / 300 * L.c.h, c = l ? '#ff5fa8' : '#2f86c9', on = b.alerta > 0;
    g.globalAlpha = on ? .2 + Math.sin(t * 14) * .04 : .1; for (let i = -Math.floor(ry); i < ry; i += 2) { const q = rx * Math.sqrt(1 - (i / ry) ** 2); caja(x - q, y + i, q * 2, 2, c); }
    g.globalAlpha = on ? 1 : .6; const n = 96, gira = on ? t * .5 : 0; for (let i = 0; i < n; i++) if (i % 3) { const a = i / n * 6.283 + gira; caja(x + Math.cos(a) * rx - 1, y + Math.sin(a) * ry, 2, 1, c); } g.globalAlpha = 1;
  }
  function dibujaFuerte(l) {
    const b = e.bandos[l], x = px(100), cae = estado !== 'juego' && b.vida <= 0 ? Math.min(1, tEstado * .8) : 0, im = chico(b.golpe > .06 ? FUERTES_B[l] : FUERTES[l]), yy = Math.max(l ? L.c.y + im.height + 1 : 0, py(centro(l).y) + 5);
    if (cae < 1) { g.save(); g.beginPath(); g.rect(0, 0, W, yy); g.clip(); pon(im, x + (cae ? Math.sin(t * 60) * 2 : 0), yy + cae * 58); g.restore(); } if (cae) { for (let i = 0; i < 3; i++) caja(x - 19 + i * 13, yy - 6 - (i * 7) % 6, 13, 8, l ? '#e2d3b4' : '#c5d3f2'); return; }
    const k = b.vida / FUERTE.vida, by = l ? yy + 2 : yy - im.height - 11; caja(x - 21, by, 42, 9, TINTA); caja(x - 20, by + 1, 40, 7, '#4a3a78'); caja(x - 20, by + 1, 40 * k, 7, k < .3 && t % .4 < .2 ? '#ffc23d' : l ? '#ff5fa8' : '#3fa9f0'); txt(Math.ceil(b.vida), x, by + 1, '#fff');
  }
  function dibujaEfecto(f) {
    const x = px(f.x), y = py(f.y), c = CARTAS[f.k]; if (f.k === 'alud') { if (!f.ya) { aro(x, y, c.radio, '#7a5ae0'); const k = f.t / .75, s = 1 + (1 - k); g.save(); g.translate(Math.floor(x), Math.floor(y - (1 - k) * 130)); g.rotate(k * 5); g.scale(s, s); g.drawImage(ALUD, -ALUD.width / 2, -ALUD.height / 2); g.restore(); } else { g.globalAlpha = Math.max(0, 1 - (f.t - .75) / .75); const k = .7 + (f.t - .75) * .6; for (let i = 0; i < 14; i++) { const a = i * .449, r = c.radio * k * (.4 + (i % 3) * .28), q = 9 + (i * 5) % 8; caja(px(f.x + Math.cos(a) * r) - q / 2, py(f.y + Math.sin(a) * r) - q / 2, q, q, i % 2 ? '#fff' : '#d5e0fb'); } g.globalAlpha = 1; } }
    else if (f.k === 'camarero') { g.globalAlpha = .25; const rx = c.radio / 200 * L.c.w, ry = c.radio / 300 * L.c.h; for (let i = -6; i <= 6; i++) { const q = Math.sqrt(1 - (i / 6.5) ** 2); caja(x - rx * q, y + i / 6 * ry - ry / 12, rx * 2 * q, ry / 6 + 1, '#e0a453'); } g.globalAlpha = 1; aro(x, y, c.radio, '#c8851a'); const s = f.t < .3 ? (1 - f.t / .3) * 30 : 0; pon(MOZO, x, y + 12 - s + Math.abs(Math.sin(f.t * 8)) * -2); for (let i = 0; i < 4; i++) { const a = f.t * 1.6 + i * 1.57; caja(x + Math.cos(a) * rx * .75 - 3, y + Math.sin(a) * ry * .75 - 2, 7, 5, TINTA); caja(x + Math.cos(a) * rx * .75 - 2, y + Math.sin(a) * ry * .75 - 1, 5, 3, '#e0a453'); } }
    else if (f.k === 'botas') {
      if (!f.ya) { const k = f.t / .55; aro(x, y, c.radio, '#5f8f2a'); g.save(); g.translate(Math.floor(x), Math.floor(y - Math.sin(k * 3.14) * 60 + (f.l ? -1 : 1) * (1 - k) * 90)); g.rotate((1 - k) * 7); g.drawImage(BOTAS, -BOTAS.width / 2, -BOTAS.height / 2); g.restore(); return; }
      const fin = Math.min(1, (c.dura - f.t) * 2), rx = c.radio / 200 * L.c.w, ry = c.radio / 300 * L.c.h; g.globalAlpha = .3 * fin; for (let i = -Math.floor(ry); i < ry; i += 2) { const q = rx * Math.sqrt(1 - (i / ry) ** 2); caja(x - q, y + i, q * 2, 2, '#9ccf4a'); } g.globalAlpha = fin; aro(x, y, c.radio, '#5f8f2a'); pon(BOTAS, x, y + 12);
      for (let i = 0; i < 9; i++) { const q = (t * .6 + i * .37) % 1, a = i * 2.4, r = .25 + (i * .29) % .7, w = 4 + i % 3 * 2; g.globalAlpha = (1 - q) * .8 * fin; caja(x + Math.cos(a) * rx * r + Math.sin(t * 3 + i) * 3, y + Math.sin(a) * ry * r - q * 26, w, w, i % 2 ? '#9ccf4a' : '#d6f08a'); } g.globalAlpha = 1;
    }
    else if (f.k === 'salud') { aro(x, y, 8 + f.t * 48, '#ff8a3c'); aro(x, y, 4 + f.t * 40, '#ffc23d'); }
    else if (f.k === 'guiso') { for (const [i, o] of f.a.entries()) if (i < 6) { const q = Math.min(1, f.t / .45), X = x + (px(o.x) - x) * q, Y = y - 12 + (py(o.y) - y) * q - Math.sin(q * 3.14) * 16; if (q < 1) { caja(X - 5, Y, 10, 4, TINTA); caja(X - 4, Y, 8, 3, '#fff'); caja(X - 3, Y - 2, 6, 3, '#e08a3c'); } } }
    else if (f.k === 'ronca') { aro(x, y, 10 + f.t * 40, '#7a5ae0'); aro(x, y, 4 + f.t * 34, '#c9b5ff'); txt('Zzz', x, y - 40 - f.t * 12, '#fff'); }
    else if (f.k === 'guiño') { const k = Math.min(1, f.t / .35), ax = px(f.a.x), ay = py(f.a.y) - 12; for (let i = 0; i < 3; i++) { const q = Math.max(0, k - i * .16); txt('♥', x + (ax - x) * q, y - 14 + (ay - y + 14) * q, '#ff5fa8'); } caja(x - 1, y - 24, 3, 7, '#fff'); caja(x - 3, y - 22, 7, 3, '#fff'); }
  }
  function icono(k, x, y, w, h) { const im = PERSONAJES[k] ? PERSONAJES[k].cara : figura(k); if (im.width > w) { const q = w / im.width, a = Math.floor(im.height * q); g.drawImage(im, x, Math.floor(y + (h - a) / 2), w, a); return; } g.drawImage(im, 0, 0, Math.min(im.width, w), Math.min(im.height, h), Math.floor(x + (w - Math.min(im.width, w)) / 2), Math.floor(y + Math.max(0, h - im.height)), Math.min(im.width, w), Math.min(im.height, h)); }
  function carta(i) {
    const m = L.m[i], k = e.bandos[0].cola[i], c = CARTAS[k], b = e.bandos[0].choco, da = b >= c.c, coge = e.dedo && e.dedo.i === i && e.dedo.deMano && e.dedo.mov > 7, sube = e.elegida === i ? 5 : 0, y = m.y - sube; if (coge) { caja(m.x, m.y, m.w, m.h, 'rgba(255,255,255,.12)'); return; }
    caja(m.x - 1, y, m.w + 2, m.h, TINTA); caja(m.x, y - 1, m.w, m.h + 2, TINTA); caja(m.x, y, m.w, m.h, e.elegida === i ? '#ffe06b' : '#fff1dc'); caja(m.x + 2, y + 2, m.w - 4, m.h - 14, c.hechizo ? '#7a5ae0' : c.muro ? '#4a86d8' : '#3f97c4'); icono(k, m.x + 2, y + 2, m.w - 4, m.h - 14); const n = c.nombre; g.save(); g.beginPath(); g.rect(m.x, y + m.h - 12, m.w, 12); g.clip(); const a = Math.min(8, Math.floor((m.w + 1) / n.length)); [...n].forEach((q, j) => txt(q, m.x + (m.w - n.length * a) / 2 + j * a, y + m.h - 10, '#2a1b4d', 8, 'left', null)); g.restore();   // los nombres largos se juntan un poco
    if (!da) { g.globalAlpha = .62; caja(m.x + 2, y + 2, m.w - 4, (m.h - 14) * (1 - b / c.c), '#1b1035'); g.globalAlpha = 1; } caja(m.x - 1, y - 3, 15, 14, TINTA); caja(m.x, y - 2, 13, 12, da ? '#8a4b22' : '#6b5a78'); txt(c.c, m.x + 7, y, '#fff');
  }
  function panelMano() {
    caja(L.px, L.py, W - L.px, H - L.py, '#2a1b4d'); if (L.ancha) caja(L.px, L.py, 2, H - L.py, '#ffc23d'); else caja(0, L.py, W, 2, '#ffc23d'); const b = e.bandos[0].choco, a = Math.floor((L.bw - 18) / CHOCO.tope), x = L.bx + 17; for (let i = 0; i < 4; i++) carta(i);
    caja(L.bx, L.by, 13, 12, TINTA); caja(L.bx + 1, L.by + 1, 9, 10, '#fff8ea'); caja(L.bx + 10, L.by + 3, 3, 5, '#fff8ea'); caja(L.bx + 1, L.by + 1, 9, 3, '#6b3f22'); caja(x - 1, L.by, a * CHOCO.tope + 1, 12, TINTA);
    for (let i = 0; i < CHOCO.tope; i++) { const k = Math.max(0, Math.min(1, b - i)); caja(x + i * a, L.by + 1, a - 1, 10, '#4a3a78'); if (k > 0) { caja(x + i * a, L.by + 1, (a - 1) * k, 10, k < 1 ? '#8a5a3a' : e.prisa && t % .5 < .25 ? '#ffb36b' : '#c8783c'); if (k === 1) caja(x + i * a, L.by + 1, a - 1, 2, '#ffd9a8'); } } txt(Math.floor(b), x + a * 5, L.by + 2, '#fff');
  }
  const rotulos = () => e.duo ? DUELO.rotulos() : [`Ronda ${ronda + 1}`, `${puntos} puntos`];
  function marcador() {
    caja(0, 0, W, L.techo, '#1b1035'); caja(0, L.techo - 2, W, 2, '#ff5fa8'); const s = Math.max(0, Math.ceil(e.tiempo)), y = arriba + 5; txt(rotulos()[0], 8, y, '#ffe06b', 8, 'left'); txt(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, Math.min(W / 2 + 6, W - 88), y, e.prorroga || (s <= 10 && t % .5 < .25) ? '#ff8d96' : '#fff4e0');
    const f = e.frase; if (f) { const im = figura(f.q); g.drawImage(im, 0, 0, im.width, 17, 6, y + 9, im.width, 17); txt(f.texto, 8 + im.width, y + 14, TIPO[f.q] && MAZOS[1].includes(f.q) ? '#ff9ad0' : '#9fe0ff', 8, 'left'); } else txt(rotulos()[1], 8, y + 14, '#fff4e0', 8, 'left');
  }
  // ---------- Elegir mazo ----------
  let vuelta = null;                                                                        // si se abre desde la sala de un duelo, a dónde volver
  function aMazo() { estado = 'mazo'; tEstado = 0; mira = mira || mazo[0]; avisoMazo = 0; Musica.modo(calma()); }
  const jugar = () => { if (mazo.length === POR_MAZO) empieza(true); else Musica.falla(); };
  const botonesMazo = () => { const lleno = mazo.length === POR_MAZO, falta = `Faltan ${POR_MAZO - mazo.length}`; return vuelta ? [[lleno ? 'Este mazo' : falta, 0, 182, () => lleno ? vuelta() : Musica.falla(), lleno]] : [[lleno ? '¡A jugar!' : falta, -5, 82, jugar, lleno], ['Duelo', 81, 52, () => lleno ? ve('duelo') : Musica.falla(), false], ['Volver', 137, 52, () => ve('menu'), false]]; };
  const alGanar = () => e.duo ? DUELO.alAcabar() : [['Otra ronda', () => { ronda++; empieza(true); }], ['Cambiar mazo', () => { ronda++; aMazo(); }], ['Misiones', () => ve('menu')]], alPerder = () => e.duo ? DUELO.alAcabar() : [['Revancha', () => { puntos = 0; empieza(true); }], ['Cambiar mazo', () => { puntos = 0; aMazo(); }], ['Misiones', () => ve('menu')]];
  function cambia(k) { mira = k; if (mazo.includes(k)) mazo = mazo.filter(q => q !== k); else if (mazo.length < POR_MAZO) mazo = [...mazo, k]; else { avisoMazo = t + 1.6; Musica.falla(); return; } if (mazo.length === POR_MAZO) guarda('bolas.mazo', mazo.join(',')); }
  function pintaMazo() {
    const guia = zonas.length, ancha = W > H, col = ancha ? 10 : H < 400 ? 7 : 5, filas = Math.ceil(TODAS.length / col), w = Math.min(46, Math.floor((W - (ancha ? 56 : 8) - (col - 1) * 4) / col)), h = ancha ? 42 : 46, x0 = Math.min(Math.floor((W - col * w - (col - 1) * 4) / 2), ancha ? Math.max(6, W - 104 - col * (w + 4)) : W), lleno = mazo.length === POR_MAZO; g.drawImage(cielo(W, H, .2), 0, 0);
    let y = arriba + (ancha ? 8 : H > 400 ? 34 : 10); txt('Tu mazo', x0 + 2, y, '#ffe06b', ancha ? 8 : 16, 'left'); y += ancha ? 14 : 22; const media = mazo.length ? (mazo.reduce((a, k) => a + CARTAS[k].c, 0) / mazo.length).toFixed(1).replace('.', ',') : '0'; txt(`${mazo.length} de ${POR_MAZO} cartas`, x0 + 2, y, lleno ? '#7dffcf' : t % .6 < .35 ? '#ff8d96' : '#fff', 8, 'left'); txt(`Media ${media}`, W - x0 - 2, y, '#fff4e0', 8, 'right'); y += 16;
    TODAS.forEach((k, i) => { const x = x0 + (i % col) * (w + 4), yy = y + Math.floor(i / col) * (h + 6), c = CARTAS[k], si = mazo.includes(k); caja(x - 1, yy, w + 2, h, TINTA); caja(x, yy - 1, w, h + 2, TINTA); caja(x, yy, w, h, k === mira ? '#ffe06b' : si ? '#7dffcf' : '#8a7fb0'); caja(x + 2, yy + 2, w - 4, h - 4, c.hechizo ? '#7a5ae0' : c.muro ? '#4a86d8' : '#3f97c4'); icono(k, x + 2, yy + 2, w - 4, h - 4);
      if (!si) { g.globalAlpha = .6; caja(x + 2, yy + 2, w - 4, h - 4, '#1b1035'); g.globalAlpha = 1; } caja(x - 1, yy - 3, 13, 13, TINTA); caja(x, yy - 2, 11, 11, si ? '#8a4b22' : '#6b5a78'); txt(c.c, x + 6, yy, '#fff'); if (si) { caja(x + w - 11, yy + h - 11, 12, 12, TINTA); caja(x + w - 10, yy + h - 10, 10, 10, '#1f9a62'); caja(x + w - 8, yy + h - 6, 2, 3, '#fff'); caja(x + w - 6, yy + h - 4, 2, 2, '#fff'); caja(x + w - 4, yy + h - 8, 2, 4, '#fff'); } zonas.push({ x: x - 2, y: yy - 3, w: w + 4, h: h + 6, accion: () => cambia(k) }); });
    y += filas * (h + 6) + 2; const c = CARTAS[mira], l = renglones(avisoMazo > t ? 'Ya tienes ocho. Quita una antes de poner otra.' : CUENTA[mira], W - x0 * 2 - 14), alto = 20 + l.length * 11; caja(x0 - 1, y, W - x0 * 2 + 2, alto, TINTA); caja(x0, y - 1, W - x0 * 2, alto + 2, TINTA); caja(x0, y, W - x0 * 2, alto, '#fff8ea'); txt(mira === 'camarero' ? 'Camarero' : c.nombre, x0 + 7, y + 6, '#c0288f', 8, 'left', null); txt(`${c.c} tazas`, W - x0 - 7, y + 6, '#8a4b22', 8, 'right', null); l.forEach((q, i) => txt(q, x0 + 7, y + 18 + i * 11, '#2a1b4d', 8, 'left', null));
    const by = Math.max(y + alto + 6, Math.min(H - 30 - Math.min(abajo, 14), y + alto + 24)), bx = Math.floor(W / 2) - 91; for (const [s, x, w, f, p] of botonesMazo()) boton(s, bx + x, by, w, f, p); if (escena === ESCENAS.guia) zonas.length = guia;
  }
  function pinta() {
    if (bonito()) return pintor.pinta();
    if (estado === 'mazo') return pintaMazo(); if (!tapiz) campo(); g.save(); if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2)); caja(0, 0, W, H, '#1b1035'); g.save(); g.beginPath(); g.rect(L.c.x, L.c.y, L.c.w, L.c.h); g.clip(); g.drawImage(tapiz, L.c.x, L.c.y);
    const d = e.dedo, k = d && (d.mov > 7 || !d.deMano) ? e.bandos[0].cola[d.i] : e.elegida >= 0 ? e.bandos[0].cola[e.elegida] : null, c = k && CARTAS[k]; if (c && !c.hechizo) { g.globalAlpha = .26 + Math.sin(t * 6) * .05; caja(L.c.x, L.c.y, L.c.w, py(RIO) - L.c.y, '#c01f3a'); g.globalAlpha = 1; }
    alcance(1); alcance(0); const suelo = f => f.k === 'camarero' || (f.k === 'botas' && f.ya); for (const f of e.efectos) if (suelo(f)) dibujaEfecto(f); for (const [a, b] of PLANOS) { for (const u of [...e.tropas].sort((a, b) => a.y - b.y)) if (u.y >= a && u.y < b) dibujaTropa(u); if (a < 0) dibujaFuerte(1); else if (b < 300) dibujaFuerte(0); }
    for (const f of e.efectos) if (!suelo(f)) dibujaEfecto(f); for (const b of e.bolas) { if (b.palo) { g.save(); g.translate(Math.floor(px(b.x)), Math.floor(py(b.y) - 6)); g.rotate(Math.atan2(b.vy / 300 * L.c.h, b.vx / 200 * L.c.w)); caja(-11, -2, 23, 5, TINTA); caja(-10, -1, 21, 3, '#dfe7f5'); caja(-10, -2, 6, 5, '#ff5f6e'); caja(6, -4, 3, 9, TINTA); caja(7, -3, 1, 7, '#b8c4dc'); g.restore(); continue; } caja(px(b.x) - 4, py(b.y) - 9, 8, 8, TINTA); caja(px(b.x) - 3, py(b.y) - 8, 6, 6, '#fff'); caja(px(b.x), py(b.y) - 5, 3, 3, b.l ? '#ffb8d8' : '#b8dcff'); } for (const p of e.trozos) { caja(px(p.x) - 1, py(p.y) - 6, 4, 4, '#9fb2de'); caja(px(p.x), py(p.y) - 6, 3, 3, p.c); }
    for (const x of e.textos) txt(x.texto, Math.max(x.texto.length * 4 + 3, Math.min(L.c.w - x.texto.length * 4 - 3, px(x.x))), py(x.y) - 14 - x.t * 14, '#fff');
    if (d && c) { const yy = d.deMano ? d.y - alza : d.y; if (enCampo(d.x, yy)) { const [sx, sy] = sitio(0, k, aX(d.x), aY(yy)), X = px(sx), Y = py(sy), da = e.bandos[0].choco >= c.c; aro(X, Y, radioDe(c), da ? '#1f9a62' : '#c01f3a'); g.globalAlpha = .75; const im = figura(k); pon(im, X, Y + (c.hechizo ? im.height / 2 : 6)); g.globalAlpha = 1; } }
    const v = previa(); if (v) { const X = px(v.x), Y = py(v.y), c2 = v.da ? '#1f9a62' : '#c01f3a'; aro(X, Y, radioDe(v.c), c2); }
    g.restore(); panelMano(); marcador(); if (d && c && d.deMano && !enCampo(d.x, d.y - alza)) { g.globalAlpha = .85; icono(k, d.x - 15, d.y - alza - 20, 30, 34); g.globalAlpha = 1; } g.restore();
    const cy = L.c.y + L.c.h / 2, cx = L.c.x + L.c.w / 2, grande = s => L.c.w > s.length * 16 + 6 ? 16 : 8;
    if (estado === 'juego') {
      if (e.cartel > 0) { txt('¡Por la mesa!', cx, cy - 40, '#ffe06b', grande('¡Por la mesa!')); txt('Derriba su fuerte', cx, cy + 22); } else if (e.cartel2 > 0) { txt('¡Último minuto!', cx, cy - 34, '#ffe06b', grande('¡Último minuto!')); txt('Chocolate doble', cx, cy + 22); } else if (e.cartel3 > 0) { txt('¡Prórroga!', cx, cy - 34, '#ff8d96', 16); txt('El próximo golpe gana', cx, cy + 22); }
      else if (ayuda && !e.jugadas && !e.dedo) { const m = L.m[1], f = (t * .7) % 1.4, q = Math.min(1, f), x1 = px(60), y1 = py(205); txt('Arrastra una carta', cx, py(178), '#fff'); txt('al campo', cx, py(178) + 11, '#fff'); dedito(m.x + m.w / 2 + (x1 - m.x - m.w / 2) * q, m.y + 14 + (y1 - m.y) * q); }
    }
    const marcas = e.duo ? [[DUELO.rotulos()[1], '#2a1b4d']] : [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > 1.8) cartel('¡Mesa libre!', e.pulla, marcas, alGanar(), e.duo ? undefined : podio(['Ganar', `Fuerte ${MEDALLAS.fuerte}%`, 'Derribo'], e.medallas, tEstado - 1));
    if (estado === 'derrota' && tEstado > 1.8) cartel(e.empate ? '¡Empate!' : 'Sin mesa', e.pulla, marcas, alPerder());
  }
  ESCENAS.bolas = { bonito: () => true, mide, entra(que) { if (que && que.duo) return empiezaDuo(que); empieza(false); vuelta = que === 'mazo' ? () => ve('duelo') : null; aMazo(); }, paso, pinta() { pinta(); if (e.duo) DUELO.encima(L); }, enPausa: () => e && e.duo ? [['Seguir', () => pausa(false)], ['Abandonar', () => DUELO.sal()]] : null, pulsa, mueve, suelta, tecla, jugando: () => estado === 'juego', medallas: () => cuentaMedallas('bolas.medallas'), mini: MINI, muneco: MUNECO, fuerte: FUERTES,
    congela: () => { const c = [e, estado, tEstado, ronda, puntos, ayuda]; return () => { [e, estado, tEstado, ronda, puntos, ayuda] = c; }; } };
  // ---------- Duelo entre dos móviles (la conexión y la sala están en duelo.js) ----------
  // El móvil que manda lleva la batalla y envía una foto de cómo va cinco veces por segundo. El otro la ve girada, con lo suyo abajo, y la sigue por su cuenta entre foto y foto.
  // Si el que manda desaparece, el otro toma el mando (sube la época) y el rival automático juega por el ausente hasta que vuelva.
  const DUO = [...TODAS, 'esquiador'], dec = v => Math.round(v * 10) / 10, cen = v => Math.round(v * 100) / 100, CADA_FOTO = .2;
  const nuevoDuo = (n, manda, epoca) => ({ n, manda, epoca, visto: 0, mias: 0, cartas: [], pend: [], foto: 0, orden: 0, oida: 0 });
  function empiezaDuo({ n, manda, mazoSuyo, foto }) {
    empieza(false); vuelta = null; ayuda = false; e.duo = nuevoDuo(n, manda, foto ? foto.ep : 1); e.rival = false; e.prox = 9999; e.frase = null;
    if (manda) { const c = baraja(mazoSuyo), i = c.findIndex(k => !CARTAS[k].hechizo && CARTAS[k].c <= 3); if (i > 3) [c[0], c[i]] = [c[i], c[0]]; e.bandos[1].cola = c; } if (foto) { e.cartel = Math.max(0, e.cartel - (DURA - foto.i)); recibe(foto); }
  }
  function pasoDuo(dt) {   // devuelve false si hay que esperar al otro
    const d = e.duo, ido = DUELO.ausente(); if (ido && !d.manda && !DUELO.caida()) { d.manda = true; d.epoca++; d.orden = 0; d.visto = 0; d.cartas = []; d.pend = []; d.mias = 0; d.foto = 0; for (const o of [...e.tropas, ...e.efectos]) o.prov = false; }
    if (d.manda) { if (e.rival !== ido) { e.rival = ido; e.piensa = 1; } if ((d.foto -= dt) <= 0) { d.foto = CADA_FOTO; DUELO.manda('foto', saca_foto()); } }
    if (DUELO.espera()) return false;
    if (d.manda) while (d.cartas.length) { const c = d.cartas[0]; if (c.n <= d.visto) { d.cartas.shift(); continue; } if (c.n > d.visto + 1 && (c.t += dt) < 2) break; const r = suCarta(c); if (!r && (c.t += dt) < 1) break; d.visto = c.n; d.cartas.shift(); d.foto = 0; }
    else for (const c of d.pend) if ((c.t += dt) > .8) { c.t = 0; DUELO.manda('carta', { p: d.n, n: c.n, k: c.k, x: c.x, y: c.y }); }
    return true;
  }
  function suCarta(c) { const i = mano(1).indexOf(DUO[c.k]); if (i < 0 || !juega(1, i, 200 - c.x, 300 - c.y)) return false; const o = CARTAS[DUO[c.k]].hechizo ? e.efectos[e.efectos.length - 1] : e.tropas[e.tropas.length - 1]; o.n = c.n; return true; }
  const plana = u => [u.id, DUO.indexOf(u.k), u.l, dec(u.x), dec(u.y), Math.round(u.vida), cen(Math.max(0, u.nace)), cen(u.cd), cen(Math.max(0, u.dormido)), cen(u.animo), cen(u.frio), cen(u.encola), cen(Math.max(0, u.prendado || 0)), cen(u.esp), u.vasos, u.carrera ? 1 : 0, u.puente ?? -1, cen(u.reloj || 0), u.n || 0, u.dentro ? u.dentro.map(plana) : 0, dec(u.km), u.kilos, cen(Math.max(0, u.digiere))];
  function saca_foto() { const d = e.duo; return { p: d.n, ep: d.epoca, s: ++d.orden, a: d.visto, i: cen(e.tiempo), pr: +e.prorroga, id: e.id, b: e.bandos.map(b => [Math.round(b.vida), cen(b.choco), cen(b.alerta || 0), b.cola.map(k => DUO.indexOf(k))]), u: e.tropas.map(plana), f: e.efectos.filter(f => CARTAS[f.k]).map(f => [f.id, DUO.indexOf(f.k), f.l, dec(f.x), dec(f.y), cen(f.t), +!!f.ya, f.n || 0]) }; }
  const numeros = (a, n) => Array.isArray(a) && a.length >= n && a.slice(0, n).every(Number.isFinite);
  const valida = f => f && [f.p, f.ep, f.s, f.a, f.i, f.id].every(Number.isFinite) && Array.isArray(f.b) && f.b.length === 2 && f.b.every(b => numeros(b, 3) && Array.isArray(b[3]) && b[3].length === POR_MAZO && b[3].every(k => TODAS[k])) && Array.isArray(f.u) && f.u.length < 200 && f.u.every(u => numeros(u, 19) && DUO[u[1]]) && Array.isArray(f.f) && f.f.length < 60 && f.f.every(x => numeros(x, 8) && TODAS[x[1]]);
  // Pone una tropa como dice la foto, ya girada. Las posiciones se acercan poco a poco para que nadie dé saltos
  function calca(u, a) {
    const x = 200 - a[3], y = 300 - a[4], lejos = Math.hypot(u.x - x, u.y - y) > 22, q = u.nuevo || lejos ? 1 : .3; u.nuevo = false; u.x += (x - u.x) * q; u.y += (y - u.y) * q; u.vida = a[5]; if (Math.abs(u.nace - a[6]) > .25 || a[6] === 0) { if (u.nace > 0 && a[6] === 0) u.nace = .001; else if (a[6] > 0) u.nace = a[6]; }
    if (Math.abs(u.cd - a[7]) > .3) u.cd = a[7]; u.dormido = a[8]; u.animo = a[9]; u.frio = a[10]; u.encola = a[11]; u.prendado = a[12]; if (Math.abs(u.esp - a[13]) > .4) u.esp = a[13]; u.vasos = a[14]; u.carrera = a[15]; u.puente = a[16] < 0 ? undefined : a[16]; u.km = Number.isFinite(a[20]) ? a[20] : 0; u.kilos = [1, 2, 3].includes(a[21]) ? a[21] : 0; u.digiere = Number.isFinite(a[22]) ? a[22] : 0; if (Math.abs((u.reloj || 0) - a[17]) > .4) u.reloj = a[17]; u.n = a[18];
    if (u.dentro) u.dentro = (Array.isArray(a[19]) ? a[19] : []).filter(b => numeros(b, 19) && DUO[b[1]]).map(b => { const o = u.dentro.find(o => o.id === b[0]) || suelta1(b); calca(o, b); o.escondido = true; return o; }); return u;
  }
  const suelta1 = a => { const u = saca(1 - a[2], DUO[a[1]], 200 - a[3], 300 - a[4]); e.tropas.pop(); u.id = a[0]; u.nuevo = true; return u; };
  function recibe(f) {
    const d = e && e.duo; if (!d || estado !== 'juego' || !valida(f) || f.p !== d.n || f.ep < d.epoca || (f.ep === d.epoca && (d.manda || f.s <= d.orden))) return false;
    if (f.ep > d.epoca || !d.oida) { d.manda = false; d.epoca = f.ep; d.pend = []; d.cartas = []; d.mias = f.a; e.rival = false; } d.orden = f.s; d.oida = 1; d.pend = d.pend.filter(c => c.n > f.a);
    if (Math.abs(e.tiempo - f.i) > .25) e.tiempo = f.i; if (f.pr && !e.prorroga) { e.prorroga = true; e.cartel3 = 2.4; Musica.alarma(); }
    f.b.forEach((b, i) => { const m = e.bandos[1 - i]; m.vida = b[0]; if (!i || !d.pend.length) { if (Math.abs(m.choco - b[1]) > .15) m.choco = b[1]; m.cola = b[3].map(k => TODAS[k]); } if (b[2] > (m.alerta || 0)) m.alerta = b[2]; });
    const antes = new Map(e.tropas.map(u => [u.id, u])), mias = new Map(e.tropas.filter(u => u.prov).map(u => [u.n, u])), casa = new Map(); for (const u of e.tropas) if (u.dentro) for (const o of u.dentro) casa.set(o.id, o);
    const lista = f.u.map(a => { let u = antes.get(a[0]) || (a[2] === 1 && a[18] && mias.get(a[18])); if (!u) { u = casa.get(a[0]) || suelta1(a); u.escondido = false; u.nuevo = true; } u.id = a[0]; u.prov = false; return calca(u, a); }), quedan = new Set(lista), dentro = new Set(lista.flatMap(u => u.dentro || []).map(o => o.id));
    for (const u of e.tropas) if (!quedan.has(u)) { if (u.prov && u.n > f.a) lista.push(u); else if (!u.prov) { if (dentro.has(u.id)) { nieva(5, u.x, u.y); Musica.tic(); } else { u.vida = 0; nieva(12, u.x, u.y); Musica.bolazo(1); } } } e.tropas = lista;
    const fx = new Map(e.efectos.map(o => [o.id, o])), fmias = new Map(e.efectos.filter(o => o.prov).map(o => [o.n, o])), hay = new Set(); for (const a of f.f) { let o = fx.get(a[0]) || (a[2] === 1 && a[7] && fmias.get(a[7])); if (!o) { o = { k: TODAS[a[1]], l: 1 - a[2], x: 200 - a[3], y: 300 - a[4], t: a[5] }; if (a[6]) { o.ya = 1; o.tic = 0; } e.efectos.push(o); } o.id = a[0]; o.n = a[7]; o.prov = false; if (Math.abs(o.t - a[5]) > .5) o.t = a[5]; hay.add(o); }
    e.efectos = e.efectos.filter(o => !CARTAS[o.k] || hay.has(o) || (o.prov && o.n > f.a)); e.id = Math.max(e.id, f.id); return true;
  }
  const PIQUES = [['¡La mesa es tuya!', 'Pide tú, que pagan ellos.', 'Eso ha sido abusar.'], ['Hoy cenáis de pie.', 'Pide la revancha, anda.', 'La próxima cae seguro.'], ['Mesa a medias. Os toca compartir.']];
  // r: 1 gano, 0 pierdo, 2 empate. suyo: lo ha decidido el otro móvil
  function acabaDuo(r, suyo) {
    if (estado !== 'juego' || (!suyo && !e.duo.manda)) return; estado = r === 1 ? 'victoria' : 'derrota'; tEstado = 0; e.empate = r === 2; e.dedo = null; e.elegida = -1; e.bolas = []; e.temblor = .6; e.medallas = [false, false, false]; if (suyo) e.bandos.forEach((b, l) => { b.vida = suyo[l]; });
    e.duo.r = r; e.pulla = alAzar(PIQUES[r === 1 ? 0 : r ? 2 : 1]); if (r === 1) { Musica.estrella(); Musica.victoria(); } else Musica.derrota(); Musica.modo(calma()); DUELO.acaba(r, e.bandos.map(b => Math.round(b.vida)));
  }
  // Lo que duelo.js necesita de la partida
  const partida = { get en() { return escena === ESCENAS.bolas && e && e.duo ? e.duo : null; }, get viva() { return !!this.en && estado === 'juego'; }, get mazo() { return mazo.length === POR_MAZO ? mazo : MAZOS[0]; }, recibe, acaba: acabaDuo, carta(c) { const d = this.en; if (d && d.manda && c.p === d.n && [c.n, c.k, c.x, c.y].every(Number.isFinite) && TODAS[c.k] && c.n > d.visto && !d.cartas.some(o => o.n === c.n)) { d.cartas.push({ n: c.n, k: c.k, x: c.x, y: c.y, t: 0 }); d.cartas.sort((a, b) => a.n - b.n); } }, manda() { const d = this.en; if (d && !d.manda) { d.manda = true; d.epoca++; d.orden = 0; d.visto = 0; d.mias = 0; d.pend = []; d.cartas = []; } }, valida, icono, entiende: m => Array.isArray(m) && m.length === POR_MAZO && m.every(k => TODAS.includes(k)) && new Set(m).size === POR_MAZO, calma };
  // Para las pruebas: dos jugadores automáticos frente a frente, sin dibujar nada
  function simula(r, listo, cada = 1.2, quita, lista) {
    const mio = mazo; if (lista) mazo = lista; ronda = r; puntos = 0; empieza(true); mazo = mio; if (quita) { const c = e.bandos[0].cola; c.splice(c.indexOf(quita), 1); } let p = 0; const pasoD = 1 / 30, vida = {}; for (let i = 0; i < 30 * (DURA + PRORROGA + 5) && estado === 'juego'; i++) { if ((p -= pasoD) <= 0) { p = cada * (.7 + Math.random() * .6); piensa(0, listo); } paso(pasoD); } return { gana: estado === 'victoria', dura: Math.round(DURA - e.tiempo), vidas: e.bandos.map(b => Math.round(b.vida / FUERTE.vida * 100)), usadas: e.bandos.map(b => b.usadas), puntos, medallas: (e.medallas || []).map(Number).join('') };
  }
  window.BOLAS = { pintor, partida, pone, saca_foto, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, get L() { return L; }, CARTAS, TODAS, FUERTE, centro, get mazo() { return mazo; }, cambia, ronda: n => { ve('bolas'); ronda = n; puntos = 0; empieza(true); }, juega, saca, acaba, simula, px, py };

  // ---------- Guía ----------
  function escenario(cartas, choco = 10, suyos = []) { ronda = 0; empieza(true); Object.assign(e, { rival: false, cartel: 0, frase: null, prox: 999, jugadas: 1 }); const b = e.bandos[0]; b.choco = choco; b.cola = [...cartas, ...TODAS.filter(k => !cartas.includes(k))]; for (const [k, x, y] of suyos) { const u = saca(1, k, x, y); u.nace = 0; } }
  const lanza = (T, D, t0, i, x, y) => D.arrastra(T, t0, t0 + .9, () => { const m = L.m[i]; return [m.x + m.w / 2, m.y + m.h / 2]; }, () => [px(x), py(y) + alza]);
  GUIAS.bolas = {
    titulo: '¡Guerra de bolas!', color: '#2f86c9', sitio: 'arriba', debe: () => [...TODAS, 'mazo', 'arrastrar', 'tazas', 'alcance', 'fuerte', 'prisa', 'medallas', 'duelo'],
    demos: [
      { k: ['mazo'], t: 'Tu mazo', x: () => 'Antes de jugar, elige ocho cartas. Toca para poner o quitar.', dur: 4.5, sitio: 'abajo', prepara: () => { escenario(MAZOS[0].slice(0, 4)); estado = 'mazo'; mira = 'tarugo'; } },
      { k: ['arrastrar', 'manza'], t: 'Arrastra una carta', x: () => 'Ponla en tu mitad. Manza corre mucho y aguanta poco.', dur: 6, prepara: () => escenario(['manza', 'sergio', 'david', 'alud'], 10, [['borja', 46, 130]]), cada: (T, D) => lanza(T, D, .7, 0, 46, 210) },
      { k: ['tazas'], t: 'Chocolate', x: () => 'Cada carta cuesta tazas. Se rellenan solas.', dur: 5.5, prepara: () => escenario(['fran', 'manza', 'sergio', 'david'], 5.4), cada: (T, D) => { lanza(T, D, .6, 0, 154, 200); lanza(T, D, 3.2, 1, 46, 200); } },
      { k: ['alberto'], t: 'Alberto', x: () => 'Llega tarde, pero pega fortísimo.', dur: 7.5, prepara: () => escenario(['alberto', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 128]]), cada: (T, D) => lanza(T, D, .5, 0, 46, 215) },
      { k: ['sergio'], t: 'Sergio', x: () => 'Aguanta mucho y duerme a quien se acerca.', dur: 7, prepara: () => { escenario(['sergio', 'manza', 'david', 'alud'], 10, [['borja', 40, 140], ['borja', 54, 136]]); }, cada: (T, D) => lanza(T, D, .4, 0, 46, 205) },
      { k: ['fran'], t: 'Fran', x: () => 'Va directo al fuerte y tumba lo que pilla.', dur: 7, prepara: () => escenario(['fran', 'manza', 'sergio', 'david'], 10, [['borja', 150, 96], ['cayetana', 154, 84]]), cada: (T, D) => lanza(T, D, .4, 0, 154, 185) },
      { k: ['david'], t: 'David', x: () => 'Dispara de lejos y su sonrisa los deja tontos.', dur: 6.5, prepara: () => escenario(['david', 'manza', 'sergio', 'alud'], 10, [['pelayo', 46, 150]]), cada: (T, D) => lanza(T, D, .4, 0, 50, 225) },
      { k: ['carla'], t: 'Carla', x: () => 'Sus bastones atraviesan. Más kilómetros, más daño.', dur: 9, prepara: () => escenario(['carla', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 106], ['borja', 46, 88], ['cayetana', 46, 74]]), cada: (T, D) => lanza(T, D, .2, 0, 60, 270) },
      { k: ['tarugo'], t: 'El Tarugo', x: () => 'Bajito y fuerte. Ve a uno y embiste.', dur: 6, prepara: () => escenario(['tarugo', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 140]]), cada: (T, D) => lanza(T, D, .4, 0, 46, 225) },
      { k: ['charlas'], t: 'Los Charlas', x: () => 'Hablan tanto que frenan al rival y le dan dolor de cabeza.', dur: 7, prepara: () => escenario(['charlas', 'manza', 'sergio', 'david'], 10, [['borja', 38, 128], ['borja', 54, 126], ['cayetana', 46, 108]]), cada: (T, D) => lanza(T, D, .3, 0, 46, 190) },
      { k: ['tiopaco'], t: 'El tío Paco', x: () => 'Un carajillo anima al grupo. El otro lo cura.', dur: 7.5, prepara: () => { escenario(['tiopaco', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 120], ['borja', 56, 112]]); for (const [k, x] of [['manza', 36], ['david', 58]]) saca(0, k, x, 232).nace = 0; }, cada: (T, D) => lanza(T, D, .2, 0, 46, 222) },
      { k: ['obelix'], t: 'Obelix', x: () => 'Todos repiten. Cuanto más comen, más gordos y más lentos.', dur: 9, prepara: () => { escenario(['obelix', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 148], ['borja', 34, 138], ['cayetana', 58, 130]]); saca(0, 'muneco', 46, 190).nace = 0; }, cada: (T, D) => lanza(T, D, .2, 0, 46, 214) },
      { k: ['botas'], t: 'Botas de esquí', x: () => 'Su olor envenena la zona donde caen.', dur: 6.5, prepara: () => escenario(['botas', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 126], ['borja', 38, 118], ['borja', 56, 116]]), cada: (T, D) => lanza(T, D, .3, 0, 46, 140) },
      { k: ['muneco'], t: 'Muñeco de nieve', x: () => 'Todos se paran a pegarle. Protege tu fuerte.', dur: 7, prepara: () => escenario(['muneco', 'manza', 'sergio', 'david'], 10, [['tristan', 154, 120]]), cada: (T, D) => lanza(T, D, .3, 0, 104, 215) },
      { k: ['remonte'], t: 'El remonte', x: () => 'Van bajando miniesquiadores. Si lo derriban, saltan dos más.', dur: 8, prepara: () => escenario(['remonte', 'manza', 'sergio', 'david'], 10, [['borja', 154, 70]]), cada: (T, D) => lanza(T, D, .2, 0, 46, 205) },
      { k: ['canon'], t: 'Cañón de nieve', x: () => 'Dispara de lejos y deja helado al que pilla.', dur: 7, prepara: () => escenario(['canon', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 140], ['borja', 154, 100]]), cada: (T, D) => lanza(T, D, .2, 0, 78, 204) },
      { k: ['choco'], t: 'Máquina de chocolate', x: () => 'Da una taza cada poco. Ponla lejos del rival.', dur: 9, prepara: () => escenario(['choco', 'manza', 'sergio', 'david'], 6), cada: (T, D) => lanza(T, D, .2, 0, 100, 240) },
      { k: ['forfait'], t: 'Caseta del forfait', x: () => 'Los rivales se paran a hacer cola.', dur: 6.5, prepara: () => escenario(['forfait', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 158], ['borja', 38, 146], ['borja', 56, 144]]), cada: (T, D) => lanza(T, D, .2, 0, 46, 196) },
      { k: ['iglu'], t: 'El iglú', x: () => 'Esconde y cura a dos. Salen de golpe si viene alguien.', dur: 9, prepara: () => { escenario(['iglu', 'manza', 'sergio', 'david'], 10, [['pelayo', 46, 96]]); for (const [k, x, y] of [['manza', 40, 236], ['tarugo', 54, 232]]) { const u = saca(0, k, x, y); u.nace = 0; u.vida *= .5; } }, cada: (T, D) => lanza(T, D, .1, 0, 46, 196) },
      { k: ['alud', 'camarero'], t: 'Alud y camarero', x: () => 'Van donde quieras. El camarero frena a todos.', dur: 8, prepara: () => escenario(['camarero', 'alud', 'manza', 'sergio'], 10, [['pelayo', 46, 126], ['borja', 40, 116], ['cayetana', 54, 112]]), cada: (T, D) => { lanza(T, D, .4, 0, 46, 160); lanza(T, D, 3, 1, 46, 172); } },
      { k: ['alcance'], t: 'Cuidado con el círculo', x: () => 'Para pegar al fuerte hay que entrar. Id varios juntos.', dur: 6.5, sitio: 'abajo', prepara: () => { escenario(MAZOS[0].slice(0, 4), 3); for (const [k, x, y] of [['sergio', 46, 138], ['manza', 40, 162], ['david', 52, 176]]) saca(0, k, x, y).nace = 0; } },
      { k: ['fuerte', 'prisa'], t: 'Derriba su fuerte', x: () => 'Tienes tres minutos. En el último, chocolate doble.', dur: 6.5, sitio: 'abajo', prepara: () => { escenario(MAZOS[0].slice(0, 4), 3); e.tiempo = FINAL + 1.5; e.bandos[1].vida = 420; for (const [k, x, y] of [['sergio', 80, 62], ['manza', 118, 58], ['david', 100, 88]]) saca(0, k, x, y).nace = 0; }, cada: () => { if (e.bandos[1].vida < 60) e.bandos[1].vida = 60; } },
      { k: ['medallas'], t: 'Tres medallas', x: () => `Ganar, acabar con tu fuerte al ${MEDALLAS.fuerte}% y derribar el suyo.`, dur: 4.5, prepara: () => escenario(MAZOS[0].slice(0, 4)), sobre: () => { if (bonito()) { for (let i = 0; i < 3; i++) DIBUJO.medalla(W / 2 - 36 + i * 36, py(196) + Math.sin(t * 4 + i) * 3, 13, true); return; } for (let i = 0; i < 3; i++) g.drawImage(MEDALLA[1], Math.floor(W / 2 - 44 + i * 33), Math.floor(py(190) + Math.sin(t * 4 + i) * 3)); } },
      { k: ['duelo'], t: 'Duelo', x: () => 'Reta a un amigo con un enlace. Cada uno en su móvil.', dur: 5, prepara: () => { escenario(MAZOS[0].slice(0, 4)); for (const [l, k, x, y] of [[0, 'manza', 46, 215], [1, 'alberto', 154, 85]]) saca(l, k, x, y).nace = 0; }, sobre: () => DUELO.muestra(W / 2, Math.floor(py(RIO) - 31)) }
    ]
  };
})();
