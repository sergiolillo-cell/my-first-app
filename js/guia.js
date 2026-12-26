// Guía de cada misión: una hoja que se desplaza con el dedo. El contenido vive en GUIAS, junto a los ajustes de cada misión.
(() => {
  let id, cerrar, y0 = 0, v = 0, alto = 0, dedo = null, L;
  const mide = () => { const w = Math.min(W - 12, 300); L = { x: Math.floor((W - w) / 2), w, arr: arriba + 40, aba: H - Math.floor(abajo * .7) - 34 }; };
  const tope = () => Math.max(0, alto - (L.aba - L.arr) + 10), limita = () => { y0 = Math.max(0, Math.min(tope(), y0)); };
  ESCENAS.guia = {
    mide, entra(cual, alCerrar) { id = cual; cerrar = alCerrar; y0 = v = 0; dedo = null; mide(); },
    paso(dt) { if (!dedo && Math.abs(v) > 2) { y0 += v * dt; v *= 1 - Math.min(1, dt * 4); limita(); } },
    pulsa(x, y, n) { dedo = { n, y }; v = 0; }, mueve(x, y, n) { if (!dedo || dedo.n !== n) return; const d = dedo.y - y; y0 += d; v = v * .5 + d * 30; dedo.y = y; limita(); }, suelta() { dedo = null; }, tecla() { y0 += 60; limita(); },
    rueda(d) { y0 += d / escala; limita(); },
    pinta() {
      const G = GUIAS[id]; caja(0, 0, W, H, G.color); for (let k = 0; k < H + W; k += 24) { g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 12, 0); g.lineTo(k + 12 - H, H); g.lineTo(k - H, H); g.closePath(); g.fill(); }
      caja(L.x - 2, L.arr - 2, L.w + 4, L.aba - L.arr + 4, TINTA); caja(L.x, L.arr, L.w, L.aba - L.arr, '#fff8ea');
      g.save(); g.beginPath(); g.rect(L.x, L.arr, L.w, L.aba - L.arr); g.clip();
      let y = L.arr + 9 - Math.round(y0); const ini = y, tx = L.x + 46, tw = L.w - 54;
      for (const d of G.datos()) { txt(d, L.x + 9, y, G.color, 8, 'left', null); y += 13; } y += 3;
      for (const [titulo, filas] of G.partes) {
        const lt = renglones(titulo, L.w - 18); caja(L.x, y, L.w, lt.length * 11 + 8, G.color); for (const l of lt) { txt(l, L.x + 9, y + 5, '#fff8ea', 8, 'left', null); y += 11; } y += 16;
        for (const [dibuja, nombre, texto] of filas) {
          const n = renglones(nombre, tw), l = renglones(texto().replace(/(\d)\.(\d)/g, '$1,$2'), tw), h = Math.max(32, n.length * 11 + l.length * 11 + 2);
          if (y + h > L.arr - 10 && y < L.aba + 20) { g.save(); dibuja(L.x + 23, y + 14); g.restore(); let yy = y; for (const s of n) { txt(s, tx, yy, '#a81f45', 8, 'left', null); yy += 11; } yy += 2; for (const s of l) { txt(s, tx, yy, '#2a1b4d', 8, 'left', null); yy += 11; } }
          y += h + 11;
        }
      }
      alto = y - ini + 9; g.restore();
      // barra de desplazamiento y aviso de que hay más
      const vis = L.aba - L.arr, hb = Math.max(16, vis * vis / alto), yb = L.arr + (vis - hb) * (tope() ? y0 / tope() : 0); if (tope()) caja(L.x + L.w - 4, yb, 3, hb, G.color);
      if (tope() && y0 < 4) { const k = Math.round(Math.abs(Math.sin(t * 4)) * 3); for (let i = 0; i < 5; i++) caja(W / 2 - 5 + i, L.aba - 12 + i + k, 10 - i * 2, 1, G.color); }
      const lt = renglones(G.titulo, W - 60); lt.forEach((l, i) => txt(l, 10, arriba + (lt.length > 1 ? 8 : 15) + i * 13, i ? '#ffe06b' : '#fff8ea', 8, 'left'));
      const w = Math.min(84, (W - 24) / 2); boton('Volver', W / 2 - w - 4, L.aba + 8, w, cerrar, false); boton('Jugar', W / 2 + 4, L.aba + 8, w, () => ve(id), true);
    }
  };
  addEventListener('wheel', ev => { if (escena === ESCENAS.guia) ESCENAS.guia.rueda(ev.deltaY); }, { passive: true });
})();
