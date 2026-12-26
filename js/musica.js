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
  function toca(n, t, d) {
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
    if (sig < ctx.currentTime - .3) sig = ctx.currentTime + .05;
    while (sig < ctx.currentTime + .15) { const d = 60 / (modo === 'prisa' ? 132 : modo === 'menu' ? 96 : 116) / 4; toca(paso++, sig, d); sig += d; }
  }
  const ya = () => ctx.currentTime;
  const listo = f => (...a) => { if (ctx && ctx.state === 'running') f(...a); };
  const barrido = (tipo, f1, f2, dur, vol, espera = 0) => {
    const t = ya() + espera, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo;
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(salida); o.start(t); o.stop(t + dur);
  };
  return {
    // Los navegadores solo permiten el sonido después de tocar la pantalla.
    arranca() {
      if (!ctx) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        ctx = new A(); const comp = ctx.createDynamicsCompressor(); salida = ctx.createGain(); salida.gain.value = silencio ? 0 : .8;
        salida.connect(comp).connect(ctx.destination);
        eco = ctx.createGain(); const r = ctx.createDelay(1), v = ctx.createGain(); r.delayTime.value = .38; v.gain.value = .32;
        eco.connect(salida); eco.connect(r); r.connect(v).connect(r); v.connect(salida);
        ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const b = ruido.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
        reloj = setInterval(cola, 30);
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    duerme() { if (ctx) ctx.suspend().catch(() => {}); },
    modo(m) { if (m === modo) return; if ((m === 'menu') !== (modo === 'menu')) paso = 0; modo = m; },
    silencia(s) { silencio = s; if (ctx) salida.gain.setTargetAtTime(s ? 0 : .8, ya(), .02); },
    salto: listo(() => barrido('square', 260, 620, .13, .09)),
    picado: listo(() => barrido('sawtooth', 700, 180, .14, .08)),
    aplasta: listo(n => { barrido('square', 330 * 2 ** (Math.min(n, 8) / 12), 990 * 2 ** (Math.min(n, 8) / 12), .16, .12); golpeRuido(ya(), .1, .25, 'lowpass', 1500); }),
    premio: listo(() => [71, 76, 79, 83, 88].forEach((m, i) => barrido('square', hz(m), hz(m), .14, .1, i * .06))),
    castigo: listo(() => [67, 63, 59, 54].forEach((m, i) => barrido('triangle', hz(m), hz(m) * .94, .22, .22, i * .13))),
    choque: listo(() => { barrido('sawtooth', 220, 50, .35, .22); golpeRuido(ya(), .25, .35, 'lowpass', 900); }),
    tic: listo(() => barrido('square', 1200, 1100, .04, .07)),
    claxon: listo(() => { for (const e of [0, .22]) { barrido('sawtooth', 311, 308, .17, .14, e); barrido('sawtooth', 392, 389, .17, .14, e); } }),
    victoria: listo(() => [64, 67, 71, 76, 79, 83].forEach((m, i) => barrido('square', hz(m), hz(m), .28, .1, i * .09))),
    derrota: listo(() => [64, 62, 59, 52].forEach((m, i) => barrido('sawtooth', hz(m), hz(m) * .97, .34, .12, i * .22)))
  };
})();
