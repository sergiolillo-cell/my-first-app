// Música synthwave original, generada en directo con Web Audio (no hay archivos de sonido).
const Musica = (() => {
  let ctx, salida, eco, reloj, sig = 0, paso = 0, modo = 'menu', silencio = false, ruido;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // Mi menor: 8 compases
  const BAJO = [40, 36, 43, 38, 40, 36, 45, 47];
  const ACORDE = [[52, 55, 59, 66], [52, 55, 60, 64], [50, 55, 59, 62], [50, 54, 57, 64], [52, 55, 59, 66], [52, 55, 60, 64], [52, 57, 60, 64], [51, 54, 59, 66]];
  const _ = 0;
  const MELODIA = [
    [71, _, _, 74, _, _, 76, _, _, _, 78, _, 76, _, 74, _], [76, _, _, 72, _, _, 67, _, _, _, _, _, 71, _, 72, _],
    [74, _, _, 71, _, _, 67, _, _, _, 69, _, 71, _, 74, _], [69, _, _, _, _, _, 66, _, 69, _, 74, _, 73, _, 69, _],
    [71, _, _, 74, _, _, 79, _, _, _, 78, _, 76, _, 74, _], [76, _, _, 79, _, _, 76, _, _, _, 72, _, 74, _, 76, _],
    [81, _, _, 79, _, _, 76, _, _, _, 72, _, 76, _, 79, _], [78, _, _, _, 75, _, _, _, 71, _, _, _, 75, _, 78, _]
  ];

  function voz(tipo, f, t, dur, vol, corte, destino = salida, desafina = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter();
    o.type = tipo; o.frequency.value = f; o.detune.value = desafina; l.type = 'lowpass'; l.Q.value = 3;
    l.frequency.setValueAtTime(corte, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, corte * .35), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(l).connect(g).connect(destino); o.start(t); o.stop(t + dur + .02);
    return o;
  }
  function golpeRuido(t, dur, vol, tipo, f) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter();
    s.buffer = ruido; l.type = tipo; l.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(l).connect(g).connect(salida); s.start(t, Math.random() * .3); s.stop(t + dur);
  }
  function bombo(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
    g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .24);
    o.connect(g).connect(salida); o.start(t); o.stop(t + .25);
  }
  // Tema del hotel: nocturno y de puntillas. Va en octavas medias para que se oiga en el altavoz de un móvil.
  function tocaHotel(n, t, d) {
    const compas = (n >> 4) % 8, s = n % 16, ac = ACORDE[compas], tenso = modo !== 'hotel', b = BAJO[compas] + 12;
    if (s === 0) for (const m of ac) voz('sawtooth', hz(m), t, d * 16, .026, 1500, salida, m % 2 ? 6 : -6);
    if (s % 8 === 0 || s === 6 || s === 11) voz('square', hz(b), t, d * 2, .1, 1100);
    if (s % 4 === 2) voz('square', hz(ac[(s >> 2) % 4] + 12), t, d * 1.2, .055, 2600, eco);
    if (compas % 2 && (s === 3 || s === 5 || s === 12)) voz('square', hz(ac[s % 4] + 24), t, d * 1.2, .03, 3200, eco);
    if (s % 4 === 0) golpeRuido(t, .04, .06, 'highpass', 6000);
    if (tenso) { if (s % 4 === 0) bombo(t); if (s % 2) voz('sawtooth', hz(b + 12), t, d, .07, 1800); if (s === 4 || s === 12) golpeRuido(t, .15, .16, 'bandpass', 1900); }
    if (modo === 'hoteljefe') { if (s % 2 === 0) voz('sawtooth', hz(b + (s % 8 === 6 ? 1 : 0)), t, d * 1.6, .12, 1300); if (MELODIA[compas][s]) voz('square', hz(MELODIA[compas][s] - 12), t, d * 3, .06, 2600, eco); }
  }
  // Tema de la pista: cadencia andaluza a toda velocidad, con aire de los setenta
  const E_BAJO = [45, 43, 41, 40, 45, 43, 41, 40], E_AC = [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]];
  const E_MEL = [
    [76, _, _, 74, 72, _, 71, _, 72, _, _, _, 69, _, _, _], [74, _, _, 72, 71, _, 69, _, 71, _, _, _, 67, _, _, _], [72, _, _, 71, 69, _, 67, _, 69, _, 72, _, 77, _, _, _], [76, _, _, _, 77, _, 76, _, 74, _, 72, _, 71, _, 68, _],
    [81, _, _, _, 79, _, 76, _, _, _, 77, _, 76, _, _, _], [79, _, _, _, 77, _, 74, _, _, _, 76, _, 74, _, _, _], [77, _, _, 76, 74, _, 72, _, 74, _, 76, _, 77, _, 81, _], [80, _, _, _, 83, _, 80, _, 76, _, _, _, _, _, _, _]
  ];
  function tocaEsqui(n, t, d) {
    const compas = (n >> 4) % 8, s = n % 16, vuelta = (n >> 7) % 3, ac = E_AC[compas % 4], b = E_BAJO[compas];
    if (s % 2 === 0) voz('sawtooth', hz(b + (s % 4 === 2 ? 12 : 0)), t, d * 1.5, .15, 1400);
    if (s % 4 === 2) for (const m of ac) voz('square', hz(m + 12), t, d * 1.1, .026, 2600);          // rasgueo a contratiempo
    if (s % 4 === 0) bombo(t); if (s === 4 || s === 12) { golpeRuido(t, .16, .24, 'bandpass', 2000); voz('triangle', 210, t, .1, .18, 3000); }
    if (s % 2 === 1 || modo !== 'esqui') golpeRuido(t, .03, .06, 'highpass', 8000); if (compas % 4 === 3 && s > 11) golpeRuido(t, .08, .2, 'bandpass', 1500 + s * 60);
    const m = E_MEL[compas][s]; if (vuelta === 2) { if (s % 3 === 0) voz('square', hz(ac[(s / 3) % 3] + 24), t, d * 1.4, .035, 3200, eco); } else if (m) { voz('sawtooth', hz(m), t, d * 3, .075, 4200, eco, -5); voz('square', hz(m), t, d * 3, .045, 3400, eco, 6); }
  }
  // Tema de la misión final: rock de sintetizador en re menor, con galope en el bajo
  const F_BAJO = [38, 38, 46, 48, 38, 41, 43, 45], F_AC = [[62, 65, 69], [62, 65, 69], [58, 62, 65], [60, 64, 67], [62, 65, 69], [60, 65, 69], [62, 67, 70], [61, 64, 69]];
  const F_MEL = [
    [74, _, _, _, _, _, 77, _, 76, _, 74, _, _, _, 69, _], [_, _, _, _, 72, _, 74, _, _, _, _, _, _, _, _, _], [70, _, _, _, _, _, 74, _, 77, _, _, _, 74, _, 70, _], [72, _, _, _, 76, _, _, _, 79, _, _, _, 76, _, 72, _],
    [81, _, _, _, _, _, 79, _, 77, _, 76, _, 77, _, 74, _], [77, _, _, _, 72, _, _, _, 69, _, 72, _, 77, _, _, _], [79, _, _, _, _, _, 82, _, 81, _, 79, _, 77, _, 74, _], [73, _, _, _, 76, _, _, _, 81, _, _, _, _, _, _, _]
  ];
  function tocaBulos(n, t, d) {
    const compas = (n >> 4) % 8, s = n % 16, vuelta = (n >> 7) % 3, jefe = modo === 'bulosjefe', ac = F_AC[compas], b = F_BAJO[compas] + 12 - (jefe && s > 13 ? 1 : 0);
    if (s % 4 !== 1) voz('sawtooth', hz(b), t, d * 1.1, .15, 1300); if (jefe && s % 4 === 0) voz('square', hz(b + 12), t, d * 2, .06, 1700);
    if (s === 0 || s === 6 || (jefe && s === 11)) for (const m of ac) { voz('sawtooth', hz(m), t, d * 5, .036, 2400, salida, -6); voz('sawtooth', hz(m), t, d * 5, .036, 2400, salida, 6); }
    if (s % 8 === 0 || s === 10) bombo(t); if (s === 4 || s === 12) { golpeRuido(t, .2, .28, 'bandpass', 1800); voz('triangle', 200, t, .12, .2, 3000); } if (s % 2 === 0 || jefe) golpeRuido(t, .03, .055, 'highpass', 8500);
    const m = F_MEL[compas][s]; if (vuelta === 2) { if (s % 2 === 0) voz('square', hz(ac[(s / 2) % 3] + 12 + (s % 8 > 3 ? 12 : 0)), t, d * 1.3, .035, 3000, eco); } else if (m) { voz('sawtooth', hz(m), t, d * 5, .075, 4000, eco, -6); voz('square', hz(m), t, d * 5, .04, 3200, eco, 6); }
  }
  // Tema de la guerra de bolas: marcha juguetona en sol mayor
  const G_BAJO = [43, 43, 48, 50, 43, 40, 48, 50], G_AC = [[59, 62, 67], [59, 62, 67], [60, 64, 67], [57, 62, 66], [59, 62, 67], [59, 64, 67], [60, 64, 67], [57, 60, 66]];
  const G_MEL = [
    [74, _, 71, _, 74, _, 79, _, _, _, 78, _, 76, _, 74, _], [71, _, _, _, 74, _, _, _, 67, _, _, _, _, _, 69, 71], [72, _, 72, _, 76, _, 79, _, _, _, 76, _, 72, _, 76, _], [74, _, _, _, 69, _, _, _, 66, _, 69, _, 74, _, _, _],
    [79, _, 74, _, 79, _, 83, _, _, _, 81, _, 79, _, 78, _], [76, _, _, _, 79, _, _, _, 71, _, _, _, _, _, 74, 76], [79, _, 76, _, 72, _, 76, _, 79, _, 84, _, 83, _, 81, _], [78, _, _, 74, _, _, 69, _, 72, _, 74, _, 78, _, _, _]
  ];
  function tocaBolas(n, t, d) {
    const compas = (n >> 4) % 8, s = n % 16, vuelta = (n >> 7) % 3, prisa = modo === 'bolasprisa', ac = G_AC[compas], b = G_BAJO[compas] + 12;
    if (s % 4 === 0) voz('sawtooth', hz(b - (s % 8 ? 5 : 0)), t, d * 1.8, .15, 1300); if (prisa && s % 4 === 2) voz('sawtooth', hz(b + 12), t, d, .08, 1700);
    if (s % 4 === 2) for (const m of ac) voz('square', hz(m + 12), t, d * 1.1, .026, 2600); if (s % 8 === 0) bombo(t); if (s % 8 === 4 || (compas % 4 === 3 && s > 11)) golpeRuido(t, .1, .2, 'bandpass', 2100); if (s % 2 === 0 || prisa) golpeRuido(t, .025, .05, 'highpass', 8500);
    const m = G_MEL[compas][s]; if (vuelta === 2) { if (s % 2 === 0) voz('triangle', hz(ac[(s / 2) % 3] + 24), t, d * 1.4, .07, 4000, eco); } else if (m) { voz('square', hz(m), t, d * 2.4, .06, 3600, eco, -5); voz('sawtooth', hz(m), t, d * 2.4, .05, 4200, eco, 5); }
  }
  // ---------- Estilo dibujo: marcha de aventura en re mayor, con metales, caja, timbales, coro y campanitas. Melodía propia ----------
  const metal = (m, t, dur, vol, destino = salida) => {
    const g = ctx.createGain(), l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = .8; l.frequency.setValueAtTime(700, t); l.frequency.linearRampToValueAtTime(3600, t + .05); l.frequency.linearRampToValueAtTime(2000, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .035); g.gain.linearRampToValueAtTime(vol * .7, t + dur * .7); g.gain.linearRampToValueAtTime(.0001, t + dur); l.connect(g).connect(destino);
    for (const c of [-7, 0, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(l); o.start(t); o.stop(t + dur + .02); }
  };
  const caja = (t, vol) => { golpeRuido(t, .11, vol, 'bandpass', 2300); golpeRuido(t, .06, vol * .7, 'highpass', 5200); voz('triangle', 230, t, .06, vol * .6, 3000); };
  const timbal = (m, t, vol) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(m) * 1.25, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .05); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g).connect(salida); o.start(t); o.stop(t + .44); golpeRuido(t, .05, vol * .5, 'bandpass', 900); };
  const coro = (m, t, dur, vol) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .12); g.gain.linearRampToValueAtTime(.0001, t + dur); g.connect(eco); for (const [f, q] of [[720, 1], [1150, .7], [2700, .22]]) { const b = ctx.createBiquadFilter(), a = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; a.gain.value = q; b.connect(a).connect(g); for (const c of [-11, 9]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c; o.connect(b); o.start(t); o.stop(t + dur + .02); } } };
  const campanita = (m, t, vol, dur = .5) => { for (const [k, v] of [[1, 1], [2.76, .35], [5.4, .12]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(m) * k; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur / Math.sqrt(k)); o.connect(g).connect(eco); o.start(t); o.stop(t + dur); } };
  const M_BAJO = [50, 43, 50, 45, 47, 43, 52, 45, 46, 48, 50, 50, 43, 46, 48, 45], M_AC = [[62, 66, 69], [62, 67, 71], [62, 66, 69], [61, 64, 69], [62, 66, 71], [62, 67, 71], [59, 64, 67], [61, 64, 69], [62, 65, 70], [60, 64, 67], [62, 66, 69], [62, 66, 69], [62, 67, 71], [62, 65, 70], [60, 64, 67], [61, 64, 69]];
  const M_MEL = [
    [74, _, _, 74, 78, _, 81, _, _, _, _, _, 79, _, 78, _], [79, _, _, _, 74, _, _, _, 71, _, _, _, 74, _, 76, _], [78, _, _, 76, 74, _, _, _, 69, _, _, _, 74, _, _, _], [76, _, _, _, _, _, 73, _, 76, _, _, _, _, _, _, _],
    [78, _, _, 78, 83, _, _, _, 81, _, _, _, 78, _, _, _], [79, _, _, 78, 76, _, 74, _, 71, _, _, _, _, _, 74, _], [76, _, _, _, 79, _, _, _, 78, _, 76, _, 74, _, 73, _], [76, _, _, _, 73, _, _, _, 69, _, _, _, _, _, _, _],
    [77, _, _, _, _, _, 74, _, 70, _, _, _, 74, _, 77, _], [76, _, _, _, _, _, 79, _, _, _, _, _, 76, _, _, _], [81, _, _, _, _, _, 78, _, 74, _, _, _, 78, _, 81, _], [81, _, _, _, _, _, _, _, _, _, _, _, 74, _, 76, _],
    [79, _, _, _, 83, _, _, _, 86, _, _, _, 83, _, _, _], [82, _, _, _, 81, _, _, _, 77, _, _, _, 74, _, _, _], [84, _, _, 82, 79, _, _, _, 76, _, _, _, 79, _, _, _], [85, _, _, _, 81, _, _, _, 76, _, 78, _, 79, _, _, _]
  ];
  function tocaMarcha(n, t, d) {
    const compas = (n >> 4) % 16, s = n % 16, calma = modo === 'marcha' || modo === 'menu', prisa = modo === 'bolasprisa', vuelta = (n >> 8) % 2, ac = M_AC[compas], b = M_BAJO[compas], m = M_MEL[compas][s], alto = compas > 7;
    if (s % 8 === 0 || (s === 6 && !calma)) voz('sawtooth', hz(b), t, d * 3, calma ? .09 : .15, 1100); if (!calma && s % 4 === 2) voz('sawtooth', hz(b + 12), t, d * 1.2, .08, 1600);
    if (calma) { if (s % 2 === 0) voz('triangle', hz(ac[(s / 2) % 3] + 12), t, d * 1.8, .06, 3200, eco); if (m) campanita(m + 12, t, .075, .7); if (s === 0 && alto) for (const a of ac) coro(a, t, d * 15, .05); if (s % 8 === 4) golpeRuido(t, .05, .05, 'highpass', 6500); return; }
    if (s === 0 || s === 10 || (prisa && s === 6)) timbal(b, t, .34); if (s === 4 || s === 12) caja(t, .3); else if (s % 2 === 0 || prisa) caja(t, .055 + (compas % 4 === 3 && s > 8 ? .02 * (s - 7) : 0)); if (compas % 4 === 3 && s > 11) caja(t + d / 2, .1);
    if (s === 0 || s === 3 || s === 6 || (alto && s === 12)) for (const a of ac) metal(a, t, d * 1.6, .03);
    if (alto && s === 0) for (const a of ac) coro(a + (vuelta ? 12 : 0), t, d * 15.5, .085);
    if (m) { let k = 1; while (s + k < 16 && !M_MEL[compas][s + k]) k++; metal(m, t, d * Math.min(k, 6) * .95, .07, eco); if (vuelta || prisa) campanita(m + 12, t, .05); }
  }
  // ---------- Estilo 3D: una canción propia para cada misión, con los instrumentos de la marcha y su propio carácter ----------
  const L = s => s.trim().split(/\s+/).map(x => +x || 0), junta = (...c) => c.map(L);
  const pizz = (m, t, vol) => { voz('triangle', hz(m), t, .22, vol, 2600); voz('square', hz(m + 12), t, .09, vol * .3, 2200); golpeRuido(t, .012, vol * .5, 'bandpass', 2400); };          // cuerda pellizcada
  const cana = (m, t, dur, vol, oscuro = 1500) => { const o = voz('square', hz(m), t, dur, vol, oscuro, eco), v = ctx.createOscillator(), k = ctx.createGain(); v.frequency.value = 5.4; k.gain.value = 9; v.connect(k).connect(o.detune); v.start(t + .08); v.stop(t + dur); };   // clarinete
  const flauta = (m, t, dur, vol) => { voz('sine', hz(m), t, dur, vol, 6000, eco); voz('triangle', hz(m), t, dur * .9, vol * .5, 5000, eco); golpeRuido(t, .04, vol * .22, 'bandpass', 3400); };
  const cuerda = (m, t, dur, vol) => { voz('sawtooth', hz(m), t, dur, vol, 2300, salida, -8); voz('sawtooth', hz(m), t, dur, vol, 2300, salida, 8); };
  const casta = (t, vol) => { golpeRuido(t, .02, vol, 'bandpass', 3100); barridoSeco(1900, t, vol * .5); }, barridoSeco = (f, t, vol) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + .03); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.001, t + .035); o.connect(a).connect(salida); o.start(t); o.stop(t + .04); };
  const largo = (l, s, tope) => { let k = 1; while (s + k < 16 && !l[s + k]) k++; return Math.min(k, tope); };
  // El bus: carrera con xilófono y metales, en la mayor
  const P_BAJO = [45, 45, 50, 52, 45, 42, 47, 52], P_AC = [[61, 64, 69], [61, 64, 69], [62, 66, 69], [59, 64, 68], [61, 64, 69], [61, 66, 69], [62, 66, 71], [59, 64, 68]], P_MEL = junta(
    '76 0 76 78 76 0 73 0 69 0 73 0 76 0 0 0', '81 0 80 0 78 0 76 0 73 0 0 0 76 0 0 0', '78 0 78 81 78 0 74 0 69 0 74 0 78 0 0 0', '80 0 78 0 76 0 74 0 71 0 0 0 76 0 0 0',
    '76 0 76 78 76 0 73 0 69 0 73 0 81 0 0 0', '85 0 83 0 81 0 78 0 73 0 0 0 78 0 80 0', '83 0 0 81 78 0 74 0 71 0 74 0 78 0 81 0', '80 0 0 0 76 0 80 0 83 0 0 0 76 0 78 0');
  function cancionBus(n, t, d) {
    const c = (n >> 4) % 8, s = n % 16, v = (n >> 7) % 3, prisa = modo === 'prisa', ac = P_AC[c], b = P_BAJO[c] + 12, m = P_MEL[c][s];
    if (s % 4 === 0) pizz(b - (s % 8 ? 5 : 0), t, .2); if (s % 4 === 2) { for (const a of ac) pizz(a, t, .06); if (prisa) for (const a of ac) metal(a, t, d * 1.1, .022); } if (s % 2 === 0 || prisa) caja(t, s % 8 === 4 ? .17 : .045); if (s % 4 === 3) golpeRuido(t, .03, .04, 'highpass', 7000); if (prisa && s % 8 === 0) timbal(b - 12, t, .3);
    if (m) { if (v !== 1) { campanita(m, t, .13, .32); campanita(m + 12, t, .05, .25); toc(hz(m), t, .1, .06); } if (v === 1 || prisa) metal(m - (v === 1 ? 0 : 12), t, d * largo(P_MEL[c], s, 5) * .85, .055, eco); if (v === 2) flauta(m + 12, t, d * 1.7, .045); }
    if (c % 4 === 3 && s > 11) toc(700 + s * 60, t, .16, .06);
  }
  // El hotel: de puntillas, con pizzicato, clarinete y celesta, en mi menor. El monstruo trae timbales, metales graves y coro
  const N_BAJO = [40, 40, 45, 40, 36, 45, 47, 47], N_AC = [[59, 64, 67], [59, 64, 67], [60, 64, 69], [59, 64, 67], [60, 64, 67], [60, 64, 69], [59, 63, 66], [57, 63, 66]], N_MEL = junta(
    '64 0 0 67 0 0 71 0 0 0 70 0 71 0 0 0', '67 0 0 66 0 0 67 0 64 0 0 0 0 0 0 0', '69 0 0 72 0 0 76 0 0 0 75 0 76 0 0 0', '71 0 0 70 0 0 71 0 67 0 0 0 0 0 71 0',
    '72 0 0 76 0 0 79 0 0 0 78 0 76 0 0 0', '76 0 0 75 0 0 76 0 72 0 69 0 0 0 0 0', '71 0 75 0 78 0 0 0 77 0 78 0 75 0 0 0', '71 0 0 0 0 0 0 0 71 72 71 70 71 0 0 0');
  function cancionHotel(n, t, d) {
    const c = (n >> 4) % 8, s = n % 16, v = (n >> 7) % 2, tenso = modo === 'hotelprisa', jefe = modo === 'hoteljefe', ac = N_AC[c], b = N_BAJO[c] + 12, m = N_MEL[c][s];
    if (jefe) { if (s === 0 || s === 6 || s === 8 || s === 14) timbal(b - 12, t, .38); if (s % 4 === 0) for (const a of [b, b + 7]) metal(a, t, d * 2.6, .06); if (s % 2) caja(t, s % 8 === 7 ? .16 : .05); if (s === 4 || s === 12) caja(t, .26); if (s === 0) for (const a of ac) coro(a + (v ? 12 : 0), t, d * 15, .085); if (m) { metal(m, t, d * largo(N_MEL[c], s, 5), .06, eco); campanita(m + 12, t, .05); } return; }
    if (s === 0 || s === 8) pizz(b - (s ? 5 : 0), t, .22); if (s === 4 || s === 12) for (const a of ac) pizz(a, t, .055); if (s === 14 && c % 2) pizz(b + 11, t, .13); if (s === 15 && c % 2) pizz(b + 10, t, .1);
    if (m) { if (v) campanita(m + 12, t, .1, .6); else cana(m, t, d * largo(N_MEL[c], s, 6) * .9, .06, tenso ? 2300 : 1500); } if (c % 2 && (s === 3 || s === 6 || s === 9)) campanita(ac[s / 3 - 1] + 24, t, .05, .5); if (s % 8 === 4) golpeRuido(t, .05, .045, 'highpass', 6500);
    if (tenso) { if (s % 2 === 0) pizz(b + (s % 4 ? 12 : 0), t, .09); caja(t, s % 8 === 4 ? .15 : .025); if (s === 0) timbal(b - 12, t, .24); }
  }
  // La pista: polca de montaña con flauta y cencerros, en fa mayor. El camarero trae su pasodoble, con castañuelas
  const K_BAJO = [41, 36, 41, 41, 46, 41, 36, 41], K_AC = [[60, 65, 69], [58, 64, 67], [60, 65, 69], [60, 65, 69], [58, 62, 65], [60, 65, 69], [58, 64, 67], [60, 65, 69]], K_MEL = junta(
    '72 0 77 0 81 0 84 0 0 0 81 0 77 0 0 0', '79 0 76 0 72 0 76 0 79 0 0 0 82 0 79 0', '81 0 77 0 72 0 77 0 81 0 0 0 84 0 81 0', '77 0 0 0 84 0 77 0 84 0 0 0 0 0 0 0',
    '86 0 82 0 77 0 82 0 86 0 0 0 82 0 86 0', '84 0 81 0 77 0 81 0 84 0 0 0 81 0 0 0', '82 0 79 0 76 0 72 0 76 0 79 0 82 0 84 0', '81 0 0 0 77 0 0 0 77 0 84 0 89 0 0 0');
  const O_BAJO = [45, 43, 41, 40], O_AC = [[60, 64, 69], [59, 62, 67], [57, 60, 65], [56, 59, 64]], O_MEL = junta(
    '76 0 0 77 76 0 74 0 72 0 0 0 71 0 72 0', '74 0 0 76 74 0 72 0 71 0 0 0 69 0 71 0', '72 0 0 74 72 0 71 0 69 0 0 0 77 0 0 0', '76 0 77 0 76 0 74 0 76 0 0 0 0 0 80 0',
    '81 0 0 83 81 0 79 0 76 0 0 0 81 0 0 0', '79 0 0 81 79 0 77 0 74 0 0 0 79 0 0 0', '77 0 0 79 77 0 76 0 74 0 72 0 74 0 76 0', '76 0 0 0 80 0 83 0 80 0 77 0 76 0 0 0');
  function cancionEsqui(n, t, d) {
    const c = (n >> 4) % 8, s = n % 16, v = (n >> 7) % 2, prisa = modo === 'esquiprisa';
    if (modo === 'esquijefe') { const ac = O_AC[c % 4], b = O_BAJO[c % 4] + 12, m = O_MEL[c][s]; if (s % 8 === 0) { pizz(b, t, .24); timbal(b - 12, t, .3); } if (s % 8 === 4) pizz(b - 5, t, .2); if (s % 4 === 2) for (const a of ac) metal(a, t, d * .9, .024); caja(t, s % 4 === 0 ? .15 : .04); if (s % 4 === 0 || s % 4 === 2 || s % 4 === 3) casta(t, .2); if (c % 4 === 3 && s > 7) casta(t + d / 2, .15); if (m) metal(m, t, d * largo(O_MEL[c], s, 6) * .95, .075, eco); if (m && v) campanita(m + 12, t, .05); return; }
    const ac = K_AC[c], b = K_BAJO[c] + 12, m = K_MEL[c][s]; if (s % 8 === 0) pizz(b, t, .24); if (s % 8 === 4) pizz(b - 5, t, .2); if (s % 4 === 2) for (const a of ac) voz('square', hz(a), t, d * 1.3, .036, 1900); if (s % 4 === 2 || prisa) caja(t, s % 4 === 2 ? .1 : .035); if (s === 0 || (s === 8 && c % 2)) { barridoSeco(1180, t, .1); campanita(86, t, .03, .25); }
    if (m) { const k = d * largo(K_MEL[c], s, 4) * .95; if (v) { metal(m - 12, t, k, .05, eco); flauta(m, t, k, .05); } else flauta(m, t, k, .11); if (prisa) campanita(m, t, .05, .3); } if (prisa && s % 2 === 0) cuerda(ac[(s / 2) % 3], t, d * 1.2, .03);
  }
  // Los bulos: aventura épica con cuerdas, timbales, coro y metales, en re menor
  const R_BAJO = [38, 46, 41, 36, 38, 46, 43, 45], R_AC = [[62, 65, 69], [62, 65, 70], [60, 65, 69], [60, 64, 67], [62, 65, 69], [62, 65, 70], [62, 67, 70], [61, 64, 69]], R_MEL = junta(
    '74 0 0 0 0 0 69 0 74 0 76 0 77 0 0 0', '77 0 0 0 74 0 0 0 70 0 0 0 74 0 77 0', '81 0 0 0 0 0 79 0 77 0 0 0 72 0 77 0', '76 0 0 0 79 0 0 0 72 0 0 0 76 0 0 0',
    '77 0 0 0 0 0 76 0 74 0 77 0 81 0 0 0', '82 0 0 0 81 0 0 0 77 0 0 0 74 0 0 0', '79 0 0 0 82 0 0 0 81 0 79 0 77 0 79 0', '81 0 0 0 76 0 0 0 73 0 0 0 76 0 81 0');
  function cancionBulos(n, t, d) {
    const c = (n >> 4) % 8, s = n % 16, v = (n >> 7) % 3, jefe = modo === 'bulosjefe', ac = R_AC[c], b = R_BAJO[c], m = R_MEL[c][s];
    if (s % 4 !== 1) cuerda(s % 4 === 0 ? b + 12 : ac[s % 3], t, d * 1.05, .05); if (s === 0 || s === 6 || s === 10 || (jefe && s % 4 === 3)) timbal(b, t, .32); caja(t, s === 4 || s === 12 ? .24 : jefe ? .05 : s % 2 ? .022 : .045); if (c % 4 === 3 && s > 11) { caja(t, .14); caja(t + d / 2, .1); }
    if (s === 0 && (v || jefe)) for (const a of ac) coro(a + (v === 2 ? 12 : 0), t, d * 15.5, .08); if (jefe && (s === 0 || s === 3 || s === 6 || s === 11)) for (const a of ac) metal(a, t, d * 1.3, .03);
    if (m) { if (v === 1 && !jefe) { flauta(m, t, d * largo(R_MEL[c], s, 6) * .95, .08); campanita(m + 12, t, .045); } else metal(m, t, d * largo(R_MEL[c], s, 7) * .96, .08, eco); }
  }
  const NUEVAS = { juego: [128, cancionBus], prisa: [146, cancionBus], hotel: [100, cancionHotel], hotelprisa: [118, cancionHotel], hoteljefe: [132, cancionHotel], esqui: [122, cancionEsqui], esquiprisa: [140, cancionEsqui], esquijefe: [126, cancionEsqui], bulos: [126, cancionBulos], bulosjefe: [146, cancionBulos] };
  function toca(n, t, d) {
    if (bonito() && NUEVAS[modo]) return NUEVAS[modo][1](n, t, d); if (modo === 'marcha' || (modo === 'menu' && bonito()) || (modo.startsWith('bolas') && bonito())) return tocaMarcha(n, t, d);
    if (modo.startsWith('bolas')) return tocaBolas(n, t, d);
    if (modo.startsWith('bulos')) return tocaBulos(n, t, d);
    if (modo.startsWith('esqui')) return tocaEsqui(n, t, d);
    if (modo.startsWith('hotel')) return tocaHotel(n, t, d);
    const compas = (n >> 4) % 8, s = n % 16, vuelta = (n >> 7) % 4, menu = modo === 'menu', ac = ACORDE[compas];
    if (s === 0) for (const m of ac) { voz('sawtooth', hz(m), t, d * 17, .028, 1500, salida, -7); voz('sawtooth', hz(m), t, d * 17, .028, 1500, salida, 7); }
    if (menu) { if (s % 2 === 0) voz('square', hz(ac[(s / 2) % 4] + 12), t, d * 2, .035, 1800, eco); return; }
    if (s % 2 === 0 || s % 8 === 7) voz('sawtooth', hz(BAJO[compas] + (s % 4 === 2 ? 12 : 0) - 12 + 12), t, d * 1.6, .19, 900);
    if (s % 4 === 0) bombo(t);
    if (s === 4 || s === 12) { golpeRuido(t, .2, .26, 'bandpass', 1900); voz('triangle', 190, t, .12, .2, 3000); }
    if (s % 4 === 2 || modo === 'prisa') golpeRuido(t, .04, .07, 'highpass', 8000);
    if (vuelta === 0) { if (s % 2 === 1) voz('square', hz(ac[((s - 1) / 2) % 4] + 12), t, d * 1.5, .025, 2200, eco); }
    else if (MELODIA[compas][s]) { const f = hz(MELODIA[compas][s]); voz('sawtooth', f, t, d * 4, .075, 3800, eco, -5); voz('square', f, t, d * 4, .045, 3000, eco, 6); }
  }
  function cola() {
    if (!ctx || ctx.state !== 'running') return;
    if (!visto || visto.c !== ctx.currentTime) visto = { c: ctx.currentTime, r: performance.now() };
    if (sig < ctx.currentTime - .3) sig = ctx.currentTime + .05;
    while (sig < ctx.currentTime + .15) { const d = 60 / ((bonito() && NUEVAS[modo] ? NUEVAS[modo][0] : 0) || { prisa: 132, menu: 96, hotel: 92, hotelprisa: 112, hoteljefe: 126, esqui: 126, esquiprisa: 142, esquijefe: 152, bulos: 124, bulosjefe: 146, bolas: 112, bolasprisa: 134, marcha: 92 }[modo] || 116) / 4; toca(paso++, sig, d); sig += d; }
  }
  const ya = () => ctx.currentTime;
  const listo = f => (...a) => { if (ctx && ctx.state === 'running') f(...a); };
  const barrido = (tipo, f1, f2, dur, vol, espera = 0) => {
    if (tipo === 'square' && bonito()) { tipo = 'triangle'; vol *= 1.5; toc(Math.max(420, f1), ya() + espera, vol * .7, Math.min(.12, dur)); }   // en 3D, los pitidos suenan a madera y campana
    const t = ya() + espera, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo;
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(salida); o.start(t); o.stop(t + dur);
  };
  // Cada sonido de la guerra de bolas tiene dos versiones: la del estilo pixel y la del estilo dibujo (madera, nieve, monedas y metales)
  const dos = (pixel, dibujo) => listo((...a) => bonito() ? dibujo(...a) : pixel(...a));
  const toc = (f, t, vol, dur = .09) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .02); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(salida); o.start(t); o.stop(t + dur); golpeRuido(t, .02, vol * .7, 'bandpass', f * 2.6); };   // golpe en madera
  const plof = (t, vol, f = 900) => { golpeRuido(t, .13, vol, 'bandpass', f); golpeRuido(t, .05, vol * .6, 'highpass', 3800); toc(f * .5, t, vol * .6, .12); };                                    // bola de nieve
  // Roce continuo de los esquís: siseo que sube con la velocidad y raspa al girar
  let nieve = null;
  function esqui(v, giro) {
    if (!ctx || (!nieve && !v)) return;
    if (!nieve) {
      const s = ctx.createBufferSource(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), ga = ctx.createGain(), gb = ctx.createGain(); s.buffer = ruido; s.loop = true;
      a.type = 'bandpass'; a.frequency.value = 3200; a.Q.value = .7; b.type = 'bandpass'; b.frequency.value = 1300; b.Q.value = 1.2; ga.gain.value = gb.gain.value = 0; s.connect(a).connect(ga).connect(salida); s.connect(b).connect(gb).connect(salida); s.start(); nieve = { a, b, ga, gb };
    }
    const t = ya(); nieve.ga.gain.setTargetAtTime(v * .13, t, .05); nieve.gb.gain.setTargetAtTime(v * giro * .34, t, .04); nieve.a.frequency.setTargetAtTime(2400 + v * 1800, t, .08); nieve.b.frequency.setTargetAtTime(1000 + giro * 1100, t, .05);
  }
  // Ruido vibrante para tripas y motores
  const vibrato = (t, dur, f1, f2, vol, am1, am2, cortes) => {
    const o = ctx.createOscillator(), a = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(), sale = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
    a.gain.value = .5; vg.gain.value = .5; v.type = 'square'; v.frequency.setValueAtTime(am1, t); v.frequency.linearRampToValueAtTime(am2, t + dur); v.connect(vg).connect(a.gain); o.connect(a); sale.gain.setValueAtTime(.001, t); sale.gain.linearRampToValueAtTime(vol, t + .03); sale.gain.setValueAtTime(vol, t + dur * .7); sale.gain.linearRampToValueAtTime(.001, t + dur); sale.connect(salida);
    for (const c of cortes) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = c; b.Q.value = 2; a.connect(b).connect(sale); } for (const x of [o, v]) { x.start(t); x.stop(t + dur + .02); }
  };
  let pedido = 0, visto = null;
  // Con 'playback' el juego suena aunque el iPhone esté en silencio; con el altavoz del juego apagado, no molesta a la música de otras apps
  const sesion = () => { try { if (navigator.audioSession) navigator.audioSession.type = silencio ? 'ambient' : 'playback'; } catch {} };
  // Refuerzo para iPhone: una pista de audio en blanco, en bucle, hace que iOS trate el juego como una app de música y no lo calle el modo silencio.
  // Es lo único que sirve en iOS antiguos o dentro de otra página, donde no se deja cambiar audioSession.
  let blanco = null;
  function pistaBlanca() {
    if (silencio || !/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) || !navigator.maxTouchPoints) return;
    try {
      if (!blanco) {
        const n = 4000, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (p, x) => [...x].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)));
        s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 16000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true);
        blanco = document.createElement('audio'); blanco.src = URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' })); blanco.loop = true; blanco.setAttribute('playsinline', ''); blanco.setAttribute('x-webkit-airplay', 'deny'); blanco.disableRemotePlayback = true;
      }
      if (blanco.paused) { const p = blanco.play(); if (p) p.catch(() => {}); }
    } catch {}
  }
  function crea() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; sesion();
    ctx = new A(); const comp = ctx.createDynamicsCompressor(); salida = ctx.createGain(); salida.gain.value = silencio ? 0 : .8; salida.connect(comp).connect(ctx.destination);
    eco = ctx.createGain(); const r = ctx.createDelay(1), v = ctx.createGain(); r.delayTime.value = .38; v.gain.value = .32; eco.connect(salida); eco.connect(r); r.connect(v).connect(r); v.connect(salida);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const b = ruido.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    sig = 0; visto = null; if (!reloj) reloj = setInterval(cola, 30);
  }
  function cierra() { const c = ctx; ctx = null; nieve = null; visto = null; pedido = 0; if (blanco) blanco.pause(); if (c) try { c.close().catch(() => {}); } catch {} }
  return {
    esqui,
    turbo: listo(() => { const t = ya(); golpeRuido(t, .5, .6, 'bandpass', 1400); golpeRuido(t + .1, 1.6, .22, 'highpass', 3200); barrido('sawtooth', 220, 1760, .55, .16); barrido('square', 440, 2640, .55, .07, .05); }),
    pirueta: listo(n => barrido('triangle', 420 * 1.12 ** n, 1500 * 1.12 ** n, .3, .16)),
    destapa: listo(bien => { barrido('sine', 1500, 2300, .12, .12); (bien ? [79, 86] : [66, 60]).forEach((m, i) => barrido('square', hz(m), hz(m), .09, .08, .05 + i * .07)); }),
    retumba: listo(v => { golpeRuido(ya(), .34, v, 'bandpass', 620); golpeRuido(ya(), .3, v * .5, 'bandpass', 1500); }),
    moto: listo(v => { barrido('sawtooth', 330 + v * 160, 420 + v * 420, .28, .05 + v * .06); golpeRuido(ya(), .2, .08 + v * .1, 'bandpass', 1300); }),
    estrella: listo(() => { golpeRuido(ya(), .5, .8, 'bandpass', 900); for (let i = 0; i < 7; i++) golpeRuido(ya() + .1 + i * .07, .05, .4, 'bandpass', 2000 + Math.random() * 2500); [72, 76, 79, 84, 88, 91].forEach((m, i) => barrido('square', hz(m), hz(m), .16, .1, .25 + i * .08)); }),
    // guerra de bolas
    carta: dos(() => { golpeRuido(ya(), .08, .25, 'bandpass', 2600); barrido('triangle', 500, 900, .12, .16); }, () => { const t = ya(); golpeRuido(t, .12, .22, 'bandpass', 1700); toc(520, t + .07, .4, .12); toc(780, t + .1, .25); }),
    tirito: dos(() => barrido('triangle', 1100, 700, .07, .05), () => { golpeRuido(ya(), .07, .07, 'bandpass', 1500); toc(620, ya(), .07, .06); }),
    bolazo: dos((n = 0) => { golpeRuido(ya(), .07 + n * .07, .2 + n * .12, 'bandpass', 1700 - n * 350); golpeRuido(ya(), .05, .1 + n * .06, 'highpass', 4500); }, (n = 0) => { plof(ya(), .2 + n * .14, 1150 - n * 220); if (n > 1) timbal(45, ya(), .3); }),
    sonrisa: listo(() => [84, 88, 91, 96].forEach((m, i) => barrido('sine', hz(m), hz(m), .14, .1, i * .05))),
    veneno: listo(() => { barrido('sine', 520, 760, .09, .07); barrido('sine', 640, 980, .08, .05, .07); }),
    bla: listo(() => { const f = 230 + Math.random() * 120; vibrato(ya(), .1, f, f * 1.2, .22, 40, 50, [620, 1200, 2100]); vibrato(ya() + .13, .09, f * 1.1, f * .9, .2, 45, 40, [700, 1350, 2200]); }),
    campana: listo(() => { barrido('sine', 1320, 1310, .35, .09); barrido('sine', 1980, 1970, .25, .05); }),
    salud: listo(() => { barrido('sine', 2300, 2260, .22, .12); barrido('sine', 3100, 3050, .18, .07, .03); [67, 72, 76].forEach((m, i) => barrido('square', hz(m), hz(m), .09, .08, .12 + i * .07)); }),
    // misión final
    disparo: listo((n = 0) => barrido('square', 1250 + n * 130, 520, .06, .028)),
    revienta: listo((g = 1) => { golpeRuido(ya(), .1 + g * .06, .26, 'bandpass', 1500 - g * 160); barrido('square', 640 - g * 60, 180, .12, .06); }),
    impacto: listo(() => { golpeRuido(ya(), .3, .6, 'bandpass', 800); barrido('sawtooth', 700, 150, .3, .16); }),
    misil: listo(() => { golpeRuido(ya(), .25, .12, 'bandpass', 2300); barrido('triangle', 500, 1100, .2, .07); }),
    onda: listo(() => { const t = ya(); vibrato(t, .8, 150, 90, 1, 26, 15, [520, 1100, 2000]); golpeRuido(t, .7, .3, 'bandpass', 900); barrido('sine', 1400, 380, .7, .12, .1); }),
    rebota: listo(() => { barrido('sine', 1900, 2700, .16, .16); barrido('triangle', 950, 1400, .16, .12); }),
    recarga: listo(() => [74, 81].forEach((m, i) => barrido('square', hz(m), hz(m) * 1.02, .1, .1, i * .07))),
    dosis: listo(() => [69, 74, 77, 81].forEach((m, i) => barrido('sawtooth', hz(m), hz(m) * 1.02, .12, .1, i * .05))),
    berrido: listo(() => { const t = ya(); for (let i = 0; i < 4; i++) vibrato(t + i * .15, .13, 170 + Math.random() * 90, 120 + Math.random() * 60, .75, 60, 40, [560, 1050, 1900]); }),
    desmonta: listo(() => { for (let i = 0; i < 6; i++) golpeRuido(ya() + i * .04, .06, .4, 'highpass', 2200 + Math.random() * 2500); [69, 76, 81, 88].forEach((m, i) => barrido('square', hz(m), hz(m), .14, .1, .12 + i * .06)); }),
    llamarada: listo(() => { golpeRuido(ya(), .5, .45, 'bandpass', 1100); barrido('sawtooth', 420, 900, .4, .09); }),
    cargado: listo(() => [76, 83, 88].forEach((m, i) => barrido('square', hz(m), hz(m) * 1.01, .12, .1, i * .07))),
    tripas: listo(() => { const t = ya(); vibrato(t, .5, 70, 130, .8, 9, 15, [430, 700]); vibrato(t + .45, .4, 120, 60, .7, 14, 8, [430, 620]); }),
    crujido: listo(() => { for (let i = 0; i < 4; i++) golpeRuido(ya() + i * .045, .04, .5, 'bandpass', 1800 + Math.random() * 1600); barrido('sawtooth', 240, 120, .2, .12); }),
    rico: listo(() => [79, 84].forEach((m, i) => barrido('square', hz(m), hz(m), .1, .1, i * .07))),
    puertaBien: listo(n => { const m = 72 + [0, 2, 4, 5, 7, 9, 11, 12, 14][n]; barrido('square', hz(m), hz(m), .09, .1); barrido('square', hz(m + 7), hz(m + 7), .14, .09, .07); }),
    aterriza: dos(() => { golpeRuido(ya(), .2, .3, 'bandpass', 1100); golpeRuido(ya(), .1, .3, 'lowpass', 500); }, () => { const t = ya(); plof(t, .3, 760); toc(440, t, .3, .14); }),
    chiste: listo(() => { golpeRuido(ya(), .06, .22, 'bandpass', 1700); golpeRuido(ya() + .13, .06, .22, 'bandpass', 1700); golpeRuido(ya() + .3, .5, .13, 'highpass', 6000); }),   // ba-dum-tss
    despega: listo(() => { const t = ya(); golpeRuido(t, .9, .8, 'bandpass', 600); golpeRuido(t + .3, 1, .5, 'bandpass', 1200); golpeRuido(t + .1, 1.4, .4, 'highpass', 2600); barrido('sawtooth', 160, 1400, 1.7, .16); }),
    // Los navegadores solo permiten el sonido después de tocar la pantalla. gesto = toque terminado: el único que iOS acepta para encenderlo.
    arranca(gesto) {
      if (gesto) pistaBlanca();
      if (!ctx && gesto) crea();                                                    // nunca al posar el dedo: iOS aún no lo cuenta como permiso
      if (!ctx) return;
      const ahora = performance.now();
      if (ctx.state === 'running') { pedido = 0; if (gesto && visto && ahora - visto.r > 500 && ctx.currentTime === visto.c) { cierra(); crea(); } }   // dice que suena, pero está parado
      else { if (!pedido) pedido = ahora; else if (gesto && ahora - pedido > 600) { cierra(); crea(); pedido = ahora; } }                               // no despierta: uno nuevo
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    // En iPhone el audio puede volver mudo tras pasar a segundo plano aunque diga que funciona: se cierra y se estrena otro al volver a tocar
    duerme: cierra,
    get estado() { return ctx ? ctx.state : 'cerrado'; },
    // 'juego' y 'prisa' son la misma canción a distinta velocidad; 'hotel' y 'hotelprisa', también
    modo(m) { if (m === modo) return; const tema = x => x === 'menu' ? 0 : x.startsWith('hotel') ? 1 : x.startsWith('esqui') ? 3 : x.startsWith('bulos') ? 4 : x.startsWith('bolas') || x === 'marcha' ? 5 : 2; if (tema(m) !== tema(modo)) paso = 0; modo = m; },
    silencia(s) { const vuelve = silencio && !s; silencio = s; sesion(); if (s && blanco) blanco.pause(); if (vuelve) cierra(); else if (ctx) salida.gain.setTargetAtTime(s ? 0 : .8, ya(), .02); },   // al reactivarlo se estrena audio: sirve de arreglo manual
    salto: listo(() => barrido('square', 260, 620, .13, .09)),
    picado: listo(() => barrido('sawtooth', 700, 180, .14, .08)),
    aplasta: listo(n => { barrido('square', 330 * 2 ** (Math.min(n, 8) / 12), 990 * 2 ** (Math.min(n, 8) / 12), .16, .12); golpeRuido(ya(), .1, .25, 'lowpass', 1500); }),
    premio: listo(() => [71, 76, 79, 83, 88].forEach((m, i) => barrido('square', hz(m), hz(m), .14, .1, i * .06))),
    castigo: listo(() => [67, 63, 59, 54].forEach((m, i) => barrido('triangle', hz(m), hz(m) * .94, .22, .22, i * .13))),
    foto: listo(() => { golpeRuido(ya(), .03, .5, 'highpass', 3000); golpeRuido(ya() + .08, .05, .4, 'bandpass', 2200); barrido('sine', 1900, 2600, .12, .06, .02); }),
    motor: listo(() => { vibrato(ya(), .9, 90, 190, .7, 26, 48, [460, 900]); }),
    desliza: listo(() => { golpeRuido(ya(), .32, .3, 'bandpass', 2600); golpeRuido(ya(), .2, .2, 'bandpass', 1300); }),
    choque: listo(() => { barrido('sawtooth', 220, 50, .35, .22); golpeRuido(ya(), .25, .35, 'lowpass', 900); }),
    // Ronquido: un gruñido que vibra al coger aire y un resoplido con silbido al soltarlo. vol 0..1, f = tono de cada persona.
    ronquido: listo((vol, f) => {
      const t = ya(), sale = ctx.createGain(); sale.connect(salida); sale.gain.setValueAtTime(.001, t); sale.gain.linearRampToValueAtTime(vol, t + .5); sale.gain.linearRampToValueAtTime(.001, t + .76);
      const o = ctx.createOscillator(), s = ctx.createBufferSource(), rs = ctx.createGain(), am = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + .7); s.buffer = ruido; rs.gain.value = .9;
      am.gain.value = .5; v.type = 'square'; v.frequency.setValueAtTime(21, t); v.frequency.linearRampToValueAtTime(31, t + .7); vg.gain.value = .5; v.connect(vg).connect(am.gain); o.connect(am); s.connect(rs).connect(am);
      for (const [c, k, q] of [[f * 5.5, 3.6, 3], [f * 12, 3.8, 3], [2300, 1.2, 2]]) { const b = ctx.createBiquadFilter(), x = ctx.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(c * .8, t); b.frequency.linearRampToValueAtTime(c * 1.15, t + .7); b.Q.value = q; x.gain.value = k; am.connect(b).connect(x).connect(sale); }
      for (const x of [o, s, v]) { x.start(t); x.stop(t + .78); }
      const e = ctx.createBufferSource(), eb = ctx.createBiquadFilter(), eg = ctx.createGain(); e.buffer = ruido; eb.type = 'bandpass'; eb.Q.value = 1.4; eb.frequency.setValueAtTime(1900, t + .85); eb.frequency.linearRampToValueAtTime(900, t + 1.35);
      eg.gain.setValueAtTime(.001, t + .85); eg.gain.linearRampToValueAtTime(vol * .7, t + .95); eg.gain.linearRampToValueAtTime(.001, t + 1.38); e.connect(eb).connect(eg).connect(salida); e.start(t + .85); e.stop(t + 1.4);
      barrido('sine', f * 17, f * 11, .4, vol * .1, .9);
    }),
    trompeta: listo(() => { for (const [m, e, d] of [[67, 0, .14], [67, .16, .1], [72, .28, .5]]) { barrido('sawtooth', hz(m), hz(m) * 1.01, d, .2, e); barrido('square', hz(m + 12), hz(m + 12), d, .09, e); } }),
    orinal: listo(() => { for (const f of [1180, 1770, 2640]) barrido('triangle', f, f * .98, .5, .16); golpeRuido(ya(), .05, .5, 'bandpass', 2400); }),
    tapones: listo(() => { barrido('sine', 500, 1300, .07, .3); barrido('sine', 600, 1500, .07, .3, .09); }),
    sonambulo: listo(() => [64, 67, 63, 66].forEach((m, i) => barrido('triangle', hz(m), hz(m) * 1.02, .3, .13, i * .22))),
    aspira: listo(d => { const t = ya(), s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = ruido; s.loop = true; l.type = 'bandpass'; l.Q.value = 2.2; l.frequency.setValueAtTime(420, t); l.frequency.exponentialRampToValueAtTime(2600, t + d); a.gain.setValueAtTime(.001, t); a.gain.linearRampToValueAtTime(.7, t + d * .8); a.gain.linearRampToValueAtTime(.001, t + d); s.connect(l).connect(a).connect(salida); s.start(t); s.stop(t + d); }),
    rugido: listo(() => { const t = ya(); vibrato(t, 1.1, 150, 70, 1.2, 38, 20, [520, 1000, 1900]); vibrato(t + .05, 1, 210, 95, .9, 27, 17, [640, 1400]); golpeRuido(t, .9, .5, 'bandpass', 900); }),
    plumas: listo(() => { golpeRuido(ya(), .3, .9, 'bandpass', 700); golpeRuido(ya() + .05, 1.4, .3, 'highpass', 3500); barrido('sine', 900, 120, .4, .3); }),
    lanza: listo(() => barrido('triangle', 380, 900, .16, .16)),
    almohada: listo(() => { golpeRuido(ya(), .13, .6, 'bandpass', 700); barrido('triangle', 300, 110, .12, .3); }),
    zapatilla: listo(() => { golpeRuido(ya(), .06, .7, 'bandpass', 1900); barrido('square', 620, 180, .09, .16); }),
    calcetin: listo(() => { barrido('sawtooth', 300, 700, .1, .12); barrido('sawtooth', 640, 230, .16, .12, .1); }),
    falla: dos(() => { barrido('triangle', 330, 200, .16, .16); }, () => { toc(430, ya(), .3); toc(340, ya() + .09, .3, .12); }),
    puerta: listo(() => { for (const e of [0, .17, .34]) { const t = ya() + e; golpeRuido(t, .07, .55, 'bandpass', 520); barrido('triangle', 240, 120, .08, .35, e); } }),
    pillado: listo(() => { barrido('square', 880, 440, .4, .16); barrido('square', 932, 466, .4, .16); }),
    pinza: listo(() => { barrido('square', 1500, 2400, .05, .14); barrido('square', 500, 900, .2, .1, .06); }),
    alarma: listo(() => { for (const e of [0, .12, .24]) barrido('square', 1760, 1760, .08, .11, e); golpeRuido(ya(), .3, .1, 'bandpass', 420); }),
    vecino: listo(() => barrido('triangle', 420, 640, .12, .16)),
    sorbo: listo(() => [60, 67, 72].forEach((m, i) => barrido('triangle', hz(m), hz(m + 2), .12, .16, i * .1))),
    tic: dos(() => barrido('square', 1200, 1100, .04, .07), () => { toc(900, ya(), .26, .06); toc(1300, ya() + .035, .14, .05); }),
    claxon: listo(() => { for (const e of [0, .22]) { barrido('sawtooth', 311, 308, .17, .14, e); barrido('sawtooth', 392, 389, .17, .14, e); } }),
    victoria: dos(() => [64, 67, 71, 76, 79, 83].forEach((m, i) => barrido('square', hz(m), hz(m), .28, .1, i * .09)), () => { const t = ya(); [[69, 0, .13], [69, .15, .13], [74, .3, .2], [78, .52, .2], [81, .74, .9]].forEach(([m, e, d]) => { metal(m, t + e, d, .12, eco); metal(m - 12, t + e, d, .08); timbal(m > 78 ? 50 : 45, t + e, .22); }); for (const m of [62, 66, 69]) { metal(m, t + .74, 1, .05); coro(m + 12, t + .74, 1.5, .08); } for (let i = 0; i < 10; i++) campanita(86 + [0, 4, 7, 12, 16][i % 5], t + 1.05 + i * .06, .05, .4); }),
    derrota: dos(() => [64, 62, 59, 52].forEach((m, i) => barrido('sawtooth', hz(m), hz(m) * .97, .34, .12, i * .22)), () => { const t = ya(); [[65, 0, .28], [64, .3, .28], [62, .6, .28], [57, .9, .9]].forEach(([m, e, d]) => { metal(m, t + e, d, .075, eco); metal(m - 5, t + e, d, .04); }); timbal(45, t + .9, .3); })
  };
})();
