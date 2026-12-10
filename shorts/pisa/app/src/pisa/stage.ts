// Who stands where, doing what, per shot. Characters are the template's lit flat cards (person/blob from cast.ts);
// effects are unlit Pen-drawn cards. Every reaction lands LEAD (2 f) before its word.
import * as THREE from "three";
import { Pen, Outfit, FrontOpts, SideOpts, Expr, Hold, INK, SKINS, fxBurst, fxPuff, fxStars, fxCloud } from "./toon";
import { Stage, CamInfo, Who, person, blob, lidAt, viewOf, LEAD, findSun, SUN, setLight, hh } from "./cast";
import { W, SHOTS, TR, towerState } from "./story";

type P2 = [number, number];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const pop = (t: number, t0: number, d = 0.3) => {
  const x = clamp01((t - t0) / d);
  if (x <= 0) return 0;
  return 1 + 3.2 * Math.pow(x - 1, 3) + 2.2 * Math.pow(x - 1, 2);
};
const after = (t: number, w: number) => t >= w - LEAD;

// ---------------- outfits ----------------
const okey = (o: Outfit) => JSON.stringify(o);
const mk = (i: number, o: Outfit): Who => ({ i, o, okey: okey(o) });
const NOBLE: Outfit = { jacket: "#9b2d3f", pants: "#3b3f52", boots: "#3a2a24", hat: "beret", cap: "#2c3a6b", feather: "#f4f1ea", moustache: "#4a3020", build: "stout", skin: SKINS[1], buttons: "#e8c45a" };
const FOLK = (v: number): Outfit => ({ jacket: ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a"][v % 5], pants: "#4a3f3a", boots: "#4a3426", skin: SKINS[v % 4],
  hat: v % 2 ? "hair" : "cap", hair: ["#5a3b2a", "#2e2420", "#8a5a34"][v % 3], cap: ["#a0522d", "#6b5a3a", "#7b2a3a"][v % 3], dress: v % 3 === 2 ? "#d9a441" : undefined });
const WORKER = (v: number): Outfit => ({ jacket: ["#a7824e", "#6f8a4a", "#8a5a3a", "#7a8a9a"][v % 4], pants: "#5a4a3a", boots: "#4a3426", skin: SKINS[(v + 1) % 4],
  hat: v % 2 ? "cap" : "hair", cap: ["#c26a3a", "#8a6a3a"][v % 2], hair: ["#3b2a20", "#6b4a2a"][v % 2], moustache: v % 3 === 1 ? "#4a3426" : undefined, belt: "#6b4a2a" });
const OLD: Outfit = { ...WORKER(0), hat: "hair", hair: "#d8d8d4", moustache: "#e0e0dc", build: "stout" };
const PISAN = (v: number): Outfit => ({ jacket: "#c8262c", pants: "#4a3f3a", boots: "#3a2a24", hat: "helmet", crest: "pisa", skin: SKINS[v % 4], moustache: v % 3 === 0 ? "#4a3020" : undefined });
const GENOESE = (v: number): Outfit => ({ jacket: "#f1ede4", pants: "#3b3f52", boots: "#3a2a24", hat: "helmet", crest: "genoa", skin: SKINS[(v + 2) % 4], moustache: v % 3 === 1 ? "#2a201a" : undefined });
const MASTER: Outfit = { jacket: "#3f6fb5", pants: "#5a4a3a", boots: "#3a2a24", hat: "beret", cap: "#2f6a43", feather: "#e04b3c", moustache: "#5a3b2a", skin: SKINS[2], belt: "#8a5a34" };
const BEACH = (v: number): Outfit => ({ jacket: ["#f08a2c", "#2fa3c8"][v], pants: ["#3b5b9a", "#e8c45a"][v], boots: "#f4f1ea", hat: "sunhat", cap: ["#f2d27a", "#f4f1ea"][v], skin: SKINS[v + 1] });
const DUCE: Outfit = { jacket: "#26262c", pants: "#3a3d47", boots: INK, belt: "#5a3b2a", build: "stout", skin: "#f1c9a4", buttons: "#9aa0a8" };
const OFFICIAL = (v: number): Outfit => ({ jacket: "#3a3f4a", pants: "#3a3d47", boots: INK, hat: "tophat", skin: SKINS[v % 4], moustache: "#3a2a20" });
const MASON = (v: number): Outfit => ({ jacket: ["#5b6b7c", "#7a6a5a"][v % 2], pants: "#4a4a50", boots: "#3a2a24", hat: "cap", cap: "#4a4f5a", skin: SKINS[(v + 1) % 4] });
const ENGINEER = (v: number): Outfit => ({ jacket: ["#3f6fb5", "#5a6a7a", "#2f5f6a"][v % 3], pants: "#3b3f52", boots: "#3a2a24", hat: "hardhat", cap: v % 2 ? "#f4f1ea" : "#f2c230", vest: "#d6e83a", skin: SKINS[v % 4], moustache: v === 1 ? "#4a3426" : undefined });
const TOURIST = (v: number): Outfit => ({ jacket: ["#e2453c", "#3f8fd0", "#f2c230", "#7b5ac9", "#2fa36a", "#f08a2c"][v % 6], pants: ["#3b5b9a", "#e8dcc0", "#3b3f52"][v % 3], boots: "#f4f1ea",
  hat: (["cap", "sunhat", "hair", "cap", "hair", "sunhat"] as const)[v % 6], cap: ["#2c3a6b", "#f2d27a", "#e2453c"][v % 3], hair: ["#5a3b2a", "#2e2420", "#c98a3a"][v % 3], skin: SKINS[v % 4],
  dress: v === 4 ? "#ff7aa8" : undefined });

// arm poses: [elbow, hand] offsets from the shoulder in head-heights, x outward
const ARM = {
  up: [[0.32, -0.32], [0.42, -0.82]] as [P2, P2],
  push: [[0.42, -0.12], [0.82, -0.36]] as [P2, P2],     // classic "holding the tower" palm
  pushHi: [[0.4, -0.25], [0.7, -0.68]] as [P2, P2],
  photo: [[0.38, 0.05], [0.12, -0.42]] as [P2, P2],
  hold: [[0.32, -0.08], [0.42, -0.56]] as [P2, P2],
  cross: [[0.32, 0.42], [-0.22, 0.38]] as [P2, P2],
  point: [[0.42, -0.08], [0.86, -0.22]] as [P2, P2],
  front: [[0.25, 0.42], [0.12, 0.62]] as [P2, P2],
  stop: [[0.45, 0.0], [0.85, -0.18]] as [P2, P2],
  scoopUp: [[0.3, -0.05], [0.35, -0.5]] as [P2, P2],
  scoopDn: [[0.35, 0.35], [0.42, 0.78]] as [P2, P2],
  pour: [[0.38, -0.12], [0.62, -0.42]] as [P2, P2],
};

// ---------------- effect drawings ----------------
const fxFlan = (p: Pen, j: number) => {
  const sk = j * 26;
  p.ell(200, 340, 185, 36, "#f4f6f8", 9);
  p.poly([[60, 330], [70 + sk * 0.5, 210], [100 + sk, 130], [300 + sk, 130], [330 + sk * 0.5, 210], [340, 330]], "#f6cf6a", 10);
  p.ell(200 + sk, 132, 100, 26, "#9a4f1c", 9);
  p.poly([[112 + sk, 140], [126 + sk * 0.9, 196], [140 + sk * 0.9, 146]], "#9a4f1c", 0);
  p.poly([[250 + sk, 142], [262 + sk * 0.9, 182], [276 + sk * 0.9, 144]], "#9a4f1c", 0);
};
const fxBanana = (p: Pen) => {
  p.poly([[150, 30], [215, 160], [235, 330], [200, 500], [140, 580], [118, 560], [158, 470], [178, 330], [162, 170], [128, 50]], "#ffd84a", 12);
  p.stroke([[138, 60], [176, 190], [190, 330], [168, 470], [136, 560]], 5, "#d9a92a");
  p.poly([[122, 18], [150, 30], [128, 50], [110, 36]], "#6a5a2a", 8);
  p.poly([[132, 560], [146, 586], [124, 590], [116, 568]], "#4a3a1a", 6);
};
const fxCoin = (p: Pen) => { p.ell(64, 64, 52, 52, "#f2c230", 10); p.ell(64, 64, 30, 30, null, 6); };
const fxCement = (p: Pen) => p.poly([[20, 190], [40, 110], [90, 90], [130, 40], [190, 70], [230, 50], [270, 120], [285, 190]], "#a2a7ad", 9);
const fxSoil = (p: Pen, k: number) => { const h = 40 + 140 * k; p.poly([[10, 196], [70, 196 - h * 0.7], [150, 196 - h], [230, 196 - h * 0.65], [290, 196]], "#7a5434", 9); };
const fxVine = (p: Pen, k: number) => {
  const top = 600 - 560 * k, pts: P2[] = [];
  for (let y = 600; y >= top; y -= 20) pts.push([100 + 34 * Math.sin(y / 45), y]);
  if (pts.length > 1) p.stroke(pts, 10, "#2e6b2a");
  for (let i = 0; i < pts.length; i += 3) p.ell(pts[i][0] + (i % 2 ? 24 : -24), pts[i][1], 22, 12, "#4f9a3a", 5, 0, 360, i % 2 ? 30 : -30);
};
const fxNest = (p: Pen) => {
  p.ell(150, 200, 120, 42, "#8a5f34", 9);
  p.ell(170, 130, 54, 48, "#4a7fd0", 9);
  p.poly([[222, 124], [262, 134], [222, 146]], "#f2a530", 6);
  p.dot(186, 118, 8);
  p.ell(120, 108, 30, 16, "#3a6ab8", 6, 0, 360, -25);
};
const fxCone = (p: Pen) => {
  p.poly([[100, 20], [160, 230], [40, 230]], "#ff7a1a", 9);
  p.poly([[76, 110], [124, 110], [134, 150], [66, 150]], "#f4f1ea", 0);
  p.poly([[20, 230], [180, 230], [180, 254], [20, 254]], "#ff7a1a", 8);
};
const fxUmbrella = (p: Pen) => {
  p.stroke([[300, 140], [300, 780]], 14);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    p.poly([[300, 60], [300 + Math.cos(a0) * 280, 200 + Math.sin(a0) * 10], [300 + Math.cos(a1) * 280, 200 + Math.sin(a1) * 10]], i % 2 ? "#f4f1ea" : "#e04b3c", 8);
  }
};
const fxSpeed = (p: Pen) => { for (let i = 0; i < 6; i++) p.stroke([[20 + (i % 3) * 30, 30 + i * 40], [260 - (i % 2) * 50, 30 + i * 40]], 8, "rgba(255,255,255,0.9)"); };

// ---------------- helpers ----------------
type Opt = { y?: number; sc?: number; dir?: [number, number]; so?: SideOpts; noBlob?: boolean; swaps?: number[] };
const put = (st: Stage, cam: CamInfo, w: Who, x: number, z: number, t: number, fo: FrontOpts, o: Opt = {}) => {
  const y = o.y ?? 0, sc = o.sc ?? 1;
  const view = o.dir ? viewOf(cam, x, z, o.dir[0], o.dir[1]) : { side: false, mirror: false, fs: 1 };
  const lid = lidAt(t, w.i, o.swaps ?? []);
  const pl = person(cam, w, x, y, z, view, { mode: "stand", ...fo, blink: lid }, { mode: "stand", ...(o.so ?? {}), blink: lid, expr: fo.expr }, sc);
  st.places.push(pl);
  if (!o.noBlob && y > -0.05) blob(st, x, Math.max(0, y > 0.3 ? 0 : y), z, sc, y > 0.05 ? Math.max(0.3, 1 - y) : 1);
};
const fx = (st: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, extra: { soft?: boolean; rot?: number; flat?: boolean } = {}) =>
  st.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...extra });
const burst = (st: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, col = "#fff3b0") => {
  const u = (t - t0) / 0.33;
  if (u < 0 || u > 1) return;
  const k = Math.round(u * 10) / 10;
  fx(st, `burst${col}${k}`, 500, 500, (p) => fxBurst(p, k, col), x, y, z, s, s);
};
const puff = (st: Stage, t: number, t0: number, x: number, y: number, z: number, s: number, dur = 0.8) => {
  const u = (t - t0) / dur;
  if (u < 0 || u > 1) return;
  const k = Math.round(u * 12) / 12;
  fx(st, `puff${k}`, 300, 300, (p) => fxPuff(p, k), x, y + s * 0.3 * k, z, s * (1 + 0.6 * k), s * (1 + 0.6 * k), { soft: true });
};
const coin = (st: Stage, x: number, y: number, z: number, s: number) => fx(st, "coin", 128, 128, fxCoin, x, y, z, s, s);

// ---------------- per shot ----------------
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const st: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  setLight(s.light);
  findSun(cam, SUN);
  const L = LEAD;
  switch (id) {
    case 1: case 20: {
      // tourists doing the classic pose; photographers; strollers
      const straight = id === 20 && t >= W.endireitar - L && t < W.naoNe - L;
      const back = id === 20 && t >= W.naoNe - L;
      const poseE: Expr = straight ? "shock" : back ? "laugh" : "grin";
      const pz = id === 1 ? 19.5 : 10, bx = id === 1 ? 5.5 : 0;
      put(st, cam, mk(1, TOURIST(0)), bx - 1.6, pz, t, { expr: poseE, armR: straight ? ARM.up : ARM.push, armL: ARM.front, tilt: straight ? -6 : 3 });
      put(st, cam, mk(2, TOURIST(4)), bx + 1.0, pz + 1.2, t, { expr: back ? "grin" : straight ? "nervous" : "smile", armR: straight ? ARM.up : ARM.pushHi, armL: ARM.front, tilt: straight ? -4 : 2 });
      put(st, cam, mk(3, TOURIST(1)), bx + 3.4, pz + 3.0, t, { expr: straight ? "shock" : "grin", armR: ARM.photo, holdR: "camera", armL: ARM.front });
      put(st, cam, mk(4, TOURIST(2)), bx - 3.8, pz + 2.6, t, { expr: straight ? "shock" : "smile", armR: ARM.photo, holdR: "phone", armL: ARM.front });
      put(st, cam, mk(5, TOURIST(3)), bx + 5.6, pz - 1.0, t, { expr: straight ? "shock" : poseE, armL: straight ? ARM.up : ARM.push, armR: ARM.front, tilt: -3 });
      for (let i = 0; i < 5; i++) {
        const x = -14 + ((i * 9 + t * 1.1 * (i % 2 ? 1 : -1)) % 30 + 30) % 30 - 0, z = pz - 6 - (i % 3) * 3;
        put(st, cam, mk(10 + i, TOURIST(i + 2)), x, z, t, { mode: "stroll", phase: t * 0.9 + i * 0.3, expr: "smile" }, { dir: [i % 2 ? 1 : -1, 0], so: { mode: "march", phase: t * 0.9 + i * 0.3, stride: 0.6 } });
      }
      break;
    }
    case 2: {
      const hit = W.estourou;
      const sw = clamp01((t - (hit - 0.25)) / 0.25);
      put(st, cam, mk(20, PISAN(0)), -0.62, 0, t, { expr: t > hit ? "stern" : "stern", armR: sw < 1 ? ARM.up : ARM.point, holdR: "sword", tilt: 4 + 4 * sw }, { swaps: [hit] });
      put(st, cam, mk(21, GENOESE(1)), 0.62, 0, t, { expr: t > hit + 0.15 ? "shock" : "stern", armL: sw < 1 ? ARM.up : ARM.point, holdL: "sword", tilt: -4 - 4 * sw }, { swaps: [hit] });
      burst(st, t, hit, 0, 2.15, 0.15, 1.8);
      if (t > hit) fx(st, "stars", 420, 210, (p) => fxStars(p, 0), 0.62, 2.55, 0.05, 0.7, 0.35);
      break;
    }
    case 3: {
      // the proud noble, townsfolk, masons; coins at "grana", the tower model at "sino"
      const model = after(t, W.sino);
      put(st, cam, mk(30, NOBLE), 5.6, 9.5, t, { expr: model ? "grin" : after(t, W.grana) ? "laugh" : "smile", holdL: "bag", armL: ARM.front, armR: model ? ARM.hold : undefined, holdR: model ? "model" : null, headTilt: model ? -4 : 0 }, { swaps: [W.grana, W.sino] });
      put(st, cam, mk(31, FOLK(0)), 3.6, 8.2, t, { expr: model ? "grin" : "smile", look: 1 });
      put(st, cam, mk(32, FOLK(2)), 7.6, 8.0, t, { expr: model ? "relief_open" : "smile", look: -1 });
      for (let i = 0; i < 6; i++) put(st, cam, mk(33 + i, WORKER(i)), -6 + i * 2.6, 1.5 + (i % 2) * 2.5, t, { expr: "neutral", prop: ["hammer", (Math.sin(t * 5 + i) + 1) / 2] });
      for (let i = 0; i < 5; i++) put(st, cam, mk(40 + i, FOLK(i + 1)), -20 + i * 7, 1 + (i % 2) * 3, t, { mode: "stroll", phase: t + i * 0.2, expr: "smile" });
      if (after(t, W.grana)) for (let k = 0; k < 7; k++) {
        const u = t - W.grana - k * 0.05;
        if (u < 0 || u > 1.1) continue;
        coin(st, 5.0 + (k - 3) * 0.12 * u * 6, 1.1 + 4.2 * u - 4.9 * u * u, 9.6 + 0.05 * k, 0.22);
      }
      break;
    }
    case 4: {
      const wob = t > W.mole - L ? Math.sin((t - W.mole) * 18) * Math.exp(-(t - W.mole) * 1.2) : 0;
      put(st, cam, mk(50, WORKER(1)), 2.6, 3.9, t, { expr: after(t, W.mole) ? "nervous" : "neutral", armR: ARM.point, holdR: "stick", tilt: -6 + 3 * wob }, { swaps: [W.mole] });
      if (after(t, W.pudim)) {
        const k = pop(t, W.pudim - L, 0.35), j = Math.sin((t - W.pudim) * 16) * Math.exp(-(t - W.pudim) * 1.6);
        const jq = Math.round(j * 8) / 8;
        fx(st, `flan${jq}`, 400, 400, (p) => fxFlan(p, jq), 0.3, 0.7 * k, 2.9, 1.4 * k, 1.4 * k);
      }
      break;
    }
    case 5: {
      const shock = after(t, W.ih);
      for (let i = 0; i < 3; i++) put(st, cam, mk(60 + i, WORKER(i + 1)), 3 + i * 2.2, 9 + (i % 2) * 1.2, t,
        shock ? { expr: "shock", armL: ARM.up, armR: ARM.up, tilt: i === 1 ? -5 : 4 } : { expr: "neutral", prop: ["hammer", (Math.sin(t * 6 + i * 2) + 1) / 2] }, { swaps: [W.ih] });
      put(st, cam, mk(64, NOBLE), -4.5, 10.5, t, { expr: shock ? "shock" : "grin", armR: shock ? ARM.up : undefined }, { swaps: [W.ih] });
      break;
    }
    case 6: {
      const clash = W.tapa;
      for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
        const row = i % 2, x0 = side * (13 + (i >> 1) * 1.6), x1 = side * (0.8 + (i >> 1) * 0.9);
        const u = ease((t - (W.ai - 0.1)) / (clash - W.ai + 0.1));
        const x = x0 + (x1 - x0) * u, z = -row * 2.2 + (i % 3) * 0.3;
        const o = side < 0 ? PISAN(i) : GENOESE(i);
        const flag = i === 6 ? (side < 0 ? "flag-pisa" : "flag-genoa") : "sword";
        const fo: FrontOpts = side < 0 ? { expr: t > clash ? "stern" : "stern", armR: ARM.up, holdR: flag as Hold, mode: "march", phase: t * 2 + i * 0.13 }
          : { expr: t > clash + 0.2 && i < 2 ? "shock" : "stern", armL: ARM.up, holdL: flag as Hold, mode: "march", phase: t * 2 + i * 0.13 };
        put(st, cam, mk(70 + i + (side > 0 ? 10 : 0), o), x, z, t, u < 1 ? fo : { ...fo, mode: "stand" }, {});
      }
      burst(st, t, clash, 0, 1.9, 0.6, 2.4);
      burst(st, t, clash + 0.12, -1.6, 1.5, -1.2, 1.6, "#ffffff");
      puff(st, t, clash, -0.8, 0.2, 0.8, 1.6); puff(st, t, clash + 0.05, 1.2, 0.2, 0.4, 1.8);
      break;
    }
    case 7: {
      const run = t - W.obra;
      if (run < 0.6) put(st, cam, mk(90, WORKER(2)), 4.5 + Math.max(0, run) * 14, 6, t, { expr: "shock", mode: "march", phase: t * 3, armL: ARM.up, armR: ARM.up }, { dir: [1, 0], so: { mode: "march", phase: t * 3, stride: 1.2, expr: "shock" } });
      if (run > -0.3 && run < 0.4) fx(st, "speed", 300, 260, fxSpeed, 2.8 + Math.max(0, run) * 14, 1.4, 6.1, 1.4, 1.2);
      const g = ease((t - W.quase) / 1.0);
      if (g > 0) {
        const gq = Math.round(g * 10) / 10;
        fx(st, `vine${gq}`, 200, 600, (p) => fxVine(p, gq), TR * 0.72, 3.6, TR * 0.82, 2.4, 7.2);
        fx(st, `vine2${gq}`, 200, 600, (p) => fxVine(p, gq * 0.8), -TR * 0.4, 3.6, TR * 1.0, 2.2, 7.2);
      }
      if (after(t, W.cem)) { const k = pop(t, W.cem, 0.3); fx(st, "nest", 300, 260, fxNest, 0.6, 13.4 + 0.5 * k, 1.0, 1.8 * k, 1.56 * k); }
      for (let i = 0; i < 5; i++) {
        const u = ease((t - W.quase - i * 0.18) / 0.4);
        if (u > 0) fx(st, "bush" + i, 300, 300, (p) => { p.ell(150, 200, 120, 80, "#4f9a3a", 9); p.ell(100, 160, 60, 50, "#62ae4c", 7); }, -5 + i * 2.6, 0.45 * u, 6 + (i % 2), 1.1 * u, 1.1 * u);
      }
      break;
    }
    case 8: {
      put(st, cam, mk(95, OLD), 2.0, 4.7, t, { expr: after(t, W.salvou) ? "relief" : "smile_closed", armL: [[0.4, -0.05], [0.78, -0.28]] }, { swaps: [W.salvou] });
      break;
    }
    case 9: {
      const panic = after(t, W.era);
      for (let i = 0; i < 4; i++) {
        const x = -6 + i * 4 + (panic ? -(t - W.era) * 5 : 0);
        put(st, cam, mk(100 + i, WORKER(i)), x, 14 + (i % 2) * 2, t, panic ? { expr: "shock", armL: ARM.up, armR: ARM.up, mode: "march", phase: t * 3 } : { expr: "grin", prop: ["hammer", (Math.sin(t * 6 + i) + 1) / 2] });
      }
      for (let k = 0; k < 6; k++) puff(st, t, W.benca + k * 0.04, 6 + k * 5.2, 0, 0.5 - (k % 2) * 2, 7 + (k % 3), 1.1);
      break;
    }
    case 10: {
      for (let i = 0; i < 5; i++) {
        const u = ease((t - SHOTS[9].a / 30) / 1.6), x = 5 - 6 * u + i * 1.3, z = 7.5 + (i % 2) * 1.6;
        const hold: Hold = i === 2 ? "flag-pisa" : i % 2 ? "hammer" : null;
        put(st, cam, mk(110 + i, WORKER(i)), x, z, t, { expr: i % 2 ? "laugh" : "grin", mode: u < 1 ? "march" : "stand", phase: t * 2 + i * 0.2, armR: ARM.up, holdR: hold });
      }
      break;
    }
    case 11: {
      const wide = t >= W.fez - 0.15;
      put(st, cam, mk(120, MASTER), 4.2, 6.8, t, { expr: after(t, W.altos) ? "grin" : after(t, W.mestre) ? "smile" : "neutral", armL: ARM.hold, holdL: "scroll", armR: wide ? ARM.point : undefined }, { swaps: [W.mestre] });
      put(st, cam, mk(121, WORKER(3)), 6.4, 7.6, t, { expr: "nervous", look: -1 });
      put(st, cam, mk(122, WORKER(0)), 2.2, 8.4, t, { expr: "nervous", look: 1, prop: ["hammer", 0.3] });
      break;
    }
    case 12: {
      if (after(t, W.banana)) { const k = pop(t, W.banana - L, 0.35); fx(st, "banana", 300, 600, fxBanana, 15, 3 + 9.5 * k, 0, 10 * k, 20 * k); }
      put(st, cam, mk(125, MASTER), 6.5, 6.5, t, { expr: after(t, W.banana) ? "nervous" : "neutral", armL: ARM.up, armR: ARM.up });
      break;
    }
    case 13: {
      // A stomps in and sinks; B waits until the water drains, then steps on firm sand
      const tj = W.pisou - L, land = tj + 0.32;
      let ya = 0;
      if (t > tj && t < land) { const u = (t - tj) / (land - tj); ya = 0.65 * Math.sin(u * Math.PI); }
      else if (t >= land) ya = -0.62 * easeOutQ((t - land) / 0.9);
      put(st, cam, mk(130, BEACH(0)), -0.95, 0, t, { expr: t < tj ? "grin" : t < land ? "grin" : after(t, W.afunda) ? "pained" : "shock", armL: t > tj ? ARM.up : undefined, armR: t > tj ? ARM.up : undefined }, { y: ya, noBlob: ya < -0.05, swaps: [W.pisou, W.afunda] });
      if (t >= land && t < land + 0.9) puff(st, t, land, -0.95, 0.05, 0.3, 1.5, 0.8);
      const step = after(t, W.firma);
      const yb = step ? 0.12 * Math.max(0, Math.sin(clamp01((t - W.firma) / 0.3) * Math.PI)) : 0;
      put(st, cam, mk(131, BEACH(1)), 1.0, 0, t, step ? { expr: "grin", armL: ARM.up, armR: ARM.up } : after(t, W.esperou) ? { expr: "whistle", armL: ARM.cross, armR: ARM.cross } : { expr: "neutral" }, { y: yb, swaps: [W.esperou, W.firma] });
      fx(st, "umbrella", 600, 800, fxUmbrella, -2.6, 1.45, -5, 2.2, 2.9);
      break;
    }
    case 14: {
      const angry = after(t, W.vergonha);
      put(st, cam, mk(140, DUCE), 8.2, 12.0, t, { expr: angry ? "stern" : "neutral", armL: ARM.cross, armR: angry ? ARM.point : ARM.cross, headTilt: angry ? -3 : 0 }, { swaps: [W.vergonha] });
      put(st, cam, mk(141, OFFICIAL(0)), 9.9, 11.0, t, { expr: angry ? "nervous" : "neutral" });
      put(st, cam, mk(142, OFFICIAL(1)), 6.5, 11.2, t, { expr: angry ? "nervous" : "neutral" });
      break;
    }
    case 15: {
      const pour = after(t, W.cimento), lean = after(t, W.entortou);
      put(st, cam, mk(150, MASON(0)), 5.0, 4.6, t, lean ? { expr: "shock", armL: ARM.up, armR: ARM.up } : { expr: "neutral", armR: pour ? ARM.pour : ARM.hold, holdR: "bucket" }, { swaps: [W.entortou] });
      put(st, cam, mk(151, MASON(1)), 6.6, 2.6, t, lean ? { expr: "shock", armL: ARM.up, armR: ARM.up } : { expr: "neutral", armL: pour ? ARM.pour : ARM.hold, holdL: "bucket" }, { swaps: [W.entortou] });
      if (pour) for (let k = 0; k < 3; k++) { const kk = pop(t, W.cimento + k * 0.15, 0.3); if (kk > 0) fx(st, "cement", 300, 200, fxCement, 3.7 + k * 0.5, 0.28 * kk, 1.6 + k * 1.1, 1.3 * kk, 0.85 * kk); }
      if (lean) { puff(st, t, W.entortou, 3.9, 0, 2.4, 2.2); puff(st, t, W.entortou + 0.08, 2.6, 0, 3.6, 2.0); }
      break;
    }
    case 16: {
      const d = clamp01((t - (W.toma - 0.25)) / 0.2);
      put(st, cam, mk(140, DUCE), 8.2, 12.0, t, { expr: d > 0.5 ? "dazed" : "stern", armL: ARM.cross, armR: ARM.cross, dust: d });
      if (d > 0.1) { puff(st, t, W.toma - 0.25, 8.2, 1.0, 12.3, 1.8, 0.7); fx(st, "starsD" + Math.round(t * 6), 420, 210, (p) => fxStars(p, (t * 0.8) % 1), 8.2, 2.45, 12.05, 0.8, 0.4); }
      break;
    }
    case 17: {
      put(st, cam, mk(170, ENGINEER(0)), 6, 15, t, { expr: after(t, W.fecharam) ? "stern" : "neutral", armR: after(t, W.fecharam) ? ARM.stop : undefined, armL: after(t, W.fecharam) ? ARM.stop : undefined }, { swaps: [W.fecharam] });
      for (let i = 0; i < 3; i++) {
        const go = after(t, W.fecharam), x = 2 + i * 2.2 + (go ? (t - W.fecharam) * 3.2 : 0);
        put(st, cam, mk(171 + i, TOURIST(i)), x, 17.5 + (i % 2), t, go ? { expr: "nervous", mode: "march", phase: t * 2 } : { expr: "smile", armR: ARM.photo, holdR: "camera" });
      }
      for (let k = 0; k < 8; k++) { const a = -0.6 + k * 0.32; fx(st, "cone", 200, 260, fxCone, Math.sin(a) * 14.5, 0.45, Math.cos(a) * 14.5, 0.7, 0.9); }
      break;
    }
    case 18: {
      const sc = after(t, W.colherada);
      const cyc = sc ? Math.floor((t - W.colherada) / 0.45) : 0, up = sc && cyc % 2 === 1;
      put(st, cam, mk(180, ENGINEER(1)), -5.6, 3.6, t, { expr: sc ? "grin" : "neutral", armR: up ? ARM.scoopUp : ARM.scoopDn, holdR: up ? "spoonfull" : "spoon" }, { swaps: [W.colherada] });
      put(st, cam, mk(181, ENGINEER(2)), -7.6, 2.4, t, { expr: "smile", armL: ARM.front, holdL: "bucket" });
      put(st, cam, mk(182, ENGINEER(0)), -3.8, 5.2, t, { expr: "neutral", armR: ARM.hold, holdR: "scroll", look: -1 });
      const k = clamp01((t - W.tiraram) / 3.2), kq = Math.round(k * 10) / 10;
      fx(st, `soil${kq}`, 300, 200, (p) => fxSoil(p, kq), -8.6, 0.5, 4.6, 1.8, 1.2);
      break;
    }
    case 19: {
      const cheer = after(t, W.quarenta);
      for (let i = 0; i < 3; i++) put(st, cam, mk(190 + i, ENGINEER(i)), -7 + i * 2.2, 9 + (i % 2), t, cheer ? { expr: "laugh", armL: ARM.up, armR: ARM.up } : { expr: "nervous" }, { swaps: [W.quarenta] });
      break;
    }
  }
  return st;
};
const easeOutQ = (u: number) => 1 - (1 - clamp01(u)) ** 3;

/** per-frame state of the posable props the stage drives (mud wobble, beach water film) */
export const propsAt = (id: number, t: number) => {
  const mud = id === 4 && t > W.mole - LEAD ? Math.sin((t - W.mole) * 18) * Math.exp(-(t - W.mole) * 1.0) : 0;
  const wet = id === 13 ? 0.55 * (1 - clamp01((t - W.escorre) / 1.2)) : 0;
  return { mud, wet, cloudSpeed: id === 7 && t > W.quase ? 60 : 1 };
};
export { towerState, hh, fxCloud };
export type { THREE };
