// Portada y selección de misiones. Cada tarjeta lleva su guía.
(() => {
  const MISIONES = [
    { id: 'bus', titulo: '¡Que perdemos', titulo2: 'el bus!', record: 'record', escena: bus },
    { id: 'hotel', titulo: '¡Que nos', titulo2: 'echan!', record: 'hotel.record', escena: hotel },
    { id: 'esqui', titulo: '¡Sin', titulo2: 'gluten!', record: 'esqui.record', escena: esqui }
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
  function tarjeta(m, x, y, w, h) {
    caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x - 1, y - 1, w + 2, h + 2, '#fff1dc');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); m.escena(x, y, w, h); g.restore();
    txt(m.titulo, x + 7, y + 7, '#fff4e0', 8, 'left'); txt(m.titulo2, x + 7, y + 19, '#ffe06b', 8, 'left');
    const r = +lee(m.record) || 0; if (r) txt(`${r}`, x + 58, y + h - 14, '#fff4e0', 8, 'left');
    const n = ESCENAS[m.id].medallas ? ESCENAS[m.id].medallas() : 0; if (n) { g.drawImage(MEDALLA[1], 0, 0, 22, 26, x + 57, y + h - 44, 18, 21); txt(`x${n}`, x + 78, y + h - 34, '#ffe06b', 8, 'left'); }
    // botón de la guía, dentro de la tarjeta
    caja(x + 4, y + h - 22, 46, 18, TINTA); caja(x + 5, y + h - 21, 44, 16, '#ffc23d'); caja(x + 5, y + h - 8, 44, 3, '#d9901f'); txt('Guía', x + 27, y + h - 17, '#2a1b4d', 8, 'center', null);
    zonas.push({ x: x - 2, y: y + h - 30, w: 58, h: 32, accion: () => abreGuia(m.id) }); zonas.push({ x, y, w, h, accion: () => ve(m.id), principal: m.id === 'bus' });
  }
  ESCENAS.menu = {
    entra() { Musica.modo('menu'); }, paso() {},
    pinta() {
      g.drawImage(cielo(W, H, .4 + Math.sin(t * .1) * .1), 0, 0);
      const ancha = W > H, k = -Math.floor(t * 6 % 400); for (let x = k; x < W; x += 400) g.drawImage(MONTES_LEJOS, x, H - 150);
      caja(0, H - 32, W, 32, '#f4ecff'); caja(0, H - 32, W, 3, '#ffffff');
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const s = i % 5 ? 1 : 2; g.fillRect(Math.floor((i * 53.7 + Math.sin(t + i) * 8 + W) % W), Math.floor((i * 91.3 + t * (14 + i % 4 * 8)) % H), s, s); }
      const w = Math.min(196, ancha ? W * .46 : W - 20), amigos = ancha || H - arriba > 372, ty = arriba + 12, cx = ancha ? W * .25 : W / 2;
      if (ancha) { txt('¡A la', cx, ty + 4, '#fff4e0', 24); txt('nieve!', cx, ty + 33, '#ffe06b', 24); } else if (H - arriba > 420) { txt('¡A la', cx, ty + 4, '#fff4e0', 24); txt('nieve!', cx, ty + 32, '#ffe06b', 24); } else txt('¡A la nieve!', 10, ty, '#ffe06b', W > 230 ? 16 : 8, 'left');
      const y0 = ancha ? arriba + 32 : ty + (H - arriba > 420 ? 68 : 30), libre = H - y0 - (ancha ? 8 : amigos ? 76 : 10), h = Math.floor(Math.min(84, libre / 3 - 8)), hueco = Math.min(14, Math.floor((libre - h * 3) / 3));
      if (amigos) { const py = H - (ancha ? 24 : 16), px = ancha ? cx : W / 2; [['alberto', -66], ['manza', -22], ['sergio', 22], ['fran', 66]].forEach(([q, dx]) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = q === 'manza' ? Math.abs(Math.sin(t * 6)) * 4 : 0; caja(px + dx - 12, py, 24, 3, '#c5b5ea'); g.drawImage(s, Math.floor(px + dx - 24), Math.floor(py - 56 - b)); }); }
      const x = Math.floor(ancha ? W * .52 : (W - w) / 2); MISIONES.forEach((m, i) => tarjeta(m, x, Math.floor(y0 + i * (h + hueco)), Math.floor(w), h));
    }
  };
  arrancaJuego();
})();
