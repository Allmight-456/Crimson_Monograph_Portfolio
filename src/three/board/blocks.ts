import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ServiceBlock } from "@/content/facts";
import { radialTexture } from "../kit";

/** Diagram coordinates to board units. */
export const place = (x: number, y: number) => new THREE.Vector3((x - 350) / 92, 0, (y - 120) / 52);

type Parts = { body: THREE.BufferGeometry[]; trim: THREE.BufferGeometry[]; glow: THREE.BufferGeometry[]; glass?: THREE.BufferGeometry[] };
type Merged = { [K in keyof Parts]?: THREE.BufferGeometry };

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
const can = (r: number, h: number, y: number, x = 0, z = 0, sides = 44) => new THREE.CylinderGeometry(r, r, h, sides).translate(x, y, z);
const hoop = (r: number, tube: number, y: number) => new THREE.TorusGeometry(r, tube, 10, 52).rotateX(Math.PI / 2).translate(0, y, 0);
const tube = (points: Array<[number, number]>, r: number, z: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.05), 24, r, 8);

/** The slab every service stands on, with a lit seam round it. */
const plinth = (w = 0.62, d = 0.5) => ({
  body: mergeGeometries([box(w, 0.05, d, 0, 0.025, 0, 0.016), box(w * 0.94, 0.04, d * 0.94, 0, 0.085, 0, 0.014)]),
  seam: box(w * 0.95, 0.02, d * 0.95, 0, 0.056, 0, 0.004),
});

const SHAPES: Record<ServiceBlock, () => Parts> = {
  // A lit kernel held in a glass cube
  core() {
    const base = plinth(0.6, 0.6);
    const s = 0.23;
    const y = 0.36;
    const bars: THREE.BufferGeometry[] = [];
    for (const a of [-s, s])
      for (const b of [-s, s]) {
        bars.push(box(0.022, s * 2, 0.022, a, y, b, 0.006), box(s * 2, 0.022, 0.022, 0, y + a, b, 0.006), box(0.022, 0.022, s * 2, a, y + b, 0, 0.006));
      }
    for (const a of [-s, s]) for (const b of [-s, s]) for (const c of [-s, s]) bars.push(new THREE.SphereGeometry(0.026, 14, 10).translate(a, y + b, c));
    return { body: [base.body], trim: bars, glow: [base.seam], glass: [box(s * 2, s * 2, s * 2, 0, y, 0, 0.01)] };
  },
  // Three servers in a frame
  rack() {
    const parts: Parts = { body: [], trim: [], glow: [] };
    for (let i = 0; i < 3; i++) {
      const y = 0.13 + i * 0.205;
      parts.body.push(box(0.54, 0.165, 0.42, 0, y, 0, 0.022));
      parts.glow.push(box(0.2, 0.018, 0.012, -0.12, y + 0.02, 0.212, 0.004));
      for (let k = 0; k < 3; k++) parts.glow.push(new THREE.SphereGeometry(0.014, 10, 8).translate(0.1 + k * 0.055, y + 0.02, 0.212));
      for (let k = 0; k < 6; k++) parts.trim.push(box(0.05, 0.01, 0.01, -0.19 + k * 0.075, y - 0.04, 0.211, 0.003));
    }
    for (const x of [-0.285, 0.285]) for (const z of [-0.18, 0.18]) parts.trim.push(box(0.026, 0.66, 0.026, x, 0.33, z, 0.008));
    return parts;
  },
  // The database cylinder everyone draws
  store() {
    const parts: Parts = { body: [], trim: [], glow: [] };
    for (let i = 0; i < 3; i++) {
      const y = 0.1 + i * 0.205;
      parts.body.push(can(0.27, 0.165, y));
      parts.trim.push(hoop(0.27, 0.011, y + 0.082), hoop(0.27, 0.011, y - 0.082));
      if (i < 2) parts.glow.push(can(0.245, 0.034, y + 0.1025));
    }
    parts.glow.push(hoop(0.15, 0.009, 0.594));
    return parts;
  },
  // Embeddings: points in a small space, some of them near each other
  vector() {
    const base = plinth(0.6, 0.5);
    const parts: Parts = { body: [base.body], trim: [], glow: [base.seam] };
    const step = 0.17;
    for (let i = -1; i <= 1; i++)
      for (let k = -1; k <= 1; k++) {
        parts.trim.push(can(0.0055, step * 2, 0.36, i * step, k * step, 6));
        for (let j = -1; j <= 1; j++) {
          const near = i + j + k >= 1;
          (near ? parts.glow : parts.body).push(new THREE.SphereGeometry(near ? 0.044 : 0.036, 16, 12).translate(i * step, 0.36 + j * step, k * step));
        }
      }
    for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) parts.trim.push(box(step * 2, 0.009, 0.009, 0, 0.36 + j * step, i * step, 0.002));
    return parts;
  },
  // A lit doorway: whatever comes in, comes through here
  gate() {
    const base = plinth(0.66, 0.42);
    const parts: Parts = { body: [base.body, box(0.68, 0.12, 0.27, 0, 0.62, 0, 0.03)], trim: [], glow: [] };
    for (const x of [-0.235, 0.235]) {
      parts.body.push(box(0.14, 0.48, 0.22, x, 0.32, 0, 0.022));
      parts.trim.push(box(0.16, 0.024, 0.24, x, 0.55, 0, 0.008), box(0.16, 0.024, 0.24, x, 0.105, 0, 0.008));
    }
    for (let i = 0; i < 5; i++) parts.glow.push(box(0.012, 0.42, 0.012, -0.12 + i * 0.06, 0.32, 0, 0.004));
    parts.glow.push(box(0.4, 0.018, 0.012, 0, 0.62, 0.137, 0.004));
    return parts;
  },
  // A shield with a tick
  guard() {
    const base = plinth(0.56, 0.4);
    const shield = (s: number, depth: number, z: number) => {
      const o = new THREE.Shape();
      o.moveTo(0, 0.31 * s);
      o.quadraticCurveTo(0.13 * s, 0.24 * s, 0.25 * s, 0.23 * s);
      o.bezierCurveTo(0.26 * s, -0.02 * s, 0.17 * s, -0.2 * s, 0, -0.3 * s);
      o.bezierCurveTo(-0.17 * s, -0.2 * s, -0.26 * s, -0.02 * s, -0.25 * s, 0.23 * s);
      o.quadraticCurveTo(-0.13 * s, 0.24 * s, 0, 0.31 * s);
      return new THREE.ExtrudeGeometry(o, { depth, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 18 }).translate(0, 0.42, z);
    };
    return {
      body: [base.body, shield(0.92, 0.13, -0.065)],
      trim: [shield(1.04, 0.06, -0.03)],
      glow: [base.seam, tube([[-0.1, 0.42], [-0.03, 0.34], [0.12, 0.52]], 0.018, 0.09), tube([[-0.1, 0.42], [-0.03, 0.34], [0.12, 0.52]], 0.018, -0.09)],
    };
  },
  lock() {
    const base = plinth(0.6, 0.44);
    const shackle = new THREE.TorusGeometry(0.135, 0.032, 14, 36, Math.PI).translate(0, 0.5, 0);
    return {
      body: [base.body, box(0.44, 0.34, 0.24, 0, 0.29, 0, 0.045)],
      trim: [shackle, can(0.032, 0.08, 0.47, -0.135, 0, 16), can(0.032, 0.08, 0.47, 0.135, 0, 16), box(0.46, 0.02, 0.26, 0, 0.42, 0, 0.006), box(0.46, 0.02, 0.26, 0, 0.16, 0, 0.006)],
      glow: [base.seam, new THREE.SphereGeometry(0.036, 18, 12).scale(1, 1, 0.4).translate(0, 0.32, 0.122), box(0.026, 0.1, 0.02, 0, 0.255, 0.12, 0.006)],
    };
  },
  // Pages that only ever get added to
  ledger() {
    const parts: Parts = { body: [], trim: [], glow: [] };
    for (let i = 0; i < 5; i++) {
      const y = 0.05 + i * 0.118;
      const x = [0, 0.025, -0.015, 0.03, 0][i];
      parts.body.push(box(0.54, 0.074, 0.42, x, y, 0, 0.014));
      if (i < 4) parts.glow.push(box(0.49, 0.03, 0.37, x, y + 0.058, 0, 0.004));
      parts.trim.push(box(0.05, 0.078, 0.43, x - 0.18, y, 0, 0.008));
    }
    for (const z of [-0.09, 0, 0.09]) parts.glow.push(box(0.26, 0.008, 0.016, 0.06, 0.561, z, 0.002));
    return parts;
  },
  // Bars off a dashboard
  signal() {
    const base = plinth(0.66, 0.42);
    const parts: Parts = { body: [base.body], trim: [], glow: [base.seam] };
    [0.2, 0.34, 0.27, 0.5].forEach((h, i) => {
      const x = -0.225 + i * 0.15;
      parts.body.push(box(0.11, h, 0.2, x, 0.1 + h / 2, 0, 0.014));
      parts.trim.push(box(0.12, 0.014, 0.21, x, 0.1 + h, 0, 0.004));
      parts.glow.push(box(0.1, 0.034, 0.19, x, 0.128 + h, 0, 0.01));
    });
    return parts;
  },
  chip() {
    const parts: Parts = { body: [box(0.56, 0.12, 0.56, 0, 0.17, 0, 0.022), box(0.3, 0.05, 0.3, 0, 0.27, 0, 0.012)], trim: [box(0.36, 0.024, 0.36, 0, 0.24, 0, 0.006)], glow: [box(0.17, 0.016, 0.17, 0, 0.3, 0, 0.006)] };
    for (let i = 0; i < 6; i++) {
      const t = -0.2 + i * 0.08;
      for (const s of [-1, 1]) {
        parts.trim.push(box(0.03, 0.14, 0.03, t, 0.07, s * 0.292, 0.006), box(0.03, 0.14, 0.03, s * 0.292, 0.07, t, 0.006));
        parts.trim.push(box(0.03, 0.03, 0.05, t, 0.145, s * 0.285, 0.006), box(0.05, 0.03, 0.03, s * 0.285, 0.145, t, 0.006));
      }
      if (i % 2) for (const s of [-1, 1]) parts.glow.push(box(0.01, 0.008, 0.07, t, 0.231, s * 0.225, 0.002));
    }
    return parts;
  },
};

const HEIGHT: Record<ServiceBlock, number> = { core: 0.6, rack: 0.64, store: 0.6, vector: 0.56, gate: 0.68, guard: 0.72, lock: 0.66, ledger: 0.57, signal: 0.64, chip: 0.31 };

const merge = (list: THREE.BufferGeometry[]) => {
  const plain = list.map((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    flat.deleteAttribute("uv");
    return flat;
  });
  const out = mergeGeometries(plain);
  for (const g of [...list, ...plain]) g.dispose();
  return out;
};

export type Service = {
  root: THREE.Group;
  lacquer: THREE.MeshPhysicalMaterial;
  /** Swap to another service's shape. */
  shape: (block: ServiceBlock) => void;
  /** `power` 0 to 1 is how brightly it runs. */
  update: (time: number, power: number) => void;
};

/** Service blocks shared by the hall floor in Chapter I and the board in Chapter II. */
export function blockMaker(gilt: THREE.Material) {
  const cache = new Map<ServiceBlock, Merged>();
  const shapes = (block: ServiceBlock) => {
    const known = cache.get(block);
    if (known) return known;
    const p = SHAPES[block]();
    const made: Merged = { body: merge(p.body), trim: merge(p.trim), glow: merge(p.glow), glass: p.glass && merge(p.glass) };
    cache.set(block, made);
    return made;
  };
  const kernel = new THREE.IcosahedronGeometry(0.105, 0);
  const cage = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.165, 1));
  const warm = new THREE.Color("#FF7E22");
  const empty = new THREE.BufferGeometry();
  const haze = radialTexture("rgba(255,150,60,0.55)", "rgba(230,70,20,0)", 0.28);

  return (index: number, color: string, first: ServiceBlock, large = false): Service => {
    const root = new THREE.Group();
    const lacquer = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.14 });
    const light = new THREE.MeshBasicMaterial({ color: warm, toneMapped: false }); // tone mapping would bleach it to peach
    const glass = new THREE.MeshPhysicalMaterial({ color: "#FFE3C4", transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, depthWrite: false });
    const body = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(empty, lacquer);
    const trim = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(empty, gilt);
    const glow = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(empty, light);
    const pane = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(empty, glass);
    for (const m of [body, trim]) m.castShadow = m.receiveShadow = true;
    const heart = new THREE.Group();
    heart.position.y = 0.36;
    const wires = new THREE.LineBasicMaterial({ color: warm, transparent: true, opacity: 0.7 });
    heart.add(new THREE.Mesh(kernel, light), new THREE.LineSegments(cage, wires));
    const air = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    air.scale.setScalar(1.15);
    root.add(body, trim, glow, pane, heart, air);
    root.scale.setScalar(large ? 1.24 : 1);
    const shape = (block: ServiceBlock) => {
      const g = shapes(block);
      body.geometry = g.body ?? empty;
      trim.geometry = g.trim ?? empty;
      glow.geometry = g.glow ?? empty;
      pane.visible = heart.visible = Boolean(g.glass);
      if (g.glass) pane.geometry = g.glass;
      air.position.y = HEIGHT[block] * 0.55;
    };
    shape(first);
    return {
      root,
      lacquer,
      shape,
      update(time, power) {
        const beat = 0.5 + 0.5 * Math.sin(time * 1.9 + index * 1.7);
        light.color.copy(warm).multiplyScalar(0.92 + beat * 0.2 + power * 0.5);
        air.material.opacity = 0.2 + beat * 0.1 + power * 0.5;
        wires.opacity = 0.4 + power * 0.5;
        if (!heart.visible) return;
        heart.rotation.set(time * 0.5, time * 0.8, 0);
        heart.position.y = 0.36 + Math.sin(time * 1.4) * 0.012;
      },
    };
  };
}

/** The bow a link takes between two services. */
export function bend(curve: THREE.QuadraticBezierCurve3, a: THREE.Vector3, b: THREE.Vector3, tactical: boolean) {
  const span = Math.hypot(a.x - b.x, a.z - b.z);
  curve.v0.set(a.x, 0.3, a.z);
  curve.v2.set(b.x, 0.3, b.z);
  curve.v1.set((a.x + b.x) / 2, 0.3 + span * (tactical ? 0.7 : 0.42) + Math.max(a.y, b.y), (a.z + b.z) / 2);
  return curve;
}
