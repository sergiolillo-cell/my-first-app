// Misión final, la vuelta a casa: David conduce su eléctrico negro contra un cielo lleno de bulos. Se arrastra para moverse, dispara solo.
(() => {
  // ---------- Ajustes de dificultad (n = vuelta, desde 0) ----------
  const DANO = { bit: 9, bola: 11, nube: 8, anillo: 12, choque: 16, linea: 25, calor: 14, chip: 9, puno: 16, copa: 12, astro: 9 };   // batería que quita cada cosa
  const CADENCIA = [.27, .15], VENENO = 74, PILA = { cada: 13, da: 14 }, DOSIS = { cada: 17, dura: 7 };          // segundos entre disparos sin y con Manza
  const MISIL = { cada: 2, dano: 3, espera: .55 }, ONDA = { dano: 7, porBaja: 8, vel: 330 }, ESCUDO = 8;
  const MEDALLAS = { bateria: 50, racha: 80, puntos: 500 };
  const VIDA = { chip: 1, avion: 2, gorro: 5, antena: 4, tierra: 7 }, PUNTOS = { chip: 20, avion: 40, gorro: 70, antena: 80, tierra: 120 };
  const DUREZA = [1, 1.6, 2.2, 3, 3.7];                                          // la vida de los bulos crece con cada mejora del coche
  // Cada sector son dos o tres oleadas (filas de arriba abajo). Al acabarlo, un amigo monta su mejora.
  const SECTORES = [
    [['chip', 'chip'], ['chip', 'chip', 'chip']],
    [['avion', 'chip', 'chip'], ['avion', 'avion', 'chip']],
    [['gorro', 'avion', 'chip'], ['gorro', 'gorro', 'avion']],
    [['antena', 'gorro', 'chip', 'chip'], ['antena', 'avion', 'antena', 'gorro'], ['gorro', 'antena', 'gorro', 'avion']],
    [['tierra', 'antena', 'gorro', 'avion'], ['tierra', 'gorro', 'tierra', 'antena'], ['antena', 'tierra', 'gorro', 'tierra']]
  ];
  const MEJORAS = [
    { q: 'manza', titulo: 'Prisa de Manza', texto: '«¡Venga, venga, que no llegamos!» Disparas el doble de rápido.' },
    { q: 'alberto', titulo: 'Misiles tardones', texto: '«Salgo ya. Bueno, en cinco minutos». Llegan tarde, pero llegan.' },
    { q: 'sergio', titulo: 'Cañón de ronquidos', texto: '«Zzz… ¿eh? ¿Qué?» Con la barra llena, toca y barre el cielo.' },
    { q: 'fran', titulo: 'Escudo intolerante', texto: '«Ni gluten ni bulos». Para un golpe y se recarga solo.' }
  ];
  const JEFE = { vida: 390, expuesto: 5, premio: 3000, talla: .6, cartel: 44 };                 // talla: tamaño del Señor Bulo; cartel: lo que cuelga por debajo de él lo que grita
  // Lo que grita el jefe es su escudo: hay que desmontarlo a tiros
  const BULOS = [
    { grito: '¡NOS FUMIGAN!', dato: 'Es vapor de agua helado', ataque: 'estelas' },
    { grito: '¡NOS METIERON UN CHIP!', dato: 'No cabe por la aguja', ataque: 'chips' },
    { grito: '¡EL CLIMA NO CAMBIA!', dato: 'El termómetro no opina', ataque: 'calor' },
    { grito: '¡LAS VACUNAS SON MALAS!', dato: 'Salvan millones de vidas', ataque: 'punos' },
    { grito: '¡CON DOS REPETIDORES EL GPS NO TRIANGULA!', dato: 'El GPS usa satélites', ataque: 'gps' },
    { grito: '¡TENGO EL SANTO GRIAL EN MI CASA!', dato: 'Es una leyenda medieval', ataque: 'grial' },
    { grito: '¡TE HAGO UNA CARTA ASTRAL!', dato: 'Acierta como el azar', ataque: 'astral' }
  ];
  // Cada combate los baraja: uno de los cuatro primeros para empezar, uno de los tres últimos después y el resto al azar. Cada bulo aguanta más que el anterior
  const AGUANTE = n => (85 + 15 * Math.min(n, 3)) * (1 + Math.floor(n / 4) * .25);
  const orden = () => { const mezcla = l => l.map(b => [Math.random(), b]).sort((a, b) => a[0] - b[0]).map(x => x[1]), a = mezcla(BULOS.slice(0, 4)), b = mezcla(BULOS.slice(4)); return [a.shift(), b.shift(), ...mezcla([...a, ...b])]; };
  const EXCUSAS = ['¡Lo leí en un grupo!', '¡Me lo dijo mi cuñado!', '¡Investiga un poco!', '¡Eso no sale en la tele!', '¡Tengo un vídeo!'];
  // Caben en una línea del rótulo: 20 letras como mucho
  const DAVID = ['Yo conduzco.', 'Ni despeinado.', '¿Y mi pelo? Perfecto.', 'De nada, planeta.', 'Y con una mano.', 'Sonrío y se caen.'], AY = ['¡El pelo no!', '¡Recién peinado!', '¡Eh, la cazadora!'];
  const AL_GANAR = ['Manza: «¡Vamos, que hay atasco!». David: «Yo nunca espero».', 'Alberto: «¿Ya ha empezado?». Todos: «¡TARDÓN!»', 'Sergio: «¿Me he perdido algo? Zzz…»', 'Fran: «Cero bulos, cero gluten».'];
  const AL_PERDER = ['David: «Era para dar emoción».', 'Manza: «¡Te dije que corrieras!»', 'Alberto: «Yo llegaba ahora a ayudar».', 'David: «Al menos salgo guapo».'];

  // Demo: con la misión sin abrir se juega solo el jefe, con todas las mejoras. No guarda récord ni medallas ni abre la misión
  let demo = false;
  let e, estado = 'juego', tEstado = 0, vuelta = 0, puntos = 0, record = +lee('bulos.record') || 0, L = {};
  function mide() { const techo = arriba + 48, yo = H - abajo - (W > H ? 16 : H > 400 ? 64 : 36);                       // debajo del coche queda sitio para el dedo
    L = { techo, yo, hy: Math.floor(H * (W > H ? .58 : .64)), izq: 22, der: W - 22, tope: yo - 34 }; if (e) e.x = Math.max(L.izq, Math.min(L.der, e.x)); }

  // ---------- Partida ----------
  function empieza(seguir, sector = 0) {
    if (!seguir) { vuelta = 0; puntos = 0; }
    e = { sector, ola: 0, nivel: Math.min(4, sector), x: W / 2, vx: 0, bat: 100, inmune: 0, tiro: 0, tMisil: 1, carga: 0, escudo: sector >= 4 ? 1 : 0, tEscudo: 0, dosis: 0, racha: 0, maxRacha: 0, bajas: 0, reintento: sector > 0, form: null, enemigos: [], balas: [], misiles: [], malas: [], nubes: [], cosas: [], ondas: [], trozos: [], textos: [], rayos: [], bocadillo: null, prox: 4, temblor: 0, jefe: null, espera: 1.2, ataca: 2, cartel: 0, dedo: null, movido: false, hito: null };
    estado = 'juego'; tEstado = 0; Musica.modo('bulos'); if (sector >= SECTORES.length) sacaJefe(); else e.cartel = 2;
    if (!seguir && !sector) dice(DAVID[0]);
  }
  // Los avisos salen arriba: la zona del coche se deja libre para ver y para el dedo
  const letrero = (texto, c, x = W / 2, y = L.techo + (e.jefe ? 128 : 24)) => { for (const o of e.textos) if (Math.abs(o.y - o.t * 18 - y) < 11) o.y -= 11; e.textos.push({ texto, c, x, y, t: 0 }); };
  const dice = (texto, quien = 'david') => { e.bocadillo = { quien, texto, ancho: 130, t: 1.1 + texto.length * .045 }; };
  const chispas = (n, x, y, c) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 20 + Math.random() * 90; e.trozos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: .25 + Math.random() * .35, c: Array.isArray(c) ? alAzar(c) : c }); } };
  const fuerza = () => 1 + vuelta * .18;

  // Formación: entran volando a su sitio, se mecen de lado a lado y bajan un escalón en cada extremo
  function ola() {
    const filas = SECTORES[e.sector][e.ola], n = Math.max(5, Math.min(W > H ? 10 : 7, Math.floor((W - 34) / 29))), paso = 29; e.form = { x: 0, y: 0, dir: Math.random() < .5 ? 1 : -1, n, paso };
    filas.forEach((k, f) => { const m = k === 'tierra' || k === 'antena' ? Math.ceil(n / 2) : n; for (let i = 0; i < m; i++) { const px = W / 2 + (i - (m - 1) / 2) * (m === n ? paso : paso * 1.9); e.enemigos.push({ k, px, py: L.techo + 20 + f * 25, x: f % 2 ? W + 30 : -30, y: L.techo - 20, vida: Math.ceil(VIDA[k] * fuerza() * DUREZA[e.sector]), entra: .1 + i * .07 + f * .22, golpe: 0, fase: Math.random() * 6, pica: null, avisa: 0 }); } });
    e.total = e.enemigos.length; e.ataca = 1.8;
  }
  function trasOla() {
    e.ola++; puntos += 200; if (e.ola < SECTORES[e.sector].length) { e.espera = 1.3; if (Math.random() < .5) dice(alAzar(DAVID)); return; }
    e.ola = 0; e.sector++; if (e.sector <= MEJORAS.length) { e.hito = { ...MEJORAS[e.sector - 1], t: 0 }; estado = 'hito'; tEstado = 0; e.dedo = null; limpia(); Musica.premio(); } else sacaJefe();
  }
  const limpia = () => { e.malas = []; e.nubes = []; e.rayos = []; };
  function monta() { if (estado !== 'hito' || tEstado < .5) return; e.nivel = e.sector; e.bat = Math.min(100, e.bat + 25); if (e.nivel >= 4) e.escudo = 1; if (e.nivel === 3) e.carga = 100; estado = 'juego'; tEstado = 0; e.espera = 1.2; e.cartel = 2; e.hito = null; Musica.dosis(); chispas(24, e.x, L.yo - 16, ['#ffc23d', '#7de3f2', '#fff']); }

  // ---------- Controles ----------
  function pulsa(x, y, id) { if (estado === 'hito') return monta(); if (estado !== 'juego') return; if (e.dedo) return onda(); e.dedo = { id, x0: x, ex: e.x, x, t: 0, mov: 0 }; }
  function mueve(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; d.x = x; d.mov = Math.max(d.mov, Math.abs(x - d.x0)); if (d.mov > 8) e.movido = true; }
  function suelta(x, y, id) { const d = e && e.dedo; if (!d || d.id !== id) return; if (estado === 'juego' && d.t < .24 && d.mov < 7) onda(); e.dedo = null; }
  function onda() { if (estado !== 'juego' || e.nivel < 3 || e.carga < 100) return; e.carga = 0; e.ondas.push({ x: e.x, y: L.yo - 30, dados: new Set() }); e.temblor = .35; Musica.onda(); letrero('¡ZZZZZ!', '#c9b5ff'); }

  // ---------- Daño ----------
  function golpe(n) {
    if (e.inmune > 0 || estado !== 'juego') return false;
    if (e.escudo > 0) { e.escudo = 0; e.tEscudo = ESCUDO; e.inmune = .7; Musica.rebota(); letrero('¡Intolerante!', '#7dffcf'); chispas(16, e.x, L.yo - 18, ['#7dffcf', '#fff']); return true; }
    e.bat = Math.max(0, e.bat - n); e.racha = 0; e.inmune = 1; e.temblor = .3; Musica.impacto(); chispas(12, e.x, L.yo - 16, ['#ffc23d', '#ff5f6e']); letrero(`-${n}%`, '#ff8d96'); if (!e.jefe && Math.random() < .35) dice(alAzar(AY)); if (e.bat <= 0) acaba('derrota'); return true;
  }
  function hiere(b, n) {
    b.vida -= n; b.golpe = .09; if (b.vida > 0) return; b.muerto = 1; puntos += Math.round(PUNTOS[b.k] * fuerza()); e.racha++; e.maxRacha = Math.max(e.maxRacha, e.racha); e.bajas++; if (e.nivel >= 3) sube(ONDA.porBaja); Musica.revienta(b.k === 'chip' ? 0 : b.k === 'avion' ? 1 : 2); chispas(9, b.x, b.y, COLOR[b.k]);
    if (e.racha && e.racha % 25 === 0) letrero(`¡Racha ${e.racha}!`, '#ffe06b'); if (e.bajas % PILA.cada === 0) e.cosas.push({ k: 'pila', x: b.x, y: b.y }); else if (e.bajas % DOSIS.cada === 0) e.cosas.push({ k: 'dosis', x: b.x, y: b.y });
  }
  function sube(n) { const a = e.carga; e.carga = Math.min(100, e.carga + n); if (a < 100 && e.carga >= 100) Musica.cargado(); }
  const COLOR = { chip: ['#4fd18b', '#ffc23d'], avion: ['#fff', '#8fb8ff'], gorro: ['#dfe7f5', '#aebbd8'], antena: ['#ff5f6e', '#c9cfe0'], tierra: ['#4aa3e0', '#4fae4a', '#a8794a'] };

  // ---------- Reglas ----------
  function paso(dt) {
    tEstado += dt; e.temblor = Math.max(0, e.temblor - dt); for (const x of e.textos) x.t += dt; e.textos = e.textos.filter(x => x.t < 1.1);
    for (const p of e.trozos) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.vida -= dt; } e.trozos = e.trozos.filter(p => p.vida > 0); if (e.bocadillo && (e.bocadillo.t -= dt) <= 0) e.bocadillo = null;
    if (estado !== 'juego') { if (estado === 'victoria' && e.jefe) { e.jefe.t += dt; if (tEstado < 1.8 && Math.random() < .25) { chispas(10, W / 2 + Math.random() * 110 - 55, L.techo + 20 + Math.random() * 55, ['#ffc23d', '#ff5f6e', '#fff', '#5b8fe0']); Musica.revienta(2); } } return; }
    // coche
    if (e.dedo) e.dedo.t += dt; const dir = teclas.has('ArrowRight') - teclas.has('ArrowLeft'); let vx = 0; if (dir) { vx = dir * 190; e.movido = true; } else if (e.dedo) vx = Math.max(-330, Math.min(330, (Math.max(L.izq, Math.min(L.der, e.dedo.ex + (e.dedo.x - e.dedo.x0) * 1.5)) - e.x) * 14));
    e.vx += (vx - e.vx) * Math.min(1, dt * 18); e.x = Math.max(L.izq, Math.min(L.der, e.x + e.vx * dt)); e.inmune = Math.max(0, e.inmune - dt); e.dosis = Math.max(0, e.dosis - dt); e.cartel = Math.max(0, e.cartel - dt);
    if (e.nivel >= 4 && !e.escudo && (e.tEscudo -= dt) <= 0) { e.escudo = 1; Musica.recarga(); }
    const hay = e.enemigos.length || (e.jefe && e.jefe.fase !== 'entra'), y0 = L.yo - 30;
    if (hay && (e.tiro -= dt) <= 0) {
      e.tiro = CADENCIA[+(e.nivel >= 1)]; Musica.disparo(e.nivel); const b = (dx, vx = 0) => e.balas.push({ x: e.x + dx, y: y0, vx }); if (e.nivel >= 3) { b(-7); b(7); } else b(0); if (e.dosis > 0) { b(-9, -62); b(9, 62); }
    }
    if (hay && e.nivel >= 2 && (e.tMisil -= dt) <= 0) { e.tMisil = MISIL.cada; Musica.misil(); for (const s of [-1, 1]) e.misiles.push({ x: e.x + s * 20, y: L.yo - 14, vx: s * 40, vy: -26, t: 0 }); }
    pasoBalas(dt); if (e.enemigos.length) pasoFormacion(dt); if (e.jefe) pasoJefe(dt); if (estado !== 'juego') return; pasoMalas(dt); if (estado !== 'juego') return;
    // siguiente oleada
    if (!e.enemigos.length && !e.jefe) { if (e.viva) { e.viva = false; trasOla(); if (estado !== 'juego') return; } else if ((e.espera -= dt) <= 0) { ola(); e.viva = true; } }
    if (!e.bocadillo && (e.prox -= dt) < 0) { e.prox = 13 + Math.random() * 8; if (!e.jefe) dice(alAzar(DAVID)); }
  }
  function blancos() { const l = e.enemigos.filter(b => b.entra <= 0); return l; }
  function pasoBalas(dt) {
    const j = e.jefe; for (const b of e.balas) { b.y -= 340 * dt; b.x += (b.vx || 0) * dt; for (const x of e.enemigos) if (!x.muerto && Math.abs(x.x - b.x) < 13 && Math.abs(x.y - b.y) < 11) { b.fin = 1; hiere(x, 1); break; } if (!b.fin && j) tocaJefe(b, 1); } e.balas = e.balas.filter(b => !b.fin && b.y > L.techo - 6);
    for (const m of e.misiles) {
      // tardón: primero se lo piensa y luego va derecho a por el más cercano
      m.t += dt; if (m.t < MISIL.espera) { m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= 1 - dt * 3; continue; }
      const o = j ? { x: j.x, y: j.y + (j.escudo > 0 ? 66 : 10) } : blancos().filter(x => !x.muerto).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0], v = Math.min(260, 60 + (m.t - MISIL.espera) * 330);
      if (o) { const d = Math.hypot(o.x - m.x, o.y - m.y) || 1; m.vx += ((o.x - m.x) / d * v - m.vx) * Math.min(1, dt * 9); m.vy += ((o.y - m.y) / d * v - m.vy) * Math.min(1, dt * 9); } else m.vy = -v; m.x += m.vx * dt; m.y += m.vy * dt; if (Math.random() < .4) e.trozos.push({ x: m.x, y: m.y + 4, vx: 0, vy: 20, vida: .25, c: '#ffb36b' });
      for (const x of e.enemigos) if (!m.fin && !x.muerto && Math.hypot(x.x - m.x, x.y - m.y) < 13) { m.fin = 1; hiere(x, MISIL.dano); chispas(6, m.x, m.y, ['#ffc23d', '#ff8a3c']); } if (!m.fin && j) tocaJefe(m, MISIL.dano);
    } e.misiles = e.misiles.filter(m => !m.fin && m.t < 7 && m.y > L.techo - 14);
    for (const o of e.ondas) { o.y -= ONDA.vel * dt; for (const x of e.enemigos) if (!x.muerto && !o.dados.has(x) && x.entra <= 0 && Math.abs(x.y - o.y) < 14) { o.dados.add(x); hiere(x, ONDA.dano); } for (const m of e.malas) if (m.y > o.y - 8) m.fin = 1; for (const n of e.nubes) if (n.y > o.y - 8) n.fin = 1; if (j && !o.dados.has(j) && o.y < j.y + 34) { o.dados.add(j); tocaJefe({ x: j.x, y: j.y + (j.escudo > 0 ? JEFE.cartel : 0) }, 22); } } e.ondas = e.ondas.filter(o => o.y > L.techo - 20);
    e.enemigos = e.enemigos.filter(x => !x.muerto);
  }
  function pasoFormacion(dt) {
    const f = e.form, vivos = e.enemigos, prisa = 1 - vivos.length / e.total, v = 13 + e.sector * 3 + vuelta * 4 + prisa * 34; let borde = false, abajoY = 0;
    if (vivos.every(x => x.entra <= 0 || x.pica)) f.x += f.dir * v * dt;
    for (const x of vivos) {
      x.golpe = Math.max(0, x.golpe - dt); const hx = x.px + f.x, hy = x.py + f.y;
      if (x.entra > 0) { x.entra -= dt; continue; }
      if (x.pica) { // en picado a por el coche; si falla, vuelve por arriba
        const p = x.pica; p.t += dt; x.y += (92 + e.sector * 10 + vuelta * 10) * dt; x.x += Math.max(-58, Math.min(58, (e.x - x.x) * 1.6)) * dt + Math.sin(p.t * 7) * 28 * dt; if (Math.abs(x.x - e.x) < 23 && Math.abs(x.y - (L.yo - 14)) < 17) { if (golpe(DANO.choque)) hiere(x, 99); } if (x.y > H + 20) { x.pica = null; x.y = L.techo - 24; x.x = hx; } continue;
      }
      x.x += (hx - x.x) * Math.min(1, dt * 5); x.y += (hy + Math.sin(t * 3 + x.fase) * 1.5 - x.y) * Math.min(1, dt * 5); if (Math.abs(x.x - hx) < 12) { if ((f.dir > 0 && hx > W - 17) || (f.dir < 0 && hx < 17)) borde = true; } abajoY = Math.max(abajoY, x.y);
      if (x.avisa > 0 && (x.avisa -= dt) <= 0) { const a = Math.atan2(L.yo - 16 - x.y, e.x - x.x), w = 98 + e.sector * 6 + vuelta * 12; e.malas.push({ k: 'anillo', x: x.x, y: x.y + 8, vx: Math.cos(a) * w, vy: Math.sin(a) * w }); Musica.picado(); }
    }
    if (borde) { f.dir = -f.dir; f.y += 7 + e.sector; } if (abajoY > L.tope - 22) { golpe(DANO.linea); f.y -= 90; letrero('¡Demasiado cerca!', '#ff8d96'); }
    if ((e.ataca -= dt) > 0) return; e.ataca = Math.max(.3, 1.3 - e.sector * .19 - vuelta * .12) * (.7 + Math.random() * .6);
    const l = vivos.filter(x => x.entra <= 0 && !x.pica && x.avisa <= 0 && x.y > L.techo); if (!l.length) return; const x = alAzar(l), w = VENENO + e.sector * 7 + vuelta * 10;
    if (x.k === 'tierra' || (x.k === 'chip' && e.sector && Math.random() < .4)) { if (vivos.filter(o => o.pica).length < 2 + (e.sector > 3)) { x.pica = { t: 0 }; Musica.picado(); } }
    else if (x.k === 'avion') e.nubes.push({ x: x.x, y: x.y + 10, r: 7, t: 0 }); else if (x.k === 'gorro') { const s = Math.random() < .5 ? -1 : 1; e.malas.push({ k: 'bola', x: x.x, y: x.y + 8, vx: s * (34 + Math.random() * 30), vy: w }); } else if (x.k === 'antena') x.avisa = .55; else e.malas.push({ k: 'bit', x: x.x, y: x.y + 8, vx: 0, vy: w });
  }
  function pasoMalas(dt) {
    const cy = L.yo - 15; for (const m of e.malas) { m.x += m.vx * dt; m.y += m.vy * dt; if ((m.k === 'bola' || m.k === 'copa') && ((m.x < 8 && m.vx < 0) || (m.x > W - 8 && m.vx > 0))) m.vx = -m.vx; if (m.k === 'chip') { m.vx += Math.max(-46, Math.min(46, e.x - m.x)) * dt * 1.6; m.vy = Math.min(112 + vuelta * 10, m.vy + 90 * dt); } if (!m.fin && Math.abs(m.x - e.x) < 20 && Math.abs(m.y - cy) < 11) { if (golpe(DANO[m.k])) m.fin = 1; if (estado !== 'juego') return; } } e.malas = e.malas.filter(m => !m.fin && m.y < H + 12 && m.x > -30 && m.x < W + 30 && m.y > -20);
    for (const n of e.nubes) { n.t += dt; n.y += (n.v || 34 + e.sector * 3) * dt; n.r = Math.min(12, n.r + dt * 4); if (Math.abs(n.x - e.x) < 15 + n.r && Math.abs(n.y - cy) < 8 + n.r) { if (golpe(DANO.nube)) n.fin = 1; if (estado !== 'juego') return; } } e.nubes = e.nubes.filter(n => !n.fin && n.y < H + 14);
    for (const c of e.cosas) { c.y += 52 * dt; if (Math.abs(c.x - e.x) < 25 && Math.abs(c.y - cy) < 18) { c.fin = 1; if (c.k === 'pila') { e.bat = Math.min(100, e.bat + PILA.da); letrero(`+${PILA.da}%`, '#7dffcf'); Musica.recarga(); } else { e.dosis = DOSIS.dura; letrero('¡Dosis de refuerzo!', '#7de3f2'); Musica.dosis(); } } } e.cosas = e.cosas.filter(c => !c.fin && c.y < H + 14);
    for (const r of e.rayos) { r.t += dt; if (r.k === 'repe') continue; if (r.k === 'avion') { r.x += r.v * dt; if ((r.cae -= Math.abs(r.v) * dt) <= 0) { r.cae = 25; if (r.x > 4 && r.x < W - 4 && Math.abs(r.x - r.hueco) > 33) e.nubes.push({ x: r.x, y: r.y + 8, r: 6, t: 0, v: 62 + vuelta * 8 }); } if (r.x < -40 || r.x > W + 40) r.fin = 1; continue; }
      const aviso = r.k === 'calor' ? .95 : .85, dura = r.k === 'calor' ? .55 : .3; if (!r.ya && r.t > aviso) { r.ya = 1; if (r.k === 'calor') Musica.llamarada(); else { Musica.impacto(); e.temblor = .35; } } if (r.ya && r.t < aviso + dura && Math.abs(r.x - e.x) < r.w / 2 + 12) golpe(r.k === 'calor' ? DANO.calor : DANO.puno); if (estado !== 'juego') return; if (r.t > aviso + dura + .25) r.fin = 1; } e.rayos = e.rayos.filter(r => !r.fin);
  }

  // ---------- Jefe final: el Señor Bulo ----------
  function sacaJefe() { limpia(); e.enemigos = []; const v = Math.round(JEFE.vida * fuerza()); e.jefe = { vida: v, max: v, fase: 'entra', t: 0, n: 0, escudo: 0, x: W / 2, y: L.techo - 80, golpe: 0, cae: 1, alza: 0, orden: orden() }; e.sector = SECTORES.length; e.nivel = 4; e.escudo = 1; e.carga = 100; Musica.modo('bulosjefe'); Musica.berrido(); e.temblor = .5; }
  const altura = () => L.techo + (W > H ? 40 : 45);
  function grita(j) { const b = j.orden[j.n % j.orden.length]; j.fase = 'grita'; j.t = 0; j.bulo = b; j.escudo = j.tope = Math.round(AGUANTE(j.n) * fuerza()); j.cae = 1; j.n++; e.temblor = .3; Musica.berrido(); }
  function tocaJefe(b, n) {
    const j = e.jefe; if (!j || j.fase === 'entra') return; const w = Math.min(92, W / 2 - 14);
    if (j.escudo > 0) { if (Math.abs(b.y - (j.y + JEFE.cartel)) > 17 || Math.abs(b.x - j.x) > w) return; b.fin = 1; j.escudo -= n; j.raja = .08; if (e.nivel >= 3) sube(n * .5); if (Math.random() < .3) chispas(1, b.x, b.y, '#fff8ea'); if (j.escudo > 0) return;
      j.escudo = 0; j.fase = 'expuesto'; j.t = 0; limpia(); puntos += 500; e.temblor = .3; Musica.desmonta(); chispas(34, j.x, j.y + JEFE.cartel - 4, ['#fff8ea', '#e2364f', '#ffc23d']); dice(alAzar(EXCUSAS), 'jefe'); e.cosas.push({ k: j.n % 2 ? 'pila' : 'dosis', x: j.x, y: j.y + 40 }); return; }
    if (Math.abs(b.x - j.x) > 44 || Math.abs(b.y - j.y) > 32) return; b.fin = 1; j.vida -= n; j.golpe = .07; puntos += 5 * n; if (Math.random() < .12) Musica.revienta(1); if (j.vida <= 0) { j.vida = 0; acaba('victoria'); }
  }
  function pasoJefe(dt) {
    const j = e.jefe; j.t += dt; j.golpe = Math.max(0, j.golpe - dt); j.raja = Math.max(0, (j.raja || 0) - dt); j.alza = Math.max(0, j.alza - dt); const amp = Math.max(8, Math.min(60, W / 2 - 92));
    if (j.fase === 'entra') { j.y += (altura() - j.y) * Math.min(1, dt * 1.8); if (j.t > 2.6) grita(j); return; }
    j.y = altura() + Math.sin(t * 2) * 3; j.x = W / 2 + Math.sin(t * .8) * amp; if (j.fase === 'expuesto') { if (j.t > JEFE.expuesto) grita(j); return; }
    if ((j.cae -= dt) > 0) return; const furia = 1 - .35 * (1 - j.vida / j.max) - vuelta * .06, a = j.bulo.ataque; j.alza = .5;
    if (a === 'estelas') { j.cae = 2.3 * furia; const s = Math.random() < .5 ? 1 : -1; e.rayos.push({ k: 'avion', x: s > 0 ? -20 : W + 20, y: j.y + 72, v: s * 150, t: 0, cae: 12, hueco: 34 + Math.random() * (W - 68) }); Musica.misil(); }
    else if (a === 'chips') { j.cae = .55 * furia; const s = Math.random() < .5 ? -1 : 1; e.malas.push({ k: 'chip', x: j.x + s * 38, y: j.y - 12, vx: s * 30, vy: 10 }); Musica.picado(); }
    else if (a === 'calor') { j.cae = 1.5 * furia; const w = 40; e.rayos.push({ k: 'calor', x: e.x, w, t: 0 }); if (W > 150) e.rayos.push({ k: 'calor', x: (e.x + W * (.35 + Math.random() * .3)) % W, w, t: 0 }); }
    else if (a === 'gps') { // dos repetidores a los lados que disparan por turnos
      j.cae = .85 * furia; if (!e.rayos.some(r => r.k === 'repe')) for (const s of [0, 1]) e.rayos.push({ k: 'repe', s, x: s ? W - 15 : 15, y: j.y + 78, t: 0 }); const s = j.turno = 1 - (j.turno || 0), x = s ? W - 15 : 15, y = j.y + 70, q = Math.atan2(L.yo - 16 - y, e.x - x), v = 112 + vuelta * 10; e.malas.push({ k: 'anillo', x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v }); Musica.picado(); }
    else if (a === 'grial') { j.cae = 1.05 * furia; const s = Math.random() < .5 ? -1 : 1; e.malas.push({ k: 'copa', x: j.x + s * 30, y: j.y + 58, vx: s * (55 + Math.random() * 45), vy: 84 + vuelta * 8 }); Musica.rebota(); }
    else if (a === 'astral') { j.cae = 1.9 * furia; const hueco = 30 + Math.random() * (W - 60), n = Math.floor(W / 30); for (let i = 0; i <= n; i++) { const x = 8 + i * (W - 16) / n; if (Math.abs(x - hueco) > 31) e.malas.push({ k: 'astro', x, x0: x, y: j.y + 66 + Math.sin(i * 1.7) * 13, vx: 0, vy: 72 + vuelta * 8, une: 0 }); } Musica.sonrisa(); }
    else { j.cae = 1.3 * furia; e.rayos.push({ k: 'puno', x: Math.max(24, Math.min(W - 24, e.x + e.vx * .15)), w: 34, t: 0 }); }
  }
  function acaba(s) {
    estado = s; tEstado = 0; e.dedo = null; limpia(); e.balas = []; e.misiles = []; e.ondas = [];
    if (s === 'victoria') { puntos += JEFE.premio + Math.round(e.bat) * 10; e.medallas = [true, !e.reintento && e.bat >= MEDALLAS.bateria, !e.reintento && e.maxRacha >= MEDALLAS.racha]; if (!demo) anotaMedallas('bulos.medallas', vuelta, e.medallas); puntos += e.medallas.filter(Boolean).length * MEDALLAS.puntos; e.pulla = alAzar(AL_GANAR); e.temblor = 1.2; Musica.estrella(); Musica.victoria(); dice('Vale… igual sí hace calor.', 'jefe'); if (!demo) guarda('bulos.ayuda', '1'); }
    else { e.pulla = alAzar(AL_PERDER); Musica.derrota ? Musica.derrota() : Musica.castigo(); chispas(40, e.x, L.yo - 16, ['#ffc23d', '#ff5f6e', '#fff']); }
    Musica.modo('menu'); e.nuevo = !demo && puntos > record; if (e.nuevo) { record = puntos; guarda('bulos.record', record); }
  }

  // ---------- Dibujos ----------
  const ov = (r, cx, cy, a, b, c) => { for (let y = -b; y <= b; y++) { const w = Math.round(a * Math.sqrt(1 - (y / (b + .5)) ** 2)); r(cx - w, cy + y, w * 2, 1, c); } };
  const cejas = (r, x, y, s = 1) => { r(x, y, 2, 1, TINTA); r(x + 2, y + 1, 2, 1, TINTA); r(x + 8 * s, y, 2, 1, TINTA); r(x + 8 * s - 2, y + 1, 2, 1, TINTA); };
  const BICHO = {
    chip: [22, 18, (r, k) => { for (let i = 0; i < 4; i++) { r(4 + i * 4, k ? 0 : 1, 2, 3, '#ffc23d'); r(4 + i * 4, k ? 15 : 14, 2, 3, '#ffc23d'); } r(2, 3, 18, 12, '#1f7a55'); r(3, 4, 16, 10, '#2fa574'); r(3, 4, 16, 1, '#7dffcf'); r(6, 7, 3, 3, '#fff'); r(13, 7, 3, 3, '#fff'); r(7, 8, 2, 2, TINTA); r(13, 8, 2, 2, TINTA); cejas(r, 6, 5); r(8, 12, 6, 1, TINTA); }],
    avion: [26, 18, (r, k) => { r(0, 7, 26, 3, '#c9d6ee'); r(0, 7, 26, 1, '#fff'); r(10, 0, 6, 5, '#8fb8ff'); ov(r, 13, 9, 6, 6, '#f4f8ff'); r(8, 5, 10, 2, '#4a6fb0'); r(9, 9, 2, 2, TINTA); r(15, 9, 2, 2, TINTA); cejas(r, 8, 7); r(11, 13, 4, 1, '#e2364f'); for (const x of [3, 20]) { r(x, 9, 4, 4, '#5b6480'); r(x + 1, 12 + k, 2, 4, '#dfe7f5'); } }],
    gorro: [22, 22, (r, k) => { for (let i = 0; i < 11; i++) r(11 - Math.ceil(i * .8) - 1, i, Math.ceil(i * .8) * 2 + 2, 1, i % 3 ? '#c3cfe6' : '#eef4ff'); r(6, 6, 2, 3, '#fff'); r(13, 5, 2, 4, '#93a2c4'); r(2, 10, 18, 3, '#dfe7f5'); r(2, 12, 18, 1, '#93a2c4'); r(4, 13, 14, 7, '#b98bd8'); r(6, 14, 3, 3, '#fff'); r(13, 14, 3, 3, '#fff'); r(7, 15, 2, 2, TINTA); r(13, 15, 2, 2, TINTA); r(8, 18, 6, 1, TINTA); r(k ? 4 : 6, 20, 4, 2, '#8f62b3'); r(k ? 14 : 12, 20, 4, 2, '#8f62b3'); }],
    antena: [22, 24, (r, k) => { r(10, 2, 2, 12, '#c9cfe0'); r(9, 0, 4, 4, k ? '#ff5f6e' : '#ffc23d'); r(5, 5, 2, 7, '#dfe7f5'); r(15, 5, 2, 7, '#dfe7f5'); r(6, 8, 10, 1, '#8a93ad'); r(4, 13, 14, 9, '#d8353b'); r(4, 13, 14, 2, '#ff7f86'); r(6, 15, 3, 3, '#fff'); r(13, 15, 3, 3, '#fff'); r(7, 16, 2, 2, TINTA); r(13, 16, 2, 2, TINTA); r(8, 20, 6, 1, TINTA); r(3, 22, 5, 2, '#5b6480'); r(14, 22, 5, 2, '#5b6480'); }],
    tierra: [30, 20, (r, k) => { ov(r, 15, 6, 15, 5, '#3f8fd0'); r(5, 4, 8, 3, '#4fae4a'); r(16, 6, 9, 3, '#4fae4a'); r(12, 2, 6, 2, '#eef4ff'); for (let i = 0; i < 9; i++) r(2 + i, 8 + i, 26 - i * 2, 1, i % 3 ? '#8a5f3a' : '#a8794a'); r(9, 10, 4, 3, '#fff'); r(17, 10, 4, 3, '#fff'); r(11, 11, 2, 2, TINTA); r(17, 11, 2, 2, TINTA); r(12, 15, 6, 1, TINTA); r(k ? 4 : 20, 11, 3, 1, '#4aa3e0'); }]
  };
  const IMG = {}; for (const k in BICHO) { const [w, h, f] = BICHO[k]; IMG[k] = [0, 1].map(i => recorta(lienzo(w, h, r => f(r, i)))); IMG[k][2] = blanco(IMG[k][0]); }
  function blanco(c) { return lienzo(c.width, c.height, (r, g) => { g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; r(0, 0, c.width, c.height, '#ffffff'); }); }
  // El eléctrico negro visto por detrás, con las mejoras que ya lleva montadas
  const COCHE = [0, 1, 2, 3, 4].map(n => contorno(contorno(lienzo(66, 52, (r, g) => {
    g.translate(4, 16); if (n >= 3) { r(26, 1, 6, 5, '#b9801f'); r(23, -5, 12, 6, '#ffc23d'); r(20, -11, 18, 6, '#ffc23d'); r(20, -11, 18, 2, '#fff3b0'); r(23, -9, 12, 3, '#7a4a12'); }
    for (let i = 0; i < 12; i++) r(19 - i * .8, 3 + i, 20 + i * 1.6, 1, '#171722'); for (let i = 0; i < 8; i++) r(20 - i * .7, 6 + i, 18 + i * 1.4, 1, i < 2 ? '#5f7fb8' : '#2b3a5e'); r(33, 6, 3, 8, '#7fa3dc');
    r(19, 8, 7, 6, '#211b1e'); r(20, 7, 5, 1, '#4b4042'); r(18, 11, 1, 2, '#ffcf5a'); r(20, 13, 6, 1, '#dda680');                 // David al volante, de espaldas
    r(5, 14, 48, 5, '#2b2c40'); r(3, 17, 52, 10, '#1c1d2b'); r(6, 14, 46, 1, '#6b6f92'); r(5, 18, 48, 2, '#ff3b4e'); r(5, 18, 7, 3, '#ff3b4e'); r(46, 18, 7, 3, '#ff3b4e'); r(14, 18, 30, 1, '#ff9aa4'); r(22, 21, 14, 4, '#fff8ea'); r(24, 22, 10, 2, '#4a5a86'); r(6, 26, 46, 4, '#0e0e17'); r(14, 27, 30, 1, '#3b3d55'); for (const x of [5, 44]) { r(x, 27, 9, 7, '#0a0a10'); r(x + 2, 28, 5, 2, '#3b3d55'); }
    if (n >= 1) for (const x of [11, 43]) { r(x, 0, 4, 12, '#e2364f'); r(x, 0, 1, 12, '#ff7f86'); r(x, -2, 4, 2, '#ffc23d'); r(x - 1, 9, 6, 3, '#3a3847'); }
    if (n >= 2) for (const x of [-3, 54]) { r(x, 12, 7, 10, '#f4ede1'); r(x, 15, 7, 2, '#c8573c'); r(x + 1, 9, 2, 3, '#ff8a3c'); r(x + 4, 9, 2, 3, '#ff8a3c'); r(x + 1, 20, 5, 2, '#3f3e4d'); }
    if (n >= 4) { r(24, 14, 10, 4, '#1f9a62'); r(26, 15, 2, 2, '#fff'); r(28, 16, 1, 1, '#fff'); r(29, 15, 1, 1, '#fff'); r(30, 14, 2, 1, '#fff'); }
  })), '#9fc0ff'));
  // El Señor Bulo: calvo, cuadrado, camisa blanca y chaleco azul
  function bulo(boca, brazos) {
    return recorta(lienzo(156, 118, (r, g) => {
      const piel = '#e0a37c', luz = '#f4c39f', sombra = '#b97a58', cam = '#f6f7fb', camS = '#c9cfe0', ch = '#23478f', chL = '#3c69bd', chO = '#16306a';
      for (const s of [-1, 1]) { const X = (x, w) => s < 0 ? x : 156 - x - w, R = (x, y, w, h, c) => r(X(x, w), y, w, h, c), O = (cx, cy, a, b, c) => ov(r, s < 0 ? cx : 156 - cx, cy, a, b, c);
        O(34, 80, 21, 14, camS); O(34, 78, 20, 13, cam); if (brazos) { O(16, 54, 12, 22, camS); O(17, 53, 11, 21, cam); R(7, 34, 19, 4, camS); O(17, 24, 12, 11, sombra); O(17, 23, 11, 10, piel); for (let i = 0; i < 3; i++) R(9 + i * 5, 17, 1, 7, sombra); } else { O(15, 92, 12, 18, camS); O(16, 91, 11, 17, cam); O(15, 109, 11, 8, sombra); O(15, 108, 10, 7, piel); }
        R(24, 74, 14, 1, camS); R(28, 84, 12, 1, camS); }
      ov(r, 78, 74, 40, 16, chO); r(40, 74, 76, 44, ch); ov(r, 78, 73, 37, 14, ch); for (let y = 78; y < 118; y += 11) { r(40, y, 76, 1, chO); r(42, y + 1, 30, 1, chL); r(84, y + 1, 30, 1, chL); } r(70, 60, 16, 58, cam); r(77, 66, 1, 52, camS); for (let y = 72; y < 118; y += 10) r(78, y, 2, 2, camS); for (let i = 0; i < 12; i++) { r(66 - (i >> 2), 58 + i, 6, 1, chL); r(84 + (i >> 2), 58 + i, 6, 1, chL); }
      ov(r, 78, 58, 19, 9, sombra); r(62, 48, 32, 12, sombra); r(66, 60, 9, 4, cam); r(81, 60, 9, 4, cam);
      ov(r, 78, 34, 24, 27, piel); r(56, 36, 44, 14, piel); ov(r, 78, 50, 20, 9, piel); for (const x of [51, 100]) { r(x, 32, 5, 10, piel); r(x + 1, 34, 2, 5, sombra); }
      ov(r, 70, 15, 11, 4, luz); r(64, 13, 7, 2, '#fff1e0'); r(62, 24, 32, 1, sombra); r(65, 21, 26, 1, sombra);                 // calva reluciente y arrugas de enfado
      for (let i = 0; i < 6; i++) { r(60 + i * 2, 28 + (i >> 1), 3, 3, '#3a2824'); r(94 - i * 2, 28 + (i >> 1), 3, 3, '#3a2824'); } r(63, 33, 10, 4, '#fff'); r(84, 33, 10, 4, '#fff'); r(68, 33, 3, 4, TINTA); r(86, 33, 3, 4, TINTA); r(75, 33, 1, 8, sombra); r(74, 40, 9, 3, luz); r(73, 42, 2, 2, sombra); r(83, 42, 2, 2, sombra); r(58, 41, 7, 3, '#ec8f77'); r(92, 41, 7, 3, '#ec8f77');
      if (boca === 'grita') { r(66, 46, 25, 11, TINTA); r(68, 46, 21, 3, '#fff'); r(70, 53, 17, 3, '#d9534f'); } else if (boca === 'tocado') { r(68, 49, 21, 5, TINTA); for (let i = 0; i < 5; i++) r(69 + i * 4, 49, 3, 5, '#fff'); r(63, 33, 10, 4, piel); r(84, 33, 10, 4, piel); for (const x of [63, 86]) { r(x, 33, 2, 1, TINTA); r(x + 2, 34, 3, 1, TINTA); r(x + 5, 35, 3, 1, TINTA); r(x, 37, 2, 1, TINTA); r(x + 2, 36, 3, 1, TINTA); } } else { r(68, 49, 21, 2, TINTA); r(67, 51, 2, 2, TINTA); r(88, 51, 2, 2, TINTA); }
    }));
  }
  const SENOR = { quieto: bulo('serio', 0), grita: bulo('grita', 0), alza: bulo('grita', 1), tocado: bulo('tocado', 0) }; SENOR.blanco = blanco(SENOR.tocado); for (const k in SENOR) SENOR[k] = reducida(SENOR[k], JEFE.talla);
  const PUNO = recorta(lienzo(38, 60, r => { r(8, 0, 22, 30, '#f6f7fb'); r(8, 0, 4, 30, '#c9cfe0'); r(6, 26, 26, 5, '#c9cfe0'); ov(r, 19, 44, 18, 14, '#b97a58'); ov(r, 19, 43, 17, 13, '#e0a37c'); for (let i = 0; i < 3; i++) r(10 + i * 8, 46, 2, 10, '#b97a58'); r(6, 38, 18, 4, '#f4c39f'); }));
  const COPA = recorta(lienzo(18, 18, r => { r(3, 0, 12, 2, '#fff3b0'); r(3, 2, 12, 6, '#ffc23d'); r(4, 8, 10, 2, '#ffc23d'); r(6, 10, 6, 1, '#d9901f'); r(8, 11, 2, 4, '#d9901f'); r(4, 15, 10, 2, '#ffc23d'); r(0, 2, 3, 1, '#d9901f'); r(0, 2, 1, 5, '#d9901f'); r(0, 6, 4, 1, '#d9901f'); r(15, 2, 3, 1, '#d9901f'); r(17, 2, 1, 5, '#d9901f'); r(14, 6, 4, 1, '#d9901f'); r(5, 3, 2, 4, '#fff3b0'); r(8, 4, 3, 3, '#e2364f'); }));
  const PILA_IMG = recorta(lienzo(14, 18, r => { r(4, 0, 6, 3, '#dfe7f5'); r(1, 3, 12, 15, '#1f9a62'); r(2, 4, 3, 12, '#7dffcf'); r(7, 6, 3, 3, '#ffe06b'); r(5, 9, 5, 2, '#ffe06b'); r(6, 11, 2, 4, '#ffe06b'); })), DOSIS_IMG = recorta(lienzo(12, 24, r => { r(5, 0, 2, 6, '#dfe7f5'); r(2, 6, 8, 12, '#eef4ff'); r(3, 9, 6, 8, '#4fd0e6'); r(3, 9, 2, 8, '#c9f4ff'); r(1, 18, 10, 2, '#5b6480'); r(5, 20, 2, 3, '#5b6480'); r(2, 22, 8, 2, '#5b6480'); }));

  const pon = (img, x, y) => g.drawImage(img, Math.floor(x - img.width / 2), Math.floor(y - img.height / 2));
  function fondo() {
    const j = e.jefe, gana = estado === 'victoria', luz = gana ? Math.min(.95, .5 + tEstado * .2) : Math.min(.45, .05 + e.sector * .08), hy = L.hy; g.drawImage(cielo(W, H, luz), 0, 0);
    const mx = -Math.floor((e.x - W / 2) * .12 + 90); for (let x = mx; x < W; x += 400) g.drawImage(MONTES_LEJOS, x, hy - 118);
    caja(0, hy, W, H - hy, gana ? '#8f7bd0' : '#241a4a'); const cx = W / 2 - (e.x - W / 2) * .15, d = t * (estado === 'juego' ? 2.4 : estado === 'derrota' ? 0 : 1.6);
    // carretera nevada en perspectiva, con rejilla de neón
    for (let y = hy; y < H; y += 2) { const p = (y - hy + 2) / (H - hy), z = 1 / p, w = p * W * .62 + 5, tramo = Math.floor(z * 2.2 + d * 3) % 2; caja(cx - w - 4, y, w * 2 + 8, 2, tramo ? '#ff5fa8' : '#7de3f2'); caja(cx - w, y, w * 2, 2, '#1a1430'); if (tramo) caja(cx - p * 3, y, p * 6 + 1, 2, '#ffe06b'); }
    g.globalAlpha = .35; for (let i = 0; i < 9; i++) { const z = ((i + 1 - d * 1.1 % 1)) * .55 + .18, y = hy + (H - hy) * .18 / z; if (y < H) { caja(0, y, Math.max(0, cx - (y - hy) / (H - hy) * W * .62 - 9), 1, '#9a7bff'); caja(cx + (y - hy) / (H - hy) * W * .62 + 9, y, W, 1, '#9a7bff'); } } g.globalAlpha = 1; caja(0, hy, W, 1, '#ffb3dd');
    if (j && j.fase === 'grita' && j.bulo.ataque === 'calor') { g.globalAlpha = .16 + Math.sin(t * 5) * .04; caja(0, 0, W, H, '#ff6a2a'); g.globalAlpha = 1; }
  }
  function nube(n) { const r = n.r; for (const [dx, dy, k] of [[-.8, .2, .8], [.8, .1, .85], [0, -.3, 1]]) { const w = r * k * 1.5, x = n.x + dx * r, y = n.y + dy * r; caja(x - w / 2 - 1, y - w / 2, w + 2, w, '#7d9a4a'); caja(x - w / 2, y - w / 2 - 1, w, w + 2, '#7d9a4a'); } for (const [dx, dy, k] of [[-.8, .2, .8], [.8, .1, .85], [0, -.3, 1]]) { const w = r * k * 1.5 - 2, x = n.x + dx * r, y = n.y + dy * r; caja(x - w / 2, y - w / 2, w, w, '#cfe08a'); caja(x - w / 2 + 1, y - w / 2, w * .5, 2, '#f1f8c8'); } }
  // Guía discreta bajo el coche: por aquí se arrastra
  function zonaDedo() { const y = L.yo + Math.floor((H - abajo - L.yo) / 2) + 2; g.globalAlpha = e.dedo ? .5 : .28; caja(W / 2 - 34, y, 68, 2, '#fff'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) caja(W / 2 + s * (40 - i) - 1, y + 1 - i, 2, i * 2 + 1, '#fff'); g.globalAlpha = 1; }
  function dibujaCoche() {
    if (estado === 'derrota') { if (tEstado < .1) return; } if (e.inmune > 0 && t % .14 < .06 && estado === 'juego') return; const y = estado === 'victoria' ? L.yo - Math.max(0, tEstado - 2) * 0 : L.yo, img = COCHE[e.nivel];
    g.globalAlpha = .5; caja(e.x - 27, y - 2, 54, 4, estado === 'derrota' ? '#000' : '#4fd0ff'); caja(e.x - 21, y + 1, 42, 3, estado === 'derrota' ? '#000' : '#4fd0ff'); g.globalAlpha = 1; const b = Math.round(Math.sin(t * 22) * .6); g.save(); g.translate(Math.floor(e.x), Math.floor(y - 25 + b)); g.rotate(Math.max(-.09, Math.min(.09, e.vx / 2600))); g.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2)); g.restore();
    if (estado === 'derrota') { for (let i = 0; i < 5; i++) { const u = (t * .8 + i * .2) % 1; g.globalAlpha = .7 * (1 - u); caja(e.x - 14 + i * 6 + u * 6, y - 30 - u * 40, 6 + u * 8, 6 + u * 8, '#8f88a6'); } g.globalAlpha = 1; }
    if (e.escudo && estado === 'juego') { const a = t * 2; for (let i = 0; i < 26; i++) { const q = i / 26 * 6.283 + a * .2; caja(e.x + Math.cos(q) * 36 - 1, y - 18 + Math.sin(q) * 25 - 1, 3, 3, i % 2 ? '#7dffcf' : '#2fa574'); } }
  }
  function dibujaJefe() {
    const j = e.jefe; if (estado === 'victoria') { if (tEstado > 2) return; const k = 1 - Math.max(0, tEstado - .6) / 1.4, w = SENOR.tocado.width * k, h = SENOR.tocado.height * k; g.save(); g.translate(Math.floor(j.x), Math.floor(j.y + (1 - k) * -40)); g.rotate(Math.max(0, tEstado - .6) * 5); g.drawImage(tEstado % .3 < .06 ? SENOR.blanco : SENOR.tocado, -w / 2, -h / 2, w, h); g.restore(); return; }
    const img = j.golpe > 0 && t % .3 < .05 ? SENOR.blanco : j.fase === 'expuesto' ? SENOR.tocado : j.alza > 0 ? SENOR.alza : j.fase === 'grita' && t % .4 < .2 ? SENOR.grita : j.fase === 'grita' ? SENOR.quieto : SENOR.alza; pon(img, j.x, j.y);
    if (j.fase === 'expuesto') for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; caja(j.x + Math.cos(a) * 24 - 2, j.y - 33 + Math.sin(a) * 5, 4, 4, '#ffe06b'); }
    if (j.escudo > 0) { // el bulo, en bocadillo blindado que se va agrietando
      const w = Math.min(92, W / 2 - 14), y = j.y + JEFE.cartel, l = renglones(j.bulo.grito, w * 2 - 8), h = l.length > 1 ? 32 : 26, s = j.raja > 0 ? Math.round(Math.random() * 2 - 1) : 0, roto = 1 - j.escudo / j.tope, x = Math.floor(j.x) + s; for (let i = 0; i < 9; i++) caja(x - 4 + i * .5, y - h / 2 - 9 + i, 9 - i * .3, 1, i > 1 ? '#fff8ea' : TINTA);
      caja(x - w - 1, y - h / 2, w * 2 + 2, h, TINTA); caja(x - w, y - h / 2 - 1, w * 2, h + 2, TINTA); caja(x - w + 1, y - h / 2 + 1, w * 2 - 2, h - 2, j.raja > .04 ? '#ffd9a8' : '#fff8ea'); l.forEach((q, i) => txt(q, x, y - h / 2 + (l.length > 1 ? 5 : 6) + i * 10, '#c01f3a', 8, 'center', null)); caja(x - w + 6, y + h / 2 - 6, (w * 2 - 12), 3, '#d9ccee'); caja(x - w + 6, y + h / 2 - 6, (w * 2 - 12) * (1 - roto), 3, '#e2364f');
      const n = Math.floor(roto * 7); for (let i = 0; i < n; i++) { const gx = x - w + 14 + (i * 53) % (w * 2 - 28), a = i % 2 ? -h / 2 : h / 2 - 12; for (let q = 0; q < 6; q++) caja(gx + (q % 2 ? 3 : 0) + q, y + a + q * 2, 2, 3, TINTA); }
    }
  }
  function dibujaMala(m) {
    const x = m.x, y = m.y; if (m.k === 'copa') return pon(COPA, x, y); if (m.k === 'astro') { const k = Math.floor(t * 8 + m.x0) % 2; caja(x - 6, y - 1, 13, 3, TINTA); caja(x - 1, y - 6, 3, 13, TINTA); caja(x - 3, y - 3, 7, 7, TINTA); caja(x - 5, y, 11, 1, '#ffe06b'); caja(x, y - 5, 1, 11, '#ffe06b'); caja(x - 2, y - 2, 5, 5, k ? '#fff' : '#ffe06b'); return; }
    if (m.k === 'bit') { caja(x - 3, y - 5, 6, 10, TINTA); caja(x - 2, y - 4, 4, 8, '#7dffcf'); caja(x - 1, y - 3, 2, 4, '#fff'); } else if (m.k === 'bola') { caja(x - 5, y - 4, 10, 8, TINTA); caja(x - 4, y - 5, 8, 10, TINTA); caja(x - 4, y - 4, 8, 8, '#c3cfe6'); caja(x - 3, y - 3, 3, 2, '#fff'); caja(x + 1, y + 1, 2, 2, '#7f8db0'); }
    else if (m.k === 'anillo') { const k = Math.floor(t * 12) % 2; for (let i = 0; i < 10; i++) { const a = i * .628; caja(x + Math.cos(a) * (6 + k) - 1, y + Math.sin(a) * (6 + k) - 1, 3, 3, i % 2 ? '#ff5f6e' : '#ffd0d6'); } caja(x - 1, y - 1, 3, 3, '#fff'); } else { caja(x - 7, y - 6, 14, 12, TINTA); caja(x - 6, y - 5, 12, 10, '#2fa574'); for (let i = 0; i < 3; i++) { caja(x - 5 + i * 4, y - 7, 2, 2, '#ffc23d'); caja(x - 5 + i * 4, y + 5, 2, 2, '#ffc23d'); } caja(x - 3, y - 2, 6, 4, '#ff5f6e'); }
  }
  function dibujaRayo(r) {
    if (r.k === 'repe') { const y = r.y - Math.max(0, .3 - r.t) * 200; g.save(); g.translate(Math.floor(r.x), Math.floor(y)); g.scale(1.25, 1.25); pon(IMG.antena[Math.floor(t * 6 + r.s) % 2], 0, 0); g.restore(); return; }
    if (r.k === 'avion') return pon(IMG.avion[Math.floor(t * 12) % 2], r.x, r.y); const calor = r.k === 'calor', aviso = calor ? .95 : .85, y0 = calor ? L.techo : L.techo + 20;
    if (!r.ya) { if (t % .2 < .12) { g.globalAlpha = .28 + r.t * .25; caja(r.x - r.w / 2, y0, r.w, H - y0, calor ? '#ff8a3c' : '#ff5f6e'); g.globalAlpha = 1; } caja(r.x - r.w / 2, y0, 1, H - y0, '#ffe06b'); caja(r.x + r.w / 2, y0, 1, H - y0, '#ffe06b'); txt('!', r.x, L.yo - 66, '#ffe06b', 16); return; }
    if (calor) { if (r.t > aviso + .55) return; caja(r.x - r.w / 2, y0, r.w, H - y0, '#ff6a2a'); caja(r.x - r.w / 2 + 5, y0, r.w - 10, H - y0, '#ffb03a'); caja(r.x - r.w / 2 + 12 + Math.round(Math.sin(t * 50) * 2), y0, r.w - 24, H - y0, '#fff3b0'); } else { const k = Math.min(1, (r.t - aviso) / .1), fuera = Math.max(0, r.t - aviso - .3) * 500; pon(PUNO, r.x, L.techo + (L.yo - 26 - L.techo) * k - fuera); }
  }
  function marcador() {
    const y = arriba + 8, w = Math.min(112, W - 96); caja(0, 0, W, arriba + 46, 'rgba(27,16,53,.86)'); caja(0, arriba + 46, W, 2, '#ff5fa8'); const barra = (yy, k, c, nombre, cn = '#fff4e0') => { caja(9, yy - 1, w + 2, 13, TINTA); caja(10, yy, w, 11, '#4a3a78'); caja(10, yy, w * k, 11, c); txt(nombre, 14, yy + 2, cn, 8, 'left'); }, luz = t % .5 < .25;
    barra(y - 3, e.bat / 100, e.bat > 50 ? '#2fa574' : e.bat > 25 ? '#d98a35' : luz ? '#ff5f6e' : '#d8353b', `Batería ${Math.ceil(e.bat)}%`.slice(0, 14));
    if (e.nivel >= 3) barra(y + 11, e.carga / 100, e.carga >= 100 ? (luz ? '#ffc23d' : '#e58a1f') : '#7a5ae0', e.carga >= 100 ? '¡Toca! Zzz' : 'Ronquido'); else txt(`Sector ${Math.min(5, e.sector + 1)}/5`, 10, y + 13, '#ffe06b', 8, 'left');
    txt(puntos, W - 10, y + 27, '#fff4e0', 8, 'right'); if (e.racha > 4) txt(`Racha ${e.racha}`, 10, y + 27, '#7dffcf', 8, 'left'); else if (e.nivel >= 3) txt(e.jefe ? demo ? 'Demo: jefe' : 'Jefe final' : `Sector ${Math.min(5, e.sector + 1)}/5`, 10, y + 27, '#ffe06b', 8, 'left');
    const j = e.jefe; if (j && estado === 'juego') { const a = W - 40; caja(19, arriba + 51, a + 2, 8, TINTA); caja(20, arriba + 52, a, 6, '#4a3a78'); caja(20, arriba + 52, a * j.vida / j.max, 6, j.golpe > 0 ? '#fff' : '#ff5fa8'); }
  }
  D3.registra('bulos', { get e() { return e; }, get L() { return L; }, get estado() { return estado; }, get tEstado() { return tEstado; }, get puntos() { return puntos; }, get demo() { return demo; }, MISIL, COLOR, JEFE });
  function pinta() { g.save(); if (!bonito()) pintaPixel(); else if (!D3.pinta('bulos')) return g.restore(); pintaTextos(); }
  function pintaPixel() {
    if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2)); fondo(); const j = e.jefe;
    if (j) dibujaJefe(); for (const r of e.rayos) dibujaRayo(r);
    for (const x of e.enemigos) if (x.entra <= 0) { const k = Math.floor(t * 4 + x.fase) % 2; if (x.pica) { g.save(); g.translate(Math.floor(x.x), Math.floor(x.y)); g.rotate(Math.sin(x.pica.t * 7) * .35); pon(IMG[x.k][x.golpe > 0 ? 2 : k], 0, 0); g.restore(); } else pon(IMG[x.k][x.golpe > 0 ? 2 : k], x.x, x.y); if (x.avisa > 0 && t % .12 < .07) caja(x.x - 3, x.y - 15, 6, 6, '#fff'); }
    for (const n of e.nubes) nube(n); for (const c of e.cosas) { const b = Math.sin(t * 6) * 2; g.globalAlpha = .35; caja(c.x - 12, c.y - 12 + b, 24, 24, c.k === 'pila' ? '#7dffcf' : '#7de3f2'); g.globalAlpha = 1; pon(c.k === 'pila' ? PILA_IMG : DOSIS_IMG, c.x, c.y + b); }
    for (const b of e.balas) { caja(b.x - 2, b.y - 5, 4, 11, e.nivel >= 3 ? '#ff5fa8' : e.nivel >= 1 ? '#ff8a3c' : '#4fd0ff'); caja(b.x - 1, b.y - 5, 2, 8, '#fff'); }
    for (const m of e.misiles) { const a = Math.atan2(m.vy, m.vx); g.save(); g.translate(Math.floor(m.x), Math.floor(m.y)); g.rotate(m.t < MISIL.espera ? Math.sin(t * 9) * .5 : a + Math.PI / 2); caja(-3, -6, 6, 11, TINTA); caja(-2, -5, 4, 9, '#f4ede1'); caja(-2, -5, 4, 3, '#e2364f'); caja(-2, 1, 4, 1, '#c8573c'); g.restore(); if (m.t < MISIL.espera) txt('…', m.x, m.y - 14); }
    for (const o of e.ondas) for (let i = 0; i < 4; i++) { const w = Math.min(W * .9, 46 + (L.yo - o.y) * 1.6), yy = o.y + i * 9; g.globalAlpha = 1 - i * .2; for (let k = 0; k < 24; k++) { const u = k / 23 * 2 - 1; caja(W / 2 + (o.x - W / 2) * Math.max(0, 1 - (L.yo - o.y) / 160) + u * w / 2, yy + u * u * 16, 8, 3, i % 2 ? '#fff' : '#c9b5ff'); } txt('Z', o.x + Math.sin(i * 2 + t * 6) * w * .3, yy, '#fff', 16); g.globalAlpha = 1; }
    if (estado === 'juego' && W < H) zonaDedo(); for (const m of e.malas) dibujaMala(m); dibujaCoche(); for (const p of e.trozos) caja(p.x, p.y, 2, 2, p.c); marcador();
    const b = e.bocadillo; if (b && estado !== 'hito') { if (b.quien === 'david') { if (!j) { // rótulo de una línea pegado al marcador, translúcido
      const w = b.texto.length * 8 + 26, x = Math.floor((W - w) / 2), y = arriba + 49; g.globalAlpha = .82; caja(x, y, w, 15, TINTA); g.globalAlpha = 1; g.drawImage(PERSONAJES.david.cara, 0, 0, 30, 32, x + 3, y, 15, 15); txt(b.texto, x + 21, y + 4, '#fff4e0', 8, 'left', null); } } else if (j) globo({ ...b, ancho: 150 }, W / 2, estado === 'victoria' ? L.techo + 60 : j.y + 74); }
  }
  // Avisos y carteles, comunes a los dos estilos
  function pintaTextos() {
    const j = e.jefe;
    for (const x of e.textos) { const m = Math.min(W / 2 - 4, x.texto.length * 4 + 4); txt(x.texto, Math.max(m, Math.min(W - m, x.x)), x.y - x.t * 18, x.c); } g.restore();
    if (estado === 'juego') {
      const y = L.techo + (L.yo - L.techo) * .5; if (e.cartel > 0 && !e.enemigos.length) { txt(`Sector ${e.sector + 1}`, W / 2, y, '#ffe06b', 16); if (vuelta) txt(`Vuelta ${vuelta + 1}`, W / 2, y + 22); } if (!e.movido && !e.jefe && e.sector === 0 && e.enemigos.length) { txt('Arrastra para moverte', W / 2, y + 20, '#fff4e0'); txt('Dispara solo', W / 2, y + 32, '#ffe06b'); dedito(W / 2 - 6 + Math.sin(t * 3) * 34, y + 46); }
      if (j && j.fase === 'entra') { txt('El Señor Bulo', W / 2, y + 26, '#ffe06b', W > 212 ? 16 : 8); txt('Desmonta lo que grita', W / 2, y + 48); if (demo) txt('Arrastra para moverte', W / 2, y + 62, '#7dffcf'); } if (j && j.fase === 'expuesto' && j.t < 2.4) { txt('¡Desmontado!', W / 2, y + 40, '#7dffcf', W > 200 ? 16 : 8); txt(j.bulo.dato, W / 2, y + 62); }
    }
    if (estado === 'hito') { if (bonito()) D3.pintor('bulos').tarjeta(e.hito); else tarjeta(); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (!bonito() && estado === 'victoria' && tEstado > 1.6) { const s = Math.min(44, (W - 30) / 5), y = L.yo + 4; ['alberto', 'manza', 'sergio', 'fran', 'david'].forEach((q, i) => { const im = PERSONAJES[q].felizquieto, b = Math.abs(Math.sin(t * 7 + i)) * 5, sube = Math.max(0, 2.2 + i * .12 - tEstado) * 160; g.drawImage(im, Math.floor(W / 2 + (i - 2) * s - 24), Math.floor(y - 54 - b + sube)); }); }
    if (demo) { // carteles propios: invitan a cargar el coche en vez de seguir
      const sigue = [['Otra vez', () => { puntos = 0; empieza(true, SECTORES.length); }], ['Ver la carga', () => ve('carga')], ['Misiones', () => ve('menu')]], mio = [marcas[0], [`Coche al ${carga().total}%`, '#1f7a55']];
      if (estado === 'victoria' && tEstado > 3) cartel('¡Demo superada!', 'Has vencido al jefe. Carga el coche y juega la misión entera.', mio, sigue); if (estado === 'derrota' && tEstado > 1.5) cartel('¡Sin batería!', e.pulla, mio, sigue);
    }
    else if (estado === 'victoria' && tEstado > 3) cartel('¡A casa!', `Cielo despejado y viaje redondo. ${e.pulla}`, marcas, [['Otra vuelta', () => { vuelta++; empieza(true); }], ['Misiones', () => ve('menu')]], podio(['Vencer', `Batería ${MEDALLAS.bateria}%`, `Racha ${e.maxRacha}/${MEDALLAS.racha}`], e.medallas, tEstado - 1.8));
    else if (estado === 'derrota' && tEstado > 1.5) { const s = e.sector; cartel('¡Sin batería!', e.pulla, marcas, [...(s ? [[s >= SECTORES.length ? 'Volver al jefe' : `Desde el sector ${s + 1}`, () => { puntos = 0; empieza(true, s); }]] : []), [s ? 'Desde el principio' : 'Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]); }
  }
  // Un amigo se asoma y monta su mejora en el coche
  function tarjeta() {
    const h = e.hito, w = Math.min(W - 20, 224), l = renglones(h.texto, w - 16), alto = 116 + l.length * 12 + 26, x = Math.floor((W - w) / 2), y = Math.max(arriba + 54, Math.floor((H - alto) * .32) + Math.round(Math.max(0, .25 - tEstado) * 300)); g.globalAlpha = .45; caja(0, 0, W, H, '#120a28'); g.globalAlpha = 1;
    caja(x - 2, y, w + 4, alto, TINTA); caja(x, y - 2, w, alto + 4, TINTA); caja(x, y, w, alto, '#fff8ea'); caja(x, y, w, 18, '#c0288f'); txt('¡Mejora!', W / 2, y + 6, '#fff8ea', 8, 'center', null); const c = PERSONAJES[h.q].cara, b = Math.round(Math.abs(Math.sin(t * 5)) * 3); caja(x + 10, y + 26, 74, 66, '#6a4fb0'); caja(x + 10, y + 78, 74, 14, '#f4ecff'); g.drawImage(c, x + 15, y + 27 - b + 1, c.width * 2, c.height * 2);
    const im = COCHE[e.sector], cx = x + w - 46; caja(cx - 38, y + 26, 76, 66, '#241a4a'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; caja(cx + Math.cos(a) * 34 - 2, y + 58 + Math.sin(a) * 28 - 2, 4, 4, '#ffe06b'); } g.drawImage(im, Math.floor(cx - im.width / 2), y + 32); txt(h.titulo, W / 2, y + 100, '#c0288f', 8, 'center', null); l.forEach((s, i) => txt(s, W / 2, y + 115 + i * 12, '#2a1b4d', 8, 'center', null)); if (tEstado > .5 && parpadeo()) txt('Toca para montarla', W / 2, y + alto - 16, '#6d5a9e', 8, 'center', null);
  }
  ESCENAS.bulos = { bonito: () => !D3.falla, tres: 'bulos', mide, entra: () => { demo = !finalAbierta(); if (!demo) return empieza(false); vuelta = 0; puntos = 0; empieza(true, SECTORES.length); }, paso, pinta, pulsa, mueve, suelta, tecla: () => estado === 'hito' ? monta() : onda(), jugando: () => estado === 'juego', medallas: () => cuentaMedallas('bulos.medallas'), coche: n => COCHE[n], bicho: IMG, senor: SENOR,
    congela: () => { const c = [e, estado, tEstado, vuelta, puntos, demo]; return () => { [e, estado, tEstado, vuelta, puntos, demo] = c; }; } };
  window.BULOSJ = { get demo() { return demo; }, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, get L() { return L; }, vuelta: (n, s = 0) => { ve('bulos'); demo = false; vuelta = n; puntos = 0; empieza(true, s); }, onda, monta, sacaJefe, grita, acaba, golpe, ola, SECTORES, BULOS };

  // ---------- Guía ----------
  function escenario(nivel, filas = [], y = 62) { vuelta = 0; empieza(true); puntos = 0; Object.assign(e, { nivel, movido: true, cartel: 0, espera: 999, prox: 999, viva: false, sector: Math.min(4, nivel), escudo: nivel >= 4 ? 1 : 0, bocadillo: null }); if (!filas.length) return; e.form = { x: 0, y: 0, dir: 1 }; filas.forEach((k, f) => { for (let i = 0; i < 5; i++) e.enemigos.push({ k, px: W / 2 + (i - 2) * 30, py: L.techo + y + f * 25, x: W / 2 + (i - 2) * 30, y: L.techo + y + f * 25, vida: VIDA[k], entra: 0, golpe: 0, fase: i, pica: null, avisa: 0 }); }); e.total = e.enemigos.length; e.ataca = .5; }
  const pasea = (T, D) => D.pos(W / 2 + Math.sin(T * 1.7) * W * .24, L.yo + 22, W / 2), quieta = () => { e.ataca = 9; };
  GUIAS.bulos = {
    titulo: '¡Abajo los bulos!', color: '#c0288f', sitio: 'arriba', debe: () => [...Object.keys(VIDA), 'mover', 'manza', 'alberto', 'sergio', 'fran', 'pila', 'dosis', 'jefe', 'expuesto', ...BULOS.map(b => b.ataque), 'medallas'],
    demos: [
      { k: ['mover', 'chip'], t: 'Arrastra', x: () => 'Mueve el coche. Dispara solo.', dur: 6, prepara: () => escenario(0, ['chip', 'chip']), cada: pasea },
      { k: ['avion'], t: 'Estelas', x: () => 'Bajan despacio: rodéalas.', dur: 6, prepara: () => { escenario(0, ['avion', 'chip']); e.nubes.push({ x: W / 2, y: L.yo - 130, r: 12, t: 0 }); }, cada: pasea },
      { k: ['gorro', 'antena', 'tierra'], t: 'Cada vez más duros', x: () => 'Unos aguantan, otros apuntan y otros se lanzan.', dur: 7, prepara: () => { escenario(1, ['antena', 'gorro', 'tierra']); }, cada: pasea },
      { k: ['pila', 'dosis'], t: 'Recógelas', x: () => 'Pila: más batería. Dosis de refuerzo: disparo triple.', dur: 6.5, prepara: () => { escenario(1, ['gorro', 'chip']); e.bat = 40; quieta(); e.cosas.push({ k: 'pila', x: W / 2 + 34, y: L.yo - 120 }, { k: 'dosis', x: W / 2 - 34, y: L.yo - 210 }); }, cada: (T, D) => D.pos(W / 2 + (T < 2.6 ? 26 : -26), L.yo + 22, W / 2) },
      { k: ['manza'], t: 'Manza', x: () => 'Tiene prisa: disparas el doble de rápido.', dur: 5, prepara: () => { escenario(1, ['gorro', 'gorro']); quieta(); }, cada: pasea },
      { k: ['alberto'], t: 'Alberto', x: () => 'Sus misiles llegan tarde, pero llegan.', dur: 6, prepara: () => { escenario(2, ['gorro', 'antena']); quieta(); e.tMisil = .3; }, cada: () => { e.tiro = 9; } },
      { k: ['sergio'], t: 'Sergio', x: () => 'Barra llena: toca y suelta su ronquido.', dur: 5, prepara: () => { escenario(3, ['chip', 'avion', 'gorro']); e.ataca = .2; e.carga = 100; }, cada: (T, D) => { if (T < 2) e.tiro = 9; if (T > 1.6) D.una(T, 1.6, () => D.toca(W / 2, L.yo + 22)); } },
      { k: ['fran'], t: 'Fran', x: () => 'Su escudo para un golpe y se recarga solo.', dur: 5, prepara: () => { escenario(4, ['gorro']); quieta(); e.malas.push({ k: 'bola', x: e.x, y: L.yo - 150, vx: 0, vy: 70 }); }, cada: () => { if (e.tEscudo > 1.6) e.tEscudo = 1.6; } },
      { k: ['jefe', 'estelas', 'chips'], t: 'El Señor Bulo', x: () => 'Lo que grita es su escudo: rómpelo a tiros.', dur: 8, sitio: 'centro', prepara: () => { escenario(4); sacaJefe(); e.jefe.y = altura(); e.jefe.orden = BULOS; grita(e.jefe); e.jefe.escudo = 40; }, cada: pasea },
      { k: ['expuesto'], t: '¡Desmontado!', x: () => 'Ahora sí le haces daño. ¡Dale todo!', dur: 5, sitio: 'centro', prepara: () => { escenario(4); sacaJefe(); e.jefe.y = altura(); e.jefe.orden = BULOS; grita(e.jefe); e.jefe.escudo = 6; } },
      { k: ['gps', 'grial', 'astral'], t: 'Tiene muchos bulos', x: () => 'Cada uno trae su ataque, y el orden cambia siempre.', dur: 9, sitio: 'centro', prepara: () => { escenario(4); sacaJefe(); Object.assign(e.jefe, { y: altura(), orden: BULOS, n: 4 }); grita(e.jefe); Object.assign(e.jefe, { escudo: 900, tope: 900, cae: .2 }); }, cada: (T, D) => { const i = Math.min(2, Math.floor(T / 3)), b = BULOS[4 + i]; if (e.jefe.bulo !== b) { limpia(); e.jefe.bulo = b; e.jefe.cae = .1; } e.jefe.escudo = Math.max(500, e.jefe.escudo); pasea(T, D); } },
      { k: ['calor', 'punos'], t: 'Sal de la marca', x: () => 'Donde parpadea caerá calor… o un puñetazo.', dur: 7, sitio: 'centro', prepara: () => { escenario(4); sacaJefe(); e.jefe.y = altura(); e.jefe.orden = BULOS; e.jefe.n = 2; grita(e.jefe); e.jefe.escudo = 900; e.jefe.tope = 900; e.jefe.cae = .3; }, cada: (T, D) => { const r = e.rayos.find(r => !r.ya); if (T > 3.6 && e.jefe.bulo.ataque === 'calor') { e.jefe.bulo = BULOS[3]; e.jefe.cae = .2; } D.pos(r ? (r.x > W / 2 ? W * .3 : W * .7) : W / 2 + Math.sin(T) * 20, L.yo + 22, W / 2); } },
      { k: ['medallas'], t: 'Tres medallas', x: () => `Vencer, acabar con ${MEDALLAS.bateria}% de batería y ${MEDALLAS.racha} seguidos sin golpes.`, dur: 4.5, prepara: () => escenario(4), sobre: () => medallas3(W / 2, H * .5 + 12) }
    ]
  };
})();
