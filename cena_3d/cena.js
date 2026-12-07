// Cena 3D (three.js) com personagens 2D como recortes (billboards) — versão 3, fiel à biblioteca.
// Referências: biblioteca/estilo/ESTILO.md, expressoes/CATALOGO.md, personagens/CATALOGO.md,
// ambientes/CATALOGO.md (Rua do bairro) e elementos/CATALOGO.md.
// renderFrame(i) é determinístico: o mesmo frame sempre gera a mesma imagem.
import * as THREE from 'three';
import { drawNina, drawTito, drawLurdes, drawBulb, drawBubble, drawKite, O, escurece } from './personagens.js';
import * as M from './movimento.js';

export const W = 720, H = 1280, FPS = 60, DURACAO = 12;
export const SUBAMOSTRAS = 4, OBTURADOR = 0.5; // motion blur: 4 subframes, obturador de 180°

// ---------- paleta da biblioteca (ESTILO.md §2) ----------
const P = {
  ceu: '#9ecdea', asfalto: '#4a4d5e', calcada: '#cbc4ba', telhado: '#c17253', branco: '#eeeeec',
  amarelo: '#ecc86f', amareloForte: '#e5c439', verde: '#319858', vermelho: '#d94b4b', creme: '#f0eadd',
  tijolo: '#bd6c4d', veneziana: '#417b6b', madeira: '#86523d', marinho: '#1e2a5a',
};

// ---------- renderer e passes ----------
const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; // sombra de borda firme (1 tom)
renderer.outputColorSpace = THREE.SRGBColorSpace;
const rtCor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNor = new THREE.WebGLRenderTarget(W, H, { depthTexture: new THREE.DepthTexture(W, H) });

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 120);

// céu: azul claro da biblioteca com leve variação vertical
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8cc3e6'); g.addColorStop(0.55, P.ceu); g.addColorStop(1, '#bfe0f2');
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;
}

// luz: ambiente forte + sol fraco → cor chapada e uma sombra de tom único
scene.add(new THREE.HemisphereLight('#ffffff', '#e4dccf', 2.3));
const sol = new THREE.DirectionalLight('#fffaf0', 0.95);
sol.position.set(-8, 14, 10); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 12, bottom: -6, near: 1, far: 50 });
sol.shadow.bias = -0.0006; scene.add(sol);

// material "toon" de 2 tons (luz / sombra) — cel-shading de 1 tom
const grad = new THREE.DataTexture(new Uint8Array([158, 158, 158, 255, 255, 255, 255, 255]), 2, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const mats = {};
const toon = (col, map) => {
  const k = col + (map ? map.uuid : '');
  return mats[k] || (mats[k] = new THREE.MeshToonMaterial({ color: map ? '#ffffff' : col, map: map || null, gradientMap: grad }));
};

// ---------- texturas (canvas) ----------
const PXM = 96; // pixels por metro
function texCanvas(wm, hm, desenho, repetir = null) {
  const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(wm * PXM)); c.height = Math.max(8, Math.round(hm * PXM));
  desenho(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repetir); }
  return t;
}
const rs = M.rng(99);
function pintas(x, w, h, n, cores, r = 1.5) { // granulado de papel/reboco
  for (let i = 0; i < n; i++) { x.fillStyle = cores[i % cores.length]; x.beginPath(); x.arc(rs() * w, rs() * h, r * (0.5 + rs()), 0, 7); x.fill(); }
}
const texParede = (cor, w, h, tipo) => texCanvas(w, h, (x, cw, ch) => {
  x.fillStyle = cor; x.fillRect(0, 0, cw, ch);
  if (tipo === 'tabuas') { x.fillStyle = escurece(cor, 0.1); for (let y = ch; y > 0; y -= 0.24 * PXM) x.fillRect(0, y - 3, cw, 3); }
  pintas(x, cw, ch, cw * ch / 260, ['rgba(36,30,43,0.05)', 'rgba(255,255,255,0.1)']);
  x.fillStyle = escurece(cor, 0.16); x.fillRect(0, ch - 0.28 * PXM, cw, 0.28 * PXM);           // rodapé
  x.fillStyle = 'rgba(36,30,43,0.55)'; x.fillRect(0, ch - 0.28 * PXM - 3, cw, 3);
});
const texTelhado = texCanvas(1, 1, (x, w, h) => {
  x.fillStyle = P.telhado; x.fillRect(0, 0, w, h);
  x.strokeStyle = escurece(P.telhado, 0.22); x.lineWidth = 3;
  for (let j = 0; j < 4; j++) { const y = (j + 1) * h / 4; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke();
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * w / 4, y - h / 8, w / 8, 0.1, Math.PI - 0.1); x.stroke(); } }
}, [1, 1]);
const texCalcada = texCanvas(1.5, 1.5, (x, w, h) => {
  x.fillStyle = P.calcada; x.fillRect(0, 0, w, h); pintas(x, w, h, 260, ['rgba(36,30,43,0.06)', 'rgba(255,255,255,0.14)'], 1.3);
  x.fillStyle = '#ada597'; x.fillRect(0, 0, w, 3); x.fillRect(0, 0, 3, h); x.fillRect(w / 2, 0, 2, h);
}, [80 / 1.5, 4 / 1.5]);
const texAsfalto = texCanvas(2, 2, (x, w, h) => { x.fillStyle = P.asfalto; x.fillRect(0, 0, w, h); pintas(x, w, h, 500, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.08)'], 1.2); }, [40, 7]);
const texTijolo = (w, h) => texCanvas(w, h, (x, cw, ch) => {
  x.fillStyle = '#e2b79c'; x.fillRect(0, 0, cw, ch);
  const bw = 0.32 * PXM, bh = 0.13 * PXM;
  for (let j = 0, y = 0; y < ch; j++, y += bh) for (let xx = -(j % 2) * bw / 2; xx < cw; xx += bw) {
    x.fillStyle = j % 3 === 1 && (xx | 0) % 3 === 0 ? escurece(P.tijolo, 0.08) : P.tijolo; x.fillRect(xx + 2, y + 2, bw - 4, bh - 4);
  }
});
const texMadeira = texCanvas(0.5, 2, (x, w, h) => {
  x.fillStyle = '#8a6a4c'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(36,30,43,0.25)'; x.lineWidth = 2;
  for (let i = 0; i < 6; i++) { x.beginPath(); const xx = (i + 0.5) * w / 6; x.moveTo(xx, 0); x.bezierCurveTo(xx + 4, h / 3, xx - 4, h * 2 / 3, xx, h); x.stroke(); }
}, [1, 3]);
const texVeneziana = texCanvas(0.4, 0.9, (x, w, h) => {
  x.fillStyle = P.veneziana; x.fillRect(0, 0, w, h); x.fillStyle = escurece(P.veneziana, 0.35);
  for (let y = 6; y < h; y += 9) x.fillRect(3, y, w - 6, 3);
});

// ---------- geometria utilitária ----------
function box(w, h, d, col, x, y, z, { shadow = true, parent = scene, map = null } = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, toon(col, map)); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m); return m;
}

// ---------- chão: asfalto com faixa tracejada, meio-fio, calçada de placas ----------
box(80, 0.1, 14, P.asfalto, 0, -0.05, 9, { shadow: false, map: texAsfalto });
for (let x = -38; x < 40; x += 3) box(1.6, 0.02, 0.18, '#f4f1e8', x, 0.01, 8.2, { shadow: false });
box(80, 0.18, 0.25, '#b9b3aa', 0, 0.09, 2.05, { shadow: false });
box(80, 0.16, 4.0, P.calcada, 0, 0.08, 0, { shadow: false, map: texCalcada });
const CHAO = 0.16;

// ---------- casas geminadas (Rua do bairro) ----------
const r = M.rng(7);
// paredes com saturação média-baixa (≈0,3) para os personagens saltarem
const coresParede = ['#a9cfe3', '#ebb4bf', '#efd38c', '#acd3a8', '#f0c49a', '#c9b8e2', '#f2ecdf'];
const coresPorta = [P.amarelo, '#4f7fbf', '#8a5a3c', P.veneziana, '#c4504a'];
function telhado(w, d, h, x, y, z) {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.25, 0); s.lineTo(w / 2 + 0.25, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.4, bevelEnabled: false }); g.translate(0, 0, -(d + 0.4) / 2);
  const m = new THREE.Mesh(g, toon('#ffffff', texTelhado)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  scene.add(m);
  // óculo branco no frontão (como na ref. rua_bairro_V1)
  const o = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), toon('#ffffff')); o.rotation.x = Math.PI / 2;
  o.position.set(x, y + h * 0.42, z + (d + 0.4) / 2 + 0.02); scene.add(o);
}
function janela(x, y, z, w = 0.9, h = 0.9, venez = false) {
  box(w + 0.16, h + 0.16, 0.08, '#ffffff', x, y, z);
  box(w, h, 0.05, '#bfe1f2', x, y, z + 0.04);
  box(0.06, h, 0.06, '#ffffff', x, y, z + 0.07);
  box(w, 0.06, 0.06, '#ffffff', x, y, z + 0.07);
  if (venez) for (const s of [-1, 1]) box(w * 0.45, h + 0.1, 0.05, '#ffffff', x + s * (w * 0.5 + 0.08 + w * 0.225), y, z + 0.02, { map: texVeneziana });
}
function grade(x0, x1, y, z, alt = 0.7) { // varanda com grade
  box(x1 - x0, 0.08, 0.06, '#3b3f52', (x0 + x1) / 2, y + alt, z);
  box(x1 - x0 + 0.2, 0.1, 0.5, '#e8e2d6', (x0 + x1) / 2, y, z - 0.2);
  for (let x = x0; x <= x1 + 1e-6; x += 0.16) box(0.035, alt, 0.035, '#3b3f52', x, y + alt / 2, z);
}
let x = -26, idx = 0;
while (x < 26) {
  const w = 3.4 + r() * 1.6, h = 2.8 + r() * 2.2, d = 4, z = -2 - d / 2;
  const cx = x + w / 2, cor = coresParede[idx % coresParede.length];
  box(w, h, d, cor, cx, h / 2, z, { map: texParede(cor, w, h, idx % 2 ? 'tabuas' : 'reboco') });
  const frente = z + d / 2 + 0.04;
  if (idx % 3 !== 1) telhado(w, d, 1.0 + r() * 0.4, cx, h, z);
  else {
    box(w + 0.2, 0.25, d + 0.2, '#efe9dd', cx, h + 0.12, z);
    const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.62, 24), toon('#4f8fd6')); ct.position.set(cx + w * 0.25, h + 0.56, z); ct.castShadow = true; scene.add(ct); // caixa d'água azul
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), toon('#3d74b5')); tp.position.set(cx + w * 0.25, h + 0.9, z); scene.add(tp);
  }
  const px = cx - w * 0.22;
  box(0.95, 1.9, 0.1, coresPorta[idx % coresPorta.length], px, 0.95 + CHAO, frente);
  box(0.75, 0.7, 0.03, escurece(coresPorta[idx % coresPorta.length], 0.12), px, 1.35 + CHAO, frente + 0.06, { shadow: false }); // almofada da porta
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), toon(P.amareloForte)); mac.position.set(px + 0.3, 1.0 + CHAO, frente + 0.08); scene.add(mac);
  janela(cx + w * 0.2, 1.45, frente, 0.9, 0.9, idx % 3 === 2);
  if (h > 3.9) { janela(cx - w * 0.22, 3.25, frente, 0.8, 0.7); janela(cx + w * 0.2, 3.25, frente, 0.8, 0.7, idx % 2 === 0); grade(cx - w * 0.36, cx + w * 0.36, 2.55, frente + 0.45, 0.6); }
  box(1.1, 0.22, 0.3, '#a8643f', cx + w * 0.2, 0.92, frente + 0.15);   // floreira
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), toon(['#d94b4b', P.amareloForte, '#eaa0b4'][i])); f.position.set(cx + w * 0.2 - 0.35 + i * 0.35, 1.1, frente + 0.15); scene.add(f); }
  x += w; idx++;
}
// muro de tijolo baixo (ref. rua_bairro_V1)
for (const [x0, x1] of [[-10.5, -6.8], [4.4, 7.6]]) box(x1 - x0, 0.85, 0.3, '#ffffff', (x0 + x1) / 2, CHAO + 0.425, -1.75, { map: texTijolo(x1 - x0, 0.85) });

// ---------- árvores redondas, vasos ----------
function arvore(x, z, s = 1) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.6 * s, 12), toon('#8a5a3c')); t.position.set(x, 0.8 * s + CHAO, z); t.castShadow = true; scene.add(t);
  for (const [dx, dy, rr] of [[0, 2.0, 0.85], [-0.55, 1.6, 0.6], [0.55, 1.65, 0.62]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(rr * s, 24, 16), toon('#62b35f')); b.position.set(x + dx * s, dy * s + CHAO, z); b.castShadow = true; scene.add(b);
  }
}
arvore(-8.5, 1.2); arvore(6.5, 1.3, 1.1); arvore(-16, 1.2); arvore(14, 1.2);
const vasos = [];
for (const dx of [-0.9, 1.3]) {
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 20), toon('#c0602a')); v.position.set(-1.6 + dx, CHAO + 0.18, -0.75); v.castShadow = true; scene.add(v);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), toon('#62b35f')); p.position.set(-1.6 + dx, CHAO + 0.55, -0.75); p.castShadow = true; scene.add(p); vasos.push(p);
}

// ---------- poste de madeira, fios, pipa ----------
const POSTE = new THREE.Vector3(3.2, 0, 1.75);
function poste(px, pz, alt = 6.2) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, alt, 14), toon('#ffffff', texMadeira)); p.position.set(px, alt / 2, pz); p.castShadow = true; scene.add(p);
  box(1.6, 0.12, 0.12, '#8a6a4c', px, alt - 0.5, pz);
  for (const s of [-1, 1]) box(0.08, 0.14, 0.08, '#eeeeec', px + s * 0.6, alt - 0.38, pz);
}
poste(POSTE.x, POSTE.z); poste(-13, 1.75);
function fio(a, b, sag, cor = O, raio = 0.018) {
  const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; const v = a.clone().lerp(b, k); v.y -= Math.sin(Math.PI * k) * sag; pts.push(v); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, raio, 6), new THREE.MeshBasicMaterial({ color: cor })); scene.add(m);
  m.userData.semContorno = true;
  return pts;
}
for (const dz of [-0.6, 0.6]) {
  fio(new THREE.Vector3(-13 + 0.7, 5.7, 1.75 + dz * 0.1), new THREE.Vector3(POSTE.x - 0.7, 5.7, POSTE.z + dz * 0.1), 0.9);
  fio(new THREE.Vector3(-13 - 0.7, 5.7, 1.75 + dz * 0.1), new THREE.Vector3(-40, 5.7, 1.75 + dz), 1.0);
  fio(new THREE.Vector3(POSTE.x + 0.7, 5.7, POSTE.z + dz * 0.1), new THREE.Vector3(POSTE.x + 30, 5.7, POSTE.z + dz), 1.0);
}
const fioBaixo = fio(new THREE.Vector3(POSTE.x, 4.1, POSTE.z), new THREE.Vector3(POSTE.x - 14, 4.4, POSTE.z - 3.5), 0.9);

// ---------- recortes 2D (billboards) ----------
function recorte(draw, cw, chh, altura, { contorno = true } = {}) {
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const largura = altura * cw / chh;
  const g = new THREE.PlaneGeometry(largura, altura); g.translate(0, altura / 2, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: true }));
  m.userData.recorte = contorno; m.userData.semContorno = !contorno;
  const grupo = new THREE.Group(); grupo.add(m); scene.add(grupo);
  return { grupo, mesh: m, ctx: cv.getContext('2d'), tex, draw, altura };
}

// fundo distante: casario pálido em camada única (como nas refs), desfocado pela profundidade
{
  const fundo = recorte(() => {}, 2048, 512, 10, { contorno: false });
  const c = fundo.ctx, rf = M.rng(5); c.clearRect(0, 0, 2048, 512);
  const cores = ['#cfe3d9', '#e8d0d6', '#d5e4ef', '#efe3c6', '#d9d2ea'];
  for (let x0 = -20, i = 0; x0 < 2048; i++) {
    const w = 110 + rf() * 120, h = 120 + rf() * 170, y = 512 - h;
    c.fillStyle = cores[i % cores.length]; c.strokeStyle = 'rgba(36,30,43,0.3)'; c.lineWidth = 5;
    c.fillRect(x0, y, w, h); c.strokeRect(x0, y, w, h);
    c.fillStyle = '#e0ac93'; c.beginPath(); c.moveTo(x0 - 10, y); c.lineTo(x0 + w / 2, y - 40 - rf() * 25); c.lineTo(x0 + w + 10, y); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; for (let k = 0; k < 2; k++) { c.fillRect(x0 + 18 + k * (w - 60), y + 30, 26, 26); c.strokeRect(x0 + 18 + k * (w - 60), y + 30, 26, 26); }
    x0 += w + 8;
  }
  c.fillStyle = 'rgba(158,205,234,0.35)'; c.fillRect(0, 0, 2048, 512); // perspectiva aérea
  fundo.tex.needsUpdate = true;
  fundo.grupo.position.set(-2, 0, -16);
}

// nuvens brancas chapadas e arredondadas, sem contorno (ref. rua_bairro_V1)
const nuvens = [];
for (let i = 0; i < 7; i++) {
  const n = recorte(c => {}, 512, 256, 1.6, { contorno: false });
  const x = n.ctx; x.clearRect(0, 0, 512, 256);
  const bolas = [[140, 160, 70], [230, 120, 90], [330, 140, 80], [400, 175, 55], [90, 185, 45]];
  x.fillStyle = '#ffffff'; for (const [a, b, rr] of bolas) { x.beginPath(); x.arc(a, b, rr, 0, 7); x.fill(); } x.fillRect(90, 160, 320, 70);
  x.fillStyle = '#e6f1f8'; x.fillRect(60, 214, 400, 16);
  n.tex.needsUpdate = true;
  n.grupo.position.set(-24 + i * 8, 7.5 + (i % 3) * 1.4, -20 - (i % 2) * 4); n.grupo.scale.setScalar(2.2 + (i % 2) * 0.6);
  nuvens.push(n);
}

function sombra(raio) { // sombra de contato: elipse cinza chapada (ref. calcada_casa_V3)
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 40, 64, 64, 64); g.addColorStop(0, 'rgba(36,30,43,0.3)'); g.addColorStop(1, 'rgba(36,30,43,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(raio * 2, raio * 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.userData.semContorno = true; scene.add(m); return m;
}
const nina = recorte(drawNina, 512, 1024, 1.5), tito = recorte(drawTito, 512, 1024, 1.55), lurdes = recorte(drawLurdes, 768, 1024, 1.85);
const sNina = sombra(0.42), sTito = sombra(0.42), sLurdes = sombra(0.48);

const lampada = recorte((c, k, t) => drawBulb(c, k, t), 256, 256, 0.62, { contorno: false });
const balao = recorte(c => drawBubble(c, 'Oi, Tito!'), 512, 256, 0.55, { contorno: false });
const pipa = recorte(c => drawKite(c), 256, 320, 0.75);
pipa.mesh.geometry.translate(0, -0.375, 0); // pivô no topo
const linhaPipa = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); linhaPipa.userData.semContorno = true; scene.add(linhaPipa);
const rabiola = [];
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), new THREE.MeshBasicMaterial({ color: [P.vermelho, P.amareloForte, '#4f7fbf'][i % 3], side: THREE.DoubleSide })); m.userData.semContorno = true; scene.add(m); rabiola.push(m); }

// confete colorido (verde, rosa, roxo, amarelo, azul — elementos/CATALOGO.md)
const confete = []; const rcf = M.rng(42);
for (let i = 0; i < 170; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.05), new THREE.MeshBasicMaterial({ color: [P.verde, '#eaa0b4', '#8a63cf', P.amareloForte, '#4f8fd6', P.vermelho][i % 6], side: THREE.DoubleSide }));
  const a = rcf() * Math.PI * 2, s = 1.5 + rcf() * 2.5;
  m.userData = { semContorno: true, vx: Math.cos(a) * s * 0.8, vy: 2.5 + rcf() * 3, vz: Math.sin(a) * s * 0.5, k: 1.4 + rcf() * 0.8, gir: 2 + rcf() * 6, fase: rcf() * 6, atraso: rcf() * 0.25 };
  m.visible = false; scene.add(m); confete.push(m);
}

// =====================================================================
// PÓS-PROCESSAMENTO: contorno grosso uniforme, desfoque de profundidade (V3),
// textura de papel + grão (V3)
// =====================================================================
const matNormal = new THREE.MeshNormalMaterial();
const vertRecorte = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
const listaPasse = [];
scene.traverse(o => {
  if (!o.isMesh) return;
  if (o.userData.semContorno) listaPasse.push([o, null]);
  else if (o.userData.recorte) listaPasse.push([o, new THREE.ShaderMaterial({ uniforms: { map: { value: o.material.map } }, side: THREE.DoubleSide, vertexShader: vertRecorte,
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }' })]);
  else listaPasse.push([o, matNormal]);
});
function passeNormal() {
  const bg = scene.background, vis = [];
  for (const [o, m] of listaPasse) { vis.push([o, o.visible, o.material]); if (m) o.material = m; else o.visible = false; }
  scene.background = null; renderer.setClearColor(0x8080ff, 1);
  renderer.setRenderTarget(rtNor); renderer.render(scene, camera);
  for (const [o, v, m] of vis) { o.visible = v; o.material = m; }
  scene.background = bg;
}
const posMat = new THREE.ShaderMaterial({
  uniforms: {
    tCor: { value: rtCor.texture }, tNor: { value: rtNor.texture }, tDep: { value: rtNor.depthTexture },
    res: { value: new THREE.Vector2(W, H) }, near: { value: 0.1 }, far: { value: 120 }, foco: { value: 4 }, dof: { value: 1 },
    contorno: { value: new THREE.Color(O) }, quadro: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tCor, tNor, tDep; uniform vec2 res; uniform float near, far, foco, dof, quadro; uniform vec3 contorno;
    varying vec2 vUv;
    float prof(vec2 uv){ float d = texture2D(tDep, uv).x; return near * far / (far - d * (far - near)); }
    float borda(vec2 uv, float r){
      vec2 p = r / res; float d0 = prof(uv);
      float lap = abs(prof(uv - vec2(p.x, 0.)) + prof(uv + vec2(p.x, 0.)) - 2. * d0) + abs(prof(uv - vec2(0., p.y)) + prof(uv + vec2(0., p.y)) - 2. * d0);
      float eD = smoothstep(0.015, 0.045, lap / d0);
      vec3 nl = texture2D(tNor, uv - vec2(p.x, 0.)).xyz, nr = texture2D(tNor, uv + vec2(p.x, 0.)).xyz;
      vec3 nu = texture2D(tNor, uv + vec2(0., p.y)).xyz, nd = texture2D(tNor, uv - vec2(0., p.y)).xyz;
      float eN = smoothstep(0.18, 0.4, length(nl - nr) + length(nu - nd));
      return max(eD, eN);
    }
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
    void main(){
      float d0 = prof(vUv);
      // desfoque de profundidade só no fundo (personagens no foco ficam nítidos)
      float coc = clamp((d0 - foco) / d0 * 1.6, 0., 1.) * dof;
      vec3 c = texture2D(tCor, vUv).rgb;
      if (coc > 0.02) {
        vec3 s = c; float n = 1.;
        for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996; float rr = sqrt((float(i) + 0.5) / 12.) * coc * 3.2;
          s += texture2D(tCor, vUv + vec2(cos(a), sin(a)) * rr / res).rgb; n += 1.; }
        c = s / n;
      }
      // contorno: duas larguras somadas = linha grossa e uniforme com borda suave
      float e = 0.5 * borda(vUv, 1.0) + 0.5 * borda(vUv, 2.2);
      e *= 1. - 0.65 * coc;
      c = mix(c, contorno, clamp(e, 0., 1.));
      // papel: fibras de baixa frequência + granulado fino (fixos) + grão leve que muda a cada 2 quadros
      vec2 px = vUv * res;
      float papel = vnoise(px / 90.) * 0.5 + vnoise(px / 23.) * 0.3 + vnoise(px / 5.) * 0.2;
      float grao = h21(px + floor(quadro / 2.) * 17.31) - 0.5;
      c *= 0.955 + 0.06 * papel; c += grao * 0.018;
      // correção de cor para as médias medidas na biblioteca (brilho ≈0,68, saturação ≈0,31)
      float lum = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(mix(vec3(lum), c, 1.12), 0.) * 0.87;
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false,
});
const posCena = new THREE.Scene(), posCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
posCena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), posMat));

// =====================================================================
// PLANOS (ESTILO.md §4–6): corte seco a cada ~1–2 s, câmera sempre em movimento lento
// (push-in 100→105–110% ou pan lateral), close de detalhe, whip-pan e íris.
// =====================================================================
const N_X0 = -4.5, N_XF = 0.8, N_TA = 2.4, N_TD = 1.3;              // Nina anda e freia em S
const N_V0 = (N_XF - N_X0) / (N_TA + N_TD / 2);
function ninaAndar(t) {
  if (t < N_TA) return { x: N_X0 + N_V0 * t, v: N_V0 };
  const u = M.clamp((t - N_TA) / N_TD);
  return { x: N_X0 + N_V0 * N_TA + N_V0 * N_TD * (u - u ** 3 + u ** 4 / 2), v: N_V0 * (1 - (3 * u * u - 2 * u ** 3)) };
}
const PASSO = 0.55;
const TITO = new THREE.Vector3(1.9, CHAO, 0.85);
const PULO = { prep: 8.7, sai: 9.0, chega: 9.55, alturaOmbro: 0.98, arco: 0.55 };
const PIPA_X = 2.05;
const WHIP = { a: 7.22, corte: 7.4, b: 7.58, giro: 0.95 };

const push = (u, z) => 1 / (1 + z * M.ease.inOutSine(u));   // fator de fov: zoom 100% → (100+z)%
const PLANOS = [
  { a: 0.0, nome: 'abertura: rua, Nina caminha no lugar e o cenário corre', cam(t, u) {
    const x = ninaAndar(t - 0.2).x + 0.5;
    return { pos: [x, 1.55, 6.8], alvo: [x, 1.25, 0.4], fov: 44 * push(u, 0.05), foco: 6.0 };
  } },
  { a: 2.2, nome: 'pan lateral da Dona Lurdes regando até a Nina chegando', cam(t, u) {
    const x = M.lerp(-1.4, 0.6, u * u);   // pan que começa devagar na Dona Lurdes e acelera até a Nina
    return { pos: [x, 1.15, 4.1], alvo: [x, 1.05, 0.5], fov: 42 * push(u, 0.04), foco: 3.6 };
  } },
  { a: 3.75, nome: 'dois personagens: "Oi, Tito!"', cam(t, u) {
    return { pos: [1.25, 1.3, 4.6], alvo: [1.25, 1.3, 0.8], fov: 46 * push(u, 0.06), foco: 3.8 };
  } },
  { a: 5.3, nome: 'close do Tito preocupado apontando', cam(t, u) {
    return { pos: [2.15 - 0.08 * u, 1.3, 3.0], alvo: [1.92, 1.22, 0.85], fov: 33 * push(u, 0.08), foco: 2.2 };
  } },
  { a: 6.4, nome: 'close de detalhe: a pipa presa no fio (tilt para cima)', cam(t, u) {
    const yaw = t > WHIP.a ? WHIP.giro * M.ease.inCubic(M.clamp((t - WHIP.a) / (WHIP.corte - WHIP.a))) : 0;
    return { pos: [1.7, 1.45, 3.9], alvo: [2.4, M.lerp(2.95, 3.25, M.ease.inOutSine(u)), 1.35], fov: 32 * push(u, 0.05), foco: 3.4, yaw };
  } },
  { a: WHIP.corte, nome: 'close da Nina: pensa → IDEIA (entra com whip-pan)', cam(t, u) {
    const yaw = -WHIP.giro * (1 - M.ease.outCubic(M.clamp((t - WHIP.corte) / (WHIP.b - WHIP.corte))));
    return { pos: [0.7, 1.55, 3.5], alvo: [0.8, 1.55, 0.9], fov: 36 * push(u, 0.08), foco: 2.6, yaw };
  } },
  { a: 8.7, nome: 'o pulo para os ombros e a pegada da pipa', cam(t, u) {
    return { pos: [1.25, 1.65, 5.3 - 0.25 * u], alvo: [1.5, 1.62, 0.8], fov: 42, foco: 4.4 };
  } },
  { a: 10.3, nome: 'comemoração com confete', cam(t, u) {
    return { pos: [1.5, 1.75, 5.9 - 0.35 * M.ease.inOutSine(u)], alvo: [1.45, 1.6, 0.6], fov: 42 * push(u, 0.05), foco: 5.1 };
  } },
];
PLANOS.forEach((p, i) => p.b = i + 1 < PLANOS.length ? PLANOS[i + 1].a : DURACAO);
const planoEm = t => PLANOS.findLast(p => t >= p.a) || PLANOS[0];

function posicionarCamera(t, tf) {
  const pl = planoEm(tf), u = M.clamp((t - pl.a) / (pl.b - pl.a));
  const c = pl.cam(t, u);
  const n = 0.008; // respiração de câmera na mão, bem sutil
  camera.position.set(c.pos[0] + M.ruido(t * 0.45, 1) * n, c.pos[1] + M.ruido(t * 0.4, 2) * n, c.pos[2]);
  camera.lookAt(c.alvo[0] + M.ruido(t * 0.35, 3) * n, c.alvo[1] + M.ruido(t * 0.3, 4) * n, c.alvo[2]);
  if (c.yaw) camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), c.yaw);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  posMat.uniforms.foco.value = c.foco;
  return { plano: pl, yaw: c.yaw || 0 };
}

function yawEm(t, tf) { const pl = planoEm(tf); return pl.cam(t, M.clamp((t - pl.a) / (pl.b - pl.a))).yaw || 0; }

function encarar(obj) { const p = obj.grupo.position; obj.grupo.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); }
function atualizar(obj, st, pos, esc = [1, 1], rot = 0) {
  obj.grupo.position.copy(pos); obj.grupo.scale.set(esc[0], esc[1], 1); obj.mesh.rotation.z = rot; encarar(obj);
  obj.draw(obj.ctx, st); obj.tex.needsUpdate = true;
}

// confete: explosão com gravidade + arrasto
const ORIGEM_CONF = new THREE.Vector3(1.9, 2.9, 0.9), T_CONF = 10.25;

// Dona Lurdes: rega → acena → vai até o Tito (8.4–10.2) → comemora
const L_X0 = -1.6, L_XF = 0.75, L_TA = 8.4, L_TB = 10.2;
function lurdesAndar(t) {
  const u = M.clamp((t - L_TA) / (L_TB - L_TA));
  return { x: M.lerp(L_X0, L_XF, M.ease.inOutSine(u)), v: (L_XF - L_X0) / (L_TB - L_TA) * Math.PI / 2 * Math.sin(Math.PI * u) };
}

// ---------- estado da cena em função de t (função pura); tf = tempo do quadro (corte) ----------
function simular(t, tf = t) {
  const cam = posicionarCamera(t, tf);
  nuvens.forEach((n, k) => { n.grupo.position.x = -24 + k * 8 + t * 0.25; encarar(n); });
  const K = M.chave;

  // ===== Tito
  const pousou = t - PULO.chega;
  const env = M.envelope(t, PULO.chega, 99, 0.5);
  const titoBalanco = Math.sin(t * 2 * Math.PI * 1.3) * 0.032 * env + M.ruido(t * 2, 9) * 0.008 * env;
  const titoPeso = pousou > 0 ? 1 - 0.09 * (1 - M.mola(pousou, 3.2, 0.35)) : 1;
  const titoSt = {
    t, blink: M.piscada(t, 4),
    gaze: [M.troca([[0, 0.3], [3.9, -0.8], [5.3, 0.25], [7.4, -0.5], [9.6, -0.15]], t), M.troca([[0, -1], [3.9, 0], [5.3, -1], [7.4, -0.5], [9.6, -0.9]], t)],
    // dicionário: preocupação → surpresa (O segurado) → esforço (dentes) → alegria (^ ^)
    brow: K([[0, 'worried'], [8.7, 'high'], [9.55, 'angry'], [10.2, 'happy']], t),
    mouth: M.labial(t, 5.35, 6.35, 3) || K([[0, 'sad'], [3.95, 'closed'], [4.6, 'sad'], [8.7, 'o'], [9.55, 'teeth'], [10.2, 'laugh']], t),
    wide: K([[0, 0], [8.7, 1], [9.55, 0]], t),
    shrug: M.troca([[0, 1], [5.3, 0.4], [6.4, 1], [8.7, 0]], t, 6 * M.F30),
    gota: K([[0, 0], [5.3, 1], [6.5, 0]], t) * M.seg(t, 5.3, 5.45), gotaDesce: M.clamp((t - 5.3) / 1.2),
    tremor: K([[0, 0], [9.6, 1], [10.2, 0]], t),
    head: M.troca([[0, 0.04], [3.9, -0.03], [5.3, 0.05], [8.7, 0], [10.2, 0]], t, 5 * M.F30) + Math.sin(t * 2 * Math.PI * 0.5) * 0.012,
    armR: M.canal([[0, 0.18], [5.32, 2.65], [6.4, 0.18], [8.95, 2.3]], t, 4, 0.55) + Math.sin((t - 5.3) * 2 * Math.PI * 1.1) * 0.06 * M.envelope(t, 5.4, 6.3),
    armL: M.canal([[0, 0.18], [8.95, 2.3]], t, 4, 0.55),
  };
  if (t > 10.2) titoSt.eyes = Math.sin(t * 2 * Math.PI * 1.3) > -0.3 ? 'joy' : '';
  atualizar(tito, titoSt, TITO, [1 / Math.sqrt(titoPeso), titoPeso], titoBalanco);

  // ===== Nina
  const anda = ninaAndar(t);
  let nx = anda.x, ny = CHAO, nz = 0.9, esc = [1, 1], rot = -0.06 * anda.v / N_V0;
  const fase = (anda.x - N_X0) / PASSO * Math.PI;
  const amp = M.clamp(anda.v / N_V0 * 1.15);
  rot += 0.025 * (1 - M.mola(t - (N_TA + N_TD), 2.2, 0.35)) * (t > N_TA + N_TD ? 1 : 0);
  const nSt = {
    t, walk: fase, walkAmp: amp, blink: M.piscada(t, 0),
    gaze: [M.troca([[0, 1], [3.75, 0.6], [5.3, 0.5], [7.4, -0.8], [8.0, 0.15], [9.0, 0.3], [10.2, 0]], t), M.troca([[0, 0], [3.75, 0], [5.3, -1], [7.4, -0.55], [8.0, -1], [9.0, -1], [10.2, 0]], t)],
    // contente → alegre (fala) → preocupada → pensa (mão no queixo) → IDEIA (euforia) → alegria
    brow: K([[0, 'neutral'], [3.75, 'happy'], [5.3, 'worried'], [7.4, 'think'], [8.0, 'high'], [8.7, 'happy']], t),
    mouth: M.labial(t, 3.95, 4.55, 7) || K([[0, 'smile'], [3.75, 'grin'], [5.3, 'o'], [6.2, 'sad'], [7.4, 'side'], [8.0, 'grin'], [10.2, 'laugh']], t),
    wide: K([[0, 0], [8.0, 0.6], [8.7, 0]], t),
    head: M.troca([[0, 0], [3.75, -0.05], [5.3, 0.03], [7.4, 0.08], [8.0, -0.04], [8.7, 0]], t, 4 * M.F30) + Math.sin(t * 2 * Math.PI * 0.6 + 1) * 0.012,
    shrug: M.troca([[0, 0], [5.3, 0.7], [7.4, 0]], t, 6 * M.F30),
    maoFrente: t >= 7.4 && t < 8.0 ? 'R' : null,
  };
  const balanco = Math.sin(fase) * 0.28 * amp;
  // poses dos braços: transições curtas (recorte), mão ao queixo entra depois do rosto (catálogo)
  let armR = M.canal([[0, 0.18], [3.78, 2.45], [5.25, 0.18], [7.48, -2.3], [8.0, 2.9], [8.7, 0.7], [9.0, 2.9], [9.6, 3.0]], t, 4.2, 0.55);
  let armL = M.canal([[0, 0.18], [8.0, 0.5], [8.7, 0.7], [9.0, 2.2], [9.6, 2.6]], t, 4.2, 0.55);
  armR += -balanco + Math.sin((t - 3.85) * 2 * Math.PI * 1.9) * 0.32 * M.envelope(t, 3.9, 5.2, 0.25, 0.25);
  armL += balanco + Math.sin((t - 10.2) * 2 * Math.PI * 1.6) * 0.18 * M.envelope(t, 10.2, 12.5, 0.3);
  nSt.armR = armR; nSt.armL = armL;
  if (t >= 10.2) nSt.eyes = Math.sin(t * 2 * Math.PI * 1.3 + 1) > -0.3 ? 'joy' : '';

  if (t >= PULO.prep) {
    nSt.walk = null;
    const agacha = M.seg(t, PULO.prep, PULO.sai, M.ease.inOutSine) * (1 - M.seg(t, PULO.sai, PULO.sai + 0.05, M.ease.linear));
    const y0 = CHAO, y1 = CHAO + PULO.alturaOmbro, x0 = N_XF;
    if (t < PULO.sai) { esc = [1 + 0.1 * agacha, 1 - 0.14 * agacha]; }
    else if (t < PULO.chega) {
      const s = (t - PULO.sai) / (PULO.chega - PULO.sai);
      const sx = 0.7 * s + 0.3 * M.ease.inOutSine(s);
      nx = M.lerp(x0, TITO.x, sx); nz = M.lerp(0.9, TITO.z - 0.06, sx);
      ny = y0 + (y1 - y0) * s + 4 * PULO.arco * s * (1 - s);
      const vy = (y1 - y0) + 4 * PULO.arco * (1 - 2 * s), vmax = (y1 - y0) + 4 * PULO.arco;
      const estica = 1 + 0.13 * Math.abs(vy) / vmax;
      const kd = M.seg(t, PULO.sai, PULO.sai + 0.07, M.ease.inOutSine);
      const sy = M.lerp(0.86, estica, kd), sxx = M.lerp(1.1, 1 / Math.sqrt(estica), kd);
      esc = [sxx, sy]; rot = -0.12 * (1 - s) * kd + 0.05 * s;
    } else {
      const h = PULO.alturaOmbro * titoPeso;
      nx = TITO.x - Math.sin(titoBalanco) * h; ny = CHAO + Math.cos(titoBalanco) * h; nz = TITO.z - 0.06;
      const imp = 1 - M.mola(pousou, 3.5, 0.4);
      const sy = 1 - 0.15 * imp; esc = [1 / Math.sqrt(sy), sy];
      rot = titoBalanco + 0.05 * (1 - M.mola(pousou, 2.5, 0.5));
    }
  }
  atualizar(nina, nSt, new THREE.Vector3(nx, ny, nz), esc, rot);

  // ===== Dona Lurdes
  const la = lurdesAndar(t), lx = la.x;
  const lSt = {
    t, blink: M.piscada(t, 2), can: t < L_TA, agua: M.envelope(t, -1, 3.2, 0.1, 0.3),
    walk: t > L_TA && t < L_TB + 0.2 ? (lx - L_X0) / 0.42 * Math.PI : null, walkAmp: M.clamp(la.v / 1.2),
    pour: M.canal([[0, 0.4], [3.0, 0]], t, 2, 0.9) + Math.sin(t * 3) * 0.08 * M.envelope(t, -1, 3.0),
    armR: M.canal([[0, 0.95], [8.4, 0.3], [10.25, 2.4]], t, 3.5, 0.55) + Math.sin(t * 2 * Math.PI * 1.6) * 0.22 * M.envelope(t, 10.3, 13, 0.3),
    armL: M.canal([[0, 0.25], [3.8, 2.45], [5.0, 0.25], [10.25, 2.4]], t, 3.5, 0.55) + Math.sin((t - 3.85) * 2 * Math.PI * 1.7) * 0.3 * M.envelope(t, 3.85, 5.0, 0.25, 0.25) - Math.sin(t * 2 * Math.PI * 1.6) * 0.22 * M.envelope(t, 10.3, 13, 0.3),
    gaze: [M.troca([[0, -0.6], [3.0, 1], [8.4, 1]], t), M.troca([[0, 0.6], [3.0, -0.3], [6.4, -0.8], [8.4, -0.4], [10.2, 0]], t)],
    mouth: K([[0, 'smile'], [3.8, 'grin'], [5.0, 'smile'], [6.4, 'o'], [8.0, 'sad'], [9.6, 'o'], [10.25, 'laugh']], t),
    brow: K([[0, 'neutral'], [3.8, 'happy'], [5.0, 'neutral'], [6.4, 'worried'], [9.6, 'high'], [10.25, 'happy']], t),
    wide: K([[0, 0], [9.6, 0.7], [10.25, 0]], t),
    clap: t > 10.3,
  };
  if (t > 10.3) lSt.eyes = Math.sin(t * 2 * Math.PI * 1.6 + 2) > -0.2 ? 'joy' : '';
  const pulinho = Math.abs(Math.sin(t * 2 * Math.PI * 1.6)) * 0.035 * M.envelope(t, 10.3, 13, 0.3);
  atualizar(lurdes, lSt, new THREE.Vector3(lx, CHAO + pulinho, -0.3), [1, 1], -0.04 * M.clamp(la.v / 1.2));

  const alt = ny - CHAO;
  sNina.position.set(nx, CHAO + 0.003, nz + 0.05); sNina.scale.setScalar(t >= PULO.chega ? 0.001 : Math.max(0.35, 1 - alt * 0.6));
  sTito.position.set(TITO.x, CHAO + 0.003, TITO.z + 0.05); sLurdes.position.set(lx, CHAO + 0.003, -0.25);

  // ===== balão de fala: pop 0→110→100% em ~4 frames
  const sb = M.pop(t, 3.92, 4.6);
  balao.grupo.visible = sb > 0.01;
  if (balao.grupo.visible) { balao.grupo.position.set(nx + 0.04, CHAO + 1.55 + Math.sin(t * 3) * 0.01, nz + 0.1); balao.grupo.scale.setScalar(sb * 0.85); encarar(balao); balao.draw(balao.ctx); balao.tex.needsUpdate = true; }

  // ===== lâmpada da ideia: surge no MESMO frame da troca de expressão (pose-swap + pop)
  const sl = M.pop(t, 8.0, 8.68);
  lampada.grupo.visible = sl > 0.01;
  if (lampada.grupo.visible) {
    lampada.grupo.position.set(nx + 0.05, ny + 1.52 + Math.sin(t * 4) * 0.01, nz + 0.1); lampada.grupo.scale.setScalar(sl); encarar(lampada);
    lampada.draw(lampada.ctx, 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.2)), t); lampada.tex.needsUpdate = true;
  }

  // ===== pipa
  const presa = fioBaixo.reduce((a, b) => Math.abs(b.x - PIPA_X) < Math.abs(a.x - PIPA_X) ? b : a);
  const noFio = new THREE.Vector3(presa.x + 0.25 + M.ruido(t * 0.8, 5) * 0.04, presa.y - 0.6, presa.z - 0.1);
  const mao = new THREE.Vector3(nx + 0.38, ny + 1.5 * esc[1] + 0.02, nz + 0.05);
  const kp = M.seg(t, 9.7, 10.2, M.ease.inOutCubic);
  const pipaPos = noFio.clone().lerp(mao, kp); pipaPos.y += Math.sin(Math.PI * kp) * 0.12;
  const vento = M.ruido(t * 1.4, 6) * 0.16 + Math.sin(t * 2 * Math.PI * 1.15) * 0.05;
  const ang = M.lerp(vento, Math.sin(t * 2 * Math.PI * 0.9) * 0.1, kp);
  pipa.grupo.position.copy(pipaPos); encarar(pipa); pipa.mesh.rotation.z = ang; pipa.draw(pipa.ctx); pipa.tex.needsUpdate = true;
  linhaPipa.visible = kp < 0.35;
  if (linhaPipa.visible) { const a = presa, b = pipaPos; linhaPipa.position.copy(a).add(b).multiplyScalar(0.5); linhaPipa.scale.y = a.distanceTo(b); linhaPipa.lookAt(b); linhaPipa.rotateX(Math.PI / 2); }
  rabiola.forEach((m, k) => {
    const atraso = k * 0.09, tt = t - atraso;
    m.position.set(pipaPos.x + Math.sin(tt * 4.2) * 0.05 * k + M.ruido(tt * 1.4, 6) * 0.05 * k, pipaPos.y - 0.78 - k * 0.11, pipaPos.z);
    m.rotation.set(0, Math.sin(tt * 3 + k) * 0.6, Math.sin(tt * 5) * 0.5);
  });

  // ===== confete
  const g = 6.0;
  confete.forEach(m => {
    const u = m.userData, tt = t - T_CONF - u.atraso; m.visible = tt > 0;
    if (!m.visible) return;
    const k = u.k, e = (1 - Math.exp(-k * tt)) / k, vt = -g / k;
    m.position.set(ORIGEM_CONF.x + u.vx * e + Math.sin(tt * 3 + u.fase) * 0.12 * Math.min(1, tt),
      ORIGEM_CONF.y + vt * tt + (u.vy - vt) * e, ORIGEM_CONF.z + u.vz * e);
    m.rotation.set(tt * u.gir, tt * u.gir * 0.6, u.fase + tt * 1.5);
  });
  vasos.forEach((v, k) => v.scale.setScalar(1 + Math.sin(t * 2 + k) * 0.02));

  // posição da cabeça da Nina na tela (centro da íris final)
  const cab = new THREE.Vector3(nx, ny + 1.25 * esc[1], nz).project(camera);
  return { nx, ny, armR, sy: esc[1], plano: cam.plano.nome, yaw: cam.yaw, cabeca: [(cab.x + 1) / 2 * W, (1 - cab.y) / 2 * H] };
}

// ---------- composição: motion blur por acumulação + whip-pan + íris + textos ----------
const acum = document.createElement('canvas'); acum.width = W; acum.height = H; const ax = acum.getContext('2d');
const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tx = tmp.getContext('2d');
const final = document.createElement('canvas'); final.width = W; final.height = H; document.body.appendChild(final);
const fx = final.getContext('2d');

// Legenda karaokê (elementos/CATALOGO.md): 1–3 palavras, troca a cada 0,3–0,6 s, branca extra-bold
// com contorno preto no meio da tela; palavra-chave em amarelo; fala de outro personagem em vermelho.
const AM = '#f2cd3c', VM = '#ff5a5a';
const legendas = [
  [0.45, 0.95, 'Toda tarde'], [0.95, 1.4, 'a Nina'], [1.4, 1.85, 'passava'], [1.85, 2.35, 'pela rua.'],
  [2.25, 2.7, 'A Dona Lurdes'], [2.7, 3.05, 'regava'], [3.05, 3.4, 'as plantas.'], [3.4, 3.75, 'e a Nina...'],
  [4.65, 5.0, 'Mas o Tito'], [5.0, 5.32, 'tava triste.'],
  [5.38, 5.9, 'Minha pipa...', VM], [5.9, 6.38, 'enroscou!', VM],
  [6.45, 6.88, 'Presa'], [6.88, 7.3, 'no fio.', null, 'fio'],
  [7.45, 7.98, 'Até que...'],
  [8.75, 9.2, 'Num pulo'], [9.2, 9.6, 'subiu'], [9.6, 10.15, 'e...'],
];
const titulos = [ // títulos de impacto: amarelo com contorno azul-marinho e leve inclinação
  [8.0, 8.68, 'IDEIA!', -0.06, 0.11], [10.2, 10.9, 'PEGOU!', 0.05, 0.16], [10.95, 12.2, 'TIME DA RUA!', -0.05, 0.16],
];
const FONTE = 'Poppins, "DejaVu Sans", sans-serif';
function texto(s, x, y, tam, cor, contorno, rot = 0, escala = 1, alpha = 1, chave = null) {
  fx.save(); fx.globalAlpha = alpha; fx.translate(x, y); fx.rotate(rot); fx.scale(escala, escala);
  fx.font = `900 ${tam}px ${FONTE}`; fx.textAlign = 'left'; fx.textBaseline = 'middle'; fx.lineJoin = 'round';
  const w = fx.measureText(s).width; let cx = -w / 2;
  fx.lineWidth = tam * 0.24; fx.strokeStyle = contorno; fx.strokeText(s, cx, 0);
  if (chave) { // pinta só a palavra-chave
    const i = s.indexOf(chave), a = s.slice(0, i), b = s.slice(i + chave.length);
    fx.fillStyle = cor; fx.fillText(a, cx, 0); cx += fx.measureText(a).width;
    fx.fillStyle = AM; fx.fillText(chave, cx, 0); cx += fx.measureText(chave).width;
    fx.fillStyle = cor; fx.fillText(b, cx, 0);
  } else { fx.fillStyle = cor; fx.fillText(s, cx, 0); }
  fx.restore();
}
function iris(cx, cy, raio) { // círculo branco que abre/fecha
  fx.save(); fx.beginPath(); fx.rect(0, 0, W, H); fx.arc(cx, cy, Math.max(0, raio), 0, Math.PI * 2, true);
  fx.fillStyle = '#ffffff'; fx.fill('evenodd');
  fx.beginPath(); fx.arc(cx, cy, Math.max(0, raio), 0, Math.PI * 2); fx.lineWidth = 6; fx.strokeStyle = O; if (raio > 2) fx.stroke();
  fx.restore();
}
function compor(t, info) {
  // whip-pan: desfoque horizontal proporcional à velocidade de giro da câmera
  const blurPx = Math.min(140, Math.abs(info.yawVel) * (W / (camera.fov * W / H * Math.PI / 180)) * (OBTURADOR / FPS) * 2.2);
  if (blurPx > 1.5) {
    tx.clearRect(0, 0, W, H); const n = 14;
    for (let k = 0; k < n; k++) { tx.globalAlpha = 1 / (k + 1); tx.drawImage(acum, (k / (n - 1) - 0.5) * blurPx, 0); }
    tx.globalAlpha = 1; fx.drawImage(tmp, 0, 0);
  } else fx.drawImage(acum, 0, 0);
  // vinheta escura nas bordas (V3)
  const v = fx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.72);
  v.addColorStop(0, 'rgba(36,30,43,0)'); v.addColorStop(1, 'rgba(36,30,43,0.34)'); fx.fillStyle = v; fx.fillRect(0, 0, W, H);
  // título de abertura (gancho 0–5 s)
  const st1 = M.pop(t, 0.3, 2.1, 5 * M.F30), st2 = M.pop(t, 0.42, 2.1, 5 * M.F30);
  if (st1 > 0.01) texto('A PIPA', W / 2, 150, 96, AM, P.marinho, -0.06, st1);
  if (st2 > 0.01) texto('PRESA', W / 2, 252, 96, '#ffffff', P.marinho, -0.06, st2);
  for (const [a, b, s, cor, chave] of legendas) {
    if (t < a || t >= b) continue; const e = M.pop(t, a, Infinity, 3 * M.F30);
    texto(s, W / 2, H * 0.7, 52, cor || '#ffffff', '#111111', 0, 0.85 + 0.15 * e, 1, chave);
  }
  for (const [a, b, s, rot, y] of titulos) {
    const e = M.pop(t, a, b, 4 * M.F30); if (e <= 0.01) continue;
    texto(s, W / 2, H * y, s.length > 8 ? 84 : 104, AM, P.marinho, rot, e);
  }
  // íris: abre no início, fecha no rosto da Nina no fim
  const diag = Math.hypot(W, H) / 2 + 10;
  if (t < 0.4) iris(W / 2, H * 0.55, diag * M.ease.outCubic(M.clamp(t / 0.4)));
  if (t > 11.4) {
    const [cx, cy] = info.cabeca;
    const k1 = M.ease.inOutCubic(M.clamp((t - 11.4) / 0.32)), k2 = M.ease.inCubic(M.clamp((t - 11.8) / 0.18));
    iris(M.lerp(W / 2, cx, k1), M.lerp(H / 2, cy, k1), M.lerp(diag, 170, k1) * (1 - k2));
  }
}

export function renderFrame(i, { blur = true } = {}) {
  const t = i / FPS, n = blur ? SUBAMOSTRAS : 1;
  let dbg;
  posMat.uniforms.quadro.value = i;
  for (let k = 0; k < n; k++) {
    const tk = n === 1 ? t : t + ((k + 0.5) / n - 0.5) * OBTURADOR / FPS;
    const d = simular(tk, t); if (k === Math.floor(n / 2) || n === 1) dbg = d;
    passeNormal();
    renderer.setRenderTarget(rtCor); renderer.setClearColor(0x000000, 1); renderer.render(scene, camera);
    posMat.uniforms.near.value = camera.near; posMat.uniforms.far.value = camera.far;
    renderer.setRenderTarget(null); renderer.render(posCena, posCam);
    ax.globalAlpha = 1 / (k + 1); ax.drawImage(gl, 0, 0);
  }
  ax.globalAlpha = 1;
  const e = 1 / 240;
  compor(t, { ...dbg, yawVel: (yawEm(t + e, t) - yawEm(t - e, t)) / (2 * e) });
  window.__dbg = { t, cam: camera.position.toArray(), ...(dbg || {}) };
  return final;
}
export function amostrar(t) { const d = simular(t); return { t, cam: camera.position.toArray(), ...d }; }
export const totalFrames = FPS * DURACAO;
// depuração: qual objeto está sob o pixel (px, py) no quadro t
export function pick(t, px, py) {
  simular(t, t); scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px / W * 2 - 1, 1 - py / H * 2), camera);
  return rc.intersectObjects(scene.children, true).slice(0, 3).map(h => ({ d: h.distance.toFixed(2), tipo: h.object.geometry.type, cor: h.object.material.color?.getHexString(), pos: h.object.position.toArray().map(v => v.toFixed(2)), p: h.point.toArray().map(v => v.toFixed(2)) }));
}
