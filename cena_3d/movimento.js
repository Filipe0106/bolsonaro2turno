// Motor de movimento determinístico (avaliado só pelo tempo t, sem estado entre frames).
// Tudo aqui é função pura de t: o mesmo t sempre gera a mesma pose, o que permite
// renderizar subframes para motion blur e trocar de fps sem mudar a animação.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;

// ---------- curvas de easing ----------
export const ease = {
  linear: x => x,
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  inOutCubic: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  inOutQuint: x => x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2,
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inCubic: x => x * x * x,
  outBack: (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
};
export const seg = (t, a, b, fn = ease.inOutCubic) => fn(clamp((t - a) / (b - a)));

// ---------- trilha de keyframes (spline cúbico C2) ----------
// keys: [[t, valor], ...]. A curva PASSA pelos keyframes sem parar neles, com velocidade
// e aceleração contínuas (sem "quinas" de movimento). Início e fim têm velocidade zero.
export class Trilha {
  // Spline cúbico C2 (aceleração contínua) com extremos fixos em velocidade zero.
  // Resolve o sistema tridiagonal das derivadas nos nós (algoritmo de Thomas).
  constructor(keys) {
    this.k = keys; const n = keys.length;
    const t = keys.map(k => k[0]), y = keys.map(k => k[1]), h = [];
    for (let i = 0; i < n - 1; i++) h.push(t[i + 1] - t[i]);
    // incógnitas: m_i (velocidade em cada nó); m_0 = m_{n-1} = 0
    const a = new Array(n).fill(0), b = new Array(n).fill(1), c = new Array(n).fill(0), d = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      a[i] = 1 / h[i - 1]; b[i] = 2 / h[i - 1] + 2 / h[i]; c[i] = 1 / h[i];
      d[i] = 3 * ((y[i] - y[i - 1]) / (h[i - 1] * h[i - 1]) + (y[i + 1] - y[i]) / (h[i] * h[i]));
    }
    for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
    const m = new Array(n).fill(0);
    for (let i = n - 2; i >= 1; i--) m[i] = (d[i] - c[i] * m[i + 1]) / b[i];
    this.m = m;
  }
  at(t) {
    const k = this.k, n = k.length;
    if (t <= k[0][0]) return k[0][1];
    if (t >= k[n - 1][0]) return k[n - 1][1];
    let i = 0; while (t > k[i + 1][0]) i++;
    const [t0, p0] = k[i], [t1, p1] = k[i + 1], h = t1 - t0, s = (t - t0) / h;
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * this.m[i] + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * this.m[i + 1];
  }
}
export class Trilha3 { // vetor 3D: uma trilha por eixo
  constructor(keys, o) { this.e = [0, 1, 2].map(a => new Trilha(keys.map(([t, v]) => [t, v[a]]), o)); }
  at(t) { return this.e.map(tr => tr.at(t)); }
}

// ---------- molas (resposta ao degrau, analítica) ----------
// Resposta de um oscilador amortecido a um degrau unitário em t=0.
// f = frequência natural (Hz), z = amortecimento (1 = crítico, <1 = com overshoot).
export function mola(dt, f = 3, z = 0.5) {
  if (dt <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (z >= 1) return 1 - Math.exp(-w * dt) * (1 + w * dt);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + (z * w / wd) * Math.sin(wd * dt));
}
// Canal de pose: lista de [t, alvo]. Cada mudança de alvo vira uma mola a partir daquele t.
// Como o sistema é linear, somamos as respostas (superposição): transições que se
// sobrepõem continuam suaves.
export function canal(passos, t, f = 3, z = 0.6) {
  let v = passos[0][1];
  for (let i = 1; i < passos.length; i++) v += (passos[i][1] - passos[i - 1][1]) * mola(t - passos[i][0], f, z);
  return v;
}

// Envelope suave liga/desliga (para oscilações como aceno e tremedeira)
export const envelope = (t, a, b, sobe = 0.25, desce = 0.25) => seg(t, a, a + sobe, ease.inOutSine) * (1 - seg(t, b - desce, b, ease.inOutSine));

// Ruído suave determinístico 1D (value noise com interpolação cúbica) — microvariação orgânica
function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function ruido(t, semente = 0) {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + semente * 101), hash(i + 1 + semente * 101), u) * 2 - 1;
}

// Gerador pseudoaleatório com semente
export function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

// ---------- padrões medidos na biblioteca (expressoes/CATALOGO.md) ----------
// Os tempos da biblioteca estão em frames de 30 fps; aqui ficam em segundos.
export const F30 = 1 / 30;

// Troca com transição curta (olhar: as pupilas andam em 3–6 frames, sem overshoot).
// passos: [[t, valor], ...]; cada mudança leva `dur` segundos com inOutSine.
export function troca(passos, t, dur = 4 * F30) {
  let v = passos[0][1];
  for (let i = 1; i < passos.length; i++) v += (passos[i][1] - passos[i - 1][1]) * seg(t, passos[i][0], passos[i][0] + dur, ease.inOutSine);
  return v;
}
// Pose-swap: valor discreto vigente em t (expressões trocam em 1 frame).
export function chave(passos, t) { let v = passos[0][1]; for (const [ti, vi] of passos) if (t >= ti) v = vi; return v; }

// "Pop" de elemento que acompanha a troca: escala 0 → 110% → 100% em ~4 frames;
// saída rápida 100% → 0 em ~3 frames.
export function pop(t, entra, sai = Infinity, dur = 4 * F30) {
  if (t < entra || t > sai + 3 * F30) return 0;
  const a = (t - entra) / dur;
  let s = a < 0.6 ? 1.1 * ease.outCubic(a / 0.6) : a < 1 ? 1.1 - 0.1 * ease.inOutSine((a - 0.6) / 0.4) : 1;
  if (t > sai) s *= 1 - ease.inCubic(clamp((t - sai) / (3 * F30)));
  return s;
}

// Piscada curta (2–4 frames) a cada 2–4 s, intervalo irregular por personagem.
// Retorna a abertura da pálpebra (0 aberto, 1 fechado): meio → fechado → meio.
export function piscada(t, semente) {
  let t0 = 0.6 + (hash01(semente * 7.1) * 1.5);
  for (let k = 0; t0 <= t; k++) {
    const dt = t - t0;
    if (dt < 3 * F30) return dt < F30 ? 0.55 : dt < 2 * F30 ? 1 : 0.55;
    t0 += 2 + 2 * hash01(semente * 13.7 + k * 1.91);
  }
  return 0;
}
function hash01(x) { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

// Lip-sync por troca de boca a cada 2–4 frames, com as 5 formas da biblioteca
// (fechada, O, dentes, aberta, sorriso), sem repetir a mesma forma em seguida.
const FORMAS = ['closed', 'o', 'teeth', 'talk', 'open', 'smile'];
export function labial(t, a, b, semente = 0) {
  if (t < a || t >= b) return null;
  let t0 = a, k = 0, ult = -1;
  while (true) {
    let f = Math.floor(hash01(semente * 3.3 + k * 2.17) * FORMAS.length); if (f === ult) f = (f + 1) % FORMAS.length;
    const d = (2 + Math.floor(hash01(semente * 5.9 + k * 1.37) * 3)) * F30;
    if (t < t0 + d) return FORMAS[f];
    t0 += d; k++; ult = f;
  }
}
