// Misión 2, dormir en el hotel: Alberto (el jugador) calla a Manza y a Sergio desde su cama, a base de tirarles cosas.
// La noche va por fases (ronca uno, ronca el otro, los dos) y acaba con el Roncosaurio, que hay que derrotar para que amanezca.
// Entre medias: abrir los párpados, cazar el móvil, hacerse el dormido, poner la pinza, regalos del vecino y Sergio sonámbulo.
(() => {
  // ---------- Ajustes de dificultad (n = noche, f = 0..1 de la noche) ----------
  const NOCHE = 75;                                                        // segundos; en el juego, de las 2:00 a las 7:00 (el reloj se para a las 6:00, con el monstruo)
  const subida = (n, f) => 1 / Math.max(2, 7.6 - 3 * f - n * .95);         // lo rápido que crece un ronquido
  const sueno = n => 1 / Math.max(11, 19 - n);                             // lo rápido que se le cierran los ojos
  const UMBRAL = .36, RUIDO = 16, CALMA = 4, VECINOS = 8;                // desde qué nivel molesta, cuánto suma y cuánto baja en silencio
  // Qué se puede tirar: r = puntería que perdona, calma = segundos de silencio, espera = lo que tarda en volver, vuelo = segundos en el aire
  const ARMAS = {
    almohada: { nombre: 'Almohada', r: 25, calma: 2.4, espera: 1.1, vuelo: .42 },
    zapatilla: { nombre: 'Zapatilla', r: 16, calma: 4.8, espera: 2.8, vuelo: .3, ruido: 6 },
    calcetin: { nombre: 'Calcetín', r: 19, calma: 7.5, espera: 9, vuelo: .62 },
    // regalos del vecino, de usos contados
    tapones: { nombre: 'Tapones', r: 22, calma: 10, espera: .5, vuelo: .35, usos: 2 }, orinal: { nombre: 'Orinal', r: 32, calma: 6, espera: .5, vuelo: .5, usos: 1, ruido: 9 }
  };
  const BASE = ['almohada', 'zapatilla', 'calcetin'], BLANDO = ['almohada', 'calcetin', 'tapones'];
  // Fases: desde qué parte de la noche, quién ronca y cartel
  const FASES = [[0, 'manza', 'Las 2:00', 'Manza ronca a ráfagas'], [.2, 'sergio', 'Las 3:00', 'Sergio coge aire…'], [.4, null, 'Las 4:00', '¡Ahora, a dúo!'], [.8, null, 'Las 6:00', '¿Qué es ese ruido?']];
  const RAFAGA = { ciclo: 3.4, ronca: 2, ritmo: 2 }, CARGA = { ciclo: 5.2, aire: 1.5, golpe: .4, ruido: 7 };   // cómo ronca Manza y cómo ronca Sergio
  const TROMPETA = 14, SONAMBULO = { paso: n => 15 + n * 3, empujon: 48, puerta: 22, despierta: 12 };
  const JEFE = { vida: 15, inspira: 2.6, aguanta: 3.4, arrastre: .58, agarre: .16, ruido: 1.3, ola: 7, tragado: 14 };   // el Roncosaurio
  const MEDALLAS = { vecinos: 3, racha: 15, puntos: 500 };
  const ESTIRA = 36, TIRON_MAX = 50, AVISO = 1.3, MIRA = 2.6;                // cuánto hay que estirar para llegar a las camas, y tope; segundos de aviso y de visita del recepcionista

  const SUENOS = { manza: ['¡Que perdemos el bus!', 'Zzz… son menos cinco…', 'Zzz… ¡Alberto, corre!'], sergio: ['Zzz… otra, otra…', 'Zzz… súbeme el volumen…', 'Zzz… cinco minutos más…'] };
  const QUEJAS = ['Esto es una motosierra', 'Manza, cagaprisas hasta roncando', 'Sergio ronca en estéreo', 'Y luego el tardón soy yo', '¿Quién eligió triple?', 'He dormido en obras más tranquilas'];
  const DADO = { almohada: ['¿Mmm…? Gracias…', 'Zzz… blandito…'], zapatilla: ['¡Ay! ¿Qué…? Zzz…', '¡Ay! Zzz…'], calcetin: ['Puaj… Zzz…', '¿Huele a queso? Zzz…'] };
  const AL_GANAR = ['Manza: «¿Qué, tardón, no has dormido?»', 'Manza: «He dormido genial, ¡venga, a esquiar!»', 'Sergio: «¿Ronqué? Yo no ronco»', 'Alberto: «Cinco minutitos…»', 'Sergio: «¿Por qué tengo un calcetín en la cara?»', 'Manza: «Tardón, ¿aún en la cama?»'];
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
  }

  function empieza(seguir) {
    if (!seguir) { noche = 0; puntos = 0; }
    const lista = noche === 0 ? [[.14, 'movil'], [.33, 'visita'], [.52, 'sonambulo'], [.7, 'monstruo']] : [.12, .26, .4, .53, .66, .76].slice(0, 4 + Math.min(2, noche)).map((f, i) => [f, ['movil', 'visita', 'sonambulo', 'monstruo'][(i + noche) % 4]]);
    const envios = (noche === 0 ? [[.25, 'tapones'], [.46, 'orinal'], [.62, 'trompeta']] : [.18, .33, .47, .6, .72].map(f => [f, alAzar(['tapones', 'orinal', 'trompeta'])]));
    e = { t: 0, ruido: 0, vecinos: 0, racha: 0, callados: 0, textos: [], bocadillo: null, prox: 6, dedo: null, temblor: 0, arma: 'almohada', armas: { almohada: 0, zapatilla: 0, calcetin: 0, tapones: 0, orinal: 0 }, vuelan: [], caidos: [],
      parpado: 0, frito: false, tira: 0, sorpresas: lista, envios, regalos: [], extra: null, evento: null, tirado: false, fase: -1, tFase: 9, maxVecinos: 0, maxRacha: 0, medallas: null, jefe: null, trozos: [],
      manza: { nivel: .2, calma: 0, ciclo: 0, giro: 0, puesto: null, golpe: 0, tope: 0, fase: 0, ritmo: 1, aire: 0 }, sergio: { nivel: 0, calma: 3.5, ciclo: .5, giro: 0, puesto: null, golpe: 0, tope: 0, fase: 0, ritmo: 1, aire: 0 } };
    pasaA('juego'); Musica.modo('hotel');
  }
  function pasaA(s) { estado = s; tEstado = 0; }
  const letrero = (texto, c, x, y) => e.textos.push({ texto, c, x, y, t: 0 });
  const dice = (quien, texto) => { e.bocadillo = { quien, texto, t: 1 + texto.length * .05 }; };
  const cabeza = q => [L[q].x + 29 + e[q].giro, L[q].y + 22];
  const mano = () => [L.yo[0], L.yo[1] - 40];
  // Botones de abajo: las tres cosas de siempre y, si hay, el regalo del vecino
  function huecos() { const l = e && e.extra ? [...BASE, e.extra.k] : BASE, aw = Math.floor(Math.min(64, (L.w - 12) / l.length)); return l.map((k, i) => ({ k, x: Math.floor(L.x + L.w / 2 - aw * l.length / 2 + i * aw), y: L.suelo + 3, w: aw - 4, h: 31 })); }
  const sitioRegalo = r => { const f = r.t / 2.5; return [r.lado > 0 ? L.x - 14 + (L.w + 28) * f : W + 14 - (L.w + 28) * f, L.manza.y + 128 - Math.sin(f * Math.PI) * 34 + f * 18]; };
  // Camino del sonámbulo, de su cama a la puerta. s = píxeles recorridos
  function caminoSonambulo() { const b = L.sergio, m = Math.min(b.y + 142, L.yo[1] - 62); return [[b.x - 6, b.y + 92], [L.yo[0] + 46, m], [L.yo[0] - 30, m], [L.puerta.x + 17, L.puerta.y + 64]]; }
  function puntoSonambulo(s) { const c = caminoSonambulo(); for (let i = 1; i < c.length; i++) { const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); if (s <= l || i === c.length - 1) { const f = Math.min(1, Math.max(0, s / l)); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f, i]; } s -= l; } }
  const largoSonambulo = () => { const c = caminoSonambulo(); return c.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0); };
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
    if (e.jefe && e.jefe.fase === 'ruge') { const z = e.jefe.olas.find(z => !z.vuelta && z.t > .5 && Math.hypot(x - z.x, y - z.y) < 27); if (z) return devuelve(z); }
    const rg = e.regalos.find(r => { const [a, b] = sitioRegalo(r); return Math.hypot(x - a, y - b) < 24; }); if (rg) return cazaRegalo(rg);
    const a = huecos().find(a => x >= a.x - 2 && x <= a.x + a.w + 2 && y >= a.y - 2); if (a) { e.arma = a.k; Musica.tic(); return; }
    e.dedo = { x0: x, y0: y, x, y, ref: y };
  }
  function mueve(x, y) {
    if (!e || !e.dedo) return; const d = e.dedo; d.x = x; d.y = y;
    if (e.jefe && e.jefe.fase === 'inspira') { if (y < d.ref) d.ref = y; else if (y - d.ref > 20) { d.ref = y; agarra(); } }
  }
  function suelta() {
    if (estado !== 'juego' || !e.dedo) { if (e) e.dedo = null; return; }
    const dy = e.dedo.y - e.dedo.y0, ev = e.evento; if (ev && ev.tipo === 'monstruo') { e.dedo = null; return; }
    if (e.jefe && ['inspira', 'entra', 'muere'].includes(e.jefe.fase)) { e.dedo = null; return; }
    if (dy < -16) abreOjos(); else if (dy > 7 && !e.frito) lanza(...destino()); e.dedo = null;
  }
  function abreOjos() {
    if (e.parpado < .12) return; e.parpado = Math.max(0, e.parpado - (e.frito ? .36 : .6)); Musica.salto();
    if (e.frito && e.parpado < .4) { e.frito = false; e.parpado = .1; dice('alberto', '¡Estoy, estoy!'); Musica.premio(); }
  }
  function lanza(x, y) {
    const k = e.arma; if (e.armas[k] > 0) { letrero('Aún no ha vuelto', '#ffe06b', L.yo[0], L.yo[1] - 66); Musica.falla(); return; }
    const [x0, y0] = mano(); e.vuelan.push({ k, x0, y0, x, y, t: 0 }); e.armas[k] = ARMAS[k].espera * (e.jefe ? .55 : 1) + ARMAS[k].vuelo; e.tira = .25; e.tirado = true; Musica.lanza();
    if (e.extra && e.extra.k === k && --e.extra.usos <= 0) { e.extra = null; e.arma = 'almohada'; }
    if (ARMAS[k].espera > 2) { const libre = BASE.find(a => e.armas[a] <= 0); if (libre) e.arma = libre; }
  }
  function aterriza(v) {
    const a = ARMAS[v.k], ev = e.evento; if (e.jefe) return aterrizaJefe(v, a);
    if (ev && ev.tipo === 'sonambulo') { const [x, y] = puntoSonambulo(ev.s); if (Math.hypot(v.x - x, v.y - y + 26) < a.r + 12) return empuja(v, x, y); }
    if (ev && ev.tipo === 'movil' && Math.hypot(v.x - ev.x, v.y - ev.y) < a.r) { ev.vidas = 1; cazaMovil(); return; }
    const q = ['manza', 'sergio'].find(q => { if (ev && ev.tipo === 'sonambulo' && q === 'sergio') return false; const [x, y] = cabeza(q); return Math.hypot(v.x - x, (v.y - y) * .9) < a.r; });
    if (!q) {
      e.racha = 0; e.caidos.push({ ...v, t: 0 }); Musica.falla(); letrero(a.ruido ? '¡Qué estruendo!' : '¡Fuera!', '#ff9aa8', v.x, v.y - 8); if (a.ruido) { e.ruido += a.ruido; Musica.zapatilla(); } return;
    }
    const p = e[q], [x, y] = cabeza(q); p.golpe = .3; Musica[v.k](); e.temblor = .1;
    if (p.nivel < .08 && p.calma > 0) { letrero('¡Si no roncaba!', '#ffe06b', x, y - 20); e.ruido += 3; e.racha = 0; return; }
    const diana = Math.hypot(v.x - x, v.y - y) < 8; plena = p.aire > 0, otro = q === 'manza' ? 'sergio' : 'manza'; suma(); if (plena) letrero('¡En plena carga! x2', '#ffe06b', x, y - 32);
    calla(q, a.calma * (plena ? 1.5 : 1), (diana ? 150 : 100) * Math.min(e.racha, 5) * (plena ? 2 : 1), diana); p.puesto = v.k === 'zapatilla' ? null : v.k;
    if (v.k === 'orinal' && !(ev && ev.tipo === 'sonambulo')) { calla(otro, a.calma, 100, false); letrero('¡Salpica a los dos!', '#ffe06b', L.x + L.w / 2, L.manza.y + 84); }
    if (Math.random() < .55) dice(q, alAzar(DADO[v.k] || ['Glub… Zzz…', 'Qué paz… Zzz…']));
  }
  function calla(q, calma, pts, diana) {
    const p = e[q], [x, y] = cabeza(q); p.nivel = 0; p.tope = 0; p.fase = 0; p.aire = 0; p.calma = calma * Math.max(.55, 1 - noche * .08) + Math.random() * .8; e.callados++; puntos += pts;
    letrero(`${diana ? '¡Diana! ' : ''}+${pts}`, '#7dffcf', x, y - 18); Musica.aplasta(Math.min(e.racha, 6));
  }

  const suma = () => { e.racha++; e.maxRacha = Math.max(e.maxRacha, e.racha); };

  // ---------- Regalos del vecino ----------
  const DICE_VECINO = { tapones: '¡Tomad tapones!', orinal: '¡A ver si con esto!', trompeta: '¡Pues ahora toco yo!' };
  function regalo(k) { const lado = Math.random() < .5 ? 1 : -1; e.regalos.push({ k, lado, t: 0 }); e.bocadillo = { quien: 'vecino', texto: DICE_VECINO[k], lado, t: 1.6 }; Musica.lanza(); }
  function cazaRegalo(r) {
    const [x, y] = sitioRegalo(r); e.regalos = e.regalos.filter(q => q !== r); e.temblor = .08;
    if (r.k === 'trompeta') { e.ruido += TROMPETA; e.racha = 0; letrero('¡Tuuuu! +ruido', '#ff9aa8', x, y - 12); Musica.trompeta(); return; }
    e.extra = { k: r.k, usos: ARMAS[r.k].usos }; e.arma = r.k; e.armas[r.k] = 0; puntos += 50; letrero(`¡${ARMAS[r.k].nombre}!`, '#7dffcf', x, y - 12); Musica.premio();
  }

  // ---------- Sergio sonámbulo ----------
  function empuja(v, x, y) {
    const ev = e.evento; e.temblor = .1; if (!BLANDO.includes(v.k)) { e.ruido += SONAMBULO.despierta; e.racha = 0; letrero('¡Que lo despiertas!', '#ff9aa8', x, y - 62); Musica.choque(); return; }
    suma(); ev.meta = Math.max(-1, ev.meta - SONAMBULO.empujon); ev.golpe = .3; Musica.almohada(); letrero('¡A la cama!', '#7dffcf', x, y - 62);
  }
  function pasoSonambulo(dt) {
    const ev = e.evento; ev.golpe = Math.max(0, ev.golpe - dt); if (ev.s > ev.meta + 1) ev.s = Math.max(ev.meta, ev.s - 170 * dt); else { ev.s += SONAMBULO.paso(noche) * dt; ev.meta = ev.s; }
    if (ev.s <= 0 && ev.t > 1.2 && ev.golpe < .29) { e.evento = null; puntos += 400; calla('sergio', 4, 0); letrero('¡Arropado! +400', '#7dffcf', L.sergio.x + 20, L.sergio.y - 8); Musica.premio(); dice('sergio', 'Zzz… ¿y mi forfait?…'); }
    else if (ev.s >= largoSonambulo()) { e.evento = null; e.ruido += SONAMBULO.puerta; e.racha = 0; e.sergio.calma = 2; letrero('¡Se ha escapado!', '#ff9aa8', L.x + L.w / 2, L.y + 70); Musica.puerta(); e.temblor = .3; }
  }

  // ---------- Roncosaurio ----------
  // Un ciclo: inspira (agarrarse), aguanta el aire (acertar en la boca) y ruge (devolver las zetas)
  const enfado = () => { const v = e.jefe.vida / JEFE.vida; return v > .67 ? 0 : v > .34 ? 1 : 2; };
  function despierta() {
    e.evento = null; e.regalos = []; e.dedo = null; e.vuelan = []; e.parpado = 0; e.frito = false; e.ruido = Math.min(45, e.ruido); for (const q of ['manza', 'sergio']) Object.assign(e[q], { nivel: 0, calma: 99, puesto: null, aire: 0 });
    e.jefe = { vida: JEFE.vida, fase: 'entra', t: 0, tiron: 0, boca: 'manza', olas: [], golpe: 0, devueltas: 0, soltadas: 0 }; e.enJefe = true; e.temblor = .6; Musica.modo('hoteljefe'); Musica.rugido(); dice('alberto', '¿Qué… es… ESO?');
  }
  // Si se pierde contra él, se puede repetir sin pasar otra vez la noche (sin opción a la medalla de vecinos)
  function revancha() { puntos = 0; empieza(true); e.t = NOCHE * .8; e.fase = 3; e.maxVecinos = VECINOS; despierta(); }
  function aFase(f) {
    const j = e.jefe; j.fase = f; j.t = 0; e.dedo = null;
    if (f === 'inspira') { j.tiron = .15; Musica.aspira(JEFE.inspira); } if (f === 'aguanta') { j.boca = j.boca === 'manza' ? 'sergio' : 'manza'; j.dadas = 0; } if (f === 'ruge') { j.olas = []; j.soltadas = 0; Musica.rugido(); e.temblor = .4; }
    if (f === 'muere') { j.olas = []; Musica.plumas(); e.temblor = .8; for (let i = 0; i < 120; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 170; e.trozos.push({ x: L.x + L.w / 2, y: L.y + 70, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, vida: 1.6 + Math.random() * 1.6, c: alAzar(['#fff', '#f4ecff', '#d9ccff', '#ffe9a8']), f: Math.random() * 6 }); } }
  }
  function agarra() { const j = e.jefe; j.tiron = Math.max(0, j.tiron - JEFE.agarre); j.agarre = .12; Musica.falla(); }
  // Tamaño y sitio de cada cabeza del monstruo
  function cabezon(q) {
    const j = e.jefe, k = L.w > 230 && L.suelo - L.y > 230 ? 2.5 - enfado() * .25 : 2 - enfado() * .2, lado = q === 'manza' ? -1 : 1, infla = j.fase === 'aguanta' && j.boca === q ? 1 + Math.min(.14, j.t * .2) + Math.sin(t * 20) * .01 : 1, K = k * infla;
    const cx = L.x + L.w / 2 + lado * (25 * k - 2) + Math.sin(t * (1.6 + enfado() * .5) + lado) * 6, y = L.y + 8 + Math.sin(t * 2.1 + lado * 1.4) * 4 + (j.fase === 'entra' ? Math.max(0, 1 - j.t / 1.4) * 90 : 0);
    return { x: cx - 16 * K, y, K, boca: [cx + 3 * K, y + 26 * K] };
  }
  function hiere(n, x, y) {
    const j = e.jefe, antes = enfado(); j.vida = Math.max(0, j.vida - n); j.golpe = .3; e.temblor = .2; puntos += Math.round(200 * n); letrero(`¡Toma! +${Math.round(200 * n)}`, '#7dffcf', x, y - 20); Musica.aplasta(4);
    if (j.vida <= .01) return aFase('muere'); if (enfado() > antes) { dice('alberto', alAzar(['¡Se desinfla!', '¡Se ha enfadado más!'])); Musica.rugido(); }
  }
  function aterrizaJefe(v, a) {
    const j = e.jefe; if (j.fase === 'muere') return; Musica[v.k]();
    if (j.fase === 'aguanta') { const [x, y] = cabezon(j.boca).boca; if (Math.hypot(v.x - x, v.y - y) < a.r + 9) { suma(); j.dadas++; e.caidos.push({ ...v, t: .7 }); hiere(['calcetin', 'orinal', 'tapones'].includes(v.k) ? 2 : 1, x, y); if (j.fase === 'aguanta' && j.dadas >= 3) aFase('ruge'); return; } }
    e.caidos.push({ ...v, t: .3 }); e.racha = 0; letrero(j.fase === 'aguanta' ? '¡A la boca!' : 'No le hace nada', '#ffe06b', v.x, v.y - 10);
  }
  function devuelve(z) { z.vuelta = true; z.t = 0; z.x1 = z.x; z.y1 = z.y; suma(); puntos += 50; e.tira = .2; Musica.almohada(); }
  function pasoJefe(dt) {
    const j = e.jefe, prisa = 1 + enfado() * .16 + Math.min(.3, noche * .05), sube = JEFE.ruido + noche * .3; j.t += dt; j.golpe = Math.max(0, j.golpe - dt); j.agarre = Math.max(0, (j.agarre || 0) - dt); e.parpado = 0;
    for (const q of ['manza', 'sergio']) e[q].ciclo = (e[q].ciclo + dt) % 1;
    if (j.fase === 'entra') { if (j.t > 2.6) aFase('inspira'); }
    else if (j.fase === 'inspira') {
      j.tiron += JEFE.arrastre * prisa * dt; if (j.tiron >= 1) { e.ruido += JEFE.tragado; e.racha = 0; e.temblor = .5; letrero('¡Te ha tragado!', '#ff9aa8', L.x + L.w / 2, L.y + 120); dice('alberto', '¡Puaj! ¡Huele a pies!'); Musica.choque(); j.tiron = 0; aFase('ruge'); } else if (j.t > JEFE.inspira) aFase('aguanta');
    } else if (j.fase === 'aguanta') { j.tiron = Math.max(0, j.tiron - dt * 3); if (j.t > JEFE.aguanta / (1 + enfado() * .08)) aFase('ruge'); }
    else if (j.fase === 'ruge') {
      const n = 3 + enfado() + Math.min(1, noche); if (j.soltadas < n && j.t > j.soltadas * .62 / prisa) { const q = j.soltadas % 2 ? 'sergio' : 'manza', [x, y] = cabezon(q).boca; j.olas.push({ x, y, x0: x, y0: y, x1: L.yo[0] + [-44, 40, 0, -24, 26][j.soltadas % 5], t: 0 }); j.soltadas++; Musica.ronquido(.9, q === 'manza' ? 92 : 68); }
      for (const z of j.olas) {
        z.t += dt * (z.vuelta ? 2.6 : .72 * prisa); const f = z.t;
        if (z.vuelta) { const [x, y] = cabezon(z.x0 < L.x + L.w / 2 ? 'manza' : 'sergio').boca; z.x = z.x1 + (x - z.x1) * f; z.y = z.y1 + (y - z.y1) * f; if (f >= 1) { z.fin = true; j.devueltas++; if (j.devueltas % 3 === 0) hiere(1, x, y); else { j.golpe = .2; Musica.aplasta(2); } } }
        else { z.x = z.x0 + (z.x1 - z.x0) * f + Math.sin(f * 9) * 6; z.y = z.y0 + (L.yo[1] - 26 - z.y0) * f; if (f >= 1) { z.fin = true; e.ruido += JEFE.ola; e.racha = 0; e.temblor = .25; Musica.choque(); } }
      }
      if (j.fase === 'ruge') { j.olas = j.olas.filter(z => !z.fin); if (j.soltadas >= n && !j.olas.length && j.t > 1) aFase('inspira'); }
    } else if (j.fase === 'muere') { sinRuido(dt); if (j.t > 3) { e.t = NOCHE; e.jefe = null; termina(true); } return; }
    e.ruido += sube * dt; vecinos(); if (e.ruido >= 100) { e.jefe = null; termina(false); }
  }
  const sinRuido = dt => { e.ruido = Math.max(0, e.ruido - 20 * dt); vecinos(); };
  function vecinos() { const v = Math.min(VECINOS, Math.floor(e.ruido / 100 * VECINOS + .001)); if (v > e.vecinos) Musica.vecino(); e.vecinos = v; e.maxVecinos = Math.max(e.maxVecinos, v); }

  // ---------- Sorpresas de la noche ----------
  function sorpresa(tipo) {
    if (tipo === 'movil') { e.evento = { tipo, x: L.x + 30, y: L.suelo - 30, x0: 0, y0: 0, x1: 0, y1: 0, salto: 0, vidas: 3, t: 0 }; brinca(); dice('manza', '¡Que perdemos el bus!'); }
    if (tipo === 'visita') { e.evento = { tipo, fase: 'aviso', t: 0 }; Musica.puerta(); }
    if (tipo === 'sonambulo') { e.evento = { tipo, s: 4, meta: 4, golpe: 0, t: 0 }; Object.assign(e.sergio, { nivel: 0, calma: 99, puesto: null, aire: 0 }); Musica.sonambulo(); dice('sergio', 'Zzz… me voy a la pista…'); }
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
    for (const p of e.trozos) { p.vida -= dt; p.vx *= 1 - dt * 1.6; p.vy += (28 - p.vy) * dt * 2.2; p.x += (p.vx + Math.sin(t * 3 + p.f) * 14) * dt; p.y += p.vy * dt; } e.trozos = e.trozos.filter(p => p.vida > 0);
    if (estado !== 'juego') return; e.tFase += dt;
    if (e.jefe) { for (const k in e.armas) e.armas[k] = Math.max(0, e.armas[k] - dt); e.tira = Math.max(0, e.tira - dt); e.vuelan.forEach(v => { v.t += dt / ARMAS[v.k].vuelo; if (v.t >= 1 && e.jefe) aterriza(v); }); e.vuelan = e.vuelan.filter(v => v.t < 1); if (e.jefe) pasoJefe(dt); return; }
    const ev = e.evento, visita = ev && ev.tipo === 'visita' && ev.fase !== 'aviso', cerca = ev && ev.tipo === 'monstruo';
    e.t += cerca ? dt * .35 : dt; const f = e.t / NOCHE; let molesta = 0;
    const nf = FASES.reduce((a, x, i) => f >= x[0] ? i : a, 0); if (nf !== e.fase) { e.fase = nf; e.tFase = 0; const q = FASES[nf][1]; if (q) e[q].calma = Math.min(e[q].calma, .8); if (nf) Musica.premio(); if (nf === 3) return despierta(); }
    const solo = noche < 2 ? FASES[e.fase][1] : null;
    for (const q of ['manza', 'sergio']) {
      const p = e[q]; p.golpe = Math.max(0, p.golpe - dt);
      if (p.calma > 0) { if ((p.calma -= dt) <= 0) p.puesto = null; } else if (ev && ev.tipo === 'sonambulo' && q === 'sergio') p.nivel = 0; else if (solo && solo !== q) { p.nivel = Math.max(0, p.nivel - dt * .5); p.fase = p.aire = 0; } else if (!visita && !(cerca && ev.q !== q)) ronca(q, p, dt, f);
      p.giro = Math.sin(e.t * (1.3 + noche * .25) + (q === 'manza' ? 0 : 2)) * (3 + 8 * p.nivel + Math.min(4, noche));
      if (p.nivel > UMBRAL) molesta += p.nivel - UMBRAL;
      // el volumen sube con el nivel del ronquido
      const antes = p.ciclo; p.ciclo = (p.ciclo + dt / 1.55 * p.ritmo) % 1; if (p.ciclo < antes && p.nivel > .06 && !p.aire) Musica.ronquido(.1 + 1.15 * p.nivel ** 1.4, q === 'manza' ? 92 : 68);
      p.tope = p.nivel >= 1 ? p.tope + dt : 0; if (p.tope > 2.6 && !ev && e.prox < 900) { p.tope = 0; sorpresa('monstruo'); }
    }
    for (const k in e.armas) e.armas[k] = Math.max(0, e.armas[k] - dt); e.tira = Math.max(0, e.tira - dt);
    if (e.envios.length && f > e.envios[0][0] && !cerca && !visita) regalo(e.envios.shift()[1]); e.regalos.forEach(r => r.t += dt); e.regalos = e.regalos.filter(r => r.t < 2.5);
    e.vuelan.forEach(v => { v.t += dt / ARMAS[v.k].vuelo; if (v.t >= 1) aterriza(v); }); e.vuelan = e.vuelan.filter(v => v.t < 1);

    // párpados
    if (!e.frito && !cerca && !visita) { e.parpado = Math.min(1, e.parpado + dt * sueno(noche)); if (e.parpado >= 1) { e.frito = true; e.dedo = null; e.racha = 0; Musica.castigo(); } }

    // sorpresas
    if (!e.evento && e.sorpresas.length && f > e.sorpresas[0][0] && !e.frito && !e.vuelan.length) sorpresa(e.sorpresas.shift()[1]);
    else if (ev) {
      const antes = ev.t; ev.t += dt;
      if (ev.tipo === 'movil') { ev.salto = Math.min(1, ev.salto + dt * 3); ev.x = ev.x0 + (ev.x1 - ev.x0) * ev.salto; ev.y = ev.y0 + (ev.y1 - ev.y0) * ev.salto; molesta += .4; if (Math.floor(antes / .75) !== Math.floor(ev.t / .75) || antes === 0) Musica.alarma(); if (ev.t % 2.4 < antes % 2.4) brinca(); }
      if (ev.tipo === 'sonambulo') pasoSonambulo(dt);
      if (ev.tipo === 'visita') {
        if (ev.fase === 'aviso' && ev.t > AVISO) { ev.fase = 'mira'; ev.t = 0; if (e.dedo) pillado(); }
        else if (ev.fase === 'mira' && ev.t > MIRA) { e.evento = null; e.ruido = Math.max(0, e.ruido - 18); puntos += 250; letrero('¡Ha colado! +250', '#7dffcf', L.x + L.w / 2, L.y + 74); Musica.premio(); }
        else if (ev.fase === 'pillado' && ev.t > 1.3) e.evento = null;
      }
      if (ev.tipo === 'monstruo') {
        if (e.dedo) { const { nariz } = primerPlano(), bien = Math.hypot(e.dedo.x - nariz[0], e.dedo.y - 20 - nariz[1]) < 17; ev.puesta = bien ? ev.puesta + dt : Math.max(0, ev.puesta - dt * 2); } else ev.puesta = 0;
        if (ev.puesta > .4) { e.evento = null; e.dedo = null; e[ev.q].puesto = 'pinza'; suma(); Musica.pinza(); calla(ev.q, 8, 400); e.ruido = Math.max(0, e.ruido - 8); }
        else if (ev.t > 6) { e.evento = null; e.dedo = null; e.ruido += 16; e[ev.q].nivel = .7; e.racha = 0; letrero('¡Qué bestia!', '#ff9aa8', L.x + L.w / 2, L.y + 74); Musica.choque(); }
      }
    }
    if (visita) molesta = 0;
    if (cerca) molesta *= .5;
    e.ruido = Math.max(0, e.ruido + (molesta > 0 ? molesta * RUIDO : -CALMA) * dt);
    vecinos();
    Musica.modo(e.ruido > 60 ? 'hotelprisa' : 'hotel');
    if (!e.bocadillo && !e.evento && (e.prox -= dt) < 0) { e.prox = 5 + Math.random() * 4; const q = Math.random() < .5 ? 'alberto' : alAzar(['manza', 'sergio']); if (!(q === 'alberto' && e.frito)) dice(q, alAzar(q === 'alberto' ? QUEJAS : SUENOS[q])); }
    if (e.ruido >= 100) termina(false); else if (e.t >= NOCHE) termina(true);
  }
  // Manza ronca a ráfagas: sube deprisa y descansa. Sergio coge aire un buen rato y suelta uno enorme.
  function ronca(q, p, dt, f) {
    const v = subida(noche, f); p.fase += dt;
    if (q === 'manza') { const activo = p.fase % RAFAGA.ciclo < RAFAGA.ronca; p.ritmo = activo ? RAFAGA.ritmo : 1; if (activo) p.nivel = Math.min(1, p.nivel + dt * v * 2.2); return; }
    p.ritmo = 1; const c = CARGA.ciclo - Math.min(1.2, noche * .2), falta = c - p.fase; p.aire = falta < CARGA.aire ? 1 - falta / CARGA.aire : 0;
    if (p.aire > 0 && p.fase - dt <= c - CARGA.aire) Musica.aspira(CARGA.aire * .9); if (!p.aire) p.nivel = Math.min(1, p.nivel + dt * v * 1.05);
    if (falta <= 0) { p.fase = 0; p.aire = 0; p.ciclo = 0; p.nivel = Math.min(1, p.nivel + CARGA.golpe); e.ruido += CARGA.ruido; e.temblor = .2; Musica.ronquido(1.3, 60); }
  }
  function termina(bien) {
    e.dedo = null; e.evento = null; e.bocadillo = null; e.vuelan = []; e.regalos = []; e.parpado = 0; e.frito = false;
    if (bien) { e.medallas = [true, e.maxVecinos <= MEDALLAS.vecinos, e.maxRacha >= MEDALLAS.racha]; sumaVictoria('hotel'); anotaMedallas('hotel.medallas', noche, e.medallas); puntos += Math.round((100 - e.ruido) * 10) + e.medallas.filter(Boolean).length * MEDALLAS.puntos; ayuda = false; guarda('hotel.ayuda', '1'); Musica.victoria(); } else { e.vecinos = VECINOS; Musica.derrota(); }
    e.nuevo = puntos > record; if (e.nuevo) { record = puntos; guarda('hotel.record', record); }
    e.pulla = alAzar(bien ? AL_GANAR : AL_PERDER); pasaA(bien ? 'victoria' : 'derrota'); Musica.modo('menu');
  }

  // ---------- Dibujo ----------
  const COSAS = {
    tapones: contorno(lienzo(20, 14, r => { for (const x of [0, 11]) { r(x + 1, 0, 7, 14, '#ff8a3c'); r(x, 5, 9, 8, '#ff8a3c'); r(x + 2, 1, 2, 9, '#ffc98f'); r(x, 12, 9, 2, '#d9601e'); } r(4, 13, 12, 1, '#fff'); })),
    orinal: contorno(lienzo(24, 17, r => { r(1, 2, 17, 13, '#e8f4ff'); r(0, 0, 19, 3, '#fff'); r(3, 14, 13, 3, '#b9cbe6'); r(18, 4, 5, 2, '#e8f4ff'); r(21, 5, 2, 6, '#e8f4ff'); r(17, 10, 5, 2, '#b9cbe6'); r(3, 6, 12, 1, '#2f86c9'); r(3, 8, 12, 1, '#2f86c9'); r(3, 3, 2, 8, '#fff'); })),
    trompeta: contorno(lienzo(27, 15, r => { r(0, 6, 20, 3, '#ffc23d'); r(18, 3, 4, 9, '#ffc23d'); r(22, 1, 4, 13, '#ffc23d'); r(22, 1, 1, 13, '#d9901f'); r(4, 8, 12, 5, '#ffc23d'); r(6, 9, 8, 2, '#2b2145'); for (const x of [6, 9, 12]) { r(x, 1, 2, 6, '#fff3b0'); r(x, 0, 2, 1, '#e2364f'); } r(0, 5, 2, 5, '#fff3b0'); })),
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
    // cama de Alberto; si el monstruo aspira, las sábanas se estiran
    if (e.jefe && e.jefe.tiron > .05) { const k = e.jefe.tiron * 46; r(L.yo[0] - 20, L.yo[1] - 12 - k, 40, k + 6, TINTA); r(L.yo[0] - 18, L.yo[1] - 10 - k, 36, k + 4, '#ffb07a'); for (let i = 0; i < 4; i++) r(L.yo[0] - 14 + i * 9, L.yo[1] - 8 - k, 2, k, '#d9713a'); }
    const [ax, ay] = L.yo; r(ax - 48, ay - 18, 96, 28, TINTA); r(ax - 47, ay - 17, 94, 26, '#e9e2f5'); r(ax + 20, ay - 15, 24, 18, '#fff'); r(ax - 47, ay - 3, 94, 12, '#d9713a'); r(ax - 47, ay - 5, 94, 4, '#ffb07a'); for (let i = 0; i < 6; i++) r(ax - 40 + i * 16, ay + 1, 7, 8, '#b85526');
  }
  function cama(q) {
    const p = e[q], o = L[q], fuerte = estado === 'juego' && p.nivel > .6, sx = fuerte ? Math.round(Math.sin(t * 50) * (p.nivel - .4) * 2) : 0, x = o.x + sx, y = o.y, [c, luz, osc] = q === 'manza' ? ['#1f8f9b', '#4fc4c8', '#16697a'] : ['#8b4f9e', '#b57cc6', '#663a7c'];
    const ronca = p.nivel > .06 && p.ciclo < .5, sopla = Math.round(Math.sin(p.ciclo * 6.28) * (1 + p.nivel * 2)), gx = Math.round(p.giro);
    caja(x - 1, y - 1, 60, 84, TINTA); caja(x, y, 58, 11, '#a5603a'); caja(x, y, 58, 2, '#cf8a58'); caja(x, y + 9, 58, 71, '#e9e2f5'); caja(x, y + 78, 58, 4, '#7a4227'); caja(x + 3, y + 9, 52, 22, '#ffffff'); caja(x + 3, y + 29, 52, 2, '#cfc4e0');
    const vacia = e.jefe || (e.evento && e.evento.tipo === 'sonambulo' && q === 'sergio');
    if (!vacia) { const img = PERSONAJES[q][ronca && !p.aire ? 'ronca' : 'dormido'], k = 1 + p.aire * .3, w = Math.round(32 * k), h = Math.round(34 * k); g.drawImage(img, x + 29 + gx - Math.round(w / 2), y + 39 - h + (p.golpe > 0 ? 3 : 0), w, h); }
    caja(x + 1, y + 38 - sopla, 56, 40 + sopla, c); caja(x + 1, y + 36 - sopla, 56, 6, luz); for (let i = 0; i < 3; i++) caja(x + 1, y + 49 + i * 10, 56, 2, i % 2 ? luz : osc); caja(x + 18, y + 45 - sopla, 22, 2, luz); caja(x + 1, y + 74, 56, 4, osc);
    // lo que se le ha quedado encima
    if (p.puesto === 'almohada') pon(COSAS.almohada, x + 30 + gx, y + 27, 1.15);
    if (p.puesto === 'calcetin') { pon(COSAS.calcetin, x + 33 + gx, y + 25, 1.1); g.fillStyle = '#b6e06b'; for (let i = 0; i < 3; i++) { const f = (t * .8 + i / 3) % 1; g.fillRect(Math.floor(x + 22 + i * 10 + gx + Math.sin(f * 8) * 3), Math.floor(y + 10 - f * 16), 2, 4); } }
    if (p.puesto === 'pinza') pon(COSAS.pinza, x + 34 + gx, y + 30, .8);
    if (p.golpe > 0) for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 5; caja(x + 28 + gx + Math.cos(a) * 20, y + 18 + Math.sin(a) * 11, 3, 3, '#ffe06b'); }
    // termómetro del ronquido
    const bx = q === 'manza' ? o.x + 61 : o.x - 9, alto = 50, n = Math.round(p.nivel * alto); caja(bx - 1, y + 5, 8, alto + 2, TINTA); caja(bx, y + 6, 6, alto, '#3a2d59'); caja(bx, y + 6 + alto - n, 6, n, p.nivel > .7 ? '#ff4f5e' : p.nivel > UMBRAL ? '#ffb03a' : '#5fe0a8'); caja(bx, y + 6 + alto - Math.round(UMBRAL * alto), 6, 1, '#fff');
    if (estado !== 'juego' || vacia) return;
    if (p.aire > 0) { const c = t % .24 < .12 ? '#ffe06b' : '#fff'; txt('¡Ahora!', o.x + 29, y - 13, c); for (let i = 0; i < 6; i++) { const f = 1 - (t * 1.6 + i / 6) % 1, a = i * 1.05; caja(o.x + 29 + Math.cos(a) * (18 + f * 22), y + 24 + Math.sin(a) * (14 + f * 16), 3, 2, '#d8fbff'); } return; }
    // ondas y zetas que crecen con el volumen
    if (p.nivel > .06) { const lado = q === 'manza' ? 1 : -1, gr = p.nivel > .7; for (let i = 0; i < 3; i++) { const f = (t * .75 + i / 3) % 1; if (f < .85) txt(gr ? 'Z' : 'z', o.x + 29 + lado * (14 + f * 14), y + 14 - f * 30, gr ? '#ff9aa8' : '#d8fbff', gr ? 16 : 8); } }
    if (p.nivel > .5 && ronca) { g.fillStyle = p.nivel > .7 ? '#ff9aa8' : '#ffe06b'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = 21 + i * 5 + p.ciclo * 8, m = 5 + i * 3; g.fillRect(Math.floor(x + 29 + gx + s * k), Math.floor(y + 21 - m), 2, m * 2); } }
  }
  function alberto() {
    const jf = e.jefe, x = L.yo[0] + (jf && jf.fase === 'inspira' ? Math.round(Math.sin(t * 40)) : 0), y = L.yo[1] - (jf ? Math.floor(jf.tiron * 44) : 0), ev = e.evento, finge = ev && ev.tipo === 'visita' && ev.fase === 'mira';
    if (e.frito || finge) { g.drawImage(PERSONAJES.dormido, x - 34, y - 45); if (e.frito) for (let i = 0; i < 2; i++) { const f = (t * .7 + i / 2) % 1; txt('z', x + 14 + f * 14, y - 44 - f * 18, '#d8fbff'); } return; }
    const asusta = e.ruido > 60 || (jf && jf.fase !== 'muere') || (ev && ev.tipo !== 'movil') || estado === 'derrota', cara = estado === 'victoria' ? 'feliz' : asusta ? 'panico' : 'normal', pie = e.tira > 0 || (jf && jf.fase === 'inspira') || (e.dedo && e.dedo.y - e.dedo.y0 > 7) ? 'salto' : 'quieto';
    g.drawImage(e.parpado > .5 && !asusta ? cansado(pie) : PERSONAJES.alberto[cara + pie], x - 24, y - 57);
    if (estado === 'juego' && e.armas[e.arma] <= 0 && !(jf && jf.fase !== 'aguanta')) { const tira = e.dedo && e.dedo.y - e.dedo.y0 > 7, dx = tira ? Math.max(-12, Math.min(12, (e.dedo.x - e.dedo.x0) * .3)) : 14, dy = tira ? Math.min(14, (e.dedo.y - e.dedo.y0) * .3) : 0; pon(COSAS[e.arma], x + dx, y - (tira ? 56 : 22) + dy); }
  }
  // ---------- Dibujo de los regalos, el sonámbulo y el monstruo ----------
  function regalos() {
    for (const r of e.regalos) { const [x, y] = sitioRegalo(r), malo = r.k === 'trompeta', c = malo ? '#ff4f5e' : '#ffe06b', k = Math.floor(t * 7) % 2; for (let i = 0; i < 8; i++) caja(x + Math.cos(i * .785 + t * 2) * (19 + k) - 1, y + Math.sin(i * .785 + t * 2) * (19 + k) - 1, 3, 3, c); g.save(); g.translate(Math.floor(x), Math.floor(y)); g.rotate(Math.sin(t * 5) * .35); pon(COSAS[r.k], 0, 0, 1.15); g.restore(); if (!malo && t % .5 < .36) txt('¡Cázalo!', Math.max(L.x + 36, Math.min(W - 36, x)), y + 24, c); if (malo && t % .4 < .28) txt('¡No!', x, y + 24, c); }
  }
  const pasos = {};
  const zombi = pie => pasos[pie] || (pasos[pie] = recorta(lienzo(ANCHO + 6, ALTO, (r, c) => { pintaCuerpo(r, c, 'sergio', pie, 'dormido'); r(26, 37, 17, 5, ROPA.sergio.manga); r(26, 41, 17, 1, '#b9a98a'); r(42, 36, 5, 5, '#dea581'); })));
  function sonambulo() {
    const ev = e.evento; if (!ev || ev.tipo !== 'sonambulo') return; const [x, y, tr] = puntoSonambulo(ev.s), img = zombi(ev.golpe > 0 ? 'salto' : Math.floor(ev.s / 7) & 3), izq = tr < 3 && ev.s <= ev.meta + 1;
    caja(x - 11, y - 1, 22, 3, 'rgba(23,11,43,.35)'); g.save(); g.translate(Math.floor(x), 0); if (izq) g.scale(-1, 1); g.drawImage(img, -24, Math.floor(y - 57)); g.restore();
    for (let i = 0; i < 2; i++) { const f = (t * .7 + i / 2) % 1; txt('z', x + 10 + f * 12, y - 60 - f * 16, '#d8fbff'); }
    if (ev.t % .8 < .55) txt('¡A la cama!', Math.max(L.x + 46, Math.min(W - 46, x)), y + 6, '#ffe06b'); const f = ev.s / largoSonambulo(); caja(x - 19, y - 72, 38, 6, TINTA); caja(x - 18, y - 71, 36 * f, 4, f > .65 ? '#ff4f5e' : '#ffb03a');
  }
  // Cuerpo de mantas y almohadas con las dos cabezas encima
  function roncosaurio() {
    const j = e.jefe; if (!j) return; const cx = L.x + L.w / 2, en = enfado(), sube = j.fase === 'entra' ? Math.max(0, 1 - j.t / 1.4) * 90 : 0, base = L.manza.y + 104 + sube * .3, alto = 92 - en * 10, ancho = Math.min(L.w - 16, 176 - en * 18), resp = j.fase === 'inspira' ? Math.sin(Math.min(1, j.t / JEFE.inspira) * 1.57) * 8 : j.fase === 'aguanta' ? 9 : Math.sin(t * 3) * 2;
    if (j.fase === 'muere') return; const golpe = j.golpe > 0 && t % .1 < .05;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.save(); g.translate(Math.floor(cx + s * (ancho / 2 - 6 - i * 17)), Math.floor(base - alto + 22 - i * 13 + sube)); g.rotate(s * (.9 - i * .3)); pon(COSAS.almohada, 0, 0, 1.25); g.restore(); }
    for (let y = 0; y < alto; y += 6) { const f = 1 - y / alto, w = Math.floor((ancho + resp) * Math.sqrt(1 - (f * .93) ** 2) / 2) * 2; caja(cx - w / 2 - 2, base - alto + y + sube, w + 4, 7, TINTA); }
    for (let y = 2; y < alto - 2; y += 6) { const f = 1 - y / alto, w = Math.floor((ancho + resp) * Math.sqrt(1 - (f * .93) ** 2) / 2) * 2, yy = base - alto + y + sube; for (let x = -w / 2; x < w / 2; x += 22) { const k = (Math.floor((x + 200) / 22) + Math.floor(y / 18)) % 3, c = golpe ? '#fff' : ['#1f8f9b', '#8b4f9e', '#c9506b'][k]; caja(cx + x, yy, Math.min(22, w / 2 - x), 6, c); if (y % 18 === 2) caja(cx + x, yy, Math.min(22, w / 2 - x), 1, 'rgba(255,255,255,.35)'); } }
    for (const s of [-1, 1]) { pon(COSAS.zapatilla, cx + s * (ancho / 2 - 20), base - 1, 1.5); const a = Math.sin(t * 4 + s) * 5; caja(cx + s * (ancho / 2 - 4) - 7, base - alto * .55 + a, 14, 30, TINTA); caja(cx + s * (ancho / 2 - 4) - 5, base - alto * .55 + 2 + a, 10, 26, s < 0 ? '#1f8f9b' : '#8b4f9e'); pon(COSAS.calcetin, cx + s * (ancho / 2 - 3), base - alto * .55 + 34 + a, 1.05); }
    for (const q of ['manza', 'sergio']) {
      const c = cabezon(q), activa = j.fase === 'aguanta' && j.boca === q, abre = activa || j.fase === 'inspira' || j.fase === 'ruge' || j.fase === 'entra', w = Math.round(32 * c.K), h = Math.round(34 * c.K), s = j.fase === 'ruge' || golpe ? Math.round(Math.sin(t * 60) * 2) : 0; caja(c.x + w * .3, c.y + h - 8, w * .42, 26, TINTA); caja(c.x + w * .3 + 2, c.y + h - 8, w * .42 - 4, 26, q === 'manza' ? '#1f8f9b' : '#8b4f9e');
      g.drawImage(PERSONAJES[q][abre ? 'ronca' : 'dormido'], Math.floor(c.x + s), Math.floor(c.y), w, h); for (const [a, b] of [[12, 9], [20, 9]]) for (let i = 0; i < 4; i++) caja(c.x + (a + (a < 16 ? i : 4 - i)) * c.K + s, c.y + (b + i * .55) * c.K, c.K + 1, c.K, TINTA);
      const [bx, by] = c.boca; if (abre) { const r = activa ? 6.2 : 4.4; caja(bx - r * c.K, by - r * .8 * c.K, r * 2 * c.K, r * 1.7 * c.K, TINTA); caja(bx - (r - 1) * c.K, by - r * .62 * c.K, (r - 1) * 2 * c.K, r * 1.3 * c.K, '#7a1530'); caja(bx - (r - 1.4) * c.K, by - r * .62 * c.K, (r - 1.4) * 2 * c.K, c.K, '#fff'); caja(bx - (r - 2) * c.K, by + r * .35 * c.K, (r - 2) * 2 * c.K, c.K * 1.6, '#ff6b83'); }
      if (activa) { const m = Math.sin(t * 12) * 2; caja(bx - 3 + m, by - 7, 6, 11, '#ff9aa8'); caja(bx - 2 + m, by + 2, 5, 5, '#ffc6cf'); const k = 21 + Math.sin(t * 9) * 3; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { caja(bx + a * k - 4, by + b * k - 4, 8, 8, TINTA); caja(bx + a * k - 3, by + b * k - 3, 6, 6, '#ffe06b'); } }
    }
    if (j.fase === 'inspira') for (let i = 0; i < 16; i++) { const f = (t * 1.1 + i / 16) % 1, q = cabezon(i % 2 ? 'manza' : 'sergio').boca, x0 = L.x + (i * 47) % L.w, y0 = L.suelo - 6 - (i * 31) % 60, x = x0 + (q[0] - x0) * f * f, y = y0 + (q[1] - y0) * f; if (i % 4 === 0) pon(COSAS.almohada, x, y, .8 * (1 - f * .6)); else if (i % 4 === 1) txt('z', x, y, '#d8fbff'); else caja(x, y, 2, 9, 'rgba(216,251,255,.7)'); }
  }
  function olas() {
    const j = e.jefe; if (!j) return; for (const z of j.olas) { const cerca = !z.vuelta && z.t > .5, k = 15 + z.t * 8; if (cerca) { caja(z.x - k, z.y - 3, k * 2, 6, 'rgba(255,224,107,.35)'); caja(z.x - 3, z.y - k, 6, k * 2, 'rgba(255,224,107,.35)'); } txt('Z', z.x, z.y - 12, z.vuelta ? '#7dffcf' : cerca ? (t % .16 < .08 ? '#fff' : '#ffe06b') : '#ff9aa8', 24); }
  }
  function barraJefe() {
    const j = e.jefe, cx = L.x + L.w / 2; if (!j || j.fase === 'muere') return; const w = Math.min(150, L.w - 24), y = Math.min(L.manza.y + 122, L.suelo - 112), a = { inspira: ['¡Agárrate!', 'Desliza abajo, rápido'], aguanta: ['¡A la boca!', 'Ahora: lanza'], ruge: ['¡Devuélvelas!', 'Toca las zetas'] }[j.fase];
    caja(cx - w / 2 - 2, L.y - 1, w + 4, 9, TINTA); for (let i = 0; i < JEFE.vida; i++) caja(cx - w / 2 + i * w / JEFE.vida, L.y + 1, w / JEFE.vida - 1, 5, i < j.vida ? (enfado() > 1 ? '#ff4f5e' : enfado() ? '#ffb03a' : '#ee5fa7') : '#3a2d59');
    if (j.fase === 'entra') { if (j.t > .6) txt('¡RONCOSAURIO!', cx, y - 8, t % .3 < .15 ? '#ffe06b' : '#ff9aa8', 13 * 16 > L.w ? 8 : 16); return; }
    if (a && j.t < 1.6 && L.suelo - L.manza.y < 230) txt(`${a[0]} ${a[1]}`.length * 8 > L.w ? a[0] : `${a[0]} ${a[1]}`, cx, L.manza.y + 90, '#ffe06b');   // pantallas cortas: una línea, sin tapar las bocas
    else if (a && j.t < 1.6) { txt(a[0], cx, y, '#ffe06b', a[0].length * 16 > L.w - 8 ? 8 : 16); txt(a[1], cx, y + 19, '#fff8ea'); }
    if (j.fase === 'inspira') { const bx = L.x + L.w - 14, h = 70, by = L.suelo - 90; caja(bx - 1, by - 1, 10, h + 2, TINTA); caja(bx, by, 8, h, '#3a2d59'); caja(bx, by + h * (1 - j.tiron), 8, h * j.tiron, j.tiron > .65 ? '#ff4f5e' : '#ffb03a'); for (const dx of [-20, 0, 20]) for (let i = 0; i < 6; i++) caja(cx + dx - 6 + i, L.suelo - 24 + (t * 30 % 10) + i, 12 - i * 2, 1, '#ffe06b'); }
  }

  // Alberto con los párpados caídos
  const cansados = {};
  const cansado = pie => cansados[pie] || (cansados[pie] = recorta(lienzo(ANCHO, ALTO, (r, c) => { pintaCuerpo(r, c, 'alberto', pie, 'normal'); for (const x of [19, 27]) { r(x, 17, 5, 3, '#c17f5e'); r(x, 20, 5, 1, TINTA); } r(20, 25, 12, 6, '#5a4038'); r(22, 27, 6, 2, '#8d3b35'); })));

  // Trayectoria prevista mientras se apunta
  function mira() {
    const d = e.dedo; if (!d || estado !== 'juego' || e.frito || (e.evento && !['movil', 'sonambulo'].includes(e.evento.tipo)) || (e.jefe && !['aguanta', 'ruge'].includes(e.jefe.fase)) || d.y - d.y0 <= 7) return;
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
    for (const a of huecos()) {
      const sel = e.arma === a.k, falta = e.armas[a.k], lista = falta <= 0; caja(a.x, a.y, a.w, a.h, sel ? '#ffc23d' : '#3a2d59'); caja(a.x + 2, a.y + 2, a.w - 4, a.h - 4, lista ? (sel ? '#fff8ea' : '#6d5a9e') : '#2a1b4d');
      g.globalAlpha = lista ? 1 : .35; pon(COSAS[a.k], a.x + a.w / 2, a.y + a.h / 2); g.globalAlpha = 1; if (e.extra && a.k === e.extra.k) txt(`x${e.extra.usos}`, a.x + a.w - 9, a.y + 20, '#ffe06b'); if (!lista) { const f = falta / (ARMAS[a.k].espera + ARMAS[a.k].vuelo); caja(a.x + 4, a.y + a.h - 7, a.w - 8, 3, TINTA); caja(a.x + 4, a.y + a.h - 7, (a.w - 8) * (1 - f), 3, '#5fe0a8'); }
    }
  }
  function marcador() {
    const y = arriba + 8, min = 120 + Math.floor(Math.min(1, e.t / NOCHE) * 60) * 5, tope = L.ancha ? L.fachada.w + 8 : W - 10;
    txt(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, 10, y, '#ffe9a8', 16, 'left'); if (!L.ancha) txt('de 7:00', 84, y + 7, '#ffd9f0', 8, 'left');
    txt(L.ancha ? `Vecinos ${e.vecinos}/8` : `Vecinos ${e.vecinos}/${VECINOS}`, 10, y + (L.ancha ? 25 : 19), e.vecinos > 5 ? '#ff9aa8' : '#fff4e0', 8, 'left'); txt(puntos, tope, y + (L.ancha ? 38 : 19), '#fff4e0', 8, 'right');
    if (e.racha > 1) txt(`Racha ${e.racha}`, L.ancha ? 10 : 104, y + (L.ancha ? 38 : 19), '#7dffcf', 8, 'left');
  }
  // Mano fantasma que enseña a lanzar hasta el primer tiro
  function leccion() {
    if (e.tirado || e.evento || noche || !ayuda) return; const [x, y] = mano(), f = Math.min(1, t * .7 % 1 * 1.5), px = x + 46 + 14 * f, py = y - 40 + 44 * f;
    const ty = Math.min(L.manza.y + 92, L.yo[1] - 86); txt('Tira hacia abajo,', L.x + L.w / 2, ty, '#fff4e0'); txt('apunta y suelta', L.x + L.w / 2, ty + 12, '#ffe06b');
    for (let i = 0; i < 6; i++) caja(x + 46 + 14 * f * i / 6, y - 40 + 44 * f * i / 6, 3, 3, '#fff8ea'); dedito(px - 5, py - 5);
  }
  D3.registra('hotel', { get e() { return e; }, get L() { return L; }, get estado() { return estado; }, get tEstado() { return tEstado; }, get puntos() { return puntos; }, get noche() { return noche; }, get ayuda() { return ayuda; }, ARMAS, JEFE, NOCHE, VECINOS, UMBRAL, TIRON_MAX, enfado, cabezon: q => cabezon(q), sitioRegalo, puntoSonambulo: s => puntoSonambulo(s), largoSonambulo, primerPlano: () => primerPlano(), huecos: () => huecos(), mano, destino: () => destino() });
  function pinta() { g.save(); if (!bonito()) pintaPixel(); else if (!D3.pinta('hotel')) return g.restore(); pintaTextos(); }
  function pintaPixel() {
    g.drawImage(cielo(W, H, Math.min(1, e.t / NOCHE) * .8), 0, 0); if (e.temblor > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2));
    fachada(); habitacion(); cama('manza'); cama('sergio'); sonambulo(); roncosaurio(); regalos(); proyectiles(); linterna(); alberto(); olas(); movil(); mira(); arsenal(); parpados(); if (!(e.evento && e.evento.tipo === 'monstruo')) leccion(); monstruo();
    for (const p of e.trozos) { g.globalAlpha = Math.min(1, p.vida); caja(p.x - 3, p.y, 7, 3, p.c); caja(p.x - 1, p.y - 1, 4, 5, p.c); g.globalAlpha = 1; } barraJefe();
  }
  // Avisos, bocadillos y carteles, comunes a los dos estilos
  function pintaTextos() {
    const ev = e.evento, cx = L.x + L.w / 2;
    if (ev && ev.tipo === 'visita') { const y = L.y + 60; if (ev.fase === 'aviso') { txt('¡Toc, toc!', cx, y, '#ffe06b', 16 * 10 > L.w ? 8 : 16); txt('Suelta y no toques nada', cx, y + 20, '#fff8ea'); } else if (ev.fase === 'mira') { txt('Hazte el dormido', cx, y, '#fff8ea'); const w = 100; if (bonito()) DIBUJO.barra(cx - w / 2, y + 16, w, 6, ev.t / MIRA, '#45d08a'); else { caja(cx - w / 2 - 1, y + 13, w + 2, 7, TINTA); caja(cx - w / 2, y + 14, w * Math.min(1, ev.t / MIRA), 5, '#5fe0a8'); } } else txt('¡Te ha pillado!', cx, y, '#ff9aa8'); }
    if (e.bocadillo && !e.frito && (!ev || ev.tipo === 'sonambulo')) { const q = e.bocadillo.quien; if (q === 'vecino') globo(e.bocadillo, e.bocadillo.lado > 0 ? L.x + 40 : W - 40, L.manza.y + 88); else if (ev && q === 'sergio') { const [x, y] = puntoSonambulo(ev.s); globo(e.bocadillo, x, y - 74); } else if (q === 'alberto') globo(e.bocadillo, L.yo[0], L.yo[1] - 60); else globo(e.bocadillo, L[q].x + 29, L[q].y + 2); }
    for (const x of e.textos) { const m = Math.min(L.w / 2 - 4, x.texto.length * 4 + 4); txt(x.texto, Math.max(L.x + m, Math.min(W - m, x.x)), Math.max(L.y + 4, x.y - x.t * 22), x.c); }
    g.restore(); if (!bonito()) marcador();
    if (estado === 'juego' && e.tFase < 2 && e.fase >= 0 && e.fase < 3 && e.prox < 900 && !e.evento) { const F = FASES[e.fase], y = L.manza.y + (ayuda && !noche && !e.tirado ? 122 : 98); txt(F[2], cx, y, '#ffe9a8', 16); txt(noche > 1 && e.fase < 2 ? `Noche ${noche + 1}` : F[3], cx, y + 20, '#ffd9f0'); }
    const marcas = [[`${puntos} puntos`, '#2a1b4d'], e.nuevo ? ['¡Nuevo récord!', '#c0288f'] : [`Récord ${record}`, '#6d5a9e']];
    if (estado === 'victoria' && tEstado > 1) cartel('¡Son las 7!', e.pulla, [...marcas, ...lineaCarga()], [...botonFinal(), ['Seguir a la pista', () => ve('esqui')], ['Otra noche', () => { noche++; empieza(true); }]], podio(['Aguantar', `Vecinos ${e.maxVecinos}/${MEDALLAS.vecinos}`, `Racha ${e.maxRacha}/${MEDALLAS.racha}`], e.medallas, tEstado));
    if (estado === 'derrota' && tEstado > 1.2) cartel('¡A la calle!', `Todo el hotel despierto. ${e.pulla}`, marcas, e.enJefe ? [['Volver al monstruo', revancha], ['Toda la noche', () => empieza(false)], ['Misiones', () => ve('menu')]] : [['Otra vez', () => empieza(false)], ['Misiones', () => ve('menu')]]);
  }
  ESCENAS.hotel = { bonito: () => !D3.falla, tres: 'hotel', mide, entra: () => empieza(false), paso, pinta, pulsa, mueve, suelta, medallas: () => cuentaMedallas('hotel.medallas'), jugando: () => estado === 'juego',
    congela: () => { const c = [e, estado, tEstado, puntos, noche, ayuda]; return () => { [e, estado, tEstado, puntos, noche, ayuda] = c; }; } };
  // ---------- Guía: escenas del propio juego que se juegan solas ----------
  function escenario(manza = 0, sergio = 0) { noche = 0; puntos = 0; empieza(true); ayuda = false; e.t = NOCHE * .45; e.fase = 2; e.envios = []; e.sorpresas = []; e.prox = 999; e.tirado = true; for (const [q, n] of [['manza', manza], ['sergio', sergio]]) { e[q].nivel = n; e[q].calma = n ? 0 : 99; } }
  // Un lanzamiento completo con el dedo: apoya, estira apuntando a la cabeza y suelta
  const tira = (D, T, t0, q) => { const [x0, y0] = [L.yo[0] + 44, L.yo[1] - 58]; D.arrastra(T, t0, t0 + 1.1, () => [x0, y0], () => { const [hx, hy] = cabeza(q), [mx, my] = mano(); return [x0 + (mx - hx) / L.tiron, y0 + (my - hy) / L.tiron]; }); };
  const arma = k => { const a = huecos().find(a => a.k === k); return [a.x + a.w / 2, a.y + a.h / 2]; };
  GUIAS.hotel = {
    titulo: '¡Que nos echan!', color: '#8b4f9e', sitio: 'arriba', debe: () => [...Object.keys(ARMAS), 'movil', 'visita', 'monstruo', 'parpados', 'vecinos', 'rafagas', 'carga', 'trompeta', 'sonambulo', 'inspira', 'aguanta', 'ruge', 'medallas'],
    demos: [
      { k: ['vecinos'], t: 'Que no os echen', x: () => `Si roncan fuerte, se despiertan los vecinos. Con ${VECINOS}, a la calle.`, sitio: 'centro', dur: 5, prepara: () => { escenario(.75, .9); e.ruido = 14; } },
      { k: ['almohada'], t: 'Estira y suelta', x: () => 'Tira hacia abajo y acierta en la cara.', dur: 6, prepara: () => escenario(.4, .7), cada: (T, D) => { tira(D, T, .7, 'sergio'); tira(D, T, 3.4, 'manza'); } },
      { k: ['zapatilla', 'calcetin'], t: 'Elige qué tirar', x: () => 'Zapatilla: calma más, pero no falles. Calcetín: el que más calma.', dur: 7.4, prepara: () => escenario(.3, .7), cada: (T, D) => { D.una(T, .6, () => D.toca(...arma('zapatilla'))); tira(D, T, 1.3, 'sergio'); D.una(T, 3.6, () => D.toca(...arma('calcetin'))); tira(D, T, 4.3, 'manza'); } },
      { k: ['rafagas', 'carga'], t: 'Dos formas de roncar', x: () => 'Manza, a ráfagas. Sergio coge aire: dale justo ahí, vale doble.', dur: 7, prepara: () => { escenario(.25, .3); e.sergio.fase = .6; }, cada: (T, D) => { tira(D, T, 3, 'sergio'); } },
      { k: ['tapones', 'orinal', 'trompeta'], t: 'Regalos del vecino', x: () => 'Cázalos al vuelo y úsalos. La trompeta, ¡ni tocarla!', dur: 8.4, prepara: () => escenario(.4, .5), cada: (T, D) => { D.una(T, .4, () => regalo('orinal')); const r = e.regalos[0]; if (r && r.k === 'orinal' && r.t > 1.2 && D.libre(1)) D.toca(...sitioRegalo(r)); tira(D, T, 2.6, 'sergio'); D.una(T, 5, () => regalo('trompeta')); } },
      { k: ['sonambulo'], t: 'Sergio sonámbulo', x: () => 'Que no salga: empújalo a la cama con cosas blandas.', dur: 8, prepara: () => { escenario(); sorpresa('sonambulo'); e.bocadillo = null; e.evento.s = e.evento.meta = 70; }, cada: (T, D) => { for (const [i, t0] of [.6, 2.9, 5.2].entries()) if (e.evento || i === 0) { e.arma = 'almohada'; const [x0, y0] = [L.yo[0] + 44, L.yo[1] - 58]; D.arrastra(T, t0, t0 + 1.1, () => [x0, y0], () => { if (!e.evento) return [x0, y0 + 10]; const [hx, hy] = puntoSonambulo(e.evento.s), [mx, my] = mano(); return [x0 + (mx - hx) / L.tiron, y0 + Math.max(9, (my - hy + 26) / L.tiron)]; }); } } },
      { k: ['parpados'], t: '¡Que se duerme!', x: () => 'Desliza hacia arriba para abrirle los ojos.', dur: 5.4, prepara: () => { escenario(); e.parpado = .78; }, cada: (T, D) => { const x = L.yo[0] + 40, y = L.yo[1] - 40; D.arrastra(T, 1.6, 2.1, () => [x, y], () => [x, y - 52]); if (T > 2.6 && T < 2.65) e.parpado = .62; D.arrastra(T, 3.6, 4.1, () => [x, y], () => [x, y - 52]); } },
      { k: ['movil'], t: 'La alarma de Manza', x: () => 'Caza el móvil: tócalo 3 veces.', dur: 5.2, prepara: () => { escenario(); sorpresa('movil'); e.bocadillo = null; }, cada: (T, D) => { const v = e.evento; if (v && v.salto >= 1 && T > .8 && D.libre(1)) D.toca(v.x, v.y); } },
      { k: ['visita'], t: '¡Toc, toc!', x: () => 'Suelta todo y no toques nada hasta que se vaya.', dur: 5, prepara: () => { escenario(); e.ruido = 30; }, cada: (T, D) => D.una(T, .5, () => sorpresa('visita')) },
      { k: ['monstruo'], t: 'Ronquido monstruo', x: () => 'Lleva la pinza a la nariz y aguanta.', dur: 5, prepara: () => { escenario(0, .9); sorpresa('monstruo'); }, cada: (T, D) => { if (e.evento) { const n = primerPlano().nariz; D.arrastra(T, .9, 2.9, () => [L.x + L.w / 2 + 44, L.suelo - 6], () => [n[0], n[1] + 20]); } } },
      { k: ['inspira'], t: '¡El Roncosaurio! 1', x: () => 'Inspira y te traga: desliza abajo muy rápido.', dur: 4.6, prepara: () => { escenario(); despierta(); e.bocadillo = null; aFase('inspira'); e.jefe.tiron = .4; }, cada: (T, D) => { if (e.jefe && e.jefe.fase === 'inspira') { const k = T * 3.2 % 1, x = L.yo[0] + 46, y = L.yo[1] - 60 + (k < .7 ? k / .7 : (1 - k) / .3) * 34; if (T > .3) { if (!e.dedo) D.baja(x, y); D.va(x, y); } } else D.sube(); } },
      { k: ['aguanta'], t: '¡El Roncosaurio! 2', x: () => 'Aguanta el aire: lanza a la boca abierta.', dur: 4.8, prepara: () => { escenario(); despierta(); e.bocadillo = null; aFase('aguanta'); }, cada: (T, D) => { if (!e.jefe || e.jefe.fase !== 'aguanta') return; for (const t0 of [.5, 2]) { const [x0, y0] = [L.yo[0] + 44, L.yo[1] - 58]; D.arrastra(T, t0, t0 + 1, () => [x0, y0], () => { const [hx, hy] = cabezon(e.jefe.boca).boca, [mx, my] = mano(); return [x0 + (mx - hx) / L.tiron, y0 + (my - hy) / L.tiron]; }); } } },
      { k: ['ruge'], t: '¡El Roncosaurio! 3', x: () => 'Ruge zetas: tócalas al llegar y se las devuelves.', dur: 5, prepara: () => { escenario(); despierta(); e.bocadillo = null; aFase('ruge'); }, cada: (T, D) => { const z = e.jefe && e.jefe.olas.find(z => !z.vuelta && z.t > .68); if (z && D.libre(.2)) D.toca(z.x, z.y); } },
      { k: ['medallas'], t: 'Tres medallas', x: () => `Aguantar, no pasar de ${MEDALLAS.vecinos} vecinos y ${MEDALLAS.racha} aciertos seguidos.`, dur: 4, prepara: () => escenario(), sobre: () => medallas3(L.x + L.w / 2, L.manza.y + 124) }
    ]
  };
  window.HOTEL = { pulsa, mueve, suelta, sorpresa, regalo, despierta, aFase, cabezon, sitioRegalo, puntoSonambulo, cabeza, mano, primerPlano, get e() { return e; }, get L() { return L; }, get estado() { return estado; }, get puntos() { return puntos; }, noche: n => { ve('hotel'); noche = n; empieza(true); } };
})();
