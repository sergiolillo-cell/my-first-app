// Portada y selección de misiones. Cada tarjeta lleva su guía.
(() => {
  const MISIONES = [
    { id: 'bus', titulo: '¡Que perdemos', titulo2: 'el bus!', record: 'record', escena: bus },
    { id: 'hotel', titulo: '¡Que nos', titulo2: 'echan!', record: 'hotel.record', escena: hotel },
    { id: 'esqui', titulo: '¡Sin', titulo2: 'gluten!', record: 'esqui.record', escena: esqui },
    { id: 'bulos', titulo: '¡Abajo los', titulo2: 'bulos!', record: 'bulos.record', escena: bulos, final: true },
    { id: 'bolas', titulo: '¡Guerra de', titulo2: 'bolas!', record: 'bolas.record', escena: bolas, aparte: true }   // no es una misión: ni sigue a la pista ni carga el coche
  ];
  function bus(x, y, w, h) {
    g.drawImage(cielo(W, 300, .55), 0, 190, w, h, x, y, w, h); g.drawImage(MONTES_LEJOS, x - 10, y + h - 126); g.drawImage(CIUDAD_CERCA, 0, 40, w, 60, x, y + h - 52, w, 60);
    caja(x, y + h - 7, w, 7, '#f4ecff'); g.drawImage(BUS_LLENO, Math.floor(x + w - 100), y + h - 60 + Math.floor(t * 6) % 2);
  }
  function hotel(x, y, w, h) {
    caja(x, y, w, h, '#262a5c'); caja(x, y + h - 22, w, 22, '#4a3260');
    for (const [q, dx, c] of [['manza', 50, '#1f8f9b'], ['sergio', 6, '#8b4f9e']]) {
      const bx = x + w - 36 - dx, r = Math.sin(t * 3 + dx) > 0; caja(bx - 3, y + h - 47, 38, 24, '#fff8ea'); g.drawImage(PERSONAJES[q][r ? 'ronca' : 'dormido'], bx, y + h - 50); caja(bx - 4, y + h - 21, 40, 21, c); caja(bx - 4, y + h - 21, 40, 4, '#fff1dc');
    }
  }
  function esqui(x, y, w, h) {
    caja(x, y, w, h, '#4a86d8'); for (let i = 0; i < h; i += 2) { const k = Math.floor(w * .16 + i * 1.5); caja(x + w - k, y + i, k, 2, '#edf2ff'); } for (const [a, b] of [[8, 34], [34, 22]]) g.drawImage(ARBOL, x + w - a - 22, y + h - b - 46 + 18);
    const s = ESCENAS.esqui.retrato(Math.round(Math.sin(t * 2.2) * 2), 'normal'), k = Math.sin(t * 2.2) * 8; g.drawImage(ESCENAS.esqui.cosas.pan, Math.floor(x + w - 42), y + h - 17); g.drawImage(s, Math.floor(x + w - 92 + k), Math.floor(y + h - 58));
  }
  function bolas(x, y, w, h) {
    const B = ESCENAS.bolas; caja(x, y, w, h, '#4a86d8'); g.drawImage(MONTES_LEJOS, x - 60, y - 58); caja(x, y + h - 34, w, 34, '#e8efff'); caja(x, y + h - 34, w, 2, '#fff'); const s = y + h - 5, p = (q, dx, sube) => { const im = B.mini[q][sube ? 3 : 1]; g.drawImage(im, Math.floor(x + dx - im.width / 2), Math.floor(s - im.height)); };
    g.drawImage(B.muneco[0], x + w - 66, s - 38); p('manza', w - 96, t % 1 < .3); p('borja', w - 16, t % 1 > .5 && t % 1 < .8); p('cayetana', w - 36, false); const k = t % 1; if (k < .5) { const u = k * 2, bx = x + w - 90 + u * 66, by = s - 26 - Math.sin(u * 3.14) * 22; caja(bx - 3, by - 3, 7, 7, TINTA); caja(bx - 2, by - 2, 5, 5, '#fff'); }
  }
  function bulos(x, y, w, h) {
    g.drawImage(cielo(W, 300, .3), 0, 110, w, h, x, y, w, h); const B = ESCENAS.bulos, cx = x + w - 46 + Math.sin(t * 1.4) * 14, k = Math.floor(t * 4) % 2; caja(x, y + h - 14, w, 14, '#1a1430'); caja(x, y + h - 14, w, 1, '#ff5fa8');
    for (const [q, dx] of [['tierra', 0], ['chip', 36], ['gorro', -30]]) { const im = B.bicho[q][k]; g.drawImage(im, Math.floor(x + w - 56 + dx - im.width / 2 + Math.sin(t * 1.2) * 6), y + 3); } const im = B.coche(4); g.drawImage(im, Math.floor(cx - im.width / 2), y + h - 48); if (t % .5 < .25) for (const d of [-7, 7]) caja(cx + d - 1, y + h - 58 + (t % .25) * -40, 2, 7, '#7de3f2');
  }
  // Pila de diez tramos: seis verdes de victorias y cuatro dorados de extras
  function pila(x, y, w, h) {
    const c = carga(), a = Math.floor((w - 4) / 10), an = a * 10 + 3; caja(x, y, an, h, TINTA); caja(x + an, y + Math.floor(h * .3), 3, Math.ceil(h * .4), TINTA); caja(x + 1, y + 1, an - 2, h - 2, '#cfd6e6');
    for (let i = 0; i < 10; i++) { const v = i < 6, si = v ? i < c.victorias / 10 : i - 6 < c.extras / 10; caja(x + 2 + i * a, y + 2, a - 1, h - 4, si ? v ? '#2fa574' : '#ffc23d' : v ? '#35305c' : '#4d3f52'); if (si) caja(x + 2 + i * a, y + 2, a - 1, 2, v ? '#7dffcf' : '#fff3b0'); }
  }
  // Coche a oscuras y enchufado
  function enchufado(cx, y) { const im = ESCENAS.bulos.coche(0); caja(cx + 24, y + 36, 14, 2, '#7de3f2'); caja(cx + 36, y + 20, 2, 18, '#7de3f2'); caja(cx + 32, y + 8, 12, 14, TINTA); caja(cx + 33, y + 9, 10, 12, '#dfe7f5'); caja(cx + 36, y + 11, 4, 4, t % 1 < .5 ? '#7dffcf' : '#2fa574'); g.drawImage(im, Math.floor(cx - im.width / 2), y); }
  function candado(m, x, y, w, h) {
    g.globalAlpha = .8; caja(x, y, w, h, '#150c2c'); g.globalAlpha = 1; enchufado(x + w - 50, y + 14);
    txt('Misión final', x + 7, y + 7, '#ffe06b', 8, 'left'); txt('Carga el', x + 7, y + 22, '#fff4e0', 8, 'left'); txt('coche', x + 7, y + 33, '#fff4e0', 8, 'left'); txt(`${carga().total}%`, x + 7, y + 48, '#7dffcf', 8, 'left'); if (t % 3 < 2) txt('Hay demo', x + 40, y + 48, '#ffe06b', 8, 'left'); pila(x + 6, y + h - 20, w - 18, 14);
    zonas.push({ x, y, w, h, accion: () => ve('carga') });
  }
  function tarjeta(m, x, y, w, h) {
    caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x - 1, y - 1, w + 2, h + 2, '#fff1dc');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); m.escena(x, y, w, h); if (m.final && !finalAbierta()) candado(m, x, y, w, h); g.restore(); if (m.final && !finalAbierta()) return; if (m.final && !lee('bulos.record') && t % 1 < .6) txt('¡Nueva!', x + 58, y + h - 14, '#7dffcf', 8, 'left');
    txt(m.titulo, x + 7, y + 7, '#fff4e0', 8, 'left'); txt(m.titulo2, x + 7, y + 19, '#ffe06b', 8, 'left');
    const r = +lee(m.record) || 0; if (r) txt(`${r}`, x + 58, y + h - 14, '#fff4e0', 8, 'left');
    const n = ESCENAS[m.id].medallas ? ESCENAS[m.id].medallas() : 0; if (n) { g.drawImage(MEDALLA[1], 0, 0, 22, 26, x + 57, y + h - 36, 18, 21); txt(`x${n}`, x + 78, y + h - 28, '#ffe06b', 8, 'left'); }
    if (m.aparte) { caja(x + w - 85, y + 4, 80, 13, TINTA); caja(x + w - 84, y + 5, 78, 11, '#7de3f2'); txt('Juego extra'.slice(0, 11), x + w - 45, y + 7, '#2a1b4d', 7, 'center', null); }
    // botón de la guía, dentro de la tarjeta
    caja(x + 4, y + h - 22, 46, 18, TINTA); caja(x + 5, y + h - 21, 44, 16, '#ffc23d'); caja(x + 5, y + h - 8, 44, 3, '#d9901f'); txt('Guía', x + 27, y + h - 17, '#2a1b4d', 8, 'center', null);
    zonas.push({ x: x - 2, y: y + h - 30, w: 58, h: 32, accion: () => abreGuia(m.id) }); zonas.push({ x, y, w, h, accion: () => ve(m.id), principal: m.id === 'bus' });
  }
  // Botón único de estilo, para todo el juego: pixel o 3D
  function selector(x, y) {
    caja(x - 1, y, 106, 18, TINTA); caja(x, y - 1, 104, 20, TINTA); caja(x, y, 104, 18, '#3a2d59'); caja(x + 1, y + 1, 51, 16, '#ffc23d'); txt('Pixel', x + 27, y + 5, '#2a1b4d', 8, 'center', null); txt('3D', x + 78, y + 5, '#c9b5ff'); zonas.push({ x: x - 4, y: y - 4, w: 112, h: 26, accion: cambiaEstilo });
  }
  // Desplazamiento: sigue al dedo, conserva la inercia y rebota en los extremos
  const S = { y: 0, v: 0, max: 0, dedo: null };
  ESCENAS.menu = { bonito: () => !D3.falla,
    arrastra: true, get desplazado() { return S.y; }, get maximo() { return S.max; },
    entra() { Musica.modo('menu'); S.v = 0; S.dedo = null; },
    pulsa(x, y, id) { if (S.dedo) return; const corria = Math.abs(S.v) > 40; S.dedo = { id, y, ult: y, de: S.y, vivo: false }; S.v = 0; if (corria) return 'frena'; },
    mueve(x, y, id) { const d = S.dedo; if (!d || d.id !== id) return; if (!d.vivo && Math.abs(y - d.y) * escala < 6) return; if (!d.vivo) { d.vivo = true; d.y = y; } const q = d.de - (y - d.y), fuera = q < 0 ? q : q > S.max ? q - S.max : 0; S.y = q - fuera * .65; d.ult = y; },
    suelta(x, y, id) { if (S.dedo && S.dedo.id === id) S.dedo = null; },
    rueda(dy) { S.y = Math.max(0, Math.min(S.max, S.y + dy)); S.v = 0; },
    paso(dt) {
      if (S.dedo) { const v = (S.y - (S.dedo.antes ?? S.y)) / dt; S.dedo.antes = S.y; S.v += (v - S.v) * Math.min(1, dt * 14); return; }
      S.y += S.v * dt; S.v *= Math.exp(-dt * 4.5); if (Math.abs(S.v) < 3) S.v = 0;
      const tope = Math.max(0, Math.min(S.max, S.y)); if (tope !== S.y) { S.v *= Math.exp(-dt * 16); S.y += (tope - S.y) * Math.min(1, dt * 11); if (Math.abs(tope - S.y) < .3) S.y = tope; }
    },
    pinta() {
      if (bonito()) return PINTOR_MENU.menu(S, MISIONES);
      g.drawImage(cielo(W, H, .4 + Math.sin(t * .1) * .1), 0, 0);
      const ancha = W > H, k = -Math.floor(t * 6 % 400); for (let x = k; x < W; x += 400) g.drawImage(MONTES_LEJOS, x, H - 150);
      
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const s = i % 5 ? 1 : 2; g.fillRect(Math.floor((i * 53.7 + Math.sin(t + i) * 8 + W) % W), Math.floor((i * 91.3 + t * (14 + i % 4 * 8)) % H), s, s); }
      const w = ancha ? Math.floor((W - 34) / 2) : Math.min(196, W - 20), amigos = !ancha && H - arriba > 372, sy = Math.round(S.y), ty = arriba + 12 - sy, cx = ancha ? W * .25 : W / 2;
      if (ancha) txt('¡A la nieve!', 12, ty - 2, '#ffe06b', 16, 'left'); else if (H - arriba > 420) { txt('¡A la', cx, ty + 4, '#fff4e0', 24); txt('nieve!', cx, ty + 32, '#ffe06b', 24); } else txt('¡A la nieve!', 10, ty, '#ffe06b', W > 230 ? 16 : 8, 'left');
      const y0 = ancha ? arriba + 34 - sy : ty + (H - arriba > 420 ? 68 : 24) + 26, filas = Math.ceil(MISIONES.length / (ancha ? 2 : 1)), h = 88, hueco = 12, fin = y0 + sy + filas * (h + hueco) + (amigos ? 72 : 6); S.max = Math.max(0, fin - H);
      const nieve = Math.max(H, fin) - 32 - sy; caja(0, nieve, W, Math.max(32, H - nieve), '#f4ecff'); caja(0, nieve, W, 3, '#ffffff');
      if (amigos) { const py = Math.max(H, fin) - 16 - sy, px = ancha ? cx : W / 2; ['alberto', 'manza', 'david', 'sergio', 'fran'].map((q, i) => [q, (i - 2) * Math.min(44, (W - 24) / 5)]).forEach(([q, dx]) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = q === 'manza' ? Math.abs(Math.sin(t * 6)) * 4 : 0; caja(px + dx - 12, py, 24, 3, '#c5b5ea'); g.drawImage(s, Math.floor(px + dx - 24), Math.floor(py - 56 - b)); }); }
      if (ancha) selector(Math.floor(W / 2 + 6), ty - 6); else selector(Math.floor(W / 2 - 52), y0 - 27);
      MISIONES.forEach((m, i) => tarjeta(m, Math.floor(ancha ? 12 + (i % 2) * (w + 10) : (W - w) / 2), Math.floor(y0 + (ancha ? i >> 1 : i) * (h + hueco)), Math.floor(w), h));
      // barra de posición, solo si hay más contenido del que cabe
      if (S.max > 0) { const a = H - arriba - 24, b = Math.max(24, a * H / (H + S.max)), q = arriba + 12 + (a - b) * Math.max(0, Math.min(1, S.y / S.max)); caja(W - 5, arriba + 12, 2, a, 'rgba(255,244,224,.25)'); caja(W - 6, q, 4, b, '#ffe06b'); }
    }
  };
  // Detalle de la carga: qué lleva cada misión y qué falta
  ESCENAS.carga = { bonito: () => !D3.falla,
    entra() {}, paso() {}, tecla() { ve('menu'); },
    pinta() {
      if (bonito()) return PINTOR_MENU.carga();
      g.drawImage(cielo(W, H, .2), 0, 0); const ancha = W > H, c = carga(), corta = !ancha && H - arriba < 380, w = ancha ? Math.floor(W / 2 - 18) : Math.min(224, W - 16), x = ancha ? 12 : Math.floor((W - w) / 2), cx = x + w / 2; let y = arriba + (ancha ? 12 : corta ? 10 : 34);
      txt('El coche de David', ancha || !corta ? cx : 10, y, '#ffe06b', 8, ancha || !corta ? 'center' : 'left'); y += corta ? 20 : 14; if (!corta) { enchufado(cx - 6, y - 8); y += 48; }
      pila(x + 2, y, w - 8, 20); txt(`${c.total}%`, cx, y + 7, '#fff'); y += 28; txt(`Victorias ${c.victorias}`, x + 2, y, '#7dffcf', 8, 'left'); txt(`Extras ${c.extras}`, x + w - 2, y, '#ffe06b', 8, 'right'); y += 18;
      const frase = c.total >= 100 ? '¡Cargado! A por los bulos.' : c.victorias < 60 && c.extras < 40 ? 'Gana dos veces cada misión y suma cuatro extras.' : c.victorias < 60 ? 'Extras listos. Gana dos veces cada misión.' : 'Victorias listas. Te faltan extras.';
      renglones(frase, w).forEach(l => { txt(l, cx, y); y += 12; });
      let fx = x, fy = y + (corta ? 2 : 6); if (ancha) { fx = Math.floor(W / 2 + 6); fy = arriba + 34; }
      for (const m of ETAPAS) {
        caja(fx - 1, fy, w + 2, 44, TINTA); caja(fx, fy - 1, w, 46, TINTA); caja(fx, fy, w, 44, '#fff8ea'); txt(m.nombre, fx + 7, fy + 6, '#c0288f', 8, 'left', null); const v = Math.min(CARGA.tope, victorias(m)), n = dificiles(m), si = objetivo(m);
        for (let i = 0; i < CARGA.tope; i++) { const px = fx + w - 40 + i * 17; caja(px, fy + 4, 14, 12, TINTA); caja(px + 1, fy + 5, 12, 10, i < v ? '#2fa574' : '#d9ccee'); if (i < v) { caja(px + 3, fy + 9, 2, 3, '#fff'); caja(px + 5, fy + 11, 2, 2, '#fff'); caja(px + 7, fy + 9, 2, 3, '#fff'); caja(px + 9, fy + 7, 2, 3, '#fff'); } }
        g.drawImage(MEDALLA[+(n > 0)], 0, 0, 22, 26, fx + 7, fy + 19, 18, 21); txt(`x${n}`, fx + 28, fy + 27, n ? '#a86a10' : '#a99cc4', 8, 'left', null); txt(`${Math.min(+lee(m.record) || 0, 99999)}/${m.puntos}`, fx + w - 7, fy + (si ? 21 : 27), si ? '#1f7a55' : '#6d5a9e', 8, 'right', null); if (si) txt('¡Hecho!', fx + w - 7, fy + 32, '#1f7a55', 8, 'right', null);
        fy += 50;
      }
      if (!corta && !ancha) { txt('Cada medalla difícil o', cx, fy + 5, '#c9b5ff'); txt('puntos objetivo: +10%', cx, fy + 16, '#c9b5ff'); }
      const bx = Math.floor((ancha ? cx : W / 2) - 91), by = H - 30 - Math.min(abajo, 14); boton(finalAbierta() ? '¡A jugar!' : 'Demo del jefe', bx, by, 118, () => ve('bulos'), true); boton('Volver', bx + 126, by, 56, () => ve('menu'));   // sin abrir, 'bulos' entra en la demo
    }
  };
  arrancaJuego();
})();
