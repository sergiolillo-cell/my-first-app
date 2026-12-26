// Portada y selección de misiones.
(() => {
  const MISIONES = [
    { id: 'bus', titulo: '¡Que perdemos', titulo2: 'el bus!', record: 'record', escena: bus },
    { id: 'hotel', titulo: '¡Que nos', titulo2: 'echan!', record: 'hotel.record', escena: hotel }
  ];
  function bus(x, y, w, h) {
    g.drawImage(cielo(W, 300, .55), 0, 190, w, h, x, y, w, h); g.drawImage(MONTES_LEJOS, x - 10, y + h - 126); g.drawImage(CIUDAD_CERCA, 0, 40, w, 60, x, y + h - 52, w, 60);
    caja(x, y + h - 7, w, 7, '#f4ecff'); g.drawImage(BUS_LLENO, Math.floor(x + w - 92), y + h - 72 + Math.floor(t * 6) % 2);
  }
  function hotel(x, y, w, h) {
    caja(x, y, w, h, '#262a5c'); caja(x, y + h - 22, w, 22, '#4a3260'); const vx = x + w - 30;
    caja(vx - 2, y + 7, 26, 26, '#e9e2f5'); caja(vx, y + 9, 22, 22, '#141a48'); caja(vx + 11, y + 12, 7, 7, '#fff3c9'); caja(vx + 10, y + 9, 2, 22, '#e9e2f5');
    for (const [q, dx, c] of [['manza', 58, '#1f8f9b'], ['sergio', 20, '#8b4f9e']]) {
      const bx = x + w - 34 - dx, r = Math.sin(t * 3 + dx) > 0; caja(bx - 3, y + h - 47, 38, 24, '#fff8ea'); g.drawImage(PERSONAJES[q][r ? 'ronca' : 'dormido'], bx, y + h - 50); caja(bx - 4, y + h - 21, 40, 21, c); caja(bx - 4, y + h - 21, 40, 4, '#fff1dc');
      const f = (t * .5 + dx / 40) % 1; txt('z', bx + 26 + f * 6, y + h - 52 - f * 14, '#d8fbff');
    }
  }
  function tarjeta(m, x, y, w, h) {
    caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x - 1, y - 1, w + 2, h + 2, '#fff1dc');
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); m.escena(x, y, w, h); g.restore();
    txt(m.titulo, x + 7, y + 8, '#fff4e0', 8, 'left'); txt(m.titulo2, x + 7, y + 20, '#ffe06b', 8, 'left');
    const r = +lee(m.record) || 0; if (r) txt(`Récord ${r}`, x + 7, y + h - 13, '#fff4e0', 8, 'left');
    zonas.push({ x, y, w, h, accion: () => ve(m.id), principal: m.id === 'bus' });
  }
  ESCENAS.menu = {
    entra() { Musica.modo('menu'); }, paso() {},
    pinta() {
      g.drawImage(cielo(W, H, .4 + Math.sin(t * .1) * .1), 0, 0);
      const ancha = W > H, k = -Math.floor(t * 6 % 400); for (let x = k; x < W; x += 400) g.drawImage(MONTES_LEJOS, x, H - 150);
      caja(0, H - 32, W, 32, '#f4ecff'); caja(0, H - 32, W, 3, '#ffffff');
      g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const s = i % 5 ? 1 : 2; g.fillRect(Math.floor((i * 53.7 + Math.sin(t + i) * 8 + W) % W), Math.floor((i * 91.3 + t * (14 + i % 4 * 8)) % H), s, s); }
      const w = Math.min(176, W - 20), h = 78, ty = arriba + (ancha ? 14 : Math.floor((H - arriba) * .075));
      const cx = ancha ? W * .25 : W / 2; txt('¡A la', cx, ty, '#fff4e0', 24); txt('nieve!', cx, ty + 29, '#ffe06b', 24);
      // los tres amigos
      const py = ancha ? H - 24 : H - 20, px = ancha ? cx : W / 2;
      [['alberto', -46], ['manza', 0], ['sergio', 46]].forEach(([q, dx], i) => { const s = PERSONAJES[q][q === 'manza' ? 'panicosalto' : 'felizquieto'], b = q === 'manza' ? Math.abs(Math.sin(t * 6)) * 4 : 0; caja(px + dx - 12, py, 24, 3, '#c5b5ea'); g.drawImage(s, Math.floor(px + dx - 24), Math.floor(py - 56 - b)); });
      const x = ancha ? W * .52 : (W - w) / 2, libre = ancha ? H : H - 82, y0 = ancha ? 36 : ty + 66, hueco = Math.max(8, Math.min(16, (libre - y0 - h * 2) / 3));
      MISIONES.forEach((m, i) => tarjeta(m, Math.floor(x), Math.floor(y0 + i * (h + hueco)), Math.floor(Math.min(w, W - x - 10)), h));
    }
  };
  arrancaJuego();
})();
