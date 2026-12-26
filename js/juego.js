// Lógica del juego: Manza (el jugador) va delante y Alberto repite sus saltos.
(() => {
  const $ = id => document.getElementById(id), pantalla = $('pantalla'), g = pantalla.getContext('2d');
  const guarda = (k, v) => { try { localStorage.setItem('bus.' + k, v); } catch {} };
  const lee = k => { try { return localStorage.getItem('bus.' + k); } catch { return null; } };

  // ---------- Ajustes de dificultad ----------
  const GRAVEDAD = 1000, SALTO = -325, PICADO = 430, REBOTE = -235, SEPARACION = 38;
  const TIEMPO_LIMPIO = 40;                              // segundos de un viaje sin fallos
  const velocidadDe = v => Math.min(150, 94 + v * 7);    // v = número de viaje, desde 0
  const margenDe = v => Math.max(-2, 9 - v * 1.8);       // segundos de sobra sin aplastar nada (cada aplastada suma 1)
  const PAUSA = { golpe: .75, tentacion: 1.15 };
  const FRASES = ['¡Venga, Alberto!', '¡Que se va!', '¡Corre!', '¡Siempre igual!', '¡No llegamos!'];

  let W = 200, H = 400, suelo = 290, arriba = 0, escala = 1;
  let e, estado = 'titulo', viaje = 0, puntos = 0, record = +lee('record') || 0, antes = 0, resto = 0, t = 0, tEstado = 0;
  let silencio = lee('silencio') === '1', ayuda = !lee('ayuda');

  function mide() {
    const dpr = window.devicePixelRatio || 1, w = innerWidth, h = innerHeight, estilo = getComputedStyle($('margen'));
    const base = h > w ? w / 196 : h / 230;
    escala = Math.max(1, Math.floor(base * dpr)) / dpr;
    W = Math.ceil(w / escala); H = Math.ceil(h / escala);
    pantalla.width = W; pantalla.height = H; pantalla.style.width = W * escala + 'px'; pantalla.style.height = H * escala + 'px';
    arriba = Math.ceil((parseFloat(estilo.paddingTop) || 0) / escala);
    suelo = Math.floor(H * (H > W ? .73 : .8));
    g.imageSmoothingEnabled = false;
  }
  addEventListener('resize', mide);

  // ---------- Partida ----------
  function nuevoViaje() {
    const v0 = velocidadDe(viaje), largo = v0 * 1.12 * TIEMPO_LIMPIO, lista = [];
    const golpes = ['maleta', 'cono', 'valla', 'hielo'], tent = ['cama', 'cafe', 'movil', 'mando'];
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
      racha: 0, mejorRacha: 0, aplastadas: 0, fallos: 0, trozos: [], textos: [], bocadillo: null, temblor: 0, tic: 99, picando: false, prox: 5 };
    e.total = e.tiempo;
  }
  function ve(s) { estado = s; tEstado = 0; $('pausa').hidden = s !== 'juego' && s !== 'pausa'; pintaBotones(); }
  function empieza(seguir) {
    if (!seguir) { viaje = 0; puntos = 0; }
    nuevoViaje(); ve('juego'); Musica.modo('juego');
  }
  function toca() {
    Musica.arranca();
    if (estado === 'juego') {
      if (e.parado > 0) return;
      if (e.y === 0) { e.vy = SALTO; e.picando = false; Musica.salto(); polvo(0, 5); }
      else if (!e.picando) { e.vy = PICADO; e.picando = true; Musica.picado(); }
    } else if (estado === 'pausa') { ve('juego'); }
    else if (tEstado > (estado === 'titulo' ? .15 : 1)) {
      if (estado === 'titulo' || estado === 'derrota') empieza(false);
      else if (estado === 'victoria') { viaje++; empieza(true); }
    }
  }
  function polvo(dx, n, color = '#f4ecff', y = 0) {
    for (let i = 0; i < n; i++) e.trozos.push({ x: e.d + dx + Math.random() * 10 - 5, y, vx: Math.random() * 90 - 30, vy: -Math.random() * 110 - 20, vida: .35 + Math.random() * .35, c: color, s: Math.random() > .6 ? 3 : 2 });
  }
  const letrero = (texto, c) => e.textos.push({ texto, c, t: 0 });

  function choca(ob) {
    ob.vivo = false; e.fallos++; e.racha = 0; e.temblor = .3; e.parado = PAUSA[ob.o.tipo]; e.v = 0; e.picando = false;
    const tentado = ob.o.tipo === 'tentacion';
    e.bocadillo = { quien: tentado ? 'alberto' : 'manza', texto: ob.o.frase, t: e.parado + .25 };
    polvo(ob.d - e.d + ob.o.w / 2, 12, tentado ? '#ee8af0' : '#ffc23d', ob.o.h / 2); Musica.choque();
  }
  function aplasta(ob) {
    ob.vivo = false; e.racha++; e.mejorRacha = Math.max(e.mejorRacha, e.racha); e.aplastadas++; e.tiempo += 1; puntos += 50 * Math.min(e.racha, 5);
    e.vy = REBOTE; e.picando = false; e.temblor = .1; letrero(e.racha > 1 ? `+1s  x${Math.min(e.racha, 5)}` : '+1s', '#7dffcf');
    polvo(ob.d - e.d + ob.o.w / 2, 14, '#ee8af0', ob.o.h / 2); Musica.aplasta(e.racha);
  }

  function pasoFisico(dt) {
    t += dt; tEstado += dt;
    if (!e || estado === 'pausa' || estado === 'titulo') return;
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
      const meta = e.v0 * (1 + .25 * e.d / e.largo); e.v += (meta - e.v) * Math.min(1, dt * 7); e.d += e.v * dt;
      e.rastro.push([e.d, e.y]); while (e.rastro.length > 1 && e.rastro[1][0] <= e.d - SEPARACION) e.rastro.shift();
      const objetivo = e.rastro[0][0] <= e.d - SEPARACION + 3 ? e.rastro[0][1] : 0;
      e.ya += (objetivo - e.ya) * Math.min(1, dt * 40); e.vya = 0;
      if ((e.prox -= dt) < 0 && !e.bocadillo) { e.prox = 6 + Math.random() * 4; e.bocadillo = { quien: 'manza', texto: FRASES[Math.floor(Math.random() * FRASES.length)], t: 1.3 }; }
    }
    if (e.inmune <= 0 && e.parado <= 0) for (const ob of e.lista) {
      const dx = ob.d - e.d; if (!ob.vivo || dx > 10 || dx + ob.o.w < -8) continue;
      if (e.y < ob.o.h - 3) {
        if (ob.o.tipo === 'tentacion' && e.vy > 0 && e.y > ob.o.h * .3) aplasta(ob); else choca(ob);
        break;
      }
    }
    if (e.d >= e.largo) { ve('subiendo'); Musica.claxon(); e.bocadillo = { quien: 'manza', texto: '¡LLEGAMOS!', t: 1.2 }; }
    else if (e.tiempo <= 0) { e.tiempo = 0; ve('derrota'); Musica.modo('menu'); Musica.claxon(); Musica.derrota(); marca(); e.bocadillo = { quien: 'manza', texto: '¡ALBERTOOO!', t: 99 }; }
  }
  function cae(dt) { if (e.ya > 0) { e.vya += GRAVEDAD * dt; e.ya = Math.max(0, e.ya - e.vya * dt); } }
  function marca() { puntos = Math.round(puntos); e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('record', record); } }
  function gana() {
    e.bonus = Math.ceil(e.tiempo) * 100; puntos += e.bonus; marca(); ve('victoria'); Musica.modo('menu'); Musica.victoria();
    ayuda = false; guarda('ayuda', '1');
  }

  // ---------- Dibujo ----------
  function txt(s, x, y, c = '#fff4e0', tam = 8, al = 'center', sombra = TINTA) {
    g.font = tam + 'px Pixel'; g.textBaseline = 'top'; g.textAlign = 'left'; s = String(s);
    const w = g.measureText(s).width; x = Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x); y = Math.round(y);
    const k = Math.max(1, tam / 8);
    if (sombra) { g.fillStyle = sombra; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [1, 2]]) g.fillText(s, x + a * k, y + b * k); }
    g.fillStyle = c; g.fillText(s, x, y);
  }
  function renglones(s, ancho, tam = 8) {
    const max = Math.floor(ancho / tam), l = ['']; for (const p of s.split(' ')) { const u = l[l.length - 1]; if ((u + ' ' + p).trim().length > max && u) l.push(p); else l[l.length - 1] = (u + ' ' + p).trim(); } return l;
  }
  function parrafo(s, x, y, ancho, c, tam = 8, alto = 12) { const l = renglones(s, ancho, tam); l.forEach((r, i) => txt(r, x, y + i * alto, c, tam)); return y + l.length * alto; }
  function mosaico(img, cam, factor, y) { let x = -Math.floor((cam * factor) % img.width); for (; x < W; x += img.width) g.drawImage(img, x, Math.floor(y)); }
  function fondo(cam, avance) {
    g.drawImage(cielo(W, suelo, avance), 0, 0);
    mosaico(MONTES_LEJOS, cam, .06, suelo - 44 - 120); mosaico(CIUDAD_LEJOS, cam, .16, suelo - 90); mosaico(CIUDAD_CERCA, cam, .38, suelo - 74);
    for (let k = Math.floor(cam * .75 / 150); k * 150 - cam * .75 < W; k++) { const x = Math.floor(k * 150 - cam * .75); if (k % 2) g.drawImage(PINO, x + 20, suelo - 46); else g.drawImage(FAROLA, x + 20, suelo - 77); }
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
  function persona(q, x, y, paso, gesto) { const s = PERSONAJES[q][gesto + paso]; g.fillStyle = 'rgba(23,11,43,.3)'; const m = Math.max(4, 11 - y / 9); g.fillRect(Math.floor(x - m), suelo + 1, Math.floor(m * 2), 3); g.drawImage(s, Math.floor(x - 17), Math.floor(suelo - y - 47)); }
  function globo(b, x, y) {
    const l = renglones(b.texto, 104), w = Math.max(...l.map(s => s.length)) * 8 + 10, h = l.length * 11 + 7;
    const bx = Math.round(Math.max(4, Math.min(W - w - 4, x - w / 2))), by = Math.round(y - h - 7);
    g.fillStyle = TINTA; g.fillRect(bx - 1, by + 1, w + 2, h - 2); g.fillRect(bx + 1, by - 1, w - 2, h + 2); g.fillStyle = '#fff8ea'; g.fillRect(bx, by + 1, w, h - 2); g.fillRect(bx + 1, by, w - 2, h);
    g.fillStyle = TINTA; g.fillRect(x - 4, by + h, 8, 3); g.fillRect(x - 2, by + h + 3, 5, 2); g.fillStyle = '#fff8ea'; g.fillRect(x - 3, by + h - 1, 6, 3); g.fillRect(x - 1, by + h + 2, 3, 2);
    l.forEach((s, i) => txt(s, bx + w / 2, by + 5 + i * 11, '#2a1b4d', 8, 'center', null));
  }
  function panel(y, h) { const x = 10, w = W - 20; g.fillStyle = TINTA; g.fillRect(x - 2, y, w + 4, h); g.fillRect(x, y - 2, w, h + 4); g.fillStyle = '#fff8ea'; g.fillRect(x, y, w, h); g.fillStyle = '#e2364f'; g.fillRect(x, y, w, 5); g.fillStyle = '#ffc23d'; g.fillRect(x, y + 5, w, 2); }
  const parpadeo = () => t % 1 < .68;
  const enX = () => Math.floor(Math.min(W * .38, 120));

  function marcador() {
    const y = arriba + 10, prisa = e.tiempo < 10, seg = Math.ceil(e.tiempo);
    txt('Sale en', 10, y, '#ffd9f0', 8, 'left'); txt(`0:${String(Math.min(59, seg)).padStart(2, '0')}`, 10, y + 12, prisa && t % .5 < .25 ? '#ff6b73' : '#ffe9a8', 16, 'left');
    // recorrido hasta el autobús
    const x0 = 12, x1 = W - 22, by = y + 40, f = Math.min(1, e.d / e.largo);
    g.fillStyle = TINTA; g.fillRect(x0 - 1, by - 1, x1 - x0 + 2, 6); g.fillStyle = '#57468a'; g.fillRect(x0, by, x1 - x0, 4); g.fillStyle = '#ee5fa7'; g.fillRect(x0, by, Math.floor((x1 - x0) * f), 4);
    g.fillStyle = TINTA; g.fillRect(x1, by - 6, 19, 14); g.fillStyle = '#fff8ea'; g.fillRect(x1 + 1, by - 5, 17, 10); g.fillStyle = '#5fd0de'; g.fillRect(x1 + 3, by - 3, 13, 4); g.fillStyle = '#e2364f'; g.fillRect(x1 + 1, by + 2, 17, 2); g.fillStyle = '#cfc4e0'; g.fillRect(x1 + 3, by + 5, 3, 3); g.fillRect(x1 + 12, by + 5, 3, 3);
    g.drawImage(PERSONAJES.manza.cara, Math.floor(x0 + (x1 - x0 - 8) * f - 13), by - 11);
    txt(puntos, W - 12, by + 14, '#fff4e0', 8, 'right');
  }

  function pinta() {
    if (estado === 'titulo') return titulo();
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
      if (tent) { const fx = x + Math.floor(ob.o.w / 2), fy = suelo - ob.o.h - 15 + Math.round(Math.sin(t * 8) * 2); g.fillStyle = TINTA; g.fillRect(fx - 5, fy - 1, 11, 5); g.fillRect(fx - 3, fy + 3, 7, 3); g.fillRect(fx - 1, fy + 5, 3, 3); g.fillStyle = '#ff8af0'; g.fillRect(fx - 4, fy, 9, 3); g.fillRect(fx - 2, fy + 3, 5, 2); g.fillRect(fx, fy + 5, 1, 2); }
    }
    const mx = enX(), ax = mx - SEPARACION, fase = d => Math.floor(d / 13) % 4;
    const panico = e.tiempo < 10 || e.parado > 0;
    if (estado === 'juego' || estado === 'pausa') {
      const pie = e.parado > 0 ? 'quieto' : null;
      persona('alberto', ax, e.ya, pie || (e.ya > 2 ? 'salto' : fase(e.d + 20)), 'normal');
      if (!(e.inmune > 0 && t % .16 < .07)) persona('manza', mx, e.y, e.y > 0 ? 'salto' : pie || fase(e.d), panico ? 'panico' : 'normal');
      if (panico && e.parado <= 0) { g.fillStyle = '#8df0ff'; const s = Math.floor(t * 12) % 4; g.fillRect(mx - 14 - s, Math.floor(suelo - e.y - 42 + s), 2, 3); g.fillRect(mx + 11 + s, Math.floor(suelo - e.y - 45 + s), 2, 3); }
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
    for (const x of e.textos) txt(x.texto, mx + 6, suelo - e.y - 62 - x.t * 26, x.c);
    if (e.bocadillo && !llegada) { const m = e.bocadillo.quien === 'manza'; globo(e.bocadillo, m ? mx : ax, suelo - (m ? e.y : e.ya) - 48); }
    g.restore();
    marcador();
    if (estado === 'juego' && viaje === 0 && ayuda) consejo();
    if (estado === 'juego' && tEstado < 1.6 && !(viaje === 0 && ayuda)) { txt(`Viaje ${viaje + 1}`, W / 2, suelo - 150, '#ffe9a8', 16); }
    if (estado === 'pausa') { panel(suelo - 170, 66); txt('Pausa', W / 2, suelo - 152, '#e2364f', 16, 'center', null); txt('Toca para seguir', W / 2, suelo - 124, '#2a1b4d', 8, 'center', null); }
    if (estado === 'victoria' && tEstado > .9) fin('¡A la nieve!', `Habéis llegado con ${Math.ceil(e.tiempo)} segundos de sobra`, 'Siguiente viaje');
    if (estado === 'derrota' && tEstado > 1.3) fin('Se ha ido', viaje ? `Habéis cogido ${viaje} ${viaje === 1 ? 'autobús' : 'autobuses'}` : `Os faltaba el ${Math.max(1, Math.round(100 - 100 * e.d / e.largo))}% del camino`, 'Otra vez');
  }
  function consejo() {
    const s = e.lista.find(o => o.vivo && o.d > e.d - 10); if (!s || s.n > 3) return;
    const y = suelo + 40, c = '#fff4e0';
    if (s.o.tipo === 'golpe') { txt('Toca para saltar', W / 2, y, c); }
    else { txt('Toca y, en el aire,', W / 2, y - 3, c); txt('toca otra vez', W / 2, y + 9, '#ff8af0'); txt('para aplastarlo', W / 2, y + 21, c); }
  }
  function fin(tit, sub, boton) {
    const y = Math.max(arriba + 70, Math.floor(suelo * .32)), ancho = W - 36, filas = renglones(sub, ancho).length;
    panel(y, 104 + filas * 12); txt(tit, W / 2, y + 16, '#e2364f', tit.length * 16 > W - 28 ? 8 : 16, 'center', null);
    let yy = y + 40; for (const l of renglones(sub, ancho)) { txt(l, W / 2, yy, '#2a1b4d', 8, 'center', null); yy += 12; }
    txt(`${puntos} puntos`, W / 2, yy + 8, '#2a1b4d', 8, 'center', null); txt(e.nuevo ? '¡Nuevo récord!' : `Récord ${record}`, W / 2, yy + 21, e.nuevo ? '#c0288f' : '#6d5a9e', 8, 'center', null);
    g.fillStyle = '#2a1b4d'; const bw = boton.length * 8 + 20; g.fillRect(Math.floor(W / 2 - bw / 2), yy + 37, bw, 19); txt(boton, W / 2, yy + 43, parpadeo() ? '#ffe9a8' : '#fff4e0', 8, 'center', null);
  }
  function titulo() {
    const cam = t * 26; fondo(cam, .5 + Math.sin(t * .12) * .15);
    const bx = Math.floor(W / 2 - 4); g.drawImage(BUS, bx, suelo - 72 + (Math.floor(t * 8) % 2)); copos(cam);
    persona('alberto', Math.floor(W * .17), 0, 'quieto', 'normal'); persona('manza', Math.floor(W * .42), Math.abs(Math.sin(t * 7)) * 5, 'salto', 'panico');
    let y = arriba + Math.floor((suelo - arriba) * .16); const grande = W >= 190 ? 24 : 16;
    txt('¡Que', W / 2, y, '#fff4e0', grande); txt('perdemos', W / 2, y + grande + 5, '#ffe06b', grande); txt('el bus!', W / 2, y + (grande + 5) * 2, '#ff7fb5', grande);
    if (parpadeo()) txt('Toca para jugar', W / 2, suelo + 40, '#fff4e0');
    if (record) txt(`Récord ${record}`, W / 2, suelo + 58, '#ffe9a8');
  }

  // ---------- Controles ----------
  const svg = d => `<svg viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`;
  function pintaBotones() {
    $('sonido').innerHTML = svg('M1 5h3v-1h1v-1h1v-1h1v10h-1v-1h-1v-1h-1v-1h-3z' + (silencio ? 'M9 5h1v1h1v1h1v-1h1v-1h1v1h-1v1h-1v1h1v1h1v1h-1v-1h-1v-1h-1v1h-1v1h-1v-1h1v-1h1v-1h-1v-1h-1z' : 'M9 5h1v4h-1zM11 3h1v8h-1z'));
    $('sonido').setAttribute('aria-label', silencio ? 'Activar sonido' : 'Silenciar');
    $('pausa').innerHTML = svg(estado === 'pausa' ? 'M4 2h2v1h2v1h2v1h1v4h-1v1h-2v1h-2v1h-2z' : 'M3 2h3v10h-3zM8 2h3v10h-3z');
    $('pausa').setAttribute('aria-label', estado === 'pausa' ? 'Seguir' : 'Pausa');
  }
  $('sonido').onclick = () => { silencio = !silencio; guarda('silencio', silencio ? 1 : 0); Musica.silencia(silencio); Musica.arranca(); pintaBotones(); $('sonido').blur(); };
  $('pausa').onclick = () => { ve(estado === 'pausa' ? 'juego' : 'pausa'); $('pausa').blur(); };
  pantalla.addEventListener('pointerdown', ev => { ev.preventDefault(); toca(); });
  for (const n of ['touchend', 'pointerup']) addEventListener(n, () => Musica.arranca(), { passive: true });
  document.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  addEventListener('contextmenu', ev => ev.preventDefault());
  addEventListener('keydown', ev => {
    if (ev.repeat || ev.target.tagName === 'BUTTON') return;
    if (['Space', 'ArrowUp', 'Enter'].includes(ev.code)) { ev.preventDefault(); toca(); }
    if (['KeyP', 'Escape'].includes(ev.code) && (estado === 'juego' || estado === 'pausa')) $('pausa').click();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (estado === 'juego') ve('pausa'); Musica.duerme(); } else Musica.arranca(); });

  // ---------- Bucle: física a paso fijo, para que vaya igual en todos los móviles ----------
  const DT = 1 / 120;
  function bucle(ahora) {
    resto = Math.min(.1, resto + (ahora - antes) / 1000); antes = ahora;
    while (resto >= DT) { pasoFisico(DT); resto -= DT; }
    pinta(); requestAnimationFrame(bucle);
  }
  // Acceso para pruebas automáticas (ver pruebas/probar.py)
  window.JUEGO = { avanza: s => { for (let i = 0; i < Math.round(s / DT); i++) pasoFisico(DT); }, pinta, toca, get e() { return e; }, get estado() { return estado; }, get puntos() { return puntos; }, viaje: n => { viaje = n; empieza(true); } };

  mide(); pintaBotones(); Musica.silencia(silencio);
  const arranca = () => { mide(); if (!/[?&]prueba/.test(location.search)) requestAnimationFrame(a => { antes = a; bucle(a); }); else pinta(); window.LISTO = true; };
  document.fonts.load('8px Pixel', '¡Áñ').then(arranca, arranca);
  if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {} }
})();
