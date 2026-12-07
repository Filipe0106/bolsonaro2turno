// Cena 3D (three.js) com personagens 2D como recortes de papel (billboards) dentro dela.
// renderFrame(i) é determinístico: o mesmo frame sempre gera a mesma imagem.
import * as THREE from 'three';
import { drawNina, drawTito, drawLurdes, drawBulb, drawBubble, drawKite, O } from '../personagens.js';

export const W = 720, H = 1280, FPS = 30, DURACAO = 12;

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

// ---------- câmera: quadros-chave ----------
const camKeys = [
  [0.0, [-5.4, 1.3, 5.4], [-4.0, 1.0, 0.5]],
  [3.5, [-0.7, 1.35, 5.0], [0.1, 1.0, 0.8]],
  [5.6, [0.9, 1.3, 4.6], [1.3, 1.1, 0.9]],
  [7.0, [1.3, 1.25, 4.6], [2.2, 2.45, 1.2]],
  [8.6, [0.5, 1.4, 4.4], [0.9, 1.25, 0.8]],
  [10.0, [1.7, 1.8, 5.6], [1.9, 1.8, 0.8]],
  [12.0, [1.4, 1.9, 6.8], [1.7, 1.65, 0.5]],
];
function camera_em(t) {
  let i = 0; while (i < camKeys.length - 2 && t > camKeys[i + 1][0]) i++;
  const [t0, p0, l0] = camKeys[i], [t1, p1, l1] = camKeys[i + 1];
  const k = seg(t, t0, t1);
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
}

function encarar(obj) { // gira só no eixo Y, como recorte de papel em pé
  const p = obj.grupo.position; obj.grupo.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
}
function atualizar(obj, st, pos, escala = [1, 1]) {
  obj.grupo.position.copy(pos); obj.grupo.scale.set(escala[0], escala[1], 1); encarar(obj);
  obj.draw(obj.ctx, st); obj.tex.needsUpdate = true;
}
const piscar = (t, off) => ((t + off) % 3.1) < 0.12;
const falar = (t, a, b) => t > a && t < b ? ['talk', 'open', 'smile', 'open', 'o', 'talk'][Math.floor(t * 9) % 6] : null;

// ---------- overlay 2D: legenda e título ----------
const final = document.createElement('canvas'); final.width = W; final.height = H; document.body.appendChild(final);
const fx = final.getContext('2d');
const legendas = [
  [0.4, 1.7, 'Toda tarde'], [1.7, 2.9, 'a Nina passava'], [2.9, 3.8, 'pela rua.'], [3.9, 5.2, 'Oi, Tito!'],
  [5.3, 6.3, 'Mas a pipa'], [6.3, 7.4, 'tava presa no fio.'], [7.5, 8.2, 'Até que...'], [8.2, 9.6, 'IDEIA!', true],
  [9.8, 11.9, 'Time da rua!', true],
];
function texto(t, s, y, tam, cor, contorno = O, rot = 0, escala = 1) {
  fx.save(); fx.translate(W / 2, y); fx.rotate(rot); fx.scale(escala, escala);
  fx.font = `900 ${tam}px "DejaVu Sans", sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle';
  fx.lineJoin = 'round'; fx.lineWidth = tam * 0.22; fx.strokeStyle = contorno; fx.strokeText(s, 0, 0);
  fx.fillStyle = cor; fx.fillText(s, 0, 0); fx.restore();
}
function overlay(t) {
  fx.drawImage(gl, 0, 0);
  // vinheta leve
  const v = fx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,30,0.28)'); fx.fillStyle = v; fx.fillRect(0, 0, W, H);
  // título
  const a = seg(t, 0.1, 0.5) * (1 - seg(t, 3.0, 3.4));
  if (a > 0) { fx.globalAlpha = a; const pop = 0.8 + 0.2 * smooth(seg(t, 0.1, 0.4) * 1.3); texto(t, 'A PIPA', 140, 92, '#f5c430', '#1e2a5a', -0.05, pop); texto(t, 'PRESA', 240, 92, '#ffffff', '#1e2a5a', -0.05, pop); fx.globalAlpha = 1; }
  // legenda
  for (const [a0, b0, s, destaque] of legendas) if (t >= a0 && t < b0) {
    const pop = 1 + 0.12 * (1 - seg(t, a0, a0 + 0.15));
    texto(t, s, H * 0.62, destaque ? 74 : 54, destaque ? '#f5c430' : '#ffffff', '#111', 0, pop);
  }
}

// ---------- linha do tempo ----------
export function renderFrame(i) {
  const t = i / FPS;
  camera_em(t);
  nuvens.forEach((n, k) => n.position.x = -24 + k * 8 + t * 0.25);

  // --- Tito: parado sob o poste, triste olhando a pipa; depois carrega a Nina
  const titoX = 1.9, titoZ = 0.85;
  const carregando = t > 9.0;
  const titoSt = {
    t, blink: piscar(t, 0.7), gaze: t < 4 ? [0.2, -1] : t < 5.3 ? [-0.8, 0] : t < 7.4 ? [0.3, -1] : [-0.4, -0.6],
    brow: t < 8.6 ? 'worried' : 'happy', mouth: t < 4.6 ? 'sad' : falar(t, 5.3, 6.4) || (t < 8.6 ? 'sad' : t < 9.6 ? 'o' : 'grin'),
    armR: t > 5.3 && t < 7.4 ? 2.6 : carregando ? 2.3 : 0.18, armL: carregando ? 2.3 : 0.18,
  };
  if (t > 9.8) titoSt.eyes = Math.floor(t * 4) % 2 ? 'joy' : '';
  const titoWob = carregando ? Math.sin(t * 9) * 0.035 : 0;
  atualizar(tito, titoSt, new THREE.Vector3(titoX, CHAO, titoZ));
  tito.mesh.rotation.z = titoWob;

  // --- Nina: entra andando, cumprimenta, olha a pipa, tem a ideia, sobe nos ombros
  const kAnda = seg(t, 0.0, 3.6);
  let nx = lerp(-6.5, 0.8, (t / 3.6 < 1 ? t / 3.6 : 1)), ny = CHAO, nz = 0.9;
  const andando = t < 3.6;
  let nSt = { t, walk: andando ? t * 9 : null, blink: piscar(t, 0), gaze: [1, 0], brow: 'neutral', mouth: 'smile' };
  if (t >= 3.6 && t < 5.3) { nSt.armR = 2.4 + Math.sin(t * 12) * 0.35; nSt.mouth = falar(t, 3.9, 5.0) || 'grin'; nSt.brow = 'happy'; }
  if (t >= 5.3 && t < 7.6) { nSt.gaze = [0.5, -1]; nSt.brow = 'worried'; nSt.mouth = t < 6.4 ? 'o' : 'sad'; }
  if (t >= 7.6 && t < 8.1) { nSt.gaze = [0, -1]; nSt.brow = 'neutral'; nSt.mouth = 'smile'; }
  if (t >= 8.1 && t < 9.0) { nSt.gaze = [0.8, -0.4]; nSt.brow = 'happy'; nSt.mouth = 'grin'; nSt.eyes = 'wide'; nSt.armR = 2.8; }
  // pulo para os ombros do Tito (9.0 → 9.6)
  let escN = [1, 1];
  if (t >= 8.8) {
    const kp = seg(t, 9.0, 9.6);
    const agach = t < 9.0 ? seg(t, 8.8, 9.0) : 1 - seg(t, 9.0, 9.1);
    escN = [1 + 0.08 * agach, 1 - 0.12 * agach];
    nx = lerp(0.8, titoX, kp);
    const topo = CHAO + 0.98;
    ny = lerp(CHAO, topo, kp) + Math.sin(Math.PI * kp) * 0.9;
    nz = lerp(0.9, titoZ - 0.06, kp);
    if (t > 9.6) { nx = titoX + Math.sin(t * 9) * 0.035 * 0.8; ny = topo + Math.abs(Math.sin(t * 9)) * 0.02; }
    nSt.walk = null; nSt.armR = t < 9.6 ? 2.9 : 3.0; nSt.armL = t < 9.6 ? 2.2 : 2.6 + Math.sin(t * 10) * 0.2;
    nSt.mouth = 'grin'; nSt.brow = 'happy'; nSt.gaze = t < 10.2 ? [0.3, -1] : [0, 0];
    if (t > 10.2) nSt.eyes = Math.floor(t * 4 + 1) % 2 ? 'joy' : '';
  }
  atualizar(nina, nSt, new THREE.Vector3(nx, ny, nz), escN);

  // --- Dona Lurdes: rega as plantas; acena; bate palmas no final
  const lSt = { t, blink: piscar(t, 1.4), can: t < 9.6, armR: t < 9.6 ? 0.95 : 2.4 + Math.sin(t * 14) * 0.25, armL: t < 9.6 ? 0.25 : 2.4 - Math.sin(t * 14) * 0.25,
    pour: t < 3.0 ? 0.35 + Math.sin(t * 3) * 0.1 : 0, gaze: t < 3 ? [-0.6, 0.6] : t < 8.6 ? [1, -0.4] : [1, 0], mouth: t > 9.6 ? 'grin' : t > 5.3 && t < 8 ? 'o' : 'smile',
    brow: t > 9.6 ? 'happy' : 'neutral', clap: t > 9.6 };
  if (t > 3.6 && t < 5.0) { lSt.armL = 2.5 + Math.sin(t * 11) * 0.3; }
  atualizar(lurdes, lSt, new THREE.Vector3(-1.6, CHAO, -0.3));

  // sombras no chão
  sNina.position.set(nx, CHAO + 0.003, nz + 0.05); sNina.scale.setScalar(t > 9.0 ? 0.001 : 1 - (ny - CHAO) * 0.5);
  sTito.position.set(titoX, CHAO + 0.003, titoZ + 0.05); sLurdes.position.set(-1.6, CHAO + 0.003, -0.25);

  // balão "Oi, Tito!"
  balao.grupo.visible = t > 3.9 && t < 5.1;
  if (balao.grupo.visible) { const s = 0.3 + 0.7 * smooth(seg(t, 3.9, 4.05) * 1.2); balao.grupo.position.set(nx - 0.15, CHAO + 1.55, nz + 0.1); balao.grupo.scale.setScalar(s); encarar(balao); balao.draw(balao.ctx); balao.tex.needsUpdate = true; }

  // lâmpada da ideia (pop com overshoot)
  lampada.grupo.visible = t > 8.0 && t < 9.1;
  if (lampada.grupo.visible) {
    const k = seg(t, 8.0, 8.15); const s = k < 1 ? k * 1.2 : 1 + 0.08 * Math.sin((t - 8.15) * 20) * Math.exp(-(t - 8.15) * 5);
    lampada.grupo.position.set(nx, CHAO + 1.6, nz + 0.1); lampada.grupo.scale.setScalar(Math.max(s, 0.001)); encarar(lampada);
    lampada.draw(lampada.ctx, 0.6 + 0.4 * Math.abs(Math.sin(t * 8))); lampada.tex.needsUpdate = true;
  }

  // pipa: presa no fio balançando; depois na mão da Nina
  const presa = fioBaixo.reduce((a, b) => Math.abs(b.x - 2.05) < Math.abs(a.x - 2.05) ? b : a);
  let pipaPos, ang;
  if (t < 9.75) { pipaPos = new THREE.Vector3(presa.x + 0.25, presa.y - 0.6, presa.z - 0.1); ang = Math.sin(t * 2.6) * 0.18 + Math.sin(t * 7.1) * 0.05; }
  else {
    const k = seg(t, 9.75, 10.2);
    const mao = new THREE.Vector3(nx + 0.38, ny + 1.55, nz + 0.05);
    pipaPos = new THREE.Vector3(presa.x + 0.25, presa.y - 0.6, presa.z - 0.1).lerp(mao, k);
    ang = Math.sin(t * 6) * 0.12;
  }
  pipa.grupo.position.copy(pipaPos); encarar(pipa); pipa.mesh.rotation.z = ang; pipa.draw(pipa.ctx); pipa.tex.needsUpdate = true;
  // linha da pipa até o fio (some quando solta)
  linhaPipa.visible = t < 9.75;
  if (linhaPipa.visible) { const a = presa, b = pipaPos; linhaPipa.position.copy(a).add(b).multiplyScalar(0.5); linhaPipa.scale.y = a.distanceTo(b); linhaPipa.lookAt(b); linhaPipa.rotateX(Math.PI / 2); }
  // rabiola
  rabiola.forEach((m, k) => {
    const base = pipaPos.clone(); base.y -= 0.78;
    m.position.set(base.x + Math.sin(t * 4 + k * 0.8) * 0.06 * k, base.y - k * 0.11, base.z);
    m.rotation.set(0, Math.sin(t * 3 + k), Math.sin(t * 5 + k) * 0.6);
  });

  // confete
  confete.forEach(m => {
    const u = m.userData, tt = t - 9.9 - u.d;
    m.visible = tt > 0;
    if (m.visible) { m.position.set(u.x + Math.sin(tt * u.s + u.f) * 0.3, 4.5 - tt * u.v, u.z); m.rotation.set(tt * u.s, tt * u.s * 0.7, u.f); }
  });

  vasos.forEach((v, k) => v.scale.setScalar(1 + Math.sin(t * 2 + k) * 0.02));

  if (window.__soMov) { return { t, cam: camera.position.toArray(), nx, ny, armR: nSt.armR ?? 0.18, sy: escN[1] }; }
  renderer.render(scene, camera);
  overlay(t);
  return final;
}

export const totalFrames = FPS * DURACAO;
