// Beat de boom bap a 90 BPM, sintetizado en el navegador (sin canciones con derechos)
export function crearRitmo(alGolpe) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), BPM = 90, paso = 60 / BPM / 4;
  const salida = ctx.createDynamicsCompressor(), vol = ctx.createGain(); vol.gain.value = .75;
  salida.connect(vol).connect(ctx.destination);
  const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  const env = (g, t, a, dur) => { g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); };
  function bombo(t, f = 1) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    env(g, t, f, .42); o.connect(g).connect(salida); o.start(t); o.stop(t + .45);
  }
  function chasquido(t, tipo, a, dur, filtro) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = filtro; env(g, t, a, dur);
    s.connect(f).connect(g).connect(salida); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function caja(t) {
    chasquido(t, 'bandpass', .55, .2, 1800);
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 185;
    env(g, t, .32, .1); o.connect(g).connect(salida); o.start(t); o.stop(t + .12);
  }
  function nota(t, f, dur, tipo, a, corte) {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = corte;
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(a, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(fl).connect(g).connect(salida); o.start(t); o.stop(t + dur + .05);
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // La menor 7 -> Re menor 9, al estilo de los pianos eléctricos de los 90
  const acordes = [[57, 60, 64, 67], [50, 57, 60, 65]], bajos = [[33, 0, 0, 33, 0, 0, 36, 0, 0, 0, 33, 0, 31, 0, 0, 0], [38, 0, 0, 38, 0, 0, 41, 0, 0, 0, 38, 0, 40, 0, 0, 0]];
  const bombos = [1, 0, 0, 0, 0, 0, 0, .7, 0, 0, 1, 0, 0, 0, 0, 0];
  let n = 0, proximo = 0, reloj = null;
  function programar() {
    while (proximo < ctx.currentTime + .12) {
      const s = n % 16, compas = Math.floor(n / 16) % 2, t = proximo + (s % 2 ? paso * .16 : 0);
      if (bombos[s]) { bombo(t, bombos[s]); const espera = (t - ctx.currentTime) * 1000; setTimeout(() => alGolpe(bombos[s]), Math.max(0, espera)); }
      if (s === 4 || s === 12) caja(t);
      if (s % 2 === 0 || Math.random() < .3) chasquido(t, 'highpass', s % 4 === 2 ? .13 : .07, .04, 7000);
      if (bajos[compas][s]) nota(t, hz(bajos[compas][s]), paso * 2.6, 'triangle', .5, 380);
      if (s === 0 || s === 10) acordes[compas].forEach(m => nota(t, hz(m), paso * (s ? 5 : 9), 'sine', .06, 1600));
      if (Math.random() < .25) chasquido(t + Math.random() * paso, 'highpass', .03, .01, 3000); // crujido de vinilo
      n++; proximo += paso;
    }
  }
  return {
    sonando: () => !!reloj,
    alternar() {
      if (reloj) { clearInterval(reloj); reloj = null; ctx.suspend(); return false; }
      ctx.resume(); n = 0; proximo = ctx.currentTime + .05; reloj = setInterval(programar, 25); programar(); return true;
    }
  };
}
