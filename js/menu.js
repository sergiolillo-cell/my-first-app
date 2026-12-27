// Portada y selección de misiones. Cada tarjeta lleva su guía.
(() => {
  const MISIONES = [
    { id: 'bus', titulo: '¡Que perdemos', titulo2: 'el bus!', record: 'record', escena: bus },
    { id: 'hotel', titulo: '¡Que nos', titulo2: 'echan!', record: 'hotel.record', escena: hotel },
    { id: 'esqui', titulo: '¡Sin', titulo2: 'gluten!', record: 'esqui.record', escena: esqui },
    { id: 'bulos', titulo: '¡Abajo los', titulo2: 'bulos!', record: 'bulos.record', escena: bulos, final: true }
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
  function bulos(x, y, w, h) {
    g.drawImage(cielo(W, 300, .3), 0, 110, w, h, x, y, w, h); const B = ESCENAS.bulos, cx = x + w - 46 + Math.sin(t * 1.4) * 14, k = Math.floor(t * 4) % 2; caja(x, y + h - 14, w, 14, '#1a1430'); caja(x, y + h - 14, w, 1, '#ff5fa8');
    for (const [q, dx] of [['tierra', 0], ['chip', 36], ['gorro', -30]]) { const im = B.bicho[q][k]; g.drawImage(im, Math.floor(x + w - 56 + dx - im.width / 2 + Math.sin(t * 1.2) * 6), y + 3); } const im = B.coche(4); g.drawImage(im, Math.floor(cx - im.width / 2), y + h - 48); if (t % .5 < .25) for (const d of [-7, 7]) caja(cx + d - 1, y + h - 58 + (t % .25) * -40, 2, 7, '#7de3f2');
  }
  let aviso = 0;                                                                   // sacudida del candado al tocarlo
  function candado(m, x, y, w, h) {
    const n = superadas(), s = aviso > t ? Math.round(Math.sin(t * 60) * 2) : 0, cx = Math.floor(x + w - 32) + s, cy = Math.floor(y + h / 2) - 4; g.globalAlpha = .72; caja(x, y, w, h, '#150c2c'); g.globalAlpha = 1;
    caja(cx - 9, cy - 13, 18, 14, TINTA); caja(cx - 7, cy - 11, 14, 12, '#cfd6e6'); caja(cx - 4, cy - 8, 8, 9, '#2a1b4d'); caja(cx - 13, cy - 1, 26, 19, TINTA); caja(cx - 12, cy, 24, 17, '#ffc23d'); caja(cx - 12, cy, 24, 3, '#fff3b0'); caja(cx - 2, cy + 5, 4, 7, TINTA);
    txt('Misión final', x + 7, y + 7, '#ffe06b', 8, 'left'); txt('Supera las', x + 7, y + 22, '#fff4e0', 8, 'left'); txt('otras tres', x + 7, y + 33, '#fff4e0', 8, 'left'); for (let i = 0; i < 3; i++) { const v = !!lee(PREVIAS[i]); g.drawImage(MEDALLA[+v], 0, 0, 22, 26, x + 7 + i * 15, y + h - 17, 12, 14); } if (h > 58) txt(`${n}/3`, x + 56, y + h - 14, '#7dffcf', 8, 'left');
    zonas.push({ x, y, w, h, accion: () => { aviso = t + .4; Musica.falla(); } });
  }
  function tarjeta(m, x, y, w, h) {
    caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x - 1, y - 1, w + 2, h + 2, '#fff1dc');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); m.escena(x, y, w, h); if (m.final && !finalAbierta()) candado(m, x, y, w, h); g.restore(); if (m.final && !finalAbierta()) return; if (m.final && !lee('bulos.record') && t % 1 < .6) txt('¡Nueva!', x + 58, y + h - 14, '#7dffcf', 8, 'left');
    txt(m.titulo, x + 7, y + 7, '#fff4e0', 8, 'left'); txt(m.titulo2, x + 7, y + 19, '#ffe06b', 8, 'left');
    const r = +lee(m.record) || 0; if (r) txt(`${r}`, x + 58, y + h - 14, '#fff4e0', 8, 'left');
    const n = ESCENAS[m.id].medallas ? ESCENAS[m.id].medallas() : 0; if (n) { g.drawImage(MEDALLA[1], 0, 0, 22, 26, x + 57, y + h - 36, 18, 21); txt(`x${n}`, x + 78, y + h - 28, '#ffe06b', 8, 'left'); }
    // botón de la guía, dentro de la tarjeta
    caja(x + 4, y + h - 22, 46, 18, TINTA); caja(x + 5, y + h - 21, 44, 16, '#ffc23d'); caja(x + 5, y + h - 8, 44, 3, '#d9901f'); txt('Guía', x + 27, y + h - 17, '#2a1b4d', 8, 'center', null);
    zonas.push({ x: x - 2, y: y + h - 30, w: 58, h: 32, accion: () => abreGuia(m.id) }); zonas.push({ x, y, w, h, accion: () => ve(m.id), principal: m.id === 'bus' });
  }
  // Desplazamiento: sigue al dedo, conserva la inercia y rebota en los extremos
  const S = { y: 0, v: 0, max: 0, dedo: null };
  ESCENAS.menu = {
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
      g.drawImage(cielo(W, H, .4 + Math.sin(t * .1) * .1), 0, 0);
      const ancha = W > H, k = -Math.floor(t * 6 % 400); for (let x = k; x < W; x += 400) g.drawImage(MONTES_LEJOS, x, H - 150);
      
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const s = i % 5 ? 1 : 2; g.fillRect(Math.floor((i * 53.7 + Math.sin(t + i) * 8 + W) % W), Math.floor((i * 91.3 + t * (14 + i % 4 * 8)) % H), s, s); }
      const w = ancha ? Math.floor((W - 34) / 2) : Math.min(196, W - 20), amigos = !ancha && H - arriba > 372, sy = Math.round(S.y), ty = arriba + 12 - sy, cx = ancha ? W * .25 : W / 2;
      if (ancha) txt('¡A la nieve!', 12, ty - 2, '#ffe06b', 16, 'left'); else if (H - arriba > 420) { txt('¡A la', cx, ty + 4, '#fff4e0', 24); txt('nieve!', cx, ty + 32, '#ffe06b', 24); } else txt('¡A la nieve!', 10, ty, '#ffe06b', W > 230 ? 16 : 8, 'left');
      const y0 = ancha ? arriba + 34 - sy : ty + (H - arriba > 420 ? 68 : 30), filas = ancha ? 2 : 4, h = 88, hueco = 12, fin = y0 + sy + filas * (h + hueco) + (amigos ? 72 : 6); S.max = Math.max(0, fin - H);
      const nieve = Math.max(H, fin) - 32 - sy; caja(0, nieve, W, Math.max(32, H - nieve), '#f4ecff'); caja(0, nieve, W, 3, '#ffffff');
      if (amigos) { const py = Math.max(H, fin) - 16 - sy, px = ancha ? cx : W / 2; ['alberto', 'manza', 'david', 'sergio', 'fran'].map((q, i) => [q, (i - 2) * Math.min(44, (W - 24) / 5)]).forEach(([q, dx]) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = q === 'manza' ? Math.abs(Math.sin(t * 6)) * 4 : 0; caja(px + dx - 12, py, 24, 3, '#c5b5ea'); g.drawImage(s, Math.floor(px + dx - 24), Math.floor(py - 56 - b)); }); }
      MISIONES.forEach((m, i) => tarjeta(m, Math.floor(ancha ? 12 + (i % 2) * (w + 10) : (W - w) / 2), Math.floor(y0 + (ancha ? i >> 1 : i) * (h + hueco)), Math.floor(w), h));
      // barra de posición, solo si hay más contenido del que cabe
      if (S.max > 0) { const a = H - arriba - 24, b = Math.max(24, a * H / (H + S.max)), q = arriba + 12 + (a - b) * Math.max(0, Math.min(1, S.y / S.max)); caja(W - 5, arriba + 12, 2, a, 'rgba(255,244,224,.25)'); caja(W - 6, q, 4, b, '#ffe06b'); }
    }
  };
  arrancaJuego();
})();
