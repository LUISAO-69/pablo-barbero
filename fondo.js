// Fondo: humo que sube, rayos de luz que giran detrás del nombre y relámpagos de vez en cuando
(() => {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = s => document.querySelector(s);

  // ---- Humo
  const humo = $('#humo'), h = humo.getContext('2d'), nube = document.createElement('canvas');
  nube.width = nube.height = 256;
  const n = nube.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * 6.28, r = Math.random() * 70, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * .7, s = 18 + Math.random() * 46;
    const g = n.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, 'rgba(230,232,236,.045)'); g.addColorStop(1, 'rgba(230,232,236,0)');
    n.fillStyle = g; n.fillRect(0, 0, 256, 256);
  }
  let W, H; const k = .5;
  const medir = () => { W = innerWidth; H = innerHeight; humo.width = W * k; humo.height = H * k; };
  medir(); addEventListener('resize', medir);
  const nueva = (y) => {
    const borde = Math.random() < .72, lado = Math.random() < .5;
    return { x: borde ? (lado ? Math.random() * .3 : .7 + Math.random() * .3) : Math.random(), y: y ?? 1.15, s: 260 + Math.random() * 420,
      v: .012 + Math.random() * .02, f: Math.random() * 6.28, r: Math.random() * 6.28, g: (Math.random() - .5) * .25, a: .1 + Math.random() * .2 };
  };
  const nubes = Array.from({ length: 18 }, () => nueva(Math.random() * 1.3 - .1));
  let antes = performance.now();
  function cuadro(t) {
    const dt = Math.min(.05, (t - antes) / 1000); antes = t;
    h.setTransform(k, 0, 0, k, 0, 0); h.clearRect(0, 0, W, H);
    for (const c of nubes) {
      if (!quieto) { c.y -= c.v * dt; c.r += c.g * dt; c.f += dt * .4; }
      if (c.y < -.3) Object.assign(c, nueva());
      const vida = Math.min(1, (1.15 - c.y) * 2.5, (c.y + .3) * 2.5);
      h.globalAlpha = c.a * vida;
      h.save(); h.translate((c.x + Math.sin(c.f) * .025) * W, c.y * H); h.rotate(c.r); h.drawImage(nube, -c.s / 2, -c.s / 2, c.s, c.s); h.restore();
    }
    if (!quieto) requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  // ---- Relámpagos en la portada
  const lienzo = $('#rayo'), portada = $('#portada'), r = lienzo.getContext('2d');
  let rayos = [], visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(portada);
  function quebrar(x1, y1, x2, y2, d, out) {
    if (d < 6) { out.push([x2, y2]); return; }
    const mx = (x1 + x2) / 2 + (Math.random() - .5) * d, my = (y1 + y2) / 2 + (Math.random() - .5) * d * .3;
    quebrar(x1, y1, mx, my, d / 2, out); quebrar(mx, my, x2, y2, d / 2, out);
  }
  function linea(x1, y1, x2, y2, d) { const p = [[x1, y1]]; quebrar(x1, y1, x2, y2, d, p); return p; }
  function rayo(hacia) {
    if (quieto || !visible || document.hidden) return;
    const w = portada.clientWidth, hh = portada.clientHeight;
    const x1 = w * (.15 + Math.random() * .7), x2 = hacia ? w / 2 + (Math.random() - .5) * w * .2 : w * (.1 + Math.random() * .8), y2 = hacia ? hh * .47 : hh * (.35 + Math.random() * .35);
    const tronco = linea(x1, -10, x2, y2, Math.max(w, hh) * .35), ramas = [];
    for (let i = 0; i < 3; i++) {
      const [bx, by] = tronco[Math.floor(tronco.length * (.25 + Math.random() * .5))];
      ramas.push(linea(bx, by, bx + (Math.random() - .5) * w * .35, by + hh * (.08 + Math.random() * .15), w * .12));
    }
    rayos.push({ tronco, ramas, t: performance.now() });
    portada.classList.remove('destello'); void portada.offsetWidth; portada.classList.add('destello');
    pintarRayos();
  }
  function trazo(p, ancho, alfa) {
    r.globalAlpha = alfa; r.lineWidth = ancho; r.beginPath(); r.moveTo(...p[0]); for (const q of p) r.lineTo(...q); r.stroke();
  }
  function pintarRayos() {
    const ahora = performance.now(), d = devicePixelRatio > 1 ? 2 : 1;
    if (lienzo.width !== portada.clientWidth * d) { lienzo.width = portada.clientWidth * d; lienzo.height = portada.clientHeight * d; }
    r.setTransform(d, 0, 0, d, 0, 0); r.clearRect(0, 0, lienzo.width, lienzo.height);
    rayos = rayos.filter(b => ahora - b.t < 650);
    r.lineCap = r.lineJoin = 'round'; r.strokeStyle = '#eef3ff'; r.shadowColor = '#bcd0ff';
    for (const b of rayos) {
      const e = (ahora - b.t) / 650, alfa = (1 - e) * (e < .12 || (e > .25 && e < .34) ? 1 : .55);
      r.shadowBlur = 24; trazo(b.tronco, 3.2, alfa); b.ramas.forEach(p => trazo(p, 1.4, alfa * .7));
      r.shadowBlur = 0; trazo(b.tronco, 1.2, alfa);
    }
    if (rayos.length) requestAnimationFrame(pintarRayos);
  }
  (function programar() { setTimeout(() => { if (!document.documentElement.classList.contains('con-tapa')) rayo(); programar(); }, 5000 + Math.random() * 6000); })();
  window.fondo = { rayo };
})();
