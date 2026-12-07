// Personagens 2D originais desenhados em vetor (Canvas 2D), redesenhados a cada frame
// para permitir animação de rosto (piscar, boca, olhar, sobrancelhas) e de corpo.
// Canvas de 512x1024; os pés tocam y≈1000. O plano 3D é ancorado na base.

export const O = '#2a1f2d';   // contorno
const LW = 11;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function fillStroke(c, fill, lw = LW) { c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = O; c.stroke(); }
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }

// membro (braço/perna) como cápsula rotacionada a partir de um pivô
function limb(c, px, py, ang, len, w, color, endFn) {
  c.save(); c.translate(px, py); c.rotate(ang);
  rr(c, -w / 2, -w / 2, w, len + w / 2, w / 2); fillStroke(c, color);
  if (endFn) endFn(c, 0, len);
  c.restore();
}

function face(c, cx, cy, s, st, opt) {
  const k = opt.faceScale || 1;
  const ex = 60 * k, ey = 10 * k, erx = 46 * k, ery = 54 * k;
  // bochechas
  c.fillStyle = 'rgba(235,95,95,0.42)';
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 104 * k, cy + 62 * k, 30 * k, 19 * k, 0, 0, 7); c.fill(); }
  // olhos
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex, y = cy + ey;
    const bl = typeof st.blink === 'number' ? st.blink : (st.blink ? 1 : 0);
    if (st.eyes === 'joy' || bl >= 0.9) {
      c.beginPath(); c.lineWidth = 9 * k; c.strokeStyle = O; c.lineCap = 'round';
      if (st.eyes === 'joy') c.arc(x, y + 14 * k, 30 * k, Math.PI * 1.15, Math.PI * 1.85);
      else c.arc(x, y - 6 * k, 32 * k, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else {
      c.beginPath(); c.ellipse(x, y, erx, ery, 0, 0, 7); fillStroke(c, '#ffffff', 7 * k);
      const g = st.gaze || [0, 0];
      const pr = (15 + 7 * (1 - (st.wide || 0))) * k;
      circle(c, x + g[0] * 17 * k, y + g[1] * 20 * k, pr); c.fillStyle = O; c.fill();
      circle(c, x + g[0] * 17 * k + 7 * k, y + g[1] * 20 * k - 8 * k, 6 * k); c.fillStyle = '#fff'; c.fill();
      if (bl > 0.02) { // pálpebra descendo
        const ly = y - ery + 2 * ery * bl;
        c.save(); c.beginPath(); c.ellipse(x, y, erx + 4 * k, ery + 4 * k, 0, 0, 7); c.clip();
        c.fillStyle = opt.skin || '#7a4a33'; c.fillRect(x - erx - 8 * k, y - ery - 8 * k, 2 * erx + 16 * k, ly - (y - ery) + 8 * k);
        c.beginPath(); c.moveTo(x - erx - 8 * k, ly); c.lineTo(x + erx + 8 * k, ly); c.lineWidth = 8 * k; c.strokeStyle = O; c.stroke();
        c.restore();
        c.beginPath(); c.ellipse(x, y, erx, ery, 0, 0, 7); c.lineWidth = 7 * k; c.strokeStyle = O; c.stroke();
      }
    }
    if (opt.glasses) {
      circle(c, x, y, 58 * k); c.lineWidth = 8 * k; c.strokeStyle = opt.glasses; c.stroke();
    }
  }
  if (opt.glasses) { c.beginPath(); c.moveTo(cx - 6 * k, cy + ey); c.lineTo(cx + 6 * k, cy + ey); c.lineWidth = 8 * k; c.strokeStyle = opt.glasses; c.stroke(); }
  // sobrancelhas
  const by = cy - 60 * k;
  c.lineWidth = 12 * k; c.strokeStyle = opt.browColor || O; c.lineCap = 'round';
  for (const sx of [-1, 1]) {
    const x0 = cx + sx * 30 * k, x1 = cx + sx * 88 * k;
    let y0 = by, y1 = by;
    if (st.brow === 'worried') { y0 = by - 16 * k; y1 = by + 6 * k; }
    if (st.brow === 'angry') { y0 = by + 14 * k; y1 = by - 8 * k; }
    if (st.brow === 'happy') { y0 = by - 10 * k; y1 = by - 10 * k; }
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 10 * k, x1, y1); c.stroke();
  }
  // nariz
  c.beginPath(); c.lineWidth = 7 * k; c.strokeStyle = 'rgba(42,31,45,0.55)';
  c.arc(cx, cy + 48 * k, 13 * k, 0.2, Math.PI - 0.2); c.stroke();
  // boca
  const my = cy + 98 * k; c.lineWidth = 8 * k; c.strokeStyle = O;
  const m = st.mouth || 'smile';
  if (m === 'smile') { c.beginPath(); c.arc(cx, my - 22 * k, 36 * k, 0.35, Math.PI - 0.35); c.stroke(); }
  else if (m === 'sad') { c.beginPath(); c.arc(cx, my + 22 * k, 30 * k, Math.PI + 0.45, -0.45); c.stroke(); }
  else if (m === 'o') { c.beginPath(); c.ellipse(cx, my, 17 * k, 23 * k, 0, 0, 7); fillStroke(c, '#7a1d2a', 7 * k); }
  else if (m === 'open' || m === 'grin') {
    const w = (m === 'grin' ? 62 : 46) * k, h = (m === 'grin' ? 50 : 42) * k;
    c.beginPath(); c.moveTo(cx - w, my - 12 * k); c.quadraticCurveTo(cx, my - 22 * k, cx + w, my - 12 * k);
    c.quadraticCurveTo(cx + w * 0.8, my + h, cx, my + h); c.quadraticCurveTo(cx - w * 0.8, my + h, cx - w, my - 12 * k);
    c.closePath(); fillStroke(c, '#7a1d2a', 7 * k);
    c.save(); c.clip();
    c.fillStyle = '#e8606d'; c.beginPath(); c.ellipse(cx, my + h, w * 0.6, h * 0.55, 0, 0, 7); c.fill();
    if (m === 'grin') { c.fillStyle = '#fff'; c.fillRect(cx - w, my - 22 * k, w * 2, 16 * k); if (opt.gap) { c.fillStyle = '#7a1d2a'; c.fillRect(cx - 5 * k, my - 22 * k, 10 * k, 16 * k); } }
    c.restore();
  } else if (m === 'talk') { c.beginPath(); c.ellipse(cx, my - 4 * k, 26 * k, 14 * k, 0, 0, 7); fillStroke(c, '#7a1d2a', 7 * k); }
}

// ---------- corpo genérico de criança ----------
function kid(c, st, o) {
  c.clearRect(0, 0, 512, 1024);
  const walk = st.walk, amp = st.walkAmp ?? (walk != null ? 1 : 0);
  const bob = (walk != null ? -Math.abs(Math.sin(walk)) * 16 * amp : 0) + Math.sin(st.t * 2 * Math.PI * 0.9) * 3;
  c.save(); c.translate(0, bob);
  const cx = 256, hipY = 785, legLen = 165;
  const la = walk != null ? Math.sin(walk) * 0.45 * amp : 0;
  // pernas
  for (const [sx, a] of [[-1, la], [1, -la]]) {
    limb(c, cx + sx * 52, hipY, a, legLen, 58, o.legs, (c2, x, y) => {
      c2.fillStyle = o.sock; c2.fillRect(-28, y - 34, 56, 26);
      c2.beginPath(); c2.ellipse(x + sx * 12, y + 16, 48, 26, 0, 0, 7); fillStroke(c2, o.shoe);
      c2.beginPath(); c2.moveTo(x + sx * 12 - 40, y + 22); c2.lineTo(x + sx * 12 + 40, y + 22); c2.lineWidth = 6; c2.strokeStyle = '#fff'; c2.stroke();
    });
  }
  if (o.hairBack) o.hairBack(c, cx, 355, st);
  // braços (atrás do tronco)
  const breath = 1 + Math.sin(st.t * 2 * Math.PI * 0.9) * 0.012;
  const arm = (sx, a) => limb(c, cx + sx * 112, 575, -sx * a, 175, 50, o.top, (c2, x, y) => {
    circle(c2, x, y + 14, 30); fillStroke(c2, o.skin);
  });
  // tronco
  c.save(); c.translate(cx, 800); c.scale(1, breath); c.translate(-cx, -800);
  c.beginPath(); c.moveTo(cx - 112, 540); c.lineTo(cx + 112, 540); c.quadraticCurveTo(cx + 140, 690, cx + 128, 810);
  c.lineTo(cx - 128, 810); c.quadraticCurveTo(cx - 140, 690, cx - 112, 540); c.closePath(); fillStroke(c, o.top);
  if (o.chest) o.chest(c, cx, 660);
  c.beginPath(); rr(c, cx - 130, 770, 260, 50, 18); fillStroke(c, o.bottom);
  c.restore();
  arm(-1, st.armL ?? 0.18); arm(1, st.armR ?? 0.18);
  // cabeça
  const hy = 355 + (st.headTilt || 0);
  circle(c, cx, hy, 170); fillStroke(c, o.skin);
  // orelhas
  for (const sx of [-1, 1]) { circle(c, cx + sx * 168, hy + 20, 30); fillStroke(c, o.skin); }
  circle(c, cx, hy, 164); c.fillStyle = o.skin; c.fill();
  if (o.hairFront) o.hairFront(c, cx, hy, st);
  face(c, cx, hy, 1, st, o);
  if (o.extra) o.extra(c, cx, hy, st);
  c.restore();
}

// ---------- NINA ----------
export function drawNina(c, st) {
  kid(c, st, {
    skin: '#7a4a33', top: '#7b52c7', bottom: '#2e3a59', legs: '#2e3a59', sock: '#ffffff', shoe: '#e0473c',
    hairBack(c, cx, cy) {
      const pts = [];
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([cx + Math.cos(a) * 190, cy - 70 + Math.sin(a) * 175]); }
      c.fillStyle = O; for (const [x, y] of pts) { circle(c, x, y, 58); c.fill(); } circle(c, cx, cy - 70, 196); c.fill();
      c.fillStyle = '#2b1a20'; for (const [x, y] of pts) { circle(c, x, y, 48); c.fill(); } circle(c, cx, cy - 70, 190); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)';
      for (let i = 0; i < 40; i++) { const a = i * 2.39, r = 60 + (i * 37) % 130; circle(c, cx + Math.cos(a) * r, cy - 70 + Math.sin(a) * r * 0.9, 7); c.fill(); }
    },
    hairFront(c, cx, cy) {
      c.save(); circle(c, cx, cy, 164); c.clip();
      c.fillStyle = '#2b1a20'; c.beginPath(); c.ellipse(cx, cy - 150, 190, 85, 0, 0, 7); c.fill(); c.restore();
      c.beginPath(); c.arc(cx, cy + 10, 172, Math.PI * 1.13, Math.PI * 1.87); c.lineWidth = 40; c.strokeStyle = O; c.lineCap = 'round'; c.stroke();
      c.lineWidth = 26; c.strokeStyle = '#f5c430'; c.stroke();
    },
    chest(c, cx, cy) { // estrela amarela
      c.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 50, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      c.closePath(); fillStroke(c, '#f5c430', 7);
    },
  });
}

// ---------- TITO ----------
export function drawTito(c, st) {
  kid(c, st, {
    skin: '#c98b5f', top: '#24a39a', bottom: '#8a8f99', legs: '#c98b5f', sock: '#ffffff', shoe: '#3b6fd1', gap: true,
    hairFront(c, cx, cy) {
      // boné vermelho virado para trás
      c.beginPath(); c.arc(cx, cy - 20, 172, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); fillStroke(c, '#e0473c');
      c.beginPath(); rr(c, cx + 120, cy - 60, 120, 34, 16); fillStroke(c, '#b8322b');
      circle(c, cx, cy - 190, 14); fillStroke(c, '#b8322b', 7);
    },
    chest(c, cx, cy) { c.fillStyle = '#fff'; c.font = 'bold 110px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', cx, cy + 6); },
    extra(c, cx, cy) { c.fillStyle = 'rgba(120,60,30,0.6)'; for (const [x, y] of [[-95, 40], [-80, 58], [-110, 60], [95, 40], [80, 58], [110, 60]]) { circle(c, cx + x, cy + y, 5); c.fill(); } },
  });
}

// ---------- DONA LURDES ----------
export function drawLurdes(c, st) {
  c.clearRect(0, 0, 512, 1024);
  const cx = 256, skin = '#5e3b2a';
  const bob = Math.sin(st.t * 2 * Math.PI * 0.7) * 3 + (st.clap ? -Math.abs(Math.sin(st.t * 14)) * 8 : 0);
  c.save(); c.translate(0, bob);
  for (const sx of [-1, 1]) { c.beginPath(); rr(c, cx + sx * 45 - 22, 860, 44, 110, 20); fillStroke(c, skin); c.beginPath(); c.ellipse(cx + sx * 50, 978, 44, 20, 0, 0, 7); fillStroke(c, '#7a4b2a'); }
  // braços
  const armA = st.armL ?? 0.25, armB = st.armR ?? 0.25;
  const hand = (c2, x, y) => { circle(c2, x, y + 12, 26); fillStroke(c2, skin); };
  limb(c, cx - 105, 470, armA, 190, 42, '#e9823a', hand);
  // vestido
  c.beginPath(); c.moveTo(cx - 100, 440); c.lineTo(cx + 100, 440); c.lineTo(cx + 165, 885); c.lineTo(cx - 165, 885); c.closePath(); fillStroke(c, '#e9823a');
  c.save(); c.clip(); c.fillStyle = '#fff3d6';
  for (let i = 0; i < 18; i++) { const x = cx - 150 + (i * 71) % 300, y = 480 + (i * 53) % 390; for (let p = 0; p < 5; p++) { circle(c, x + Math.cos(p * 1.26) * 10, y + Math.sin(p * 1.26) * 10, 6); c.fill(); } }
  c.restore();
  c.beginPath(); c.moveTo(cx - 168, 885); c.lineTo(cx + 168, 885); c.lineWidth = 14; c.strokeStyle = '#c0602a'; c.stroke();
  limb(c, cx + 105, 470, -armB, 190, 42, '#e9823a', (c2, x, y) => {
    hand(c2, x, y);
    if (st.can) { // regador
      c2.save(); c2.translate(x + 10, y + 50); c2.rotate(armB - (st.pour || 0));
      c2.beginPath(); rr(c2, -45, -10, 90, 80, 14); fillStroke(c2, '#4fa36b');
      c2.beginPath(); c2.moveTo(40, 10); c2.lineTo(110, -30); c2.lineWidth = 16; c2.strokeStyle = O; c2.stroke(); c2.lineWidth = 8; c2.strokeStyle = '#4fa36b'; c2.stroke();
      c2.restore();
    }
  });
  // cabeça
  const hy = 300;
  circle(c, cx, hy - 150, 62); fillStroke(c, '#eeeae4');
  circle(c, cx, hy, 132); fillStroke(c, skin);
  c.save(); circle(c, cx, hy, 126); c.clip(); c.fillStyle = '#eeeae4'; c.beginPath(); c.ellipse(cx, hy - 115, 160, 70, 0, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.arc(cx, hy, 132, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = LW; c.strokeStyle = O; c.stroke();
  for (const sx of [-1, 1]) { circle(c, cx + sx * 130, hy - 10, 30); fillStroke(c, '#eeeae4'); }
  face(c, cx, hy + 5, 1, st, { faceScale: 0.78, glasses: '#d8353a', browColor: '#cfc8bd', skin });
  c.restore();
}

// ---------- efeitos ----------
export function drawBulb(c, k) {
  c.clearRect(0, 0, 256, 256);
  c.save(); c.translate(128, 128);
  c.strokeStyle = '#f5c430'; c.lineWidth = 9; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; const r0 = 70, r1 = 70 + 30 * k; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 15); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 - 15); c.stroke(); }
  circle(c, 0, -15, 48); fillStroke(c, '#ffe066', 8);
  c.beginPath(); rr(c, -24, 30, 48, 34, 8); fillStroke(c, '#9aa3ad', 8);
  c.restore();
}
export function drawBubble(c, text) {
  c.clearRect(0, 0, 512, 256);
  c.beginPath(); rr(c, 20, 20, 472, 170, 70); c.moveTo(220, 188); c.lineTo(250, 245); c.lineTo(290, 188);
  fillStroke(c, '#ffffff', 10);
  c.fillStyle = O; c.font = '900 92px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, 256, 108);
}
export function drawKite(c) {
  c.clearRect(0, 0, 256, 320);
  c.beginPath(); c.moveTo(128, 10); c.lineTo(240, 130); c.lineTo(128, 300); c.lineTo(16, 130); c.closePath(); fillStroke(c, '#e0473c', 8);
  c.save(); c.clip(); c.fillStyle = '#f5c430'; c.fillRect(128, 0, 128, 130); c.fillRect(0, 130, 128, 200); c.restore();
  c.beginPath(); c.moveTo(128, 10); c.lineTo(240, 130); c.lineTo(128, 300); c.lineTo(16, 130); c.closePath(); c.lineWidth = 8; c.strokeStyle = O; c.stroke();
  c.beginPath(); c.moveTo(128, 10); c.lineTo(128, 300); c.moveTo(16, 130); c.lineTo(240, 130); c.lineWidth = 5; c.stroke();
}
