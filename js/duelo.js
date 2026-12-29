// Duelo: guerra de bolas entre dos móviles. Aquí van la conexión, la sala y sus pantallas; las reglas están en mision-bolas.js.
// Los mensajes pasan por Supabase Realtime (canal público, sin guardar nada). No hay cuentas ni datos personales: solo el personaje elegido, el mazo y las cartas que se juegan.
const DUELO = (() => {
  // ---------- Ajustes ----------
  // Dirección y clave pública del proyecto (Supabase: Project Settings > API Keys > Publishable key, empieza por sb_publishable_). Nunca poner aquí una clave secreta (sb_secret_): esto lo ve todo el mundo.
  const SERVIDOR = window.SERVIDOR_PRUEBA || { url: 'https://htsdsqqrgxwjgbtaimrq.supabase.co', clave: 'sb_publishable_98i4vdkAz3nPjd6OSBrnkw_JMbVBDND' };
  const VERSION = 3;                                                                        // subirla si cambian las reglas o los mensajes: dos versiones distintas no pueden jugar
  const ESPERA = 20, MUDO = 2.5, OLVIDA = 45;                                               // segundos que se espera al otro, silencio que ya se nota y cuándo se deja libre su sitio en la sala
  const GENTE = { manza: 'Manza', alberto: 'Alberto', sergio: 'Sergio', fran: 'Fran', david: 'David', carla: 'Carla', tarugo: 'Tarugo', muneco: 'Muñeco' };
  const hoy = () => performance.now() / 1000, azar = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const yo = { id: lee('duelo.id') || '', quien: GENTE[lee('duelo.quien')] ? lee('duelo.quien') : lee('duelo.quien') === 'monja' ? 'carla' : null }; if (!yo.id) { yo.id = azar(4e9).toString(36) + azar(4e9).toString(36); guarda('duelo.id', yo.id); }
  let sala = null, pantallazo = 'puerta', cifras = '', pendiente = null, enviado = 0;

  // ---------- Conexión ----------
  const red = { ws: null, dentro: false, oido: 0, latido: 0, intento: 0, espera: 0, fallo: '', ref: 1 };
  const tema = () => 'realtime:nieve-' + sala.codigo, envia = (event, topic, payload) => { try { red.ws.send(JSON.stringify({ event, topic, payload, ref: String(++red.ref), join_ref: topic === 'phoenix' ? null : '1' })); } catch {} };
  const late = () => { red.latido = hoy(); envia('heartbeat', 'phoenix', {}); };
  function conecta() {
    corta(); if (!sala || !SERVIDOR.url) return; let ws; try { ws = new WebSocket(`${SERVIDOR.url.replace(/^http/, 'ws').replace(/\/$/, '')}/realtime/v1/websocket?apikey=${encodeURIComponent(SERVIDOR.clave)}&vsn=1.0.0`); } catch { return reintenta(); }
    red.ws = ws; red.oido = hoy(); ws.onopen = () => { if (red.ws === ws) envia('phx_join', tema(), { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [], private: false } }); };
    ws.onclose = ws.onerror = () => { if (red.ws === ws) reintenta(); };
    ws.onmessage = m => {
      if (red.ws !== ws || !sala) return; red.oido = hoy(); let d; try { d = JSON.parse(m.data); } catch { return; } if (d.topic !== tema()) return;
      if (d.event === 'phx_reply' && !red.dentro) { if (d.payload && d.payload.status === 'ok') { red.dentro = true; red.intento = 0; red.fallo = ''; avisa(); } else { red.fallo = 'El servicio no responde'; reintenta(); } }
      else if (d.event === 'phx_error' || d.event === 'phx_close') reintenta(); else if (d.event === 'broadcast' && d.payload && d.payload.payload) llega(d.payload.payload);
    };
  }
  function corta() { const ws = red.ws; red.ws = null; red.dentro = false; if (ws) { ws.onclose = ws.onerror = ws.onmessage = ws.onopen = null; try { ws.close(); } catch {} } }
  function reintenta() { corta(); red.espera = Math.min(8, 1 << Math.min(3, red.intento++)); if (red.intento > 3 && !red.fallo) red.fallo = 'No hay conexión'; }
  const manda = (t, d) => { if (sala && red.dentro) envia('broadcast', tema(), { type: 'broadcast', event: 'nieve', payload: { ...d, t, de: yo.id } }); };
  // Cada segundo, cada móvil cuenta cómo está. Todo se decide con este mensaje, que se repite: perder uno no rompe nada
  function avisa(fuera) { if (!sala || !red.dentro) return; const P = BOLAS.partida; enviado = hoy(); manda('aqui', { v: VERSION, quien: yo.quien, con: sala.amigo ? sala.amigo.id : null, mazo: P.mazo, listo: sala.listo, pausa: pausado || document.hidden, en: P.viva ? P.en.n : 0, n: sala.partida, fin: sala.fin, m: sala.m, fuera: fuera === true }); }

  function llega(d) {
    if (!d || typeof d.de !== 'string' || d.de === yo.id) return; const P = BOLAS.partida; let a = sala.amigo;
    if (d.t === 'aqui') {
      if (d.v !== VERSION) { if (!a) sala.aviso = 'Uno de los dos tiene el juego sin actualizar. Cerradlo y abridlo otra vez.'; return; } if (!GENTE[d.quien] || !P.entiende(d.mazo)) return;
      if (!a || (a.id !== d.de && ausente())) { if (d.fuera) return; if (d.con && d.con !== yo.id) { if (!a) sala.aviso = 'Esa partida ya está completa.'; return; } sala.aviso = ''; a = sala.amigo = { id: d.de, falta: 0, solo: 0 }; if (!P.viva) Musica.premio(); setTimeout(avisa, 30); }
      if (a.id !== d.de) return; Object.assign(a, { quien: d.quien, mazo: d.mazo, listo: d.listo === true, pausa: d.pausa === true, n: +d.n || 0, mudo: 0, fuera: d.fuera === true }); if (!a.pausa && !a.fuera) a.falta = 0;
      if (d.fuera && !P.viva) { sala.aviso = `${GENTE[a.quien]} se ha ido.`; sala.listo = false; sala.amigo = null; return; } if (!P.viva && !d.en && !sala.m[0] && !sala.m[1] && Array.isArray(d.m)) sala.m = [+d.m[1] || 0, +d.m[0] || 0];
      if (P.viva) { const n = P.en.n, f = d.fin; if (f && f.p === n && Array.isArray(f.v)) P.acaba(f.r === 2 ? 2 : 1 - f.r, [+f.v[1] || 0, +f.v[0] || 0]); else if (!P.en.manda && d.en !== n && !d.fuera) { if (++a.solo > 1) P.manda(); } else a.solo = 0; }   // ha recargado y ya no tiene la batalla: la lleva este móvil
      return empezar();
    }
    if (!a || a.id !== d.de) return; a.mudo = 0; if (!a.pausa) a.falta = 0;
    if (d.t === 'foto') { if (!P.viva && d.p > sala.partida && P.valida(d)) { sala.partida = d.p; sala.listo = false; sala.fin = null; a.solo = 0; a.listo = false; ve('bolas', { duo: true, n: d.p, manda: false, foto: d }); } else P.recibe(d); } else if (d.t === 'carta') P.carta(d);
  }
  // Con los dos listos empieza la partida. La abre siempre el mismo móvil, para que no salgan dos
  function empezar() { const a = sala && sala.amigo; if (!a || !sala.listo || !a.listo || a.falta || a.fuera || escena !== ESCENAS.duelo || yo.id > a.id) return; sala.partida = Math.max(sala.partida, a.n) + 1; sala.listo = a.listo = false; sala.fin = null; ve('bolas', { duo: true, n: sala.partida, manda: true, mazoSuyo: a.mazo }); }

  let antes = hoy();
  setInterval(() => {
    const h = hoy(), dt = Math.min(1, h - antes), salto = h - antes > 3; antes = h; if (!sala || !SERVIDOR.url) return; const a = sala.amigo, P = BOLAS.partida, iba = ausente();
    if (salto) red.oido = h - 4;                                                            // el móvil estaba dormido: se le da un momento a la conexión antes de darla por perdida
    if (!red.ws) { if ((red.espera -= dt) <= 0) conecta(); } else if (h - red.oido > 7) reintenta(); else if (red.dentro && (salto || h - red.latido > 3)) late();
    if (!red.dentro) return; if (h - enviado > .9) avisa(); if (!a || salto) return;
    a.mudo = (a.mudo || 0) + dt; if (a.pausa || a.fuera || a.mudo > MUDO) a.falta += dt; if (!P.viva && (a.fuera || a.falta > OLVIDA)) { sala.amigo = null; sala.listo = false; }
    if (P.viva && !iba && ausente()) rotulo = { a: `${GENTE[a.quien]} no está`, b: 'Sigue el ordenador', hasta: performance.now() + 3500 }; if (P.viva && a.ido && !ausente()) rotulo = { a: `Vuelve ${GENTE[a.quien]}`, b: '', hasta: performance.now() + 2500 }; a.ido = ausente();
  }, 500);
  addEventListener('online', () => { if (sala && !red.dentro) conecta(); });
  document.addEventListener('visibilitychange', () => { if (!sala) return; if (!document.hidden) { red.oido = Math.min(red.oido, hoy() - 4); late(); } avisa(); });

  const caida = () => !red.dentro, ausente = () => { const a = sala && sala.amigo; return !a || !!a.fuera || a.falta > ESPERA; }, espera = () => !!sala && (caida() || (!ausente() && sala.amigo.falta > 0));

  // ---------- Sala ----------
  const direccion = () => { const u = new URL(location.href); u.search = '?duelo=' + sala.codigo; u.hash = ''; return u.href; }, apunta = () => { try { const u = new URL(location.href); if (sala) u.searchParams.set('duelo', sala.codigo); else u.searchParams.delete('duelo'); history.replaceState(null, '', u); } catch {} };
  function entraSala(codigo) { sala = { codigo, amigo: null, listo: false, partida: 0, fin: null, m: [0, 0], aviso: '' }; red.fallo = ''; red.intento = 0; pantallazo = 'sala'; apunta(); conecta(); }
  function deja() { if (!sala) return; avisa(true); const ws = red.ws; red.ws = null; red.dentro = false; if (ws) { ws.onclose = ws.onerror = ws.onmessage = null; setTimeout(() => { try { ws.close(); } catch {} }, 400); } sala = null; apunta(); }
  function sal() { deja(); pantallazo = 'puerta'; ve('duelo'); }
  // El menú de compartir solo se abre justo después de un toque. Se pide con el «click», que es el toque que aceptan todos los móviles
  function comparte() {
    let hecho = false; const va = async () => { if (hecho || !sala) return; hecho = true; const url = direccion(), text = `${GENTE[yo.quien]} te reta a una guerra de bolas. Abre el enlace y a jugar:`;
      if (navigator.share) { try { await navigator.share({ title: '¡Guerra de bolas!', text, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(`${text} ${url}`); if (sala) sala.nota = ['Enlace copiado', hoy() + 4]; } catch { if (sala) sala.nota = [`Dile el código ${sala.codigo}`, hoy() + 6]; } };
    addEventListener('click', va, { once: true }); setTimeout(va, 350);
  }

  // ---------- Pantallas: las mismas en los dos estilos, con las piezas comunes ----------
  const FUERTE = () => bonito() ? '#ffd23e' : '#ffe06b', CLARO = '#fff4e0';
  function cromo(k, x, y, w, h, borde, nombre) {
    if (bonito()) { if (k) return BOLAS.pintor.marco(k, x, y, w, h, borde, nombre); DIBUJO.placa(g, x, y, w, h, 6, '#5a4a9a', 1.4); DIBUJO.txt('?', x + w / 2, y + h / 2 - 14, '#c9b5ff', 26); return; }
    caja(x - 1, y, w + 2, h, TINTA); caja(x, y - 1, w, h + 2, TINTA); caja(x, y, w, h, borde); caja(x + 2, y + 2, w - 4, h - 4, k ? '#3f97c4' : '#3a2d59'); if (k) BOLAS.partida.icono(k, x + 2, y + 2, w - 4, h - (nombre ? 14 : 4)); else txt('?', x + w / 2, y + h / 2 - 8, '#c9b5ff', 16);
    if (nombre && k) { caja(x + 1, y + h - 12, w - 2, 11, '#fff1dc'); const a = Math.min(8, Math.floor((w - 1) / nombre.length)); [...nombre].forEach((q, j) => txt(q, x + (w - nombre.length * a) / 2 + j * a, y + h - 10, '#2a1b4d', 8, 'left', null)); }
  }
  const lineas = (s, x, y, w, c = '#fff') => { for (const l of renglones(s, w)) { txt(l, x, y, c); y += 12; } return y; };
  const titulo = (s, x, y) => { const k = bonito() ? 20 : W < s.length * 16 + 8 ? 8 : 16; txt(s, x, y, FUERTE(), k); return y + 28; };
  function fondo() { if (bonito()) return BOLAS.pintor.fondo(); g.drawImage(cielo(W, H, .2), 0, 0); }
  const vuelve = () => { deja(); ve('bolas'); };
  const PANTALLA = {
    quien() {
      const ancha = W > H, col = ancha ? 8 : 4, w = Math.min(ancha ? 44 : 44, Math.floor((W - 16 - (col - 1) * 4) / col)), h = 56, x0 = (W - col * w - (col - 1) * 4) / 2; let y = titulo('¿Quién eres?', W / 2, arriba + (ancha ? 40 : Math.max(40, H * .14))); y = lineas('Así te verá tu rival.', W / 2, y, W - 20) + 8;
      Object.entries(GENTE).forEach(([k, n], i) => { const x = Math.floor(x0 + (i % col) * (w + 4)), yy = Math.floor(y + Math.floor(i / col) * (h + 8)); cromo(k, x, yy, w, h, k === yo.quien ? '#ffd23e' : '#48a8e8', n); zonas.push({ x: x - 2, y: yy - 3, w: w + 4, h: h + 6, accion: () => { yo.quien = k; guarda('duelo.quien', k); if (pendiente) { const c = pendiente; pendiente = null; entraSala(c); } else pantallazo = sala ? 'sala' : 'puerta'; avisa(); } }); }); boton('Volver', W / 2 - 45, Math.floor(Math.min(H - 34 - Math.min(abajo, 14), y + Math.ceil(8 / col) * (h + 8) + 16)), 90, () => { pendiente = null; vuelve(); });
    },
    puerta() {
      const ancha = W > H; let y = titulo('Duelo', W / 2, arriba + (ancha ? 36 : Math.max(40, H * .12))); y = lineas('Cada uno en su móvil, con su mazo de ocho cartas.', W / 2, y, W - 24) + 8; const cx = ancha ? W / 2 - 100 : W / 2; cromo(yo.quien, Math.floor(cx - 26), y, 52, 64, '#ffd23e', GENTE[yo.quien]); zonas.push({ x: cx - 28, y: y - 3, w: 56, h: 72, accion: () => { pantallazo = 'quien'; } });
      let by = ancha ? y : y + 80; const bx = Math.floor(ancha ? W / 2 - 40 : W / 2 - 78); for (const [s, f, p] of [['Crear partida', () => entraSala(String(10000 + azar(90000))), true], ['Tengo un código', () => { cifras = ''; pantallazo = 'codigo'; }], ['Cambiar personaje', () => { pantallazo = 'quien'; }], ['Volver', vuelve]]) { boton(s, bx, Math.floor(by), 156, f, p); by += ancha ? 28 : 31; }
    },
    codigo() {
      const ancha = W > H; let y = titulo('Código', ancha ? W * .28 : W / 2, arriba + (ancha ? 44 : Math.max(38, H * .1))); const cx = ancha ? W * .28 : W / 2; for (let i = 0; i < 5; i++) { const x = Math.floor(cx - 62 + i * 25); if (bonito()) DIBUJO.placa(g, x, y, 22, 28, 5, '#fff8ea', 1.4); else { caja(x - 1, y - 1, 24, 30, TINTA); caja(x, y, 22, 28, '#fff8ea'); } if (cifras[i]) txt(cifras[i], x + 11, y + (bonito() ? 5 : 7), '#2a1b4d', 16, 'center', null); }
      const px = Math.floor(ancha ? W * .74 - 69 : W / 2 - 69); let py = ancha ? arriba + 40 : y + 44; ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].forEach((s, i) => { if (!s) return; boton(s, px + (i % 3) * 48, Math.floor(py + Math.floor(i / 3) * 32), 42, () => { cifras = s === '<' ? cifras.slice(0, -1) : (cifras + s).slice(0, 5); if (cifras.length === 5) entraSala(cifras); }); }); boton('Volver', Math.floor(cx - 45), Math.floor(ancha ? y + 48 : py + 136), 90, () => { pantallazo = 'puerta'; });
    },
    sala() {
      const ancha = W > H, a = sala.amigo, cx = ancha ? Math.floor(W * .27) : Math.floor(W / 2), bien = red.dentro; let y = arriba + (ancha ? 30 : Math.max(36, H * .08)); y = titulo(a ? 'Duelo' : 'Tu partida', cx, y); const w = 58, h = 72;
      cromo(yo.quien, cx - w - 14, y, w, h, sala.listo ? '#48c866' : '#48a8e8', GENTE[yo.quien]); cromo(a && a.quien, cx + 14, y, w, h, a && a.listo ? '#48c866' : '#f0508c', a && GENTE[a.quien]); txt('vs', cx, y + 24, '#fff', bonito() ? 12 : 8); if (a) txt(`${sala.m[0]}-${sala.m[1]}`, cx, y + 42, FUERTE(), 8);
      txt(sala.listo ? '¡Listo!' : 'Tú', cx - w / 2 - 14, y + h + 6, sala.listo ? '#9df5b0' : '#fff'); txt(a ? a.falta ? 'Ausente' : a.listo ? '¡Listo!' : 'Pensando' : 'Falta', cx + w / 2 + 14, y + h + 6, a && a.listo ? '#9df5b0' : '#fff'); y += h + 24;
      if (ancha) y = arriba + 44; const tx = ancha ? Math.floor(W * .74) : cx, tw = ancha ? W * .48 : W - 24; if (!a) { txt('Código', tx, y, '#fff'); txt(sala.codigo, tx, y + 13, FUERTE(), bonito() ? 24 : 16); y += bonito() ? 44 : 38; }
      const nota = sala.nota && sala.nota[1] > hoy() ? sala.nota[0] : '', frase = sala.aviso || nota || (!bien ? red.fallo ? red.fallo + '. Sigo probando…' : 'Conectando…' : !a ? 'Mándaselo a quien quieras y espera aquí.' : a.falta ? `Espera, ${GENTE[a.quien]} no está.` : sala.listo ? `Falta que ${GENTE[a.quien]} esté listo.` : 'Dale a ¡Listo! cuando quieras.'); y = Math.max(lineas(frase, tx, y, tw, sala.aviso || !bien ? '#ffc0b8' : '#fff'), y + 24) + 6;
      const L = [a ? [sala.listo ? 'Espera…' : '¡Listo!', () => { sala.listo = !sala.listo; sala.aviso = ''; avisa(); empezar(); }, !sala.listo] : ['Enviar enlace', comparte, true], ['Mi mazo', () => { sala.listo = false; avisa(); ve('bolas', 'mazo'); }], ['Salir', sal]]; for (const [s, f, p] of L) { boton(s, tx - 78, Math.floor(y), 156, f, p); y += ancha ? 29 : 32; }
    },
    falta() { let y = titulo('Duelo', W / 2, arriba + Math.max(44, H * .18)); y = lineas('Aún falta conectar el servicio que une los dos móviles.', W / 2, y, W - 30) + 16; boton('Volver', Math.floor(W / 2 - 45), Math.floor(y), 90, () => ve('bolas'), true); }
  };
  ESCENAS.duelo = { bonito: () => true, entra(codigo) { Musica.modo(BOLAS.partida.calma()); if (!SERVIDOR.url) { pantallazo = 'falta'; return; } if (codigo) { if (!yo.quien) pendiente = codigo; else entraSala(codigo); } pantallazo = !yo.quien ? 'quien' : sala ? 'sala' : 'puerta'; avisa(); empezar(); }, paso() {}, pinta() { fondo(); PANTALLA[pantallazo](); } };

  // Para la guía: dos cromos enfrentados
  const muestra = (cx, y) => { cromo('manza', Math.floor(cx - 66), y, 50, 62, '#48a8e8', 'Manza'); cromo('alberto', Math.floor(cx + 16), y, 50, 62, '#f0508c', 'Alberto'); txt('vs', cx, y + 26, '#fff', bonito() ? 14 : 8); };
  return { muestra, VERSION, espera, ausente, caida, manda, avisa, sal, get yo() { return yo; }, get sala() { return sala; }, get red() { return red; }, get pantalla() { return pantallazo; }, set pantalla(p) { pantallazo = p; }, entraSala, deja,
    // Si el juego se abre con un enlace de duelo, va directo a la sala
    abre() { const m = /[?&]duelo=(\d{5})(?!\d)/.exec(location.search); if (!m) return false; ve('duelo', m[1]); return true; },
    rotulos: () => { const a = sala && sala.amigo; return [a ? GENTE[a.quien] : 'Duelo', sala ? `Vas ${sala.m[0]} a ${sala.m[1]}` : '']; },
    acaba(r, v) { if (!sala) return; sala.fin = { p: sala.partida, r, v }; if (r < 2) sala.m[1 - r]++; avisa(); },
    alAcabar: () => [['Revancha', () => { if (sala) sala.listo = !!sala.amigo && !ausente(); ve('duelo'); }], ['Cambiar mazo', () => ve('bolas', 'mazo')], ['Salir', sal]],
    // Aviso sobre el campo mientras se espera al otro o vuelve la conexión
    encima(L) { if (!BOLAS.partida.viva || !espera() || pausado) return; const a = sala.amigo, l = caida() ? ['Sin conexión', 'Volviendo…'] : [`Esperando a`, `${GENTE[a.quien]}… ${Math.max(1, Math.ceil(ESPERA - a.falta))}`], w = 132, x = Math.floor(L.c.x + (L.c.w - w) / 2), y = Math.floor(L.c.y + L.c.h / 2 - 20); if (bonito()) DIBUJO.placa(g, x, y, w, 40, 8, '#fff8ea', 1.6); else { caja(x - 1, y - 1, w + 2, 42, TINTA); caja(x, y, w, 40, '#fff8ea'); } txt(l[0], x + w / 2, y + 8, '#c0288f', 8, 'center', null); txt(l[1], x + w / 2, y + 22, '#2a1b4d', 8, 'center', null); }
  };
})();
