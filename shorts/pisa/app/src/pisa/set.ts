// Static and posable scenery for the Pisa short: the Piazza (tower, cathedral, baptistery, wall, houses, cypresses),
// the battlefield outside the walls and the beach of the wet-sand analogy. Everything is two-tone Lambert (lam) with
// painted canvas textures; the ink pass draws the lines.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, lam, boxGeo, V, house, prop, setSight, Ray, Kit } from "./build";
import { ctex, rep, stoneHD, cobbleHD, grassHD, roofHD, jit } from "./paint";
import { twoTone } from "./shade";
import { TR, TIER_H, TowerState, SHOTS, camAt } from "./story";

const MARBLE = ["#f3ecdd", "#eee5d3", "#f6f0e4", "#e9dfcc"];
const MARBLE_SHADE = "#c9bca6";

// ---------------- painted textures ----------------
/** loggia band: cream marble with dark arched openings (the shaded gallery behind the columns), n arches per tile */
const arcadeTex = (key: string, n: number, blind = false) => ctex(key, 1024, 512, (g, r) => {
  g.fillStyle = "#efe6d4"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = jit(r, MARBLE[i % 4], 0.03, 3, 0.1); g.globalAlpha = 0.35; g.fillRect(r() * 1024, r() * 512, 60 + r() * 120, 6 + r() * 10); }
  g.globalAlpha = 1;
  const w = 1024 / n;
  for (let i = 0; i < n; i++) {
    const x0 = i * w + w * 0.16, x1 = (i + 1) * w - w * 0.16, top = blind ? 150 : 110, spring = top + (x1 - x0) / 2;
    g.beginPath();
    g.moveTo(x0, 512); g.lineTo(x0, spring); g.arc((x0 + x1) / 2, spring, (x1 - x0) / 2, Math.PI, 0); g.lineTo(x1, 512); g.closePath();
    if (blind) { g.fillStyle = "#ddd2bd"; g.fill(); g.strokeStyle = "#a99c86"; g.lineWidth = 7; g.stroke(); }
    else {
      const gr = g.createLinearGradient(0, top, 0, 512); gr.addColorStop(0, "#4a3f52"); gr.addColorStop(1, "#6e6070");
      g.fillStyle = gr; g.fill();
      // inner wall with a small door/window far inside the gallery
      g.fillStyle = "#857786"; g.fillRect((x0 + x1) / 2 - w * 0.08, 300, w * 0.16, 212);
      g.strokeStyle = "#3a3040"; g.lineWidth = 6; g.stroke();
    }
    // voussoir ring: alternating light / grey stones
    for (let k = 0; k < 9; k++) {
      const a0 = Math.PI + (k / 9) * Math.PI, a1 = Math.PI + ((k + 1) / 9) * Math.PI, rr = (x1 - x0) / 2, cx = (x0 + x1) / 2;
      g.beginPath(); g.arc(cx, spring, rr + 16, a0, a1); g.arc(cx, spring, rr, a1, a0, true); g.closePath();
      g.fillStyle = k % 2 ? "#cfc6b6" : "#8f8a92"; g.fill();
    }
  }
  g.fillStyle = "#d9cdb6"; g.fillRect(0, 0, 1024, 26);
});
/** cathedral facade: striped marble with rows of small arches */
const duomoTex = () => ctex("duomoFacade", 1024, 1024, (g, r) => {
  g.fillStyle = "#efe7d6"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 64) { g.fillStyle = jit(r, "#b9b3ab", 0.04, 2, 0.1); g.fillRect(0, y, 1024, 14); }
  for (const [y0, n, hgt] of [[90, 8, 150], [330, 10, 120], [560, 12, 110]] as const) {
    const w = 1024 / n;
    for (let i = 0; i < n; i++) {
      const x0 = i * w + w * 0.18, x1 = (i + 1) * w - w * 0.18, sp = y0 + (x1 - x0) / 2;
      g.beginPath(); g.moveTo(x0, y0 + hgt); g.lineTo(x0, sp); g.arc((x0 + x1) / 2, sp, (x1 - x0) / 2, Math.PI, 0); g.lineTo(x1, y0 + hgt); g.closePath();
      g.fillStyle = "#615869"; g.fill();
    }
  }
  for (let i = 0; i < 3; i++) { const x = 220 + i * 290; g.fillStyle = "#7b4f35"; g.fillRect(x - 46, 830, 92, 194); g.strokeStyle = "#3a2a24"; g.lineWidth = 8; g.strokeRect(x - 46, 830, 92, 194); }
});
const wallTex = () => stoneHD("cityWall", ["#d9b98c", "#ceac7f", "#e1c49a", "#c7a275"], "#9c8060");
const sandTex = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = jit(r, base, 0.08, 4, 0.2); g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 2 + r() * 3); }
  g.strokeStyle = "rgba(120,90,60,0.25)"; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 14, 340, y - 14, 512, y + 4); g.stroke(); }
});
const seaTex = () => ctex("sea", 512, 512, (g, r) => {
  g.fillStyle = "#2f8fd0"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#7fd0f0"; g.lineWidth = 6; g.lineCap = "round";
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.arc(x, y, 18 + r() * 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
});
const foamTex = () => ctex("foam", 512, 128, (g, r) => {
  // v = 0 sea side .. 1 sand side: glossy blue film, then the white scalloped foam front with bubbles
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "rgba(127,208,240,0)"); gr.addColorStop(0.35, "rgba(170,225,245,0.55)"); gr.addColorStop(0.62, "rgba(210,240,250,0.75)"); gr.addColorStop(1, "rgba(210,240,250,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#ffffff";
  for (let x = -20; x < 540; x += 34) { g.beginPath(); g.ellipse(x, 66 + 6 * Math.sin(x * 0.07), 26, 13, 0, 0, Math.PI * 2); g.fill(); }
  g.fillRect(0, 44, 512, 22);
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(r() * 512, 30 + r() * 30, 2 + r() * 4, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "rgba(60,120,170,0.55)"; g.lineWidth = 3;
  g.beginPath(); for (let x = 0; x <= 512; x += 8) { const y = 80 + 6 * Math.sin(x * 0.07) + 3 * Math.sin(x * 0.21); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
});
const wetTex = () => ctex("wetFilm", 512, 400, (g, r) => {
  g.save(); g.translate(256, 200); g.scale(1, 0.78);
  const gr = g.createRadialGradient(0, 0, 40, 0, 0, 250);
  gr.addColorStop(0, "rgba(120,190,235,0.75)"); gr.addColorStop(0.7, "rgba(140,205,240,0.6)"); gr.addColorStop(0.9, "rgba(160,140,100,0.35)"); gr.addColorStop(1, "rgba(160,140,100,0)");
  g.fillStyle = gr; g.beginPath();
  for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2, rr = 240 * (0.88 + 0.08 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7)); if (k) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const y = -120 + i * 28 + r() * 10, x = -140 + r() * 120, w = 50 + r() * 140; g.lineWidth = 4 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y - 6); g.stroke(); }
  g.restore();
});
const fenceTex = () => ctex("fence1990", 512, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#d6302c"; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 + 32, 128); g.lineTo(i * 64 - 32, 128); g.closePath(); g.fill(); }
});

// ---------------- tower ----------------
export class Tower {
  root = new THREE.Group();   // pivot (moved to the south rim for the fall)
  inner = new THREE.Group();
  tiers: THREE.Group[] = [];
  scaffold = new THREE.Group();
  private heights: number[] = [];
  constructor() {
    const marble = lam("marbleHD", () => ({ map: stoneHD("marbleHD", MARBLE, MARBLE_SHADE) }));
    const loggia = lam("loggia", () => ({ map: rep(arcadeTex("arcade", 6), 4, 1) }));
    const blind = lam("blindArc", () => ({ map: rep(arcadeTex("blindArcade", 5, true), 3, 1) }));
    const bell = lam("belfry", () => ({ map: rep(arcadeTex("arcadeBell", 4), 3, 1) }));
    const col = lam("column", () => ({ color: "#f1eadb" }));
    const roof = twoTone(new THREE.MeshLambertMaterial({ color: "#b8644f" }));
    this.root.add(this.inner);
    let parent: THREE.Object3D = this.inner;
    TIER_H.forEach((h, i) => {
      const g = new THREE.Group(), b = new Batch();
      const last = i === TIER_H.length - 1, base = i === 0;
      const r = base ? TR : last ? TR * 0.66 : TR;
      const core = base ? r : r * 0.84;
      const cyl = (rad: number, hh: number, y: number, seg = 40, open = false) => {
        const c = new THREE.CylinderGeometry(rad, rad, hh, seg, 1, open); c.translate(0, y + hh / 2, 0); return c;
      };
      b.add(cyl(core, h, 0, 48), base ? blind : last ? bell : loggia);
      // floor ledge + cornice
      b.add(cyl(r * 1.04, 0.3, 0), marble);
      b.add(cyl(r * 1.07, 0.34, h - 0.34), marble);
      if (!base) {
        const n = last ? 12 : 20, parts: THREE.BufferGeometry[] = [];
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2, c = new THREE.CylinderGeometry(0.12, 0.13, h - 0.95, 8);
          c.translate(Math.cos(a) * r * 0.98, 0.3 + (h - 0.95) / 2, Math.sin(a) * r * 0.98);
          parts.push(c);
          const cap = new THREE.BoxGeometry(0.34, 0.16, 0.34); cap.translate(Math.cos(a) * r * 0.98, h - 0.65 + 0.08, Math.sin(a) * r * 0.98);
          parts.push(cap);
        }
        b.add(mergeGeometries(parts.map((x) => x.toNonIndexed()), false), col);
        // arch band (open ring) under the cornice
        b.add(cyl(r * 0.995, 0.36, h - 0.7, 40, true), marble);
      }
      if (last) {
        const dome = new THREE.SphereGeometry(r * 0.9, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.35, 1); dome.translate(0, h, 0);
        b.add(dome, roof);
      }
      b.build(g);
      g.position.y = i === 0 ? 0 : this.heights[i - 1] !== undefined ? TIER_H[i - 1] : 0;
      parent.add(g);
      this.tiers.push(g);
      this.heights.push(h);
      parent = g;
    });
    // scaffolding around the first three floors (poles + ledgers)
    const sb = new Batch(), wood = lam("scaffoldWood", () => ({ color: "#b07a48" }));
    const n = 14, rr = TR + 1.3;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      sb.add(boxGeo(V(Math.cos(a) * rr - 0.09, 0, Math.sin(a) * rr - 0.09), V(Math.cos(a) * rr + 0.09, 15.5, Math.sin(a) * rr + 0.09)), wood);
      const a2 = ((k + 1) / n) * Math.PI * 2;
      for (let y = 2; y < 15; y += 2.4) {
        const p0 = V(Math.cos(a) * rr, y, Math.sin(a) * rr), p1 = V(Math.cos(a2) * rr, y, Math.sin(a2) * rr);
        const len = p0.distanceTo(p1), bx = new THREE.BoxGeometry(len, 0.14, 0.14);
        const m = new THREE.Matrix4().makeRotationY(-Math.atan2(p1.z - p0.z, p1.x - p0.x)).setPosition(p0.clone().add(p1).multiplyScalar(0.5));
        sb.add(bx, wood, m);
      }
    }
    sb.build(this.scaffold);
    this.inner.add(this.scaffold);
  }
  pose(s: TowerState) {
    this.root.visible = s.show;
    if (!s.show) return;
    const px = s.pivot ? TR : 0;
    this.root.position.set(px, 0, 0);
    this.inner.position.set(-px, 0, 0);
    const lr = THREE.MathUtils.degToRad(s.lean);
    this.root.rotation.set(0, 0, -lr);
    // centre pivot: sink so the high (north) rim stays on the ground
    if (!s.pivot) this.root.position.y = -TR * Math.sin(Math.abs(lr)) * 0.92;
    else this.root.position.y = 0;
    this.tiers.forEach((g, i) => {
      const k = s.built - i;
      g.visible = k > 0.001;
      g.scale.set(1, Math.max(0.001, Math.min(1, k)), 1);
      g.rotation.z = i >= 4 ? THREE.MathUtils.degToRad(s.curve) : 0;
    });
    this.scaffold.visible = s.scaffold;
  }
}

// ---------------- places ----------------
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return g;
};
const gable = (x0: number, x1: number, z0: number, z1: number, y0: number, ridge: number) => {
  // roof prism along x from x0..x1, eaves at z0/z1, height y0 -> y0 + ridge
  const zm = (z0 + z1) / 2, s = new THREE.Shape([new THREE.Vector2(z0 - 0.4, 0), new THREE.Vector2(z1 + 0.4, 0), new THREE.Vector2(zm, ridge)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
  g.rotateY(Math.PI / 2); g.translate(x0, y0, 0);
  return g;
};

export type Places = { piazza: THREE.Group; field: THREE.Group; beach: THREE.Group; ground: THREE.Group; tower: Tower; mud: THREE.Mesh; ring: THREE.Mesh;
  fence: THREE.Group; wet: THREE.Mesh; wetMat: THREE.MeshBasicMaterial; seaMap: THREE.Texture; foam: THREE.Mesh };

/** sight lines of every piazza shot: houses / trees blocking a lens are left out */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) {
    if (s.place !== "piazza") continue;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(s.id, f), o = V(...c.pos), look = V(...c.look);
      const fw = look.clone().sub(o), len = fw.length();
      fw.normalize();
      const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
      const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
      for (const [sx, sy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, 0.6], [0, -0.5], [-0.7, -0.5], [0.7, -0.5]])
        out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
    }
  }
  return out;
};

export const buildPlaces = (root: THREE.Object3D): Places => {
  const ground = new THREE.Group(), piazza = new THREE.Group(), field = new THREE.Group(), beach = new THREE.Group();
  root.add(ground, piazza, field, beach);
  const kit: Kit = {};
  setSight(sightLines());

  // ---- shared lawn ----
  const gb = new Batch();
  gb.add(quadUp(-900, 900, -900, 900, 450, 450, 0), lam("grassHD", () => ({ map: grassHD() })));
  gb.build(ground, false);

  // ---- piazza ----
  const b = new Batch();
  const cob = lam("cobbleHD", () => ({ map: cobbleHD() }));
  const paveDisc = new THREE.CircleGeometry(11, 48); paveDisc.rotateX(-Math.PI / 2); paveDisc.translate(0, 0.015, 0);
  const uv = paveDisc.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 5);
  b.add(paveDisc, cob);
  b.add(quadUp(-75, 30, 5, 10, 52, 2.5, 0.012), cob);
  // cathedral (apse toward the tower)
  const marble = lam("marbleHD", () => ({ map: stoneHD("marbleHD", MARBLE, MARBLE_SHADE) }));
  const facade = lam("duomoFacade", () => ({ map: duomoTex() }));
  const side = lam("duomoSide", () => ({ map: rep(arcadeTex("duomoSideArc", 8, true), 4, 1) }));
  const roofM = lam("roofLead", () => ({ map: roofHD("#9aa0a8", true), side: THREE.DoubleSide }));
  const nave = boxGeo(V(-70, 0, -21), V(-26, 17, -8));
  b.add(nave, side);
  b.add(boxGeo(V(-70.05, 0, -21), V(-69.95, 17, -8)), facade);
  b.add(gable(-70, -26, -21, -8, 17, 5), roofM);
  for (const [z0, z1] of [[-25, -21], [-8, -4]]) { b.add(boxGeo(V(-70, 0, z0), V(-28, 11, z1)), side); b.add(boxGeo(V(-70.2, 10.8, z0 - 0.3), V(-27.8, 11.4, z1 + 0.3)), marble); }
  b.add(boxGeo(V(-52, 0, -36), V(-42, 16, 7)), side);
  const tg = gable(-52, -42, -36, 7, 16, 4.5); tg.rotateY(0); b.add(new THREE.BoxGeometry(0.01, 0.01, 0.01), marble);
  { const s = new THREE.Shape([new THREE.Vector2(-52.4, 0), new THREE.Vector2(-41.6, 0), new THREE.Vector2(-47, 4.5)]); const g = new THREE.ExtrudeGeometry(s, { depth: 43, bevelEnabled: false }); g.translate(0, 16, -36); b.add(g, roofM); }
  { const d = new THREE.CylinderGeometry(4.6, 4.6, 4, 24); d.translate(-47, 19 + 2, -14.5); b.add(d, side);
    const dm = new THREE.SphereGeometry(4.6, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); dm.scale(1, 1.15, 1); dm.translate(-47, 25, -14.5); b.add(dm, roofM); }
  { const ap = new THREE.CylinderGeometry(6.5, 6.5, 15, 24, 1, false, 0, Math.PI); ap.rotateY(Math.PI); ap.translate(-26, 7.5, -14.5); b.add(ap, side); }
  // baptistery
  { const c = new THREE.CylinderGeometry(9.5, 9.5, 12, 40); c.translate(-100, 6, -16); b.add(c, side);
    const c2 = new THREE.CylinderGeometry(8.2, 8.2, 6, 40); c2.translate(-100, 15, -16); b.add(c2, lam("loggia", () => ({ map: rep(arcadeTex("arcade", 6), 4, 1) })));
    const d = new THREE.SphereGeometry(8.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2); d.scale(1, 1.25, 1); d.translate(-100, 18, -16); b.add(d, roofM); }
  // city wall with crenels, behind the piazza
  const wallM = lam("cityWall", () => ({ map: wallTex() }));
  b.add(boxGeo(V(-160, 0, -47), V(90, 9, -45), 3), wallM);
  for (let x = -160; x < 90; x += 2.4) b.add(boxGeo(V(x, 9, -47), V(x + 1.3, 10.2, -45), 3), wallM);
  for (const x of [-120, -60, 0, 60]) { b.add(boxGeo(V(x - 3, 0, -49), V(x + 3, 13, -43), 3), wallM); for (let k = -3; k < 3; k += 1.5) b.add(boxGeo(V(x + k, 13, -49), V(x + k + 0.8, 14, -43), 3), wallM); }
  b.build(piazza);
  // houses beyond the wall (roofs peek over it), along the sides and behind the cameras
  const hb = new Batch();
  let si = 0;
  for (let x = -150; x < 85; x += 11 + (si % 3) * 1.5) house(hb, x, -58 - (si % 2) * 3, 0, 9 + (si % 3), 8, [9.8, 11.2, 12.6][si % 3], si++, 0);
  for (let z = -30; z < 70; z += 12) house(hb, 62 + (si % 2) * 3, z, -Math.PI / 2, 10, 8, [7, 8.4, 9.8][si % 3], si++, 0);
  for (let z = -30; z < 70; z += 12) house(hb, -128 - (si % 2) * 3, z, Math.PI / 2, 10, 8, [7, 8.4, 9.8][si % 3], si++, 0);
  for (let x = -110; x < 60; x += 12) house(hb, x, 92, Math.PI, 10, 8, [7, 8.4, 9.8][si % 3], si++, 0);
  hb.build(piazza);
  // trees: cypresses and round trees around the lawn
  const tb = new Batch();
  for (let i = 0; i < 14; i++) prop(tb, kit, i % 3 ? "tree" : "tree_cone", 34 + (i % 2) * 5, 0, -38 + i * 7.5, 9 + (i % 3) * 1.6);
  for (let i = 0; i < 10; i++) prop(tb, kit, i % 2 ? "tree_oak" : "tree", -112 + (i % 2) * 6, 0, -36 + i * 9, 8 + (i % 3));
  for (let i = 0; i < 8; i++) prop(tb, kit, "plant_bushLarge", 22 + i * 4, 0, -40 + (i % 2), 1.6);
  tb.build(piazza);

  // foundation ring + soft mud (shot 4)
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.5, TR + 0.5, 0.55, 48, 1, true), marble);
  ring.position.y = 0.2; ring.castShadow = true; ring.receiveShadow = true;
  const mudMat = twoTone(new THREE.MeshLambertMaterial({ color: "#8c6a46" }));
  const mud = new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.45, TR + 0.45, 0.4, 48), mudMat);
  mud.position.y = 0.08; mud.receiveShadow = true;
  piazza.add(ring, mud);
  // 1990 barrier fence around the tower
  const fence = new THREE.Group(), fm = lam("fence1990", () => ({ map: fenceTex() })), post = lam("fencePost", () => ({ color: "#6f747c" }));
  const fb = new Batch();
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2, a2 = ((k + 1) / 28) * Math.PI * 2, rr = 13;
    const p0 = V(Math.cos(a) * rr, 0, Math.sin(a) * rr), p1 = V(Math.cos(a2) * rr, 0, Math.sin(a2) * rr);
    const len = p0.distanceTo(p1), m = new THREE.Matrix4().makeRotationY(-Math.atan2(p1.z - p0.z, p1.x - p0.x)).setPosition(p0.clone().add(p1).multiplyScalar(0.5).setY(0.75));
    fb.add(new THREE.BoxGeometry(len, 1.0, 0.06), fm, m);
    fb.add(boxGeo(V(p0.x - 0.06, 0, p0.z - 0.06), V(p0.x + 0.06, 1.35, p0.z + 0.06)), post);
  }
  fb.build(fence);
  piazza.add(fence);

  // ---- battlefield: rolling hills, cypresses, a far castle ----
  const fbch = new Batch(), hill = lam("hill", () => ({ map: grassHD() }));
  for (const [x, z, r, h] of [[-120, -160, 90, 26], [40, -200, 120, 34], [170, -140, 80, 22], [-220, -60, 90, 20], [220, 20, 90, 18]] as const) {
    const s = new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2); s.scale(r, h, r * 0.7); s.translate(x, 0, z); fbch.add(s, hill);
  }
  for (let i = 0; i < 16; i++) prop(fbch, kit, i % 2 ? "tree_cone" : "tree", -60 + i * 8, 0, -30 - (i % 3) * 6, 7 + (i % 3) * 1.5);
  const cw = lam("cityWall", () => ({ map: wallTex() }));
  fbch.add(boxGeo(V(30, 20, -175), V(44, 44, -161), 3), cw);
  for (let k = 0; k < 4; k++) fbch.add(boxGeo(V(30 + k * 4, 44, -175), V(32 + k * 4, 46, -161), 3), cw);
  fbch.build(field);

  // ---- beach: dry sand, darker wet strip, animated sea + foam line that washes in and out ----
  const bb = new Batch();
  bb.add(quadUp(-400, 400, -14, 300, 160, 63, 0.03), lam("sandDry", () => ({ map: sandTex("sandDry", "#ecd3a0") })));
  bb.add(quadUp(-400, 400, -24, -4, 160, 4, 0.04), lam("sandWet", () => ({ map: sandTex("sandWet", "#c4a272") })));
  bb.build(beach, false);
  const seaMap = rep(seaTex(), 60, 60);
  const seaMat = lam("seaAnim", () => ({ map: seaMap }));
  const seaMesh = new THREE.Mesh(quadUp(-900, 900, -900, -21, 1, 1, 0.045), seaMat);
  { const uv = seaMesh.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 180, uv.getY(i) * 176); }
  seaMesh.receiveShadow = true;
  beach.add(seaMesh);
  // foam: scalloped white edge of the sea + a thin glossy backwash film behind it
  const foamMat = new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, depthWrite: false });
  const foam = new THREE.Mesh(quadUp(-60, 60, -1.5, 1.5, 1, 1, 0), foamMat);
  { const uv = foam.geometry.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 24, uv.getY(i)); }
  foamMat.map!.wrapS = THREE.RepeatWrapping;
  foam.position.set(0, 0.055, -21); foam.renderOrder = 2;
  beach.add(foam);
  // wet film under B: painted glossy puddle (soft rim, sky streaks) that drains away by shrinking and fading
  const wetMat = new THREE.MeshBasicMaterial({ map: wetTex(), transparent: true, opacity: 1, depthWrite: false });
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), wetMat); wet.rotation.x = -Math.PI / 2; wet.position.set(1.0, 0.05, 0.1);
  wet.renderOrder = 2;
  beach.add(wet);
  const wet2 = new THREE.Mesh(wet.geometry, new THREE.MeshBasicMaterial({ map: wetMat.map, transparent: true, opacity: 0.9, depthWrite: false }));
  wet2.rotation.x = -Math.PI / 2; wet2.position.set(-0.95, 0.05, 0.1); wet2.renderOrder = 2;
  beach.add(wet2);

  const tower = new Tower();
  root.add(tower.root);
  tower.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { piazza, field, beach, ground, tower, mud, ring, fence, wet, wetMat, seaMap, foam };
};
