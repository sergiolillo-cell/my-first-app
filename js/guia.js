// Guías: la propia misión se juega sola, escena a escena, con un dedo que enseña el gesto y una frase corta.
// Las escenas viven en GUIAS, dentro del archivo de cada misión.
(() => {
  let id, cerrar, suelta, n = 0, T = 0, m, dedo = null, hechos = {}, ultimo = -9, ondas = [], baja = null;
  const demo = () => GUIAS[id].demos[n];
  // El dedo: cada escena lo maneja con estas órdenes y el juego recibe toques de verdad
  const D = {
    baja(x, y) { dedo = { x, y, abajo: true, t: 0 }; m.pulsa(x, y, 77); }, va(x, y) { if (!dedo) return; dedo.x = x; dedo.y = y; if (m.mueve) m.mueve(x, y, 77); }, sube() { if (dedo && dedo.abajo) { dedo.abajo = false; dedo.t = 0; if (m.suelta) m.suelta(dedo.x, dedo.y, 77); } },
    toca(x, y) { D.sube(); D.baja(x, y); D.sube(); ondas.push({ x, y, t: 0 }); ultimo = T; }, libre: s => T - ultimo > s,
    // deslizar (por defecto hacia abajo) y mantener un momento
    desliza(x, y, dx = 0, dy = 32) { D.sube(); D.baja(x, y); baja = { x, y, dx, dy, t: 0 }; ultimo = T; },
    una(T, t0, f) { if (T >= t0 && !hechos[t0]) { hechos[t0] = 1; f(); } },
    arrastra(T, t0, t1, de, a) {
      if (T < t0 || hechos['f' + t0]) return; if (!hechos['i' + t0]) { hechos['i' + t0] = 1; D.baja(...de()); }
      const f = Math.min(1, (T - t0) / (t1 - t0) * 1.25), s = f * f * (3 - 2 * f), [x0, y0] = de(), [x1, y1] = a(); D.va(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s); if (T >= t1) { hechos['f' + t0] = 1; D.sube(); }
    },
    // dedo siempre apoyado que se desliza hacia un sitio (para girar)
    pos(x, y, x0) { if (!dedo || !dedo.abajo) D.baja(x0, y); D.va(dedo.x + (x - dedo.x) * .035, y); }
  };
  function pon(i) { const l = GUIAS[id].demos.length; if (dedo && dedo.abajo && m.suelta) m.suelta(-99, -99, 77); n = (i + l) % l; T = 0; dedo = null; hechos = {}; ultimo = -9; ondas = []; baja = null; demo().prepara(); }
  ESCENAS.guia = {
    bonito: () => !!m && !!m.bonito && m.bonito(), get tres() { return m && m.tres; },
    entra(cual, alCerrar) { id = cual; cerrar = alCerrar; m = ESCENAS[id]; suelta = m.congela(); n = 0; pon(0); },
    paso(dt) {
      T += dt; if (dedo) dedo.t += dt; ondas.forEach(o => o.t += dt); ondas = ondas.filter(o => o.t < .5);
      if (baja && dedo) { baja.t += dt; const f = Math.min(1, baja.t / .13); D.va(baja.x + baja.dx * f, baja.y + baja.dy * f); if (baja.t > .5) { baja = null; D.sube(); } }
      const d = demo(); if (d.cada) d.cada(T, D); m.paso(dt); if (T > d.dur) pon(n + 1);
    },
    pulsa() { pon(n + 1); }, tecla() { pon(n + 1); },
    pinta() {
      m.pinta(); zonas = []; if (demo().sobre) demo().sobre(); const G = GUIAS[id], d = demo();
      for (const o of ondas) { const r = 8 + o.t * 34; if (bonito()) { g.globalAlpha = 1 - o.t * 2; DIBUJO.elipse(g, o.x, o.y, r, r); g.strokeStyle = '#ffd23e'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1; continue; } g.globalAlpha = 1 - o.t * 2; for (let a = 0; a < 16; a++) caja(o.x + Math.cos(a * .393) * r - 1, o.y + Math.sin(a * .393) * r - 1, 3, 3, '#ffc23d'); g.globalAlpha = 1; }
      if (dedo && (dedo.abajo || dedo.t < .3)) { const k = dedo.abajo ? 0 : 3; if (dedo.abajo && bonito()) { DIBUJO.elipse(g, dedo.x, dedo.y, 10, 10); g.fillStyle = 'rgba(255,210,62,.5)'; g.fill(); } else if (dedo.abajo) { caja(dedo.x - 9, dedo.y - 7, 18, 14, 'rgba(255,194,61,.55)'); caja(dedo.x - 7, dedo.y - 9, 14, 18, 'rgba(255,194,61,.55)'); } dedito(dedo.x - 5, dedo.y - 3 + k); }
      // cartel: título, frase y botones
      const w = Math.min(W - 8, 250), x = Math.floor((W - w) / 2), l = renglones(d.x().replace(/(\d)\.(\d)/g, '$1,$2'), w - 14), h = 21 + l.length * 11 + 34, s = d.sitio || G.sitio;
      const y = Math.floor(s === 'arriba' ? arriba + 5 : s === 'abajo' ? H - h - 5 - abajo * .6 : s === 'centro' ? H * .56 : arriba + 62);
      if (bonito()) return DIBUJO.guia(d, G, id, n, T, w, x, y + (s === 'abajo' ? -6 : 8), h + 10, l, { volver: () => { suelta(); cerrar(); }, jugar: () => ve(id), pasa: s => pon(n + s) });
      caja(x - 2, y, w + 4, h, TINTA); caja(x, y - 2, w, h + 4, TINTA); caja(x, y, w, h, '#fff8ea'); caja(x, y, w, 17, G.color); txt(d.t, s === 'arriba' ? W / 2 - 14 : W / 2, y + 5, '#fff8ea', 8, 'center', null); caja(x, y + 17, w * Math.min(1, T / d.dur), 2, '#ffc23d');
      l.forEach((r, i) => txt(r, W / 2, y + 25 + i * 11, '#2a1b4d', 8, 'center', null));
      const by = y + h - 27; boton('Volver', x + 5, by, 54, () => { suelta(); cerrar(); }); boton('Jugar', x + w - 59, by, 54, () => ve(id), true);
      const c = W / 2; for (const s of [-1, 1]) { const px = c + s * 24; for (let i = 0; i < 6; i++) caja(px + s * (3 - i) - 1, by + 11 - i, 2, i * 2 + 1, G.color); zonas.push({ x: px - 13, y: by - 6, w: 26, h: 34, accion: () => pon(n + s) }); }
      txt(`${n + 1}/${G.demos.length}`, c, by + 8, '#6d5a9e', 8, 'center', null);
    }
  };
  window.GUIA = { pon, get T() { return T; }, get n() { return n; } };
})();
