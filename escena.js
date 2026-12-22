// Herramientas 3D de la portada. Todo está modelado por código, sin imágenes.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const LETRA = 'https://fonts.gstatic.com/s/pinyonscript/v24/6xKpdSJbL9-e9LuoeQiDRQR8WOXaPw.ttf'; // Pinyon Script
const LETRA_VIEJA = 'https://fonts.gstatic.com/s/abrilfatface/v25/zOL64pLDlL1D99S8g8PtiKchq-dmiA.ttf'; // Abril Fatface
const ALTO = 10; // unidades visibles de alto en z = 0
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mezcla = THREE.MathUtils.lerp;
const rebote = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const suave = x => 1 - (1 - x) ** 3;

const met = (color, roughness = .2) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
const laca = color => new THREE.MeshPhysicalMaterial({ color, metalness: .25, roughness: .32, clearcoat: 1, clearcoatRoughness: .12 });
const M = {
  cromo: met('#dfe3ea', .16), acero: met('#aab0ba', .3), oscuro: met('#4a4e58', .3),
  rojo: laca('#141519'), azul: met('#d6a845', .24), blanco: met('#cfd2d8', .2),
  letra: met('#dfe2e7', .24),
  borde: met('#ffffff', .07),
  oro: met('#e8bd5a', .17),
  goma: new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: .6, metalness: .2 })
};

function pieza(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; }
function perfil(dibujo, grosor, bisel = .04, seg = 4) {
  const s = new THREE.Shape(); dibujo(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: grosor, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: seg, curveSegments: 28 });
  g.translate(0, 0, -grosor / 2); return g;
}
function dientes(n, ancho, alto, fondo, mat, relleno = .55) {
  const paso = ancho / n, m = new THREE.InstancedMesh(new THREE.BoxGeometry(paso * relleno, alto, fondo), mat, n), t = new THREE.Matrix4();
  for (let i = 0; i < n; i++) m.setMatrixAt(i, t.makeTranslation(-ancho / 2 + paso * (i + .5), 0, 0));
  return m;
}
function letrero(texto, ancho, alto, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d'); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  let t = 92; do x.font = `${t}px Marcellus, Georgia, serif`; while (x.measureText(texto).width > 490 && (t -= 4) > 20);
  x.fillText(texto, 256, 68);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: tx, transparent: true }));
}

function maquina(nombre) {
  const g = new THREE.Group();
  g.add(pieza(perfil(s => {
    s.moveTo(-.3, -1.5); s.bezierCurveTo(-.5, -1.5, -.5, -1.2, -.46, -.8);
    s.bezierCurveTo(-.42, -.3, -.42, 0, -.52, .55); s.lineTo(-.56, .9); s.lineTo(.56, .9); s.lineTo(.52, .55);
    s.bezierCurveTo(.42, 0, .42, -.3, .46, -.8); s.bezierCurveTo(.5, -1.2, .5, -1.5, .3, -1.5); s.closePath();
  }, .4, .12, 8), M.rojo));
  g.add(pieza(new RoundedBoxGeometry(1.24, .42, .5, 5, .09), M.cromo, 0, 1.02, 0));
  g.add(pieza(new THREE.BoxGeometry(1.3, .2, .1), M.acero, 0, 1.28, .12), pieza(new THREE.BoxGeometry(1.16, .2, .08), M.cromo, 0, 1.26, .02));
  const d = dientes(23, 1.3, .24, .08, M.acero); d.position.set(0, 1.47, .12);
  const d2 = dientes(18, 1.14, .16, .06, M.cromo); d2.position.set(0, 1.42, .03);
  g.add(d, d2); g.userData.cuchilla = d2;
  for (const x of [-.38, .38]) { const t = pieza(new THREE.CylinderGeometry(.06, .06, .05, 20), M.oscuro, x, 1.06, .26); t.rotation.x = Math.PI / 2; g.add(t); }
  const palanca = pieza(new RoundedBoxGeometry(.1, .8, .14, 4, .045), M.cromo, .7, .62, .05); palanca.rotation.z = -.1; g.add(palanca);
  g.add(pieza(new RoundedBoxGeometry(.2, .46, .1, 4, .05), M.goma, 0, .5, .33), pieza(new RoundedBoxGeometry(.13, .17, .1, 4, .04), M.cromo, 0, .6, .37));
  for (let i = 0; i < 4; i++) g.add(pieza(new RoundedBoxGeometry(.62, .035, .06, 2, .015), M.goma, 0, -1.02 - i * .1, .31));
  const l = letrero(nombre, 1.05, .2625, '#ffffff'); l.position.set(0, -.36, .327); l.rotation.z = Math.PI / 2; g.add(l);
  g.add(pieza(new THREE.TorusGeometry(.13, .035, 12, 28), M.cromo, 0, -1.72, 0));
  g.userData.filo = 1.3;
  return g;
}

function patillera() {
  const g = new THREE.Group(), p = (...v) => v.map(([x, y]) => new THREE.Vector2(x, y));
  const cuerpo = pieza(new THREE.LatheGeometry(p([0, -1.6], [.2, -1.6], [.27, -1.54], [.3, -1.4], [.29, -.7], [.25, -.1], [.27, .4], [.3, .7], [.27, .8], [0, .8]), 48), M.blanco);
  cuerpo.scale.z = .85; g.add(cuerpo);
  for (const y of [-1.2, -1.08, -.96]) { const a = pieza(new THREE.TorusGeometry(.297, .018, 8, 48), M.rojo, 0, y, 0); a.rotation.x = Math.PI / 2; a.scale.y = .87; g.add(a); }
  g.add(pieza(new THREE.CylinderGeometry(.17, .25, .26, 40), M.cromo, 0, .92, 0));
  g.add(pieza(new RoundedBoxGeometry(.46, .34, .32, 4, .07), M.rojo, 0, 1.12, 0));
  g.add(pieza(new RoundedBoxGeometry(1.02, .16, .12, 3, .03), M.cromo, 0, 1.28, .08));
  const d = dientes(24, 1, .15, .06, M.acero); d.position.set(0, 1.42, .09); g.add(d);
  g.add(pieza(new RoundedBoxGeometry(.15, .34, .08, 4, .04), M.azul, 0, .12, .23));
  return g;
}

function tijeras() {
  const g = new THREE.Group(), mitades = [];
  for (const s of [1, -1]) {
    const m = new THREE.Group();
    m.add(pieza(perfil(f => {
      f.moveTo(-.02, -.18); f.lineTo(.16, -.1); f.quadraticCurveTo(.2, .5, .1, 1.3); f.quadraticCurveTo(.05, 1.75, -.03, 1.95);
      f.quadraticCurveTo(-.06, 1, -.07, .1); f.closePath();
    }, .035, .02, 3), M.cromo));
    const curva = new THREE.CatmullRomCurve3([[.06, -.08], [.05, -.4], [-.06, -.8], [-.2, -1.08]].map(v => new THREE.Vector3(...v, 0)));
    m.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, .072, 14), M.cromo));
    const aro = pieza(new THREE.TorusGeometry(.27, .07, 18, 48), M.cromo, -.31, -1.36, 0); aro.scale.y = 1.15;
    const forro = pieza(new THREE.TorusGeometry(.215, .042, 14, 48), s > 0 ? M.rojo : M.azul, -.31, -1.36, 0); forro.scale.y = 1.17;
    m.add(aro, forro); m.scale.x = s; m.position.z = s * .04; g.add(m); mitades.push(m);
  }
  const t = pieza(new THREE.CylinderGeometry(.095, .095, .2, 28), M.oscuro, 0, 0, 0); t.rotation.x = Math.PI / 2; g.add(t);
  g.userData.abrir = a => { mitades[0].rotation.z = -a; mitades[1].rotation.z = a; };
  g.userData.abrir(.3);
  return g;
}

function navaja() {
  const g = new THREE.Group(), hoja = new THREE.Group();
  hoja.add(pieza(perfil(s => {
    s.moveTo(-.12, -.07); s.lineTo(.42, -.07); s.quadraticCurveTo(.5, -.34, .62, -.36); s.lineTo(1.95, -.36);
    s.quadraticCurveTo(2.08, -.3, 2.05, -.1); s.quadraticCurveTo(2, .13, 1.85, .13); s.lineTo(.5, .13); s.lineTo(-.12, .08); s.closePath();
  }, .03, .022, 3), M.cromo));
  hoja.add(pieza(new RoundedBoxGeometry(1.5, .07, .1, 3, .03), M.acero, 1.16, .12, 0));
  hoja.rotation.z = .85; g.add(hoja);
  for (const z of [-.085, .085]) g.add(pieza(perfil(s => {
    s.moveTo(.16, .1); s.quadraticCurveTo(.2, -.12, 0, -.17); s.bezierCurveTo(-.7, -.36, -1.4, -.34, -2.1, -.08);
    s.quadraticCurveTo(-2.32, .06, -2.14, .2); s.bezierCurveTo(-1.5, .02, -.75, .02, -.05, .2); s.quadraticCurveTo(.1, .2, .16, .1);
  }, .05, .03, 4), M.rojo, 0, 0, z));
  for (const [x, y] of [[0, 0], [-1.02, -.13], [-2.08, .06]]) { const t = pieza(new THREE.CylinderGeometry(.05, .05, .32, 20), M.cromo, x, y, 0); t.rotation.x = Math.PI / 2; g.add(t); }
  return g;
}

// Disco de vinilo con la etiqueta dorada
function disco(nombre) {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#0b0b0d'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  for (let r = 110; r < 250; r += 2.2) { x.strokeStyle = `rgba(255,255,255,${.03 + Math.random() * .05})`; x.lineWidth = 1; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }
  x.fillStyle = '#d6a845'; x.beginPath(); x.arc(256, 256, 92, 0, 7); x.fill();
  x.fillStyle = '#111'; x.textAlign = 'center'; x.font = '34px Marcellus, serif'; x.fillText(nombre, 256, 222);
  x.font = '20px Marcellus, serif'; x.fillText('BARBERO · 90 BPM', 256, 312);
  x.beginPath(); x.arc(256, 256, 9, 0, 7); x.fillStyle = '#050506'; x.fill();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const cara = new THREE.MeshPhysicalMaterial({ map: tx, roughness: .32, metalness: .2, clearcoat: 1, clearcoatRoughness: .2 });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .03, 96), [M.rojo, cara, cara]);
  d.rotation.x = Math.PI / 2; g.add(d); g.userData.giro = d;
  return g;
}

// Cadena de oro con dije, colgada bajo el nombre. Medidas en unidades del nombre
function cadena(w, h, fuente) {
  const g = new THREE.Group(), r = h * .05, X = w * .36, y0 = -h * .1, caida = h * .5, pts = [];
  for (let i = 0; i <= 400; i++) { const x = -X + 2 * X * i / 400; pts.push(new THREE.Vector3(x, y0 - caida * (1 - (x / X) ** 2), 0)); }
  const curva = new THREE.CatmullRomCurve3(pts), largo = curva.getLength(), cuantos = Math.floor(largo / (r * 1.45));
  const eslabon = new THREE.TorusGeometry(r, r * .42, 10, 20); eslabon.scale(1.35, 1, 1);
  for (let i = 0; i <= cuantos; i++) {
    const u = i / cuantos, p = curva.getPointAt(u), t = curva.getTangentAt(u), e = new THREE.Mesh(eslabon, M.oro);
    e.position.copy(p); e.rotation.z = Math.atan2(t.y, t.x); e.rotation.x = i % 2 ? Math.PI / 2 : 0; g.add(e);
  }
  const dije = new THREE.Group(), R = h * .21;
  dije.add(pieza(new THREE.CylinderGeometry(R, R, R * .22, 48), M.oro, 0, 0, 0));
  dije.children[0].rotation.x = Math.PI / 2;
  const aro = pieza(new THREE.TorusGeometry(R, R * .1, 12, 48), M.letra, 0, 0, 0); dije.add(aro);
  const asa = pieza(new THREE.TorusGeometry(R * .22, R * .07, 10, 24), M.oro, 0, R * 1.15, 0); asa.rotation.y = Math.PI / 2; dije.add(asa);
  if (fuente) {
    const z = new THREE.ExtrudeGeometry(fuente.generateShapes('Z', R * 1.5), { depth: R * .1, bevelEnabled: true, bevelThickness: R * .03, bevelSize: R * .02, bevelSegments: 3, curveSegments: 12 });
    z.computeBoundingBox(); const b = z.boundingBox; z.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, R * .12);
    dije.add(new THREE.Mesh(z, M.letra));
  }
  const ancla = new THREE.Group(); ancla.position.set(0, y0 - caida, 0); dije.position.y = -R * 1.3; ancla.add(dije); g.add(ancla);
  g.userData.dije = ancla; return g;
}

function peine() {
  const g = new THREE.Group();
  g.add(pieza(new RoundedBoxGeometry(3.2, .24, .13, 5, .06), M.oscuro, 0, .3, 0));
  const a = dientes(22, 1.5, .62, .08, M.oscuro, .5); a.position.set(-.75, -.05, 0);
  const b = dientes(38, 1.5, .62, .08, M.oscuro, .5); b.position.set(.78, -.05, 0);
  g.add(a, b, pieza(new RoundedBoxGeometry(.09, .8, .13, 3, .04), M.oscuro, -1.55, .02, 0), pieza(new RoundedBoxGeometry(.09, .8, .13, 3, .04), M.oscuro, 1.58, .02, 0));
  return g;
}

// Poste de barbería que hace de letra «l». Alto 1, base en y = 0
function poste() {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), col = ['#0d0d10', '#eceef2', '#0d0d10', '#eceef2'];
  for (let i = -4; i < 8; i++) { x.fillStyle = col[(i + 8) % 4]; x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32 + 128); x.lineTo(128, i * 32 + 161); x.lineTo(0, i * 32 + 33); x.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1, 1.5); tx.anisotropy = 8;
  M.franjas ??= new THREE.MeshPhysicalMaterial({ map: tx, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
  g.add(pieza(new THREE.CylinderGeometry(.1, .1, .74, 40, 1, true), M.franjas, 0, .47, 0));
  for (const [r, a, y] of [[.15, .05, .025], [.125, .06, .075], [.125, .05, .85], [.15, .035, .89]]) g.add(pieza(new THREE.CylinderGeometry(r, r, a, 40), M.cromo, 0, y, 0));
  g.add(pieza(new THREE.SphereGeometry(.095, 32, 20), M.cromo, 0, .96, 0));
  return g;
}

// Nombre en letras 3D. Ancho total 1, centrado
function rotulo(nombre, fuente) {
  const g = new THREE.Group(), letras = []; let x = 0;
  const alto = c => { const b = new THREE.Box3(); fuente.generateShapes(c, 1).forEach(s => s.getPoints().forEach(p => b.expandByPoint(new THREE.Vector3(p.x, p.y, 0)))); return b.max.y; };
  const yaL = -1; // sin poste dentro del nombre en letra cursiva
  [...nombre].forEach((c, i) => {
    const glifo = fuente.data.glyphs[c] || fuente.data.glyphs['?'], av = glifo.ha / fuente.data.resolution, l = new THREE.Group(), dentro = new THREE.Group();
    if (i === yaL) { const p = poste(); p.scale.setScalar(alto('b') * 1.12); dentro.add(p); }
    else if (c !== ' ') {
      const geo = new THREE.ExtrudeGeometry(fuente.generateShapes(c, 1), { depth: .07, curveSegments: 16, bevelEnabled: true, bevelThickness: .022, bevelSize: .012, bevelSegments: 5 });
      geo.translate(-av / 2, 0, -.035); dentro.add(new THREE.Mesh(geo, [M.letra, M.borde]));
    }
    l.add(dentro); l.position.x = x + av / 2; x += av; g.add(l); letras.push(l);
  });
  const caja = new THREE.Box3().setFromObject(g), c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3()), fuera = new THREE.Group();
  g.position.set(-c.x, -c.y, 0); fuera.add(g);
  const cad = cadena(t.x, t.y, fuente); fuera.add(cad);
  fuera.userData = { letras, w: t.x, h: t.y, dije: cad.userData.dije }; return fuera;
}

// Centra la pieza y la deja de tamaño 1
function normal(g) {
  const caja = new THREE.Box3().setFromObject(g), c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3());
  const k = 1 / Math.max(t.x, t.y), dentro = new THREE.Group(), fuera = new THREE.Group();
  g.position.sub(c); dentro.add(g); dentro.scale.setScalar(k); fuera.add(dentro);
  fuera.userData = { ...g.userData, k }; return fuera;
}

export async function crear({ lienzo, portada, titulo, lugares, nombre, tocar, quieto }) {
  const fuente = await Promise.race([new TTFLoader().loadAsync(LETRA).then(j => new Font(j)), new Promise(s => setTimeout(s, 2500))]).catch(() => null);
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 80);
  cam.position.z = ALTO / 2 / Math.tan(THREE.MathUtils.degToRad(15));
  const N = fuente ? rotulo(nombre, fuente) : null; let ola = 9;
  if (N) { N.visible = false; escena.add(N); document.documentElement.classList.add('nombre3d'); }
  const pm = new THREE.PMREMGenerator(r); const amb = pm.fromScene(new RoomEnvironment(), .02).texture;
  for (const [k, m] of Object.entries(M)) { m.envMap = amb; m.envMapIntensity = { cromo: .62, acero: .5, oscuro: 1.3, goma: .3, rojo: .6, azul: .9, blanco: .9, franjas: .3, borde: 1.2, letra: 1 }[k] ?? .5; }
  const luz = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); escena.add(l); };
  luz('#ffffff', 1.5, 3, 8, 5); luz('#ffc66b', 2, -8, 1, 0); luz('#e3ebff', 2.2, 8, -1, 0);

  const giro = { corte: [-.12, .45, .28], cejas: [.15, -.5, -.42], barba: [.2, .35, .1], contornos: [-.1, -.45, -.3], disco: [-.35, .4, 0] };
  const H = Object.entries({ corte: maquina(nombre.toUpperCase()), cejas: tijeras(), barba: navaja(), contornos: patillera(), disco: disco(nombre.toUpperCase()) })
    .map(([id, g], i) => { const o = normal(g); o.visible = false; escena.add(o); return { id, o, i, sel: 0, activo: false, pulso: 9 }; });
  const M1 = H[0];
  let golpe = 0, golpe0 = false, W = 5, t0 = null, desde = null, px = 0, py = 0, mx = 0, my = 0, visible = true, antes = performance.now();

  function medir() {
    const w = portada.clientWidth, h = portada.clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); W = ALTO * cam.aspect;
    if (quieto && t0 !== null) pintar(performance.now());
  }
  const destino = h => {
    const l = lugares()[h.id]; if (!l) return null;
    const vertical = W < ALTO, t = vertical ? Math.min(2.5, W * .47) : Math.min(3.3, W * .23);
    return { x: (l[0] - .5) * W, y: (.5 - l[1]) * ALTO, t: t * (h.id === 'barba' ? 1.08 : h.id === 'disco' ? .82 : 1) };
  };

  // El nombre 3D ocupa el sitio del título de la página
  function pintarNombre(ahora, t, dt) {
    const b = titulo.getBoundingClientRect(), a = lienzo.getBoundingClientRect(), u = N.userData;
    const esc = Math.min((W < ALTO ? W * .8 : W * .47) / u.w, ALTO * .27 / u.h);
    N.visible = true; ola += dt;
    N.position.set(0, (.5 - (b.top + b.height / 2 - a.top) / a.height) * ALTO, .3); N.scale.setScalar(esc * (1 + golpe * .03)); u.dije.rotation.z = Math.sin(t * 1.3) * .08 + golpe * .1;
    N.rotation.set(py * .16 + Math.sin(t * .6) * .04, px * .4 + Math.sin(t * .45) * .2, 0);
    u.letras.forEach((l, i) => {
      const e = quieto ? 1 : lim(((ahora - t0) / 1000 - .1 - i * .09) / .9), s = lim((ola - i * .07) / .5), h = l.children[0];
      h.scale.setScalar(Math.max(.001, rebote(e))); h.rotation.y = (1 - suave(e)) * -3.2; h.position.y = Math.sin(s * Math.PI) * .13 - (1 - suave(e)) * .5;
    });
    if (M.franjas) M.franjas.map.offset.y = -t * .35;
  }

  function pintar(ahora) {
    const dt = Math.min(.05, (ahora - antes) / 1000), t = quieto ? 0 : ahora / 1000; antes = ahora;
    px = mezcla(px, mx, .06); py = mezcla(py, my, .06);
    if (t0 !== null && N) pintarNombre(ahora, t, dt);
    if (t0 !== null) for (const h of H) {
      const d = destino(h); h.o.visible = !!d; if (!d) continue;
      const e = quieto ? 1 : lim(((ahora - t0) / 1000 - h.i * .09) / 1), f = h.i * 1.7, g = giro[h.id];
      const p = h === M1 && desde ? suave(e) : rebote(e), q = suave(e);
      h.sel = mezcla(h.sel, h.activo ? 1 : 0, 1 - Math.exp(-dt * 9)); h.pulso += dt; h.golpe = (h.golpe || 0) * Math.exp(-dt * 7);
      const vuelta = h.pulso < .9 ? suave(h.pulso / .9) * Math.PI * 2 : 0;
      const o = h.o, ini = h === M1 && desde ? desde : { x: 0, y: .3, z: -6, t: .01, r: 3 };
      o.position.set(mezcla(ini.x, d.x, p) + px * .22 * (1 + h.i % 2), mezcla(ini.y, d.y, p) + Math.sin(t * .9 + f) * .13 - py * .18, mezcla(ini.z, 0, q) + h.sel * .8);
      o.scale.setScalar(Math.max(.001, mezcla(ini.t, d.t, p) * (1 + h.sel * .07 + h.golpe * .06))); o.position.y += h.golpe * .1;
      o.rotation.set(g[0] + Math.sin(t * .7 + f) * .16 + py * .3, g[1] + Math.sin(t * .5 + f) * .42 + px * .5 + vuelta, mezcla(ini.r, g[2], q) + Math.sin(t * .6 + f) * .09);
      if (h.id === 'cejas') o.userData.abrir(.26 + Math.sin(t * (h.activo ? 7 : 1.6)) * (h.activo ? .2 : .1));
      if (h.id === 'disco') o.userData.giro.rotation.y = t * (golpe0 ? 3.5 : .6);
      if (h.id === 'corte') o.userData.cuchilla.position.x = Math.sin(t * 60) * .025;
    }
    golpe *= Math.exp(-dt * 7);
    r.render(escena, cam);
  }
  function bucle(ahora) { if (visible) pintar(ahora); requestAnimationFrame(bucle); }

  addEventListener('resize', medir); medir();
  addEventListener('golpe', e => { golpe = e.detail || 1; golpe0 = true; for (const h of H) h.golpe = golpe * (.6 + Math.random() * .4); });
  addEventListener('silencio', () => { golpe0 = false; });
  new IntersectionObserver(([x]) => { visible = x.isIntersecting; }).observe(portada);
  if (!quieto) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const rayo = new THREE.Raycaster(), v = new THREE.Vector2(), centro = new THREE.Sphere(), punto = new THREE.Vector3();
  const cual = e => {
    const b = lienzo.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(v, cam);
    return H.filter(h => h.o.visible && h.id !== 'disco').find(h => { centro.set(h.o.position, h.o.scale.x * .5); return rayo.ray.intersectSphere(centro, punto); });
  };
  lienzo.addEventListener('click', e => { const h = cual(e); if (h) tocar(h.id); });
  lienzo.addEventListener('pointermove', e => { lienzo.style.cursor = cual(e) ? 'pointer' : ''; });
  if (!quieto) requestAnimationFrame(bucle);

  return {
    // La máquina pasa por la franja i de la pantalla. punta: posición de la cuchilla de 0 a 1
    rasurar(punta, i, n, vertical, dir) {
      const carril = (vertical ? W : ALTO) / n, u = M1.o.userData, esc = carril / (u.filo * u.k) * 1.02, largo = vertical ? ALTO : W;
      const a = (punta - .5) * largo * dir - dir * esc * .5, c = (vertical ? -W : ALTO) / 2 + (vertical ? 1 : -1) * carril * (i + .5);
      const o = M1.o, temblor = (Math.random() - .5) * .03;
      o.visible = true; o.scale.setScalar(esc);
      o.position.set(vertical ? c + temblor : a, vertical ? a : c + temblor, 0);
      o.rotation.set(vertical ? -.12 * dir : 0, .1, (vertical ? 0 : -Math.PI / 2) + (dir < 0 ? Math.PI : 0));
      desde = { x: o.position.x, y: o.position.y, z: 0, t: esc, r: o.rotation.z };
    },
    largo(n, vertical) { const u = M1.o.userData; return (vertical ? W : ALTO) / n / (u.filo * u.k) / (vertical ? ALTO : W); },
    entrar() { if (t0 === null) { t0 = performance.now(); if (quieto) pintar(t0); } },
    elegir(zonas) { for (const h of H) { const a = zonas.has(h.id); if (a && !h.activo) { h.pulso = 0; ola = 0; } h.activo = a; } if (quieto && t0 !== null) pintar(performance.now()); }
  };
}
