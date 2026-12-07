// Personagens 2D originais (Canvas 2D) no padrão da biblioteca (personagens/CATALOGO.md,
// expressoes/CATALOGO.md e estilo/ESTILO.md):
//  - contorno escuro uniforme e grosso #241e2b;
//  - cores chapadas com UMA sombra de tom único (cel-shading), sem degradês;
//  - cabeça ≈ 1/3 da altura, olhos brancos grandes com pupila escura e brilho, blush oval,
//    nariz pequeno, mãos simples de 4 dedos;
//  - rig de recorte: cabeça, tronco, braços e pernas são peças separadas;
//  - expressões trocadas por chave (pose-swap) a partir de um dicionário de olhos,
//    sobrancelhas e bocas.
// Canvas de 512x1024; os pés tocam y≈1000. O plano 3D é ancorado na base.

export const O = '#241e2b';   // contorno (ESTILO: quase-preto arroxeado)
const LW = 11;
const LUZ = [-1, -0.75];        // luz vindo de cima/esquerda: a sombra fica embaixo/direita

// ---------- cor ----------
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const OR = hex2rgb(O);
export function escurece(h, k = 0.2) { const c = hex2rgb(h); return `rgb(${c.map((v, i) => Math.round(v + (OR[i] - v) * k)).join(',')})`; }
export function clareia(h, k = 0.2) { const c = hex2rgb(h); return `rgb(${c.map(v => Math.round(v + (255 - v) * k)).join(',')})`; }

// ---------- primitivas ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function fillStroke(c, fill, lw = LW) { c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = O; c.lineJoin = 'round'; c.stroke(); }

// Peça com cel-shading de 1 tom: preenche a forma com a cor de sombra e por cima a mesma
// forma deslocada na direção da luz com a cor base. Sobra uma faixa de sombra chapada
// no lado oposto à luz. `rot` é a rotação acumulada da peça, para a sombra ficar sempre
// do mesmo lado da tela.
function peca(c, path, cor, { d = 13, rot = 0, lw = LW, sombra = 0.2 } = {}) {
  path(c); c.fillStyle = escurece(cor, sombra); c.fill();
  c.save(); path(c); c.clip();
  const ca = Math.cos(-rot), sa = Math.sin(-rot), lx = LUZ[0] * d, ly = LUZ[1] * d;
  c.translate(lx * ca - ly * sa, lx * sa + ly * ca);
  path(c); c.fillStyle = cor; c.fill();
  c.restore();
  path(c); c.lineWidth = lw; c.strokeStyle = O; c.lineJoin = 'round'; c.stroke();
}

// mão simples: luva redonda com polegar e risquinhos de dedos (4 dedos)
function mao(c, x, y, skin, rot) {
  peca(c, c2 => { c2.beginPath(); c2.arc(x - 26, y - 4, 13, 0, Math.PI * 2); }, skin, { d: 4, rot, lw: 8 });
  peca(c, c2 => { c2.beginPath(); c2.arc(x, y, 30, 0, Math.PI * 2); }, skin, { d: 8, rot, lw: 9 });
  c.lineWidth = 5; c.strokeStyle = O; c.lineCap = 'round';
  for (const dx of [-10, 3, 15]) { c.beginPath(); c.moveTo(x + dx, y + 30); c.lineTo(x + dx * 1.1, y + 15); c.stroke(); }
}

// membro (braço/perna) como cápsula rotacionada a partir de um pivô
function limb(c, px, py, ang, len, w, color, endFn) {
  c.save(); c.translate(px, py); c.rotate(ang);
  peca(c, c2 => rr(c2, -w / 2, -w / 2, w, len + w / 2, w / 2), color, { d: 10, rot: ang });
  if (endFn) endFn(c, 0, len, ang);
  c.restore();
}

// estrela de 4 pontas (brilho ✦)
export function estrela4(c, x, y, r, cor = '#fff6c9') {
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr2 = i % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = O; c.stroke();
}

// ---------- rosto: dicionário de expressões ----------
// st.eyes: ''|'joy' (^ ^)   st.lid: 0..1 pálpebra (blink/semicerrado)   st.wide: 0..1 pupila pequena
// st.brow: neutral|worried|angry|happy|high|think   st.gaze: [x,y] em -1..1
// st.mouth: smile|closed|sad|o|talk|open|grin|laugh|teeth|side
function face(c, cx, cy, st, opt) {
  const k = opt.faceScale || 1;
  const ex = 60 * k, ey = 10 * k, erx = 46 * k, ery = 54 * k;
  // blush oval (bochechas rosadas) — mais forte quando constrangido/rindo
  c.fillStyle = `rgba(232,104,88,${0.5 + 0.25 * (st.blush || 0)})`;
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 102 * k, cy + 64 * k, 30 * k, 19 * k, 0, 0, 7); c.fill(); }
  // olhos
  const lid = Math.max(st.lid || 0, typeof st.blink === 'number' ? st.blink : 0);
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex, y = cy + ey;
    if (st.eyes === 'joy' || lid >= 0.9) {
      c.beginPath(); c.lineWidth = 10 * k; c.strokeStyle = O; c.lineCap = 'round';
      if (st.eyes === 'joy') c.arc(x, y + 16 * k, 30 * k, Math.PI * 1.15, Math.PI * 1.85);
      else c.arc(x, y - 6 * k, 32 * k, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else {
      c.beginPath(); c.ellipse(x, y, erx, ery, 0, 0, 7); fillStroke(c, '#ffffff', 8 * k);
      const g = st.gaze || [0, 0];
      const pr = (21 - 9 * (st.wide || 0)) * k;            // surpresa = pupila pequena
      const px = x + g[0] * 19 * k, py = y + g[1] * 22 * k;
      circle(c, px, py, pr); c.fillStyle = '#21161a'; c.fill();
      circle(c, px + pr * 0.38, py - pr * 0.42, Math.max(4, pr * 0.32)); c.fillStyle = '#fff'; c.fill();
      if (lid > 0.02) { // pálpebra (cor da pele) descendo
        const ly = y - ery + 2 * ery * lid;
        c.save(); c.beginPath(); c.ellipse(x, y, erx + 4 * k, ery + 4 * k, 0, 0, 7); c.clip();
        c.fillStyle = opt.skin; c.fillRect(x - erx - 8 * k, y - ery - 8 * k, 2 * erx + 16 * k, ly - (y - ery) + 8 * k);
        c.beginPath(); c.moveTo(x - erx - 8 * k, ly); c.lineTo(x + erx + 8 * k, ly); c.lineWidth = 8 * k; c.strokeStyle = O; c.stroke();
        c.restore();
        c.beginPath(); c.ellipse(x, y, erx, ery, 0, 0, 7); c.lineWidth = 8 * k; c.strokeStyle = O; c.stroke();
      }
    }
    if (opt.glasses) { circle(c, x, y, 58 * k); c.lineWidth = 9 * k; c.strokeStyle = opt.glasses; c.stroke(); }
  }
  if (opt.glasses) { c.beginPath(); c.moveTo(cx - 6 * k, cy + ey); c.lineTo(cx + 6 * k, cy + ey); c.lineWidth = 9 * k; c.strokeStyle = opt.glasses; c.stroke(); }
  // sobrancelhas grossas
  const by = cy - 62 * k;
  c.lineWidth = 15 * k; c.strokeStyle = opt.browColor || O; c.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const x0 = cx + sx * 28 * k, x1 = cx + sx * 90 * k;
    let y0 = by, y1 = by + 2 * k, arco = 12;
    switch (st.brow) {
      case 'worried': y0 = by - 18 * k; y1 = by + 8 * k; arco = 4; break;        // centro para cima
      case 'angry': y0 = by + 16 * k; y1 = by - 10 * k; arco = 2; break;         // V
      case 'happy': y0 = by - 12 * k; y1 = by - 8 * k; break;
      case 'high': y0 = by - 26 * k; y1 = by - 20 * k; arco = 16; break;         // surpresa
      case 'think': if (sx < 0) { y0 = by + 10 * k; y1 = by + 4 * k; arco = 2; } else { y0 = by - 16 * k; y1 = by - 18 * k; } break;
    }
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - arco * k, x1, y1); c.stroke();
  }
  // nariz pequeno
  c.beginPath(); c.lineWidth = 7 * k; c.strokeStyle = escurece(opt.skin, 0.45);
  c.arc(cx, cy + 46 * k, 12 * k, 0.25, Math.PI - 0.25); c.stroke();
  // boca
  const my = cy + 100 * k; c.lineWidth = 8 * k; c.strokeStyle = O; c.lineCap = 'round';
  const VERM = '#8e1b2b', LING = '#e0566b';
  const bocaAberta = (w, h, dentes, lingua = 0.55) => {
    c.beginPath(); c.moveTo(cx - w, my - 12 * k); c.quadraticCurveTo(cx, my - 22 * k, cx + w, my - 12 * k);
    c.quadraticCurveTo(cx + w * 0.8, my + h, cx, my + h); c.quadraticCurveTo(cx - w * 0.8, my + h, cx - w, my - 12 * k);
    c.closePath(); c.fillStyle = VERM; c.fill();
    c.save(); c.clip();
    c.fillStyle = LING; c.beginPath(); c.ellipse(cx, my + h, w * 0.62, h * lingua, 0, 0, 7); c.fill();
    if (dentes) { c.fillStyle = '#fff'; c.fillRect(cx - w, my - 24 * k, w * 2, 17 * k); if (opt.gap) { c.fillStyle = VERM; c.fillRect(cx - 5 * k, my - 24 * k, 10 * k, 17 * k); } }
    c.restore();
    c.lineWidth = 8 * k; c.strokeStyle = O; c.stroke();
  };
  switch (st.mouth || 'smile') {
    case 'smile': c.beginPath(); c.arc(cx, my - 26 * k, 30 * k, 0.45, Math.PI - 0.45); c.stroke(); break;   // sorriso fechado curto
    case 'closed': c.beginPath(); c.moveTo(cx - 18 * k, my - 4 * k); c.quadraticCurveTo(cx, my + 2 * k, cx + 18 * k, my - 4 * k); c.stroke(); break;
    case 'sad': c.beginPath(); c.arc(cx, my + 22 * k, 28 * k, Math.PI + 0.5, -0.5); c.stroke(); break;
    case 'side': c.beginPath(); c.moveTo(cx - 20 * k, my); c.quadraticCurveTo(cx + 8 * k, my + 2 * k, cx + 24 * k, my - 10 * k); c.stroke(); break; // reta/de lado
    case 'o': c.beginPath(); c.ellipse(cx, my + 2 * k, 18 * k, 25 * k, 0, 0, 7); c.fillStyle = VERM; c.fill();
      c.save(); c.clip(); c.fillStyle = LING; c.beginPath(); c.ellipse(cx, my + 26 * k, 14 * k, 12 * k, 0, 0, 7); c.fill(); c.restore();
      c.beginPath(); c.ellipse(cx, my + 2 * k, 18 * k, 25 * k, 0, 0, 7); c.lineWidth = 8 * k; c.stroke(); break;
    case 'talk': bocaAberta(26 * k, 22 * k, false, 0.5); break;
    case 'open': bocaAberta(44 * k, 42 * k, false); break;
    case 'grin': bocaAberta(60 * k, 50 * k, true); break;
    case 'laugh': bocaAberta(66 * k, 64 * k, true, 0.62); break;
    case 'teeth': // dentes cerrados
      rr(c, cx - 40 * k, my - 18 * k, 80 * k, 32 * k, 14 * k); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8 * k; c.stroke();
      c.beginPath(); c.moveTo(cx - 38 * k, my - 2 * k); c.lineTo(cx + 38 * k, my - 2 * k); c.lineWidth = 5 * k; c.stroke(); break;
  }
}

// efeitos presos à cabeça: gota de suor azul e linhas de tremor/tensão
function fxCabeca(c, cx, cy, st, r) {
  if (st.gota > 0.01) {
    const a = Math.min(1, st.gota), y = cy - r * 0.55 + (1 - a) * -20 + (st.gotaDesce || 0) * 40;
    c.save(); c.globalAlpha = a; c.translate(cx + r * 0.92, y);
    c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(22, -2, 18, 10); c.arc(0, 10, 18, 0, Math.PI); c.quadraticCurveTo(-22, -2, 0, -34);
    fillStroke(c, '#7cc6ef', 7); c.beginPath(); c.ellipse(-6, 8, 5, 8, 0.3, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
  }
  if (st.tremor > 0.01) {
    c.save(); c.globalAlpha = Math.min(1, st.tremor); c.lineWidth = 8; c.strokeStyle = O; c.lineCap = 'round';
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const a = -0.5 + i * 0.5, x0 = cx + sx * (r + 22), y0 = cy - 40 + i * 44;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + sx * 34 * Math.cos(a), y0 + 34 * Math.sin(a) * 0.4); c.stroke();
    }
    c.restore();
  }
}

// ---------- corpo genérico de criança (rig de recorte) ----------
function kid(c, st, o) {
  c.clearRect(0, 0, 512, 1024);
  const walk = st.walk, amp = st.walkAmp ?? (walk != null ? 1 : 0);
  // respiração (idle): tronco sobe/desce ~2 px, ~1 ciclo/s
  const resp = Math.sin(st.t * 2 * Math.PI * 1.0 + (o.fase || 0));
  const bob = (walk != null ? -Math.abs(Math.sin(walk)) * 16 * amp : 0) + resp * 2.5 + (st.tremor ? Math.sin(st.t * 90) * 2 * st.tremor : 0);
  c.save(); c.translate(0, bob);
  const cx = 256, hipY = 785, legLen = 165;
  const la = walk != null ? Math.sin(walk) * 0.45 * amp : 0;
  const ombro = (st.shrug || 0) * 12;   // ombros encolhidos: braços sobem, cabeça afunda
  // pernas
  for (const [sx, a] of [[-1, la], [1, -la]]) {
    limb(c, cx + sx * 52, hipY, a, legLen, 58, o.legs, (c2, x, y, ang) => {
      c2.fillStyle = o.sock; c2.fillRect(-27, y - 34, 54, 26);
      c2.lineWidth = 7; c2.strokeStyle = O; c2.beginPath(); c2.moveTo(-27, y - 34); c2.lineTo(27, y - 34); c2.stroke();
      peca(c2, c3 => { c3.beginPath(); c3.ellipse(x + sx * 12, y + 16, 48, 26, 0, 0, 7); }, o.shoe, { d: 7, rot: ang });
      c2.beginPath(); c2.moveTo(x + sx * 12 - 40, y + 24); c2.lineTo(x + sx * 12 + 40, y + 24); c2.lineWidth = 7; c2.strokeStyle = '#f3f1f2'; c2.stroke();
    });
  }
  if (o.hairBack) o.hairBack(c, cx, 355 + ombro + (st.headY || 0), st);
  const armIdle = Math.sin(st.t * 2 * Math.PI * 1.0 + 0.6 + (o.fase || 0)) * 0.035;
  const arm = (sx, a) => limb(c, cx + sx * 112, 575 - ombro, -sx * (a + armIdle), 175, 50, o.top, (c2, x, y, ang) => mao(c2, x, y + 14, o.skin, ang));
  // braços atrás do tronco (exceto o que está na frente do rosto, desenhado depois)
  if (st.maoFrente !== 'L') arm(-1, st.armL ?? 0.18);
  if (st.maoFrente !== 'R') arm(1, st.armR ?? 0.18);
  // tronco (respira)
  const breath = 1 + resp * 0.01;
  c.save(); c.translate(cx, 800); c.scale(1, breath); c.translate(-cx, -800);
  peca(c, c2 => { c2.beginPath(); c2.moveTo(cx - 112, 540); c2.lineTo(cx + 112, 540); c2.quadraticCurveTo(cx + 140, 690, cx + 128, 810);
    c2.lineTo(cx - 128, 810); c2.quadraticCurveTo(cx - 140, 690, cx - 112, 540); c2.closePath(); }, o.top, { d: 18 });
  // gola careca
  c.beginPath(); c.moveTo(cx - 60, 543); c.quadraticCurveTo(cx, 590, cx + 60, 543); c.lineWidth = 9; c.strokeStyle = escurece(o.top, 0.35); c.stroke();
  if (o.chest) o.chest(c, cx, 665);
  peca(c, c2 => rr(c2, cx - 130, 770, 260, 50, 18), o.bottom, { d: 8 });
  c.restore();
  // cabeça como peça: gira no pescoço (inclinação) e afunda com o ombro
  const hy = 355 + ombro + (st.headY || 0);
  c.save(); c.translate(cx, 520); c.rotate(st.head || 0); c.translate(-cx, -520);
  for (const sx of [-1, 1]) peca(c, c2 => circle(c2, cx + sx * 168, hy + 20, 30), o.skin, { d: 6 });  // orelhas
  peca(c, c2 => circle(c2, cx, hy, 170), o.skin, { d: 22, rot: st.head || 0 });
  // brilho suave chapado no alto da cabeça (como na ref. biel_V2_closeup)
  c.save(); circle(c, cx, hy, 164); c.clip(); c.fillStyle = clareia(o.skin, 0.13);
  c.beginPath(); c.ellipse(cx - 60, hy - 70, 70, 50, -0.5, 0, 7); c.fill(); c.restore();
  if (o.hairFront) o.hairFront(c, cx, hy, st);
  face(c, cx, hy, st, o);
  if (o.extra) o.extra(c, cx, hy, st);
  fxCabeca(c, cx, hy, st, 170);
  c.restore();
  if (st.maoFrente === 'L') arm(-1, st.armL ?? 0.18);
  if (st.maoFrente === 'R') arm(1, st.armR ?? 0.18);
  c.restore();
}

// cabelo crespo: textura de pontinhos/arquinhos como no cabelo do Biel
function texturaCrespa(c, cx, cy, rx, ry, cor) {
  c.strokeStyle = cor; c.lineWidth = 5; c.lineCap = 'round';
  for (let j = -6; j <= 6; j++) for (let i = -8; i <= 8; i++) {
    const x = cx + i * 26 + (j % 2) * 13, y = cy + j * 24;
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 0.92) continue;
    c.beginPath(); c.arc(x, y, 7, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  }
}

// ---------- NINA (cor-assinatura: roxo) ----------
export function drawNina(c, st) {
  kid(c, st, {
    skin: '#7a4a33', top: '#7b52c7', bottom: '#2e3a59', legs: '#2e3a59', sock: '#ffffff', shoe: '#d94b4b', fase: 0.3,
    hairBack(c, cx, cy) {
      const pts = [];
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([cx + Math.cos(a) * 190, cy - 70 + Math.sin(a) * 175]); }
      const path = c2 => { c2.beginPath(); for (const [x, y] of pts) { c2.moveTo(x + 58, y); c2.arc(x, y, 58, 0, 7); } c2.moveTo(cx + 196, cy - 70); c2.arc(cx, cy - 70, 196, 0, 7); };
      c.fillStyle = O; path(c); c.fill();
      c.save(); c.beginPath(); for (const [x, y] of pts) { c.moveTo(x + 48, y); c.arc(x, y, 48, 0, 7); } c.moveTo(cx + 190, cy - 70); c.arc(cx, cy - 70, 190, 0, 7);
      c.fillStyle = '#3a2830'; c.fill(); c.clip();
      c.fillStyle = '#2d1f26'; c.beginPath(); c.ellipse(cx + 60, cy + 10, 220, 200, 0, 0, 7); c.fill();   // sombra de 1 tom
      texturaCrespa(c, cx, cy - 70, 230, 220, 'rgba(255,255,255,0.13)');
      c.restore();
    },
    hairFront(c, cx, cy) {
      c.save(); circle(c, cx, cy, 166); c.clip();
      c.fillStyle = '#3a2830'; c.beginPath(); c.ellipse(cx, cy - 150, 190, 85, 0, 0, 7); c.fill();
      texturaCrespa(c, cx, cy - 150, 190, 80, 'rgba(255,255,255,0.13)'); c.restore();
      // tiara amarela
      c.beginPath(); c.arc(cx, cy + 10, 172, Math.PI * 1.13, Math.PI * 1.87); c.lineWidth = 40; c.strokeStyle = O; c.lineCap = 'round'; c.stroke();
      c.lineWidth = 26; c.strokeStyle = '#e5c439'; c.stroke();
      c.beginPath(); c.arc(cx, cy + 10, 176, Math.PI * 1.55, Math.PI * 1.85); c.lineWidth = 8; c.strokeStyle = '#c9a72a'; c.stroke();
    },
    chest(c, cx, cy) { // estrela amarela
      const p = c2 => { c2.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 50, a = -Math.PI / 2 + i * Math.PI / 5; c2.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c2.closePath(); };
      peca(c, p, '#e5c439', { d: 6, lw: 8 });
    },
  });
}

// ---------- TITO (cor-assinatura: verde-água) ----------
export function drawTito(c, st) {
  kid(c, st, {
    skin: '#c98b5f', top: '#24a39a', bottom: '#8a8f99', legs: '#c98b5f', sock: '#ffffff', shoe: '#3d5990', gap: true, fase: 1.7,
    hairFront(c, cx, cy) {
      // boné vermelho virado para trás
      peca(c, c2 => { c2.beginPath(); c2.arc(cx, cy - 20, 172, Math.PI * 1.02, Math.PI * 1.98); c2.closePath(); }, '#d94b4b', { d: 14 });
      peca(c, c2 => rr(c2, cx + 120, cy - 60, 120, 34, 16), '#b8322b', { d: 5 });
      c.lineWidth = 6; c.strokeStyle = escurece('#d94b4b', 0.3);
      for (const a of [1.3, 1.5, 1.7]) { c.beginPath(); c.moveTo(cx, cy - 190); c.lineTo(cx + Math.cos(Math.PI * a) * 168, cy - 20 + Math.sin(Math.PI * a) * 168); c.stroke(); }
      peca(c, c2 => circle(c2, cx, cy - 190, 14), '#b8322b', { d: 3, lw: 7 });
    },
    chest(c, cx, cy) {
      c.font = '900 118px Poppins, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 10; c.strokeStyle = O; c.lineJoin = 'round'; c.strokeText('7', cx, cy + 8); c.fillStyle = '#f3f1f2'; c.fillText('7', cx, cy + 8);
    },
    extra(c, cx, cy) { c.fillStyle = 'rgba(120,60,30,0.55)'; for (const [x, y] of [[-95, 40], [-80, 58], [-110, 60], [95, 40], [80, 58], [110, 60]]) { circle(c, cx + x, cy + y, 5); c.fill(); } },
  });
}

// ---------- DONA LURDES (cor-assinatura: laranja) ----------
export function drawLurdes(c, st) {
  // canvas 768 de largura: o braço com o regador não é cortado na borda
  c.clearRect(0, 0, 768, 1024); c.save(); c.translate(128, 0);
  const cx = 256, skin = '#5e3b2a';
  const resp = Math.sin(st.t * 2 * Math.PI * 0.8 + 2.1);
  const walk = st.walk, amp = st.walkAmp ?? (walk != null ? 1 : 0);
  const bob = resp * 2.5 + (st.clap ? -Math.abs(Math.sin(st.t * 14)) * 8 : 0) + (walk != null ? -Math.abs(Math.sin(walk)) * 10 * amp : 0);
  c.save(); c.translate(0, bob);
  const la = walk != null ? Math.sin(walk) * 0.3 * amp : 0;
  for (const [sx, a] of [[-1, la], [1, -la]]) {
    limb(c, cx + sx * 45, 860, a, 105, 44, skin, (c2, x, y, ang) => {
      peca(c2, c3 => { c3.beginPath(); c3.ellipse(x + sx * 6, y + 12, 44, 20, 0, 0, 7); }, '#7a4b2a', { d: 5, rot: ang });
    });
  }
  // braços
  const idle = Math.sin(st.t * 2 * Math.PI * 0.8 + 2.7) * 0.03;
  const armA = (st.armL ?? 0.25) + idle, armB = (st.armR ?? 0.25) + idle;
  const hand = (c2, x, y, ang) => mao(c2, x, y + 12, skin, ang);
  limb(c, cx - 105, 470, armA, 190, 42, '#e9823a', hand);
  // vestido de florzinhas
  const vest = c2 => { c2.beginPath(); c2.moveTo(cx - 100, 440); c2.lineTo(cx + 100, 440); c2.lineTo(cx + 165, 885); c2.lineTo(cx - 165, 885); c2.closePath(); };
  peca(c, vest, '#e9823a', { d: 22 });
  c.save(); vest(c); c.clip(); c.fillStyle = '#fff3d6';
  for (let i = 0; i < 18; i++) { const x = cx - 150 + (i * 71) % 300, y = 480 + (i * 53) % 390; for (let p = 0; p < 5; p++) { circle(c, x + Math.cos(p * 1.26) * 10, y + Math.sin(p * 1.26) * 10, 6); c.fill(); } circle(c, x, y, 4); c.fillStyle = '#e5c439'; c.fill(); c.fillStyle = '#fff3d6'; }
  c.restore(); vest(c); c.lineWidth = LW; c.strokeStyle = O; c.stroke();
  c.beginPath(); c.moveTo(cx - 166, 880); c.lineTo(cx + 166, 880); c.lineWidth = 14; c.strokeStyle = '#c0602a'; c.stroke();
  limb(c, cx + 105, 470, -armB, 190, 42, '#e9823a', (c2, x, y, ang) => {
    hand(c2, x, y, ang);
    if (st.can) { // regador
      c2.save(); c2.translate(x + 10, y + 50); c2.rotate(armB - (st.pour || 0));
      peca(c2, c3 => rr(c3, -45, -10, 90, 80, 14), '#4fa36b', { d: 8 });
      c2.beginPath(); c2.moveTo(40, 10); c2.lineTo(110, -30); c2.lineWidth = 18; c2.strokeStyle = O; c2.stroke(); c2.lineWidth = 9; c2.strokeStyle = '#4fa36b'; c2.stroke();
      if (st.agua > 0.01) { // gotinhas
        c2.fillStyle = '#7cc6ef'; c2.globalAlpha = st.agua;
        for (let i = 0; i < 5; i++) { const f = ((st.t * 2.2 + i / 5) % 1); circle(c2, 116 + f * 30 + i * 3, -26 + f * f * 160, 6); c2.fill(); }
        c2.globalAlpha = 1;
      }
      c2.restore();
    }
  });
  // cabeça (peça) com coque branco
  const hy = 300;
  c.save(); c.translate(cx, 440); c.rotate(st.head || 0); c.translate(-cx, -440);
  peca(c, c2 => circle(c2, cx, hy - 150, 62), '#eeeae4', { d: 8 });
  for (const sx of [-1, 1]) peca(c, c2 => circle(c2, cx + sx * 130, hy - 10, 30), '#eeeae4', { d: 6 });
  peca(c, c2 => circle(c2, cx, hy, 132), skin, { d: 18 });
  c.save(); circle(c, cx, hy, 126); c.clip(); c.fillStyle = '#eeeae4'; c.beginPath(); c.ellipse(cx, hy - 115, 160, 70, 0, 0, 7); c.fill();
  c.fillStyle = '#d6d0c6'; c.beginPath(); c.ellipse(cx + 40, hy - 100, 140, 50, 0, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.arc(cx, hy, 132, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = LW; c.strokeStyle = O; c.stroke();
  face(c, cx, hy + 5, st, { faceScale: 0.78, glasses: '#d94b4b', browColor: '#cfc8bd', skin });
  fxCabeca(c, cx, hy, st, 132);
  c.restore();
  c.restore();
  c.restore();
}

// ---------- efeitos ----------
// lâmpada da ideia: amarela com raios + brilhos ✦ (elementos/CATALOGO.md)
export function drawBulb(c, k, t = 0) {
  c.clearRect(0, 0, 256, 256);
  c.save(); c.translate(128, 128);
  c.strokeStyle = '#ecc86f'; c.lineWidth = 9; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; const r0 = 66, r1 = 66 + 26 * k; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 15); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 - 15); c.stroke(); }
  peca(c, c2 => circle(c2, 0, -15, 46), '#ffe066', { d: 9, lw: 8 });
  c.beginPath(); c.arc(-14, -28, 16, Math.PI * 1.1, Math.PI * 1.6); c.lineWidth = 7; c.strokeStyle = '#fff8d0'; c.stroke();
  peca(c, c2 => rr(c2, -22, 28, 44, 32, 8), '#9aa3ad', { d: 5, lw: 8 });
  c.beginPath(); c.moveTo(-22, 40); c.lineTo(22, 40); c.moveTo(-22, 50); c.lineTo(22, 50); c.lineWidth = 5; c.strokeStyle = O; c.stroke();
  // brilhos piscando em contratempo
  for (const [x, y, f] of [[-96, -70, 0], [92, -88, 0.5], [100, 30, 0.25]]) {
    const s = 0.5 + 0.5 * Math.sin((t * 3 + f) * Math.PI * 2);
    if (s > 0.15) estrela4(c, x, y, 10 + 12 * s);
  }
  c.restore();
}
// balão de fala: branco arredondado, contorno escuro, ponta embaixo
export function drawBubble(c, text) {
  c.clearRect(0, 0, 512, 256);
  c.beginPath(); rr(c, 20, 20, 472, 170, 70); c.moveTo(220, 188); c.lineTo(250, 245); c.lineTo(290, 188);
  fillStroke(c, '#ffffff', 10);
  c.fillStyle = O; c.font = '900 88px Poppins, "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 256, 112);
}
export function drawKite(c) {
  c.clearRect(0, 0, 256, 320);
  const p = c2 => { c2.beginPath(); c2.moveTo(128, 10); c2.lineTo(240, 130); c2.lineTo(128, 300); c2.lineTo(16, 130); c2.closePath(); };
  p(c); c.fillStyle = '#d94b4b'; c.fill();
  c.save(); p(c); c.clip(); c.fillStyle = '#ecc86f'; c.fillRect(128, 0, 128, 130); c.fillRect(0, 130, 128, 200);
  c.fillStyle = 'rgba(36,30,43,0.16)'; c.fillRect(128, 130, 128, 200); c.restore();
  p(c); c.lineWidth = 9; c.strokeStyle = O; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(128, 10); c.lineTo(128, 300); c.moveTo(16, 130); c.lineTo(240, 130); c.lineWidth = 5; c.stroke();
}
