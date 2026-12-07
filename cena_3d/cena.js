// Cena 3D (three.js) com personagens 2D como recortes de papel (billboards) dentro dela.
// renderFrame(i) é determinístico: o mesmo frame sempre gera a mesma imagem.
import * as THREE from 'three';
import { drawNina, drawTito, drawLurdes, drawBulb, drawBubble, drawKite, O } from './personagens.js';
import * as M from './movimento.js';

export const W = 720, H = 1280, FPS = 60, DURACAO = 12;
export const SUBAMOSTRAS = 4, OBTURADOR = 0.5; // motion blur: 4 subframes, obturador de 180°

// ---------- utilidades de tempo ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => smooth((t - a) / (b - a));           // 0→1 entre a e b
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

// ---------- renderer ----------
const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);

// céu em degradê
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#5fb2e8'); g.addColorStop(0.7, '#a9d8f2'); g.addColorStop(1, '#d9f0fb');
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;
}
scene.fog = new THREE.Fog('#cfe9f7', 30, 70);

// luz
scene.add(new THREE.HemisphereLight('#ffffff', '#b9a58f', 1.6));
const sol = new THREE.DirectionalLight('#fff4dc', 2.4);
sol.position.set(-8, 14, 10); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 12, bottom: -6, near: 1, far: 50 });
sol.shadow.bias = -0.0005; scene.add(sol);

// material "toon" com 3 tons + contorno por arestas
const grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
const toon = col => mats[col] || (mats[col] = new THREE.MeshToonMaterial({ color: col, gradientMap: grad }));
const lineMat = new THREE.LineBasicMaterial({ color: O });
function box(w, h, d, col, x, y, z, { edges = true, shadow = true, parent = scene } = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, toon(col)); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  if (edges) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineMat));
  parent.add(m); return m;
}

// ---------- chão: asfalto, meio-fio, calçada ----------
box(80, 0.1, 14, '#4a4d5e', 0, -0.05, 9, { edges: false, shadow: false });                 // asfalto
for (let x = -38; x < 40; x += 3) box(1.6, 0.02, 0.18, '#f4f1e8', x, 0.01, 8.2, { edges: false, shadow: false }); // faixa
box(80, 0.18, 0.25, '#b9b3aa', 0, 0.09, 2.05, { shadow: false });                         // meio-fio
box(80, 0.16, 4.0, '#d7d0c4', 0, 0.08, 0, { edges: false, shadow: false });              // calçada
for (let x = -39; x < 40; x += 1.5) box(0.02, 0.005, 4, '#bdb5a8', x, 0.165, 0, { edges: false, shadow: false }); // juntas
const CHAO = 0.16;

// ---------- casas ----------
const r = rng(7);
const coresParede = ['#7cc0e8', '#f29bb5', '#f5d06b', '#8fd18f', '#f2a35e', '#b59ae0', '#f6efe0'];
const coresPorta = ['#f5c430', '#3b6fd1', '#e0473c', '#2f9a6a', '#8a5a3c'];
function telhado(w, d, h, x, y, z) {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.25, 0); s.lineTo(w / 2 + 0.25, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.4, bevelEnabled: false }); g.translate(0, 0, -(d + 0.4) / 2);
  const m = new THREE.Mesh(g, toon('#d9673f')); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), lineMat)); scene.add(m);
}
function janela(x, y, z, w = 0.9, h = 0.9) {
  box(w + 0.16, h + 0.16, 0.08, '#ffffff', x, y, z);
  box(w, h, 0.05, '#9fd3f0', x, y, z + 0.04, { edges: false });
  box(0.06, h, 0.06, '#ffffff', x, y, z + 0.07, { edges: false });
  box(w, 0.06, 0.06, '#ffffff', x, y, z + 0.07, { edges: false });
}
let x = -26, idx = 0;
const casaLurdes = { x: -3.6 };
while (x < 26) {
  const w = 3.4 + r() * 1.6, h = 2.8 + r() * 2.2, d = 4, z = -2 - d / 2;
  const cx = x + w / 2, cor = coresParede[idx % coresParede.length];
  box(w, h, d, cor, cx, h / 2, z);
  const frente = z + d / 2 + 0.04;
  if (idx % 3 !== 1) telhado(w, d, 1.0 + r() * 0.4, cx, h, z);
  else { box(w + 0.2, 0.25, d + 0.2, '#efe9dd', cx, h + 0.12, z); const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.6, 20), toon('#3b6fd1')); ct.position.set(cx + w * 0.25, h + 0.55, z); ct.castShadow = true; ct.add(new THREE.LineSegments(new THREE.EdgesGeometry(ct.geometry, 30), lineMat)); scene.add(ct); }
  // porta e janelas
  const px = cx - w * 0.22;
  box(0.95, 1.9, 0.1, coresPorta[idx % coresPorta.length], px, 0.95 + CHAO, frente);
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), toon('#f5c430')); mac.position.set(px + 0.3, 1.0 + CHAO, frente + 0.08); scene.add(mac);
  janela(cx + w * 0.2, 1.45, frente);
  if (h > 3.9) { janela(cx - w * 0.22, 3.25, frente, 0.8, 0.7); janela(cx + w * 0.2, 3.25, frente, 0.8, 0.7); }
  // floreira
  box(1.1, 0.22, 0.3, '#a8643f', cx + w * 0.2, 0.92, frente + 0.15);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), toon(['#e0473c', '#f5c430', '#f29bb5'][i])); f.position.set(cx + w * 0.2 - 0.35 + i * 0.35, 1.1, frente + 0.15); scene.add(f); }
  if (cx > -6 && cx < -1) casaLurdes.x = px; // porta perto da Dona Lurdes
  x += w; idx++;
}

// ---------- árvores, vasos ----------
function arvore(x, z, s = 1) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.6 * s, 10), toon('#8a5a3c')); t.position.set(x, 0.8 * s + CHAO, z); t.castShadow = true; scene.add(t);
  for (const [dx, dy, rr] of [[0, 2.0, 0.85], [-0.55, 1.6, 0.6], [0.55, 1.65, 0.62]]) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rr * s, 1), toon('#3fae5a')); b.position.set(x + dx * s, dy * s + CHAO, z); b.castShadow = true; scene.add(b);
  }
}
arvore(-8.5, 1.2); arvore(6.5, 1.3, 1.1); arvore(-16, 1.2); arvore(14, 1.2);
const vasos = [];
for (const dx of [-0.9, 1.3]) {
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 14), toon('#c0602a')); v.position.set(-1.6 + dx, CHAO + 0.18, -0.75); v.castShadow = true; scene.add(v);
  const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), toon('#3fae5a')); p.position.set(-1.6 + dx, CHAO + 0.55, -0.75); p.castShadow = true; scene.add(p); vasos.push(p);
}

// ---------- poste, fios, pipa ----------
const POSTE = new THREE.Vector3(3.2, 0, 1.75);
{
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 6.2, 12), toon('#8a6a4c')); p.position.set(POSTE.x, 3.1, POSTE.z); p.castShadow = true; scene.add(p);
  box(1.6, 0.12, 0.12, '#8a6a4c', POSTE.x, 5.7, POSTE.z);
}
function fio(a, b, sag, cor = O) {
  const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; const v = a.clone().lerp(b, k); v.y -= Math.sin(Math.PI * k) * sag; pts.push(v); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.018, 5), new THREE.MeshBasicMaterial({ color: cor })); scene.add(m);
  return pts;
}
for (const dz of [-0.6, 0.6]) {
  fio(new THREE.Vector3(POSTE.x - 30, 5.7, POSTE.z + dz), new THREE.Vector3(POSTE.x - 0.7, 5.7, POSTE.z + dz * 0.1), 1.0);
  fio(new THREE.Vector3(POSTE.x + 0.7, 5.7, POSTE.z + dz * 0.1), new THREE.Vector3(POSTE.x + 30, 5.7, POSTE.z + dz), 1.0);
}
// fio baixo onde a pipa enroscou
const fioBaixo = fio(new THREE.Vector3(POSTE.x, 4.1, POSTE.z), new THREE.Vector3(POSTE.x - 14, 4.4, POSTE.z - 3.5), 0.9);

// ---------- nuvens ----------
const nuvens = [];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group();
  for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.9 + (j % 2) * 0.4, 16, 12), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: grad })); s.position.set(j * 1.0 - 1.5, (j % 2) * 0.4, 0); s.scale.z = 0.5; g.add(s); }
  g.position.set(-24 + i * 8, 10 + (i % 3) * 1.6, -16 - (i % 2) * 6); scene.add(g); nuvens.push(g);
}

// ---------- personagens 2D (billboards) ----------
function recorte(draw, cw, chh, altura, extra = {}) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const largura = altura * cw / chh;
  const g = new THREE.PlaneGeometry(largura, altura); g.translate(0, altura / 2, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: true, ...extra }));
  const grupo = new THREE.Group(); grupo.add(m); scene.add(grupo);
  return { grupo, mesh: m, ctx: cv.getContext('2d'), tex, draw, altura };
}
function sombra(raio) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(30,20,40,0.45)'); g.addColorStop(1, 'rgba(30,20,40,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(raio * 2, raio * 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}
const nina = recorte(drawNina, 512, 1024, 1.5), tito = recorte(drawTito, 512, 1024, 1.55), lurdes = recorte(drawLurdes, 512, 1024, 1.85);
const sNina = sombra(0.45), sTito = sombra(0.45), sLurdes = sombra(0.5);

const lampada = recorte((c, k) => drawBulb(c, k), 256, 256, 0.6);
const balao = recorte(c => drawBubble(c, 'Oi, Tito!'), 512, 256, 0.55);
const pipa = recorte(c => drawKite(c), 256, 320, 0.75);
pipa.mesh.geometry.translate(0, -0.375, 0); // pivô no topo
const linhaPipa = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); scene.add(linhaPipa);
const rabiola = [];
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshBasicMaterial({ color: ['#e0473c', '#f5c430', '#3b6fd1'][i % 3], side: THREE.DoubleSide })); scene.add(m); rabiola.push(m); }

// confete
const confete = []; const rc = rng(42);
for (let i = 0; i < 160; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.05), new THREE.MeshBasicMaterial({ color: ['#e0473c', '#f5c430', '#3b6fd1', '#3fae5a', '#f29bb5', '#7b52c7'][i % 6], side: THREE.DoubleSide }));
  m.userData = { x: -2 + rc() * 7, z: -0.5 + rc() * 3, v: 0.9 + rc() * 0.8, f: rc() * 6, s: 1 + rc() * 3, d: rc() * 0.6 };
  m.visible = false; scene.add(m); confete.push(m);
}

// =====================================================================
// MOVIMENTO (v2): curvas contínuas, molas, física simples e motion blur
// =====================================================================

// ---------- câmera: spline Hermite que passa pelos pontos sem parar ----------
const camPos = new M.Trilha3([
  [0.0, [-5.2, 1.3, 5.4]], [2.0, [-3.0, 1.32, 5.2]], [3.7, [-0.6, 1.35, 5.0]], [5.4, [0.8, 1.3, 4.6]],
  [6.8, [1.3, 1.25, 4.6]], [8.2, [0.6, 1.4, 4.4]], [9.4, [1.2, 1.6, 4.9]], [10.6, [1.7, 1.8, 5.7]], [12.0, [1.5, 1.9, 6.6]],
]);
const camAlvo = new M.Trilha3([
  [0.0, [-3.8, 1.0, 0.5]], [2.0, [-1.8, 1.0, 0.6]], [3.7, [0.2, 1.02, 0.8]], [5.4, [1.3, 1.1, 0.9]],
  [6.8, [2.15, 2.4, 1.2]], [8.2, [0.95, 1.25, 0.8]], [9.4, [1.5, 1.6, 0.8]], [10.6, [1.9, 1.8, 0.8]], [12.0, [1.75, 1.65, 0.5]],
]);
function posicionarCamera(t) {
  const p = camPos.at(t), a = camAlvo.at(t);
  // "câmera na mão" bem sutil: ruído suave de baixa frequência
  const n = 0.012;
  camera.position.set(p[0] + M.ruido(t * 0.45, 1) * n, p[1] + M.ruido(t * 0.4, 2) * n, p[2]);
  camera.lookAt(a[0] + M.ruido(t * 0.35, 3) * n, a[1] + M.ruido(t * 0.3, 4) * n, a[2]);
}

function encarar(obj) { const p = obj.grupo.position; obj.grupo.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function atualizar(obj, st, pos, esc = [1, 1], rot = 0) {
  obj.grupo.position.copy(pos); obj.grupo.scale.set(esc[0], esc[1], 1); obj.mesh.rotation.z = rot; encarar(obj);
  obj.draw(obj.ctx, st); obj.tex.needsUpdate = true;
}

// piscada com pálpebra: fecha 50 ms, segura 30 ms, abre 90 ms; intervalo irregular
function piscada(t, semente) {
  const per = 2.9 + semente * 0.37, base = t + semente * 1.3, k = Math.floor(base / per);
  const local = base - k * per - (M.ruido(k, semente) * 0.5 + 0.5) * 0.8;
  if (local < 0 || local > 0.17) return 0;
  return local < 0.05 ? local / 0.05 : local < 0.08 ? 1 : 1 - (local - 0.08) / 0.09;
}
// lip-sync estilizado: troca de boca a 12 trocas/s, sequência pseudoaleatória sem repetição imediata
const BOCAS = ['talk', 'open', 'o', 'talk', 'smile', 'open'];
function boca(t, a, b) {
  if (t < a || t > b) return null;
  const i = Math.floor(t * 12); const h = Math.sin(i * 91.7) * 1e4; return BOCAS[Math.floor((h - Math.floor(h)) * BOCAS.length)];
}

// ---------- Nina: caminhada com desaceleração real ----------
const N_X0 = -4.5, N_XF = 0.8, N_TA = 2.4, N_TD = 1.3;              // anda em velocidade constante, freia em 1,3 s
const N_V0 = (N_XF - N_X0) / (N_TA + N_TD / 2);
function ninaAndar(t) {
  if (t < N_TA) return { x: N_X0 + N_V0 * t, v: N_V0 };
  const u = M.clamp((t - N_TA) / N_TD);           // frenagem em S: velocidade = v0·(1 − smoothstep)
  return { x: N_X0 + N_V0 * N_TA + N_V0 * N_TD * (u - u ** 3 + u ** 4 / 2), v: N_V0 * (1 - (3 * u * u - 2 * u ** 3)) };
}
const PASSO = 0.55; // metros por passo → fase da perna amarrada à distância (pé não desliza)

// ---------- pulo para os ombros do Tito ----------
const TITO = new THREE.Vector3(1.9, CHAO, 0.85);
const PULO = { prep: 8.7, sai: 9.0, chega: 9.55, alturaOmbro: 0.98, arco: 0.55 };

// confete: explosão com gravidade + arrasto (solução analítica)
const rcf = M.rng(42);
confete.forEach(m => {
  const a = rcf() * Math.PI * 2, s = 1.5 + rcf() * 2.5;
  m.userData = { vx: Math.cos(a) * s * 0.8, vy: 2.5 + rcf() * 3, vz: Math.sin(a) * s * 0.5, k: 1.4 + rcf() * 0.8, gir: 2 + rcf() * 6, fase: rcf() * 6, atraso: rcf() * 0.25 };
});
const ORIGEM_CONF = new THREE.Vector3(1.9, 2.9, 0.9);

// ---------- estado da cena em função de t (função pura) ----------
function simular(t) {
  posicionarCamera(t);
  nuvens.forEach((n, k) => n.position.x = -24 + k * 8 + t * 0.25);

  // ===== Tito
  const pousou = t - PULO.chega;
  const titoBalanco = Math.sin(t * 2 * Math.PI * 1.3) * 0.032 * M.envelope(t, PULO.chega, 99, 0.5) + M.ruido(t * 2, 9) * 0.008 * M.envelope(t, PULO.chega, 99, 0.5);
  const titoPeso = pousou > 0 ? 1 - 0.09 * (1 - M.mola(pousou, 3.2, 0.35)) : 1;      // amassa com o peso da Nina
  const titoSt = {
    t, blink: piscada(t, 1),
    gaze: [M.canal([[0, 0.2], [4.0, -0.8], [5.3, 0.3], [7.4, -0.5], [9.6, -0.2]], t, 5, 0.8), M.canal([[0, -1], [4.0, 0], [5.3, -1], [7.4, -0.5], [9.6, -0.8]], t, 5, 0.8)],
    brow: t < 8.6 ? 'worried' : 'happy',
    mouth: t < 4.6 ? 'sad' : boca(t, 5.35, 6.4) || (t < 8.6 ? 'sad' : t < 9.6 ? 'o' : 'grin'),
    armR: M.canal([[0, 0.18], [5.3, 2.6], [7.4, 0.18], [8.95, 2.3]], t, 2.6, 0.5) + Math.sin((t - 5.3) * 2 * Math.PI * 1.1) * 0.08 * M.envelope(t, 5.4, 7.3),
    armL: M.canal([[0, 0.18], [8.95, 2.3]], t, 2.6, 0.5),
  };
  if (t > 9.9) titoSt.eyes = Math.sin(t * 2 * Math.PI * 1.3) > 0.2 ? 'joy' : '';
  atualizar(tito, titoSt, TITO, [1 / Math.sqrt(titoPeso), titoPeso], titoBalanco);

  // ===== Nina
  const anda = ninaAndar(t);
  let nx = anda.x, ny = CHAO, nz = 0.9, esc = [1, 1], rot = -0.06 * anda.v / N_V0;    // inclina para a frente ao andar
  const fase = (anda.x - N_X0) / PASSO * Math.PI;
  const amp = M.clamp(anda.v / N_V0 * 1.15);
  rot += 0.025 * (1 - M.mola(t - (N_TA + N_TD), 2.2, 0.35)) * (t > N_TA + N_TD ? 1 : 0); // assenta ao parar
  const nSt = {
    t, walk: fase, walkAmp: amp, blink: piscada(t, 0),
    gaze: [M.canal([[0, 1], [5.3, 0.5], [7.6, 0], [8.1, 0.8], [9.0, 0.3], [10.2, 0]], t, 5, 0.75), M.canal([[0, 0], [5.3, -1], [8.1, -0.4], [9.0, -1], [10.2, 0]], t, 5, 0.75)],
    brow: 'neutral', mouth: 'smile', wide: M.canal([[0, 0], [8.1, 1], [9.0, 0]], t, 6, 0.6),
  };
  // braços: balanço oposto às pernas durante a caminhada + poses com mola
  const balanco = Math.sin(fase) * 0.28 * amp;
  let armR = M.canal([[0, 0.18], [3.75, 2.45], [5.25, 0.18], [8.1, 2.8], [8.7, 0.7], [9.0, 2.9], [9.6, 3.0]], t, 2.8, 0.5);
  let armL = M.canal([[0, 0.18], [8.7, 0.7], [9.0, 2.2], [9.6, 2.6]], t, 2.8, 0.5);
  armR += -balanco + Math.sin((t - 3.8) * 2 * Math.PI * 1.9) * 0.32 * M.envelope(t, 3.85, 5.2, 0.3, 0.3);   // aceno
  armL += balanco + Math.sin((t - 9.8) * 2 * Math.PI * 1.6) * 0.18 * M.envelope(t, 9.8, 12.5, 0.4);       // comemora
  nSt.armR = armR; nSt.armL = armL;
  if (t >= 3.6 && t < 5.3) { nSt.mouth = boca(t, 3.9, 5.0) || 'grin'; nSt.brow = 'happy'; }
  if (t >= 5.3 && t < 7.6) { nSt.brow = 'worried'; nSt.mouth = t < 6.4 ? 'o' : 'sad'; }
  if (t >= 8.05 && t < 9.0) { nSt.brow = 'happy'; nSt.mouth = 'grin'; }

  // pulo: antecipação (agacha) → voo parabólico com esticada → aterrissa amassando → acompanha o Tito
  if (t >= PULO.prep) {
    nSt.walk = null; nSt.mouth = 'grin'; nSt.brow = 'happy';
    const agacha = M.seg(t, PULO.prep, PULO.sai, M.ease.inOutSine) * (1 - M.seg(t, PULO.sai, PULO.sai + 0.05, M.ease.linear));
    const y0 = CHAO, y1 = CHAO + PULO.alturaOmbro, x0 = N_XF;
    if (t < PULO.sai) { esc = [1 + 0.1 * agacha, 1 - 0.14 * agacha]; }
    else if (t < PULO.chega) {
      const s = (t - PULO.sai) / (PULO.chega - PULO.sai);
      const sx = 0.7 * s + 0.3 * M.ease.inOutSine(s);                                          // decolagem/pouso menos secos
      nx = M.lerp(x0, TITO.x, sx); nz = M.lerp(0.9, TITO.z - 0.06, sx);                       // horizontal constante (balística)
      ny = y0 + (y1 - y0) * s + 4 * PULO.arco * s * (1 - s);
      const vy = (y1 - y0) + 4 * PULO.arco * (1 - 2 * s), vmax = (y1 - y0) + 4 * PULO.arco;
      const estica = 1 + 0.13 * Math.abs(vy) / vmax;
      const kd = M.seg(t, PULO.sai, PULO.sai + 0.07, M.ease.inOutSine);                    // amassado → esticado em ~4 frames
      const sy = M.lerp(0.86, estica, kd), sxx = M.lerp(1.1, 1 / Math.sqrt(estica), kd);
      esc = [sxx, sy]; rot = -0.12 * (1 - s) * kd + 0.05 * s;               // gira levemente no ar
    } else {
      // monta nos ombros: acompanha a rotação do Tito em torno da base dele
      const h = PULO.alturaOmbro * titoPeso;
      nx = TITO.x - Math.sin(titoBalanco) * h; ny = CHAO + Math.cos(titoBalanco) * h; nz = TITO.z - 0.06;
      const imp = 1 - M.mola(pousou, 3.5, 0.4);                                              // amassa ao pousar e volta com mola
      const sy = 1 - 0.15 * imp; esc = [1 / Math.sqrt(sy), sy];
      rot = titoBalanco + 0.05 * (1 - M.mola(pousou, 2.5, 0.5));
      nSt.gaze = [M.canal([[0, 0.3], [10.2, 0]], t, 4, 0.8), M.canal([[0, -1], [10.2, 0]], t, 4, 0.8)];
      if (t > 10.2) nSt.eyes = Math.sin(t * 2 * Math.PI * 1.3 + 1) > 0.2 ? 'joy' : '';
    }
  }
  atualizar(nina, nSt, new THREE.Vector3(nx, ny, nz), esc, rot);

  // ===== Dona Lurdes
  const lSt = {
    t, blink: piscada(t, 2), can: true,
    pour: M.canal([[0, 0.4], [3.0, 0]], t, 2, 0.9) + Math.sin(t * 3) * 0.08 * M.envelope(t, -1, 3.0),
    armR: M.canal([[0, 0.95], [9.7, 2.4]], t, 2.4, 0.5) + Math.sin(t * 2 * Math.PI * 1.6) * 0.22 * M.envelope(t, 9.9, 13, 0.4),
    armL: M.canal([[0, 0.25], [3.7, 2.45], [5.0, 0.25], [9.7, 2.4]], t, 2.6, 0.5) + Math.sin((t - 3.8) * 2 * Math.PI * 1.7) * 0.3 * M.envelope(t, 3.8, 5.0, 0.3, 0.3) - Math.sin(t * 2 * Math.PI * 1.6) * 0.22 * M.envelope(t, 9.9, 13, 0.4),
    gaze: [M.canal([[0, -0.6], [3.0, 1], [8.6, 1]], t, 4, 0.8), M.canal([[0, 0.6], [3.0, -0.4], [8.6, 0]], t, 4, 0.8)],
    mouth: t > 9.6 ? 'grin' : t > 5.3 && t < 8 ? 'o' : 'smile', brow: t > 9.6 ? 'happy' : 'neutral',
  };
  const pulinho = Math.abs(Math.sin(t * 2 * Math.PI * 1.6)) * 0.035 * M.envelope(t, 9.9, 13, 0.4);
  atualizar(lurdes, lSt, new THREE.Vector3(-1.6, CHAO + pulinho, -0.3));

  // sombras de contato (encolhem com a altura)
  const alt = ny - CHAO;
  sNina.position.set(nx, CHAO + 0.003, nz + 0.05); sNina.scale.setScalar(t >= PULO.chega ? 0.001 : Math.max(0.35, 1 - alt * 0.6));
  sTito.position.set(TITO.x, CHAO + 0.003, TITO.z + 0.05); sLurdes.position.set(-1.6, CHAO + 0.003, -0.25);

  // ===== balão de fala: entra com mola, flutua, sai rápido
  const sb = M.mola(t - 3.9, 3.0, 0.45) * (1 - M.mola(t - 5.0, 4.5, 1));
  balao.grupo.visible = sb > 0.01;
  if (balao.grupo.visible) { balao.grupo.position.set(nx - 0.15, CHAO + 1.55 + Math.sin(t * 3) * 0.01, nz + 0.1); balao.grupo.scale.setScalar(sb); encarar(balao); balao.draw(balao.ctx); balao.tex.needsUpdate = true; }

  // ===== lâmpada da ideia
  const sl = M.mola(t - 8.0, 3.2, 0.38) * (1 - M.mola(t - 8.9, 5, 1));
  lampada.grupo.visible = sl > 0.01;
  if (lampada.grupo.visible) {
    lampada.grupo.position.set(nx, ny + 1.6 + Math.sin(t * 4) * 0.012, nz + 0.1); lampada.grupo.scale.setScalar(sl); encarar(lampada);
    lampada.draw(lampada.ctx, 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.2))); lampada.tex.needsUpdate = true;
  }

  // ===== pipa: vento com ruído; pegada em arco até a mão
  const presa = fioBaixo.reduce((a, b) => Math.abs(b.x - 2.05) < Math.abs(a.x - 2.05) ? b : a);
  const noFio = new THREE.Vector3(presa.x + 0.25 + M.ruido(t * 0.8, 5) * 0.04, presa.y - 0.6, presa.z - 0.1);
  const mao = new THREE.Vector3(nx + 0.38, ny + 1.5 * esc[1] + 0.02, nz + 0.05);
  const kp = M.seg(t, 9.7, 10.2, M.ease.inOutCubic);
  const pipaPos = noFio.clone().lerp(mao, kp); pipaPos.y += Math.sin(Math.PI * kp) * 0.12;
  const vento = M.ruido(t * 1.4, 6) * 0.16 + Math.sin(t * 2 * Math.PI * 1.15) * 0.05;
  const ang = M.lerp(vento, Math.sin(t * 2 * Math.PI * 0.9) * 0.1, kp);
  pipa.grupo.position.copy(pipaPos); encarar(pipa); pipa.mesh.rotation.z = ang; pipa.draw(pipa.ctx); pipa.tex.needsUpdate = true;
  linhaPipa.visible = kp < 0.35;
  if (linhaPipa.visible) { const a = presa, b = pipaPos; linhaPipa.position.copy(a).add(b).multiplyScalar(0.5); linhaPipa.scale.y = a.distanceTo(b); linhaPipa.lookAt(b); linhaPipa.rotateX(Math.PI / 2); }
  // rabiola: cada pedaço segue o anterior com atraso (onda que desce)
  rabiola.forEach((m, k) => {
    const atraso = k * 0.09, tt = t - atraso;
    m.position.set(pipaPos.x + Math.sin(tt * 4.2) * 0.05 * k + M.ruido(tt * 1.4, 6) * 0.05 * k, pipaPos.y - 0.78 - k * 0.11, pipaPos.z);
    m.rotation.set(0, Math.sin(tt * 3 + k) * 0.6, Math.sin(tt * 5) * 0.5);
  });

  // ===== confete com gravidade e arrasto
  const g = 6.0;
  confete.forEach(m => {
    const u = m.userData, tt = t - 9.9 - u.atraso; m.visible = tt > 0;
    if (!m.visible) return;
    const k = u.k, e = (1 - Math.exp(-k * tt)) / k, vt = -g / k;                 // velocidade terminal
    m.position.set(ORIGEM_CONF.x + u.vx * e + Math.sin(tt * 3 + u.fase) * 0.12 * Math.min(1, tt),
      ORIGEM_CONF.y + vt * tt + (u.vy - vt) * e, ORIGEM_CONF.z + u.vz * e);
    m.rotation.set(tt * u.gir, tt * u.gir * 0.6, u.fase + tt * 1.5);
  });
  vasos.forEach((v, k) => v.scale.setScalar(1 + Math.sin(t * 2 + k) * 0.02));
  return { nx, ny, armR, sy: esc[1] };
}

// ---------- composição: motion blur por acumulação + vinheta + textos ----------
const acum = document.createElement('canvas'); acum.width = W; acum.height = H; const ax = acum.getContext('2d');
const final = document.createElement('canvas'); final.width = W; final.height = H; document.body.appendChild(final);
const fx = final.getContext('2d');
const legendas = [
  [0.4, 1.7, 'Toda tarde'], [1.7, 2.9, 'a Nina passava'], [2.9, 3.8, 'pela rua.'], [3.9, 5.2, 'Oi, Tito!'],
  [5.3, 6.3, 'Mas a pipa'], [6.3, 7.4, 'tava presa no fio.'], [7.5, 8.1, 'Até que...'], [8.1, 9.6, 'IDEIA!', true],
  [9.8, 11.9, 'Time da rua!', true],
];
function texto(s, y, tam, cor, contorno, rot = 0, escala = 1, alpha = 1) {
  fx.save(); fx.globalAlpha = alpha; fx.translate(W / 2, y); fx.rotate(rot); fx.scale(escala, escala);
  fx.font = `900 ${tam}px "DejaVu Sans", sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle';
  fx.lineJoin = 'round'; fx.lineWidth = tam * 0.22; fx.strokeStyle = contorno; fx.strokeText(s, 0, 0);
  fx.fillStyle = cor; fx.fillText(s, 0, 0); fx.restore();
}
function compor(t) {
  fx.drawImage(acum, 0, 0);
  const v = fx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,30,0.28)'); fx.fillStyle = v; fx.fillRect(0, 0, W, H);
  // título: entra com mola (escala e queda), sai com ease
  const ent = M.mola(t - 0.15, 2.2, 0.5), sai = M.seg(t, 2.9, 3.35, M.ease.inCubic);
  if (ent > 0.01 && sai < 1) {
    const a = M.clamp(ent * 1.5) * (1 - sai), e = (0.6 + 0.4 * ent) * (1 - 0.15 * sai);
    texto('A PIPA', 140 - 30 * (1 - ent) - 40 * sai, 92, '#f5c430', '#1e2a5a', -0.05, e, a);
    texto('PRESA', 240 - 20 * (1 - M.mola(t - 0.25, 2.2, 0.5)) - 40 * sai, 92, '#ffffff', '#1e2a5a', -0.05, 0.6 + 0.4 * M.mola(t - 0.25, 2.2, 0.5) * (1 - 0.15 * sai), a);
  }
  // legendas: pop com mola + fade curto na entrada e na saída
  for (const [a0, b0, s, dest] of legendas) if (t >= a0 - 0.01 && t < b0) {
    const pop = 0.82 + 0.18 * M.mola(t - a0, 4.5, 0.5), al = M.seg(t, a0, a0 + 0.06, M.ease.linear) * (1 - M.seg(t, b0 - 0.06, b0, M.ease.linear));
    texto(s, H * 0.62 + 10 * (1 - M.mola(t - a0, 4.5, 0.8)), dest ? 74 : 54, dest ? '#f5c430' : '#ffffff', '#111', 0, pop, al);
  }
}

export function renderFrame(i, { blur = true } = {}) {
  const t = i / FPS, n = blur ? SUBAMOSTRAS : 1;
  let dbg;
  for (let k = 0; k < n; k++) {
    const tk = n === 1 ? t : t + ((k + 0.5) / n - 0.5) * OBTURADOR / FPS;
    const d = simular(tk); if (k === Math.floor(n / 2)) dbg = d;
    renderer.render(scene, camera);
    ax.globalAlpha = 1 / (k + 1); ax.drawImage(gl, 0, 0);      // média acumulada dos subframes
  }
  ax.globalAlpha = 1;
  compor(t);
  window.__dbg = { t, cam: camera.position.toArray(), ...(dbg || {}) };
  return final;
}
// amostra só o movimento (sem renderizar), para os gráficos de análise
export function amostrar(t) { const d = simular(t); return { t, cam: camera.position.toArray(), ...d }; }
export const totalFrames = FPS * DURACAO;
