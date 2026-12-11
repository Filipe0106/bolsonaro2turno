// "A Torre que a Guerra Salvou": shot plan, tower state and camera, all timed to the Portuguese voice (words.json).
// Built on the bridge template's grammar: smootherstep glides, creeping push-in on every hold, cuts on big jumps,
// 7-frame flip kicks on impacts, a 4-frame white flash after the hook, crossfades at place/time changes.
import { at, DURATION } from "../time";

export const FPS = 30;
export const TOTAL = DURATION;
export const D0 = 0; // ground level
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const easeIn = (u: number) => clamp01(u) ** 2;
const glideE = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const ss = (t: number, a: number, b: number) => glideE((t - a) / (b - a));
const F = (s: number) => Math.round(s * FPS);

// ---------------- word cues (seconds) ----------------
export const W = {
  estourou: at("estourou"), guerra: at("guerra"), pisa1173: at("Pisa"), cidade: at("cidade"), grana: at("grana"),
  fazer: at("fazer"), sino: at("sino"), chique: at("chique"), detalhe: at("detalhe"), chao: at("chão"), mole: at("mole"),
  basicamente: at("basicamente"), pudim: at("pudim"), cinco: at("Cinco"), terceiro: at("terceiro"), pender: at("pender"),
  ih: at("Ih"), ruim: at("ruim"), ai: at("Aí"), tapa: at("tapa"), vizinhas: at("vizinhas"), obra: at("obra"), para: at("para"),
  quase: at("quase"), cem: at("cem"), salvou: at("salvou"), continuassem: at("continuassem"), empilhando: at("empilhando"),
  era: at("era"), tchau: at("tchau"), benca: at("bença"), felizmente: at("Felizmente"), voltou: at("voltou"),
  infelizmente: at("Infelizmente"), mestre: at("mestre-de-obras"), fez: at("fez"), andares: at("andares"), altos: at("altos"),
  torto: at("torto"), resultado: at("Resultado"), curvada: at("curvada"), banana: at("banana"), praia: at("praia"),
  pisou: at("Pisou"), afunda: at("afunda"), esperou: at("Esperou"), escorre: at("escorre"), firma: at("firma"),
  em1934: at("Em", 48), mussolini: at("Mussolini"), vergonha: at("vergonha"), mandou: at("mandou"), cimento: at("cimento"),
  base: at("base"), entortou: at("entortou"), toma: at("Toma"), em1990: at("Em", 56), fecharam: at("fecharam"),
  engenheiros: at("engenheiros"), tiraram: at("tiraram"), colherada: at("colherada"), voltou2: at("voltou", 62),
  quarenta: at("quarenta"), centimetros: at("centímetros"), endireitar: at("Endireitar"), naoNe: at("não", 66),
  ninguem: at("Ninguém"), segura: at("segura"), reta: at("reta"),
};

// ---------------- tower ----------------
export const TR = 3.8; // base radius (m)
export const TIER_H = [6.0, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.2];
/** built: tiers standing (float, the top tier grows), lean deg toward +x, curve deg per upper tier (back toward
 *  vertical), pivot 0 = centre of the base, 1 = south rim (the fall), scaffold, wobble deg */
export type TowerState = { built: number; lean: number; curve: number; pivot: number; scaffold: boolean; show: boolean };
const T0: TowerState = { built: 8, lean: 5.5, curve: 0.55, pivot: 0, scaffold: false, show: true };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Place = "piazza" | "field" | "beach";
export type Era = "1173" | "1272" | "1934" | "1990" | "today" | "dream";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; era: Era; sunAz?: number; sunEl?: number };
const B = [
  0, F(W.estourou - 0.1), 106, F(W.detalhe + 0.5) - 13, F(W.cinco - 0.1), F(W.ai - 0.1), F(W.obra - 0.25), F(W.salvou - 0.75),
  F(W.continuassem - 0.15), F(W.felizmente - 0.2), F(W.infelizmente - 0.2), F(W.resultado - 0.25), F(W.praia - 1.2),
  F(W.em1934 - 0.15), F(W.mandou - 0.12), F(W.toma - 0.2), F(W.em1990 - 0.12), F(W.engenheiros - 0.1), F(W.voltou2 - 0.55),
  F(W.endireitar - 0.25), TOTAL,
];
const S = (id: number, light: Light, place: Place, era: Era, extra: Partial<ShotDef> = {}): ShotDef =>
  ({ id, a: B[id - 1], b: B[id], light, place, era, ...extra });
export const SHOTS: ShotDef[] = [
  S(1, "day", "piazza", "today"),     // hook: the tower today
  S(2, "day", "field", "1173"),       // "estourou uma guerra": swords clash
  S(3, "day", "piazza", "1173"),      // Pisa 1173, rich city, the noble and his model
  S(4, "day", "piazza", "1173"),      // soft ground, pudding
  S(5, "day", "piazza", "1173"),      // three floors, it leans: "Ih, deu ruim"
  S(6, "day", "field", "1173"),       // war with the neighbours
  S(7, "day", "piazza", "1173"),      // work stops, ~100 years pass
  S(8, "day", "piazza", "1173"),      // that saved the tower
  S(9, "day", "piazza", "dream"),     // what if they kept stacking: it falls
  S(10, "day", "piazza", "1272"),     // luckily, work resumed
  S(11, "day", "piazza", "1272"),     // the new master builder builds the upper floors taller on the low side
  S(12, "golden", "piazza", "1272", { sunAz: 40, sunEl: 12 }), // result: crooked AND curved, like a banana
  S(13, "day", "beach", "today"),     // wet sand analogy
  S(14, "day", "piazza", "1934"),     // Mussolini
  S(15, "day", "piazza", "1934"),     // cement at the base, it leans more
  S(16, "day", "piazza", "1934"),     // "Toma."
  S(17, "day", "piazza", "1990"),     // 1990: closed
  S(18, "day", "piazza", "1990"),     // soil out from the high side, spoon by spoon
  S(19, "day", "piazza", "1990"),     // back 45 cm
  S(20, "golden", "piazza", "today", { sunAz: 35, sunEl: 10 }), // nobody crosses the world to hold a straight tower
];
export const XFADE: Record<number, number> = { 6: 6, 10: 8, 13: 8, 14: 8, 17: 8, 20: 8 };
export const FLASH_AT = 101;
export const DREAM = 9;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

const wobble = (t: number, t0: number, amp: number, hz = 2.2, decay = 3) =>
  t < t0 ? 0 : amp * Math.sin((t - t0) * hz * Math.PI * 2) * Math.exp(-(t - t0) * decay);

export const towerState = (id: number, t: number): TowerState => {
  switch (id) {
    case 1: return T0;
    case 2: case 6: case 13: return { ...T0, show: false };
    case 3: case 4: return { ...T0, built: 0, lean: 0, curve: 0, show: id === 4 };
    case 5: {
      const built = Math.min(3, Math.max(0, (t - (W.cinco + 0.05)) / 0.55));
      const lean = 1.8 * ss(t, W.pender - 0.1, W.pender + 0.55) + wobble(t, W.pender + 0.3, 0.35);
      return { ...T0, built, lean, curve: 0, scaffold: true };
    }
    case 7: case 8: return { ...T0, built: 3, lean: 1.8, curve: 0, scaffold: id === 7 && t < W.obra + 0.4 };
    case 9: {
      const built = 3 + 5 * ss(t, W.continuassem, W.empilhando + 0.25);
      const tf = W.era - 0.05, hit = W.benca + 0.02;
      const fall = t < tf ? 0 : Math.min(1, ((t - tf) / (hit - tf)) ** 2.2);
      const lean = t < tf ? 1.8 + 3.2 * ss(t, W.continuassem + 0.3, tf) : 5 + 85 * fall;
      return { ...T0, built, lean, curve: 0, pivot: 1 };
    }
    case 10: return { ...T0, built: 3, lean: 1.8, curve: 0, scaffold: true };
    case 11: {
      const built = 3 + 5 * ss(t, W.fez - 0.1, W.torto + 0.2);
      return { ...T0, built, lean: 1.8 + 2.2 * ss(t, W.fez, W.torto + 0.4), curve: 0.55, scaffold: true };
    }
    case 12: return { ...T0, lean: 4.0 + wobble(t, W.curvada, 0.25), curve: 0.55 };
    case 14: return { ...T0, lean: 5.0 };
    case 15: return { ...T0, lean: 5.0 + 1.2 * easeOut((t - W.entortou) / 0.5) + wobble(t, W.entortou + 0.2, 0.3) };
    case 16: return { ...T0, lean: 6.2 };
    case 17: case 18: return { ...T0, lean: 6.2 };
    case 19: return { ...T0, lean: 6.2 - 0.9 * ss(t, W.voltou2, W.centimetros + 0.3) };
    case 20: {
      const up = ss(t, W.endireitar, W.endireitar + 0.22), back = easeOut((t - W.naoNe) / 0.25);
      const lean = 5.3 * (1 - up) + (t >= W.naoNe ? 5.3 * back : 0) + wobble(t, W.naoNe + 0.2, 0.5, 3, 4);
      return { ...T0, lean };
    }
    default: return T0;
  }
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glideE((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (subject grows ~rate per frame), with an optional punch for n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoomK = (fov: number, k: number) => (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k);
const R = 0.0025; // standard hold push-in per frame
const P = 0.006;  // punch

const camKeys: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => ({ pos: [10.5, 1.6, 30], look: [2.2, 9.5, 0], fov: zoomK(52, pushK(f, 0, R, P, 40)), roll: 0.06 }) }],
  2: [{ f: B[1], s: (f) => dolly([0.4, 1.45, 5.2], [0, 1.45, 0], pushK(f, B[1], R, P * 1.6, 20), { fov: 40, roll: -0.07 }) }],
  3: [
    { f: B[2], s: (f) => dolly([34, 24, 72], [-6, 5, -6], pushK(f, B[2], 0.0018), { fov: 42 }) },
    { f: F(W.cidade - 0.5), dur: 30, s: (f) => dolly([9.2, 1.75, 16.5], [5.6, 1.45, 9.5], pushK(f, F(W.cidade - 0.5), R, P, 30), { fov: 38 }) },
    { f: F(W.sino - 0.35), dur: 22, s: (f) => dolly([8.4, 1.25, 14.6], [5.6, 1.9, 9.5], pushK(f, F(W.sino - 0.35), R), { fov: 38, roll: 0.05 }) },
  ],
  4: [
    { f: B[3], s: (f) => dolly([5.2, 1.3, 9.0], [1.0, 0.5, 2.2], pushK(f, B[3], R), { fov: 38 }) },
    { f: F(W.pudim - 0.45), dur: 18, s: (f) => dolly([4.0, 1.2, 7.2], [0.6, 0.7, 2.6], pushK(f, F(W.pudim - 0.45), R, P, 25), { fov: 36 }) },
  ],
  5: [
    { f: B[4], s: (f) => dolly([9, 4.5, 36], [0, 7.5, 0], pushK(f, B[4], R), { fov: 40 }) },
    { f: F(W.ih - 0.1), dur: 18, s: (f) => dolly([7.5, 3.6, 30], [0.5, 6.5, 0], pushK(f, F(W.ih - 0.1), R, P, 25), { fov: 40, roll: -0.07 }) },
  ],
  6: [{ f: B[5], s: (f) => dolly([1.5, 1.9, 13.5], [0, 1.6, 0], pushK(f, B[5], R, F(W.tapa) - B[5] < 40 ? P : 0, 40), { fov: 42, roll: 0.06 }) }],
  7: [
    { f: B[6], s: (f) => dolly([11, 3.2, 25], [0, 5.5, 0], pushK(f, B[6], R), { fov: 40 }) },
    { f: F(W.quase - 0.2), dur: 40, s: (f) => dolly([7, 2.2, 20], [0, 6.5, 0], pushK(f, F(W.quase - 0.2), 0.0035), { fov: 40 }) },
  ],
  8: [{ f: B[7], s: (f) => dolly([6.5, 1.5, 12.5], [0.5, 2.6, 0], pushK(f, B[7], R, P, 30), { fov: 40 }) }],
  9: [{ f: B[8], s: (f) => dolly([4, 8, 66], [6, 15, 0], pushK(f, B[8], 0.002), { fov: 44 }) }],
  10: [{ f: B[9], s: (f) => dolly([12, 2.2, 26], [0, 3.5, 0], pushK(f, B[9], R), { fov: 40, roll: 0.04 }) }],
  11: [
    { f: B[10], s: (f) => dolly([7.6, 1.75, 13.5], [4.2, 1.7, 6.8], pushK(f, B[10], R), { fov: 38 }) },
    { f: F(W.fez - 0.15), cut: true, s: (f) => dolly([7, 9, 56], [0, 14, 0], pushK(f, F(W.fez - 0.15), 0.0018), { fov: 44 }) },
  ],
  12: [{ f: B[11], s: (f) => dolly([-2, 12, 60], [2, 15.5, 0], pushK(f, B[11], R, F(W.banana) - B[11] > 0 ? 0 : 0), { fov: 44, roll: -0.04 }) },
    { f: F(W.banana - 0.35), dur: 18, s: (f) => dolly([2, 13, 64], [6, 15.5, 0], pushK(f, F(W.banana - 0.35), R, P, 25), { fov: 46, roll: 0.05 }) }],
  13: [
    { f: B[12], s: (f) => dolly([0.5, 1.6, 8.8], [0, 1.0, 0], pushK(f, B[12], R), { fov: 38 }) },
    { f: F(W.afunda - 0.3), dur: 16, s: (f) => dolly([-1.3, 1.0, 5.6], [-0.95, 0.5, 0], pushK(f, F(W.afunda - 0.3), R, P, 20), { fov: 36, roll: -0.06 }) },
    { f: F(W.esperou - 0.3), dur: 24, s: (f) => dolly([1.3, 1.2, 6.2], [1.0, 0.8, 0], pushK(f, F(W.esperou - 0.3), R), { fov: 36 }) },
  ],
  14: [
    { f: B[13], s: (f) => dolly([16, 1.5, 24], [3, 8, 0], pushK(f, B[13], R), { fov: 46 }) },
    { f: F(W.vergonha - 0.35), dur: 18, s: (f) => dolly([12.2, 1.7, 18.5], [8.2, 1.85, 12.0], pushK(f, F(W.vergonha - 0.35), R, P, 25), { fov: 38, roll: 0.06 }) },
  ],
  15: [{ f: B[14], s: (f) => dolly([8.5, 1.6, 12], [1.5, 2.0, 0.5], pushK(f, B[14], R, P, 25), { fov: 40 }) }],
  16: [{ f: B[15], s: (f) => dolly([10.6, 1.75, 16.2], [8.2, 1.85, 12.0], pushK(f, B[15], R, P, 25), { fov: 38, roll: -0.07 }) }],
  17: [{ f: B[16], s: (f) => dolly([14, 4, 42], [0, 9, 0], pushK(f, B[16], R), { fov: 42 }) }],
  18: [
    { f: B[17], s: (f) => dolly([-10, 1.5, 6], [-4.5, 1.0, 0.5], pushK(f, B[17], R), { fov: 40 }) },
    { f: F(W.colherada - 0.3), dur: 20, s: (f) => dolly([-8.4, 1.3, 4.4], [-5.0, 1.0, 1.4], pushK(f, F(W.colherada - 0.3), R, P, 25), { fov: 38 }) },
  ],
  19: [{ f: B[18], s: (f) => dolly([6, 9, 60], [1, 15, 0], pushK(f, B[18], R), { fov: 44 }) }],
  20: [
    { f: B[19], s: (f) => ({ pos: [10.5, 1.6, 30], look: [2.2, 9.5, 0], fov: zoomK(54, pushK(f, B[19], R)), roll: -0.04 }) },
    { f: F(W.ninguem - 0.3), dur: 30, s: (f) => ({ pos: [10.5, 1.6, 30], look: [2.6, 8.5, 0], fov: zoomK(50, pushK(f, F(W.ninguem - 0.3), R)), roll: 0.04 }) },
  ],
};

/** impact kicks (seconds): flip sign every frame, decay over 7 f */
export const KICKS: { t: number; amp: number }[] = [
  { t: W.estourou + 0.05, amp: 0.09 }, { t: W.ih, amp: 0.05 }, { t: W.tapa, amp: 0.1 }, { t: W.benca + 0.02, amp: 0.16 },
  { t: W.pisou + 0.4, amp: 0.05 }, { t: W.entortou + 0.05, amp: 0.08 }, { t: W.naoNe, amp: 0.1 },
];
const kickAt = (f: number) => {
  for (const k of KICKS) {
    const d = f - F(k.t);
    if (d >= 0 && d < 7) return k.amp * (d % 2 ? -1 : 1) * (1 - d / 7);
  }
  return 0;
};

/** slow sideways truck on every shot (direction alternates), so no hold ever reads as a freeze */
const DRIFT: Record<number, number> = { 2: 0, 16: 0 };
export const camAt = (id: number, f: number): Cam => {
  let c = run(camKeys[id], f);
  {
    const s = SHOTS[id - 1], dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], d = Math.hypot(dx, dz) || 1;
    const k = (DRIFT[id] ?? 1) * (id % 2 ? 1 : -1) * 0.00055 * Math.hypot(dx, c.look[1] - c.pos[1], dz) * (f - s.a);
    const rx = -dz / d, rz = dx / d;
    c = { ...c, pos: [c.pos[0] + rx * k, c.pos[1], c.pos[2] + rz * k], look: [c.look[0] + rx * k * 0.35, c.look[1], c.look[2] + rz * k * 0.35] };
  }
  const k = kickAt(f);
  if (k) {
    const d = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
    return { ...c, look: [c.look[0] + k * d * 0.05, c.look[1] + k * d * 0.035, c.look[2]], roll: c.roll + k * 0.12 };
  }
  return c;
};
export const zoomTo = zoomK;

// ---------------- lens blur per beat (cInf px at 1080 wide; focus = look point unless given) ----------------
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const id = shotAt(f).id;
  const table: Record<number, number> = { 1: 2, 2: 14, 3: 10, 4: 13, 5: 0, 6: 10, 7: 0, 8: 12, 9: 0, 10: 9, 11: 10, 12: 0, 13: 12, 14: 7, 15: 11, 16: 14, 17: 0, 18: 11, 19: 0, 20: 2 };
  let c = table[id] ?? 0;
  if (id === 3 && f < F(W.cidade - 0.5) + 20) c = 0;
  if (id === 11 && f >= F(W.fez - 0.15)) c = 0;
  return { cInf: c };
};
