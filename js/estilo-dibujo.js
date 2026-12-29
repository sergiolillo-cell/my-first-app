// Estilo «dibujo»: formas redondas con volumen, contorno oscuro y mucho brillo. Todo es diseño propio, hecho con código.
// Usa las mismas coordenadas que el estilo pixel, pero el lienzo tiene más resolución (ver ajustaLienzo en nucleo.js).
const DIBUJO = (() => {
  const OSCURO = '#2a1a33', LETRA = 'Redonda, sans-serif';
  const num = h => h.length < 7 ? num('#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, k) => { const x = num(a), y = num(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const claro = (c, k = .3) => mezcla(c, '#ffffff', k), oscuro = (c, k = .3) => mezcla(c, '#1a1030', k);
  const redondo = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const elipse = (c, x, y, a, b, g = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), g, 0, 6.2832); };
  const caida = (c, y0, y1, ...cs) => { const q = c.createLinearGradient(0, y0, 0, y1); cs.forEach((v, i) => q.addColorStop(cs.length > 1 ? i / (cs.length - 1) : 0, v)); return q; };
  // Rellena la figura ya trazada con volumen y, si se quiere, contorno
  function llena(c, color, y0, y1, borde = .9) { c.fillStyle = caida(c, y0, y1, claro(color, .26), color, oscuro(color, .26)); c.fill(); if (borde) { c.lineWidth = borde; c.lineJoin = 'round'; c.strokeStyle = OSCURO; c.stroke(); } }
  const placa = (c, x, y, w, h, r, color, borde = 1.2) => { redondo(c, x, y, w, h, r); llena(c, color, y, y + h, borde); };
  // Lienzo aparte, en coordenadas de juego, para no volver a dibujar lo que no cambia
  const guardados = new Map(); let detalle = 1;
  function lamina(clave, w, h, pinta) { let l = guardados.get(clave); if (!l) { l = document.createElement('canvas'); l.width = Math.ceil(w * detalle); l.height = Math.ceil(h * detalle); l.w = w; l.h = h; const c = l.getContext('2d'); c.scale(detalle, detalle); pinta(c); guardados.set(clave, l); } return l; }
  const pon = (l, x, y, w = l.w, h = l.h) => g.drawImage(l, x, y, w, h);

  // ---------- Texto ----------
  const cuerpo = tam => tam <= 8 ? 10.5 : tam * 1.28;
  function ancho(s, tam = 8) { g.font = `${cuerpo(tam)}px ${LETRA}`; return g.measureText(s).width; }
  function txt(s, x, y, color = '#ffffff', tam = 8, al = 'center', sombra = OSCURO) {
    s = String(s); const q = cuerpo(tam); g.font = `${q}px ${LETRA}`; g.textBaseline = 'middle'; g.textAlign = al; y += tam / 2 + .4; if (sombra === '#1b1035' || sombra === undefined) sombra = OSCURO;
    if (sombra) { g.lineJoin = 'round'; g.lineWidth = q * .26; g.strokeStyle = sombra; g.strokeText(s, x, y + q * .07); g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y);
  }
  function renglones(s, w, tam = 8) { const l = ['']; for (const p of s.split(' ')) { const u = l[l.length - 1], n = (u + ' ' + p).trim(); if (u && ancho(n, tam) > w) l.push(p); else l[l.length - 1] = n; } return l; }

  // ---------- Botones y carteles ----------
  function boton(texto, x, y, w, accion, principal) {
    const p = presion && zonaEn(presion.x, presion.y), hundido = presion && presion.x >= x - 4 && presion.x <= x + w + 4 && presion.y >= y - 4 && presion.y <= y + 26, d = hundido ? 2 : 0, col = principal ? '#ffb21e' : '#4aa8ee';
    redondo(g, x - 1.5, y - .5, w + 3, 27, 7); g.fillStyle = OSCURO; g.fill(); redondo(g, x, y + 3, w, 22, 6); g.fillStyle = oscuro(col, .42); g.fill(); redondo(g, x, y + d, w, 21, 6); g.fillStyle = caida(g, y + d, y + d + 21, claro(col, .42), col, oscuro(col, .1)); g.fill();
    redondo(g, x + 2.5, y + 1.8 + d, w - 5, 7.5, 4); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill(); let t2 = 8; g.font = `${cuerpo(8)}px ${LETRA}`; const m = g.measureText(texto).width, k = Math.min(1, (w - 8) / m); g.save(); g.translate(x + w / 2, y + 7 + d); g.scale(k, k); txt(texto, 0, 0, '#ffffff', t2, 'center'); g.restore();
    zonas.push({ x: x - 4, y: y - 4, w: w + 8, h: 32, accion, principal });
  }
  // Cinta de título, con las puntas dobladas por detrás
  function cinta(texto, cx, y, w, color, alto = 24) {
    const o = oscuro(color, .35); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * (w / 2 - 6), y + 6); g.lineTo(cx + s * (w / 2 + 13), y + 6); g.lineTo(cx + s * (w / 2 + 7), y + 6 + alto / 2); g.lineTo(cx + s * (w / 2 + 13), y + 5 + alto); g.lineTo(cx + s * (w / 2 - 6), y + 5 + alto); g.closePath(); llena(g, o, y, y + alto + 8, 1.2); }
    g.beginPath(); g.moveTo(cx - w / 2, y + 3); g.quadraticCurveTo(cx, y - 4, cx + w / 2, y + 3); g.lineTo(cx + w / 2, y + alto + 2); g.quadraticCurveTo(cx, y + alto - 5, cx - w / 2, y + alto + 2); g.closePath(); llena(g, color, y - 2, y + alto + 2, 1.4); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(cx - w / 2, y - 3, w, alto * .42); g.restore();
    const tam = 16, m = ancho(texto, tam), k = Math.min(1, (w - 14) / m); g.save(); g.translate(cx, y + alto / 2 - 8 * k - .5); g.scale(k, k); txt(texto, 0, 0, '#ffffff', tam); g.restore();
  }
  function panel(x, y, w, h, color = '#3f7fd0') { g.save(); g.shadowColor = 'rgba(20,8,40,.5)'; g.shadowBlur = 14 * detalle; g.shadowOffsetY = 4 * detalle; redondo(g, x - 3, y - 3, w + 6, h + 6, 13); g.fillStyle = OSCURO; g.fill(); g.restore(); redondo(g, x - 1.6, y - 1.6, w + 3.2, h + 3.2, 11.5); g.fillStyle = caida(g, y, y + h, claro(color, .4), color, oscuro(color, .25)); g.fill(); redondo(g, x + 3, y + 3, w - 6, h - 6, 8); g.fillStyle = OSCURO; g.fill(); redondo(g, x + 4, y + 4, w - 8, h - 8, 7); g.fillStyle = caida(g, y, y + h, '#fffaf0', '#f6e8cf'); g.fill(); }
  function cartel(titulo, texto, lineas, acciones, adorno) {
    const tumbado = W > H, an = Math.min(W - 24, tumbado ? 440 : 226), x = (W - an) / 2, filas = texto ? renglones(texto, an - 26) : [], alto = (adorno ? adorno.alto + 4 : 0) + 34 + filas.length * 12.5 + lineas.length * 13 + (tumbado ? 1 : acciones.length) * 31 + 12, y = Math.max(16, Math.min(H - alto - 8, Math.max(arriba + 62, Math.floor((H - alto) * .36))));
    g.fillStyle = 'rgba(24,10,48,.45)'; g.fillRect(0, 0, W, H); panel(x, y, an, alto); cinta(titulo, W / 2, y - 12, Math.min(an - 34, Math.max(120, ancho(titulo, 16) + 34)), '#e8413c', 26); let yy = y + 24; for (const l of filas) { txt(l, W / 2, yy, '#5a4468', 8, 'center', null); yy += 12.5; }
    if (adorno) { adorno.pinta(x, yy + 2, an); yy += adorno.alto + 4; } yy += 3; for (const [l, c] of lineas) { txt(l, W / 2, yy, c, 8, 'center', null); yy += 13; } yy += 4;
    if (tumbado) { const n = acciones.length, b = Math.min(140, (an - 16) / n - 8); acciones.forEach(([l, f], i) => boton(l, W / 2 + (i - (n - 1) / 2) * (b + 8) - b / 2, yy, b, f, i === 0)); return; } acciones.forEach(([l, f], i) => { boton(l, W / 2 - 76, yy, 152, f, i === 0); yy += 31; });
  }
  function medalla(x, y, r, si) {
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * .1, y - r * .2); g.lineTo(x + s * r * .95, y - r * 1.75); g.lineTo(x + s * r * .2, y - r * 1.75); g.lineTo(x - s * r * .5, y - r * .4); g.closePath(); llena(g, si ? (s > 0 ? '#e8413c' : '#3f7fd0') : '#a79bb8', y - r * 2, y, .9); }
    elipse(g, x, y, r, r); llena(g, si ? '#ffbe2e' : '#b8adc6', y - r, y + r, 1.2); elipse(g, x, y, r * .72, r * .72); g.fillStyle = si ? caida(g, y - r, y + r, '#e8930c', '#ffd766') : '#9c90ae'; g.fill(); estrella(g, x, y + .3, r * .55, si ? '#fff6cf' : '#cfc6da'); elipse(g, x - r * .4, y - r * .5, r * .28, r * .16, -.7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
  }
  function estrella(c, x, y, r, color, giro = 0) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = giro - 1.5708 + i * .62832, q = i % 2 ? r * .48 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = color; c.fill(); }
  const podio = (nombres, ganadas, reloj) => ({ alto: 58, pinta(x, y, an) { nombres.forEach((n, i) => { const cx = x + an * (i + .5) / 3, k = Math.max(0, Math.min(1, (reloj - 1.2 - i * .35) * 5)), si = ganadas[i] && k > 0, z = si ? 1 + (1 - k) * 1.6 + Math.sin(Math.min(1, k) * 3.14) * .1 : 1; g.save(); g.translate(cx, y + 21); g.scale(z, z); medalla(0, 0, 10, si); g.restore(); if (si && k >= 1 && reloj - 1.4 - i * .35 < .5) { const q = (reloj - 1.4 - i * .35) / .5; for (let j = 0; j < 7; j++) { const a = j * .9; g.globalAlpha = 1 - q; estrella(g, cx + Math.cos(a) * (10 + q * 18), y + 21 + Math.sin(a) * (10 + q * 18), 3, '#ffd23e', q * 4); } g.globalAlpha = 1; } n.split(' ').forEach((p, j) => txt(p, cx, y + 35 + j * 10, si ? '#4a3560' : '#a99cb8', 8, 'center', null)); }); } });
  // Mano con guante, para enseñar los gestos
  function dedito(x, y) { g.save(); g.translate(x + 5, y + 2); g.rotate(-.25); redondo(g, -6, 10, 15, 14, 5); llena(g, '#ffffff', 8, 24, 1.2); redondo(g, -3.4, -2, 7.4, 19, 3.7); llena(g, '#ffffff', -2, 17, 1.2); redondo(g, -2.3, 11, 5.4, 8, 2); g.fillStyle = '#f3eefc'; g.fill(); redondo(g, -7, 22, 17, 5.5, 2.5); llena(g, '#e8413c', 21, 28, 1.2); g.restore(); }
  function aviso(a, b) { const w = Math.min(W - 10, Math.max(ancho(a), ancho(b)) + 26), h = b ? 36 : 24, x = (W - w) / 2, y = arriba + 50; placa(g, x, y, w, h, 8, '#3f2c63', 1.4); txt(a, W / 2, y + 7, '#ffd23e'); if (b) txt(b, W / 2, y + 20); }
  function globo(b, x, y) { const l = renglones(b.texto, b.ancho || 104), w = Math.max(...l.map(s => ancho(s))) + 14, h = l.length * 11.5 + 9, bx = Math.max(4, Math.min(W - w - 4, x - w / 2)), by = y - h - 7; g.beginPath(); g.moveTo(x - 5, by + h - 2); g.lineTo(x, by + h + 6); g.lineTo(x + 5, by + h - 2); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = OSCURO; g.lineWidth = 2.2; g.stroke(); redondo(g, bx, by, w, h, 7); g.stroke(); g.fill(); g.beginPath(); g.moveTo(x - 4, by + h - 2); g.lineTo(x, by + h + 5); g.lineTo(x + 4, by + h - 2); g.fill(); l.forEach((s, i) => txt(s, bx + w / 2, by + 5 + i * 11.5, '#3f2c55', 8, 'center', null)); }
  // Tarjeta de la guía
  function guia(d, G, id, n, T, w, x, y, h, l, acciones) {
    panel(x, y, w, h, G.color); cinta(d.t, W / 2, y - 5, Math.min(w - 70, Math.max(90, ancho(d.t, 16) + 22)), G.color, 19); redondo(g, x + 10, y + 21, w - 20, 3.4, 1.7); g.fillStyle = '#d9c9ae'; g.fill(); redondo(g, x + 10, y + 21, Math.max(3.4, (w - 20) * Math.min(1, T / d.dur)), 3.4, 1.7); g.fillStyle = '#ffb21e'; g.fill();
    l.forEach((r, i) => txt(r, W / 2, y + 28 + i * 11.5, '#4a3560', 8, 'center', null)); const by = y + h - 32; boton('Volver', x + 9, by, 52, acciones.volver); boton('Jugar', x + w - 61, by, 52, acciones.jugar, true);
    for (const s of [-1, 1]) { const px = W / 2 + s * 25; g.beginPath(); g.moveTo(px + s * 5, by + 12); g.lineTo(px - s * 4, by + 5); g.lineTo(px - s * 4, by + 19); g.closePath(); llena(g, '#ffb21e', by + 4, by + 20, 1.2); zonas.push({ x: px - 13, y: by - 6, w: 26, h: 34, accion: () => acciones.pasa(s) }); } txt(`${n + 1}/${G.demos.length}`, W / 2, by + 8, '#6d5a86', 8, 'center', null);
  }
  // Espera mientras se carga el 3D
  function espera() { g.fillStyle = caida(g, 0, H, '#5bb4f5', '#bfe6ff', '#ffffff'); g.fillRect(0, 0, W, H); const x = W / 2, y = H * .42; g.save(); g.translate(x, y); g.rotate(t * 1.5 + performance.now() / 700); g.lineCap = 'round'; for (const [w, c] of [[7, OSCURO], [4, '#ffffff']]) { g.lineWidth = w; g.strokeStyle = c; for (let i = 0; i < 6; i++) { g.rotate(1.0472); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.moveTo(-6, -20); g.lineTo(0, -13); g.lineTo(6, -20); g.stroke(); } } g.restore(); txt('Preparando la nieve…', x, y + 42, '#ffffff', 10); }
  // Barra redondeada con brillo, punto difuminado y flecha gorda (dir: 1 abajo, -1 arriba)
  function barra(x, y, w, h, k, c, fondo = '#584a80') { redondo(g, x - 1.4, y - 1.4, w + 2.8, h + 2.8, h / 2 + 1.4); g.fillStyle = OSCURO; g.fill(); redondo(g, x, y, w, h, h / 2); g.fillStyle = fondo; g.fill(); if (k > .01) { g.save(); redondo(g, x, y, w, h, h / 2); g.clip(); g.fillStyle = caida(g, y, y + h, claro(c, .45), c); g.fillRect(x, y, w * Math.min(1, k), h); g.restore(); } }
  function nube(x, y, r, a, c) { if (r <= 0) return; g.globalAlpha = Math.max(0, Math.min(1, a)); elipse(g, x, y, r, r); g.fillStyle = c; g.fill(); g.globalAlpha = 1; }
  function flecha(x, y, dir, c = '#ffd23e') { g.beginPath(); g.moveTo(x - 7, y - dir * 3); g.lineTo(x, y + dir * 4); g.lineTo(x + 7, y - dir * 3); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = OSCURO; g.stroke(); g.lineWidth = 3; g.strokeStyle = c; g.stroke(); }
  const olvida = r => { for (const k of [...guardados.keys()]) if (r.test(k)) guardados.delete(k); };
  return { olvida, espera, barra, nube, flecha, OSCURO, mezcla, claro, oscuro, redondo, elipse, caida, llena, placa, lamina, pon, ancho, txt, renglones, boton, cinta, panel, cartel, medalla, estrella, podio, dedito, aviso, globo, guia, get detalle() { return detalle; }, set detalle(k) { if (k !== detalle) { detalle = k; guardados.clear(); } } };
})();
