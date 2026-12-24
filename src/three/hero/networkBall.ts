import * as THREE from "three";
import { brass, radialTexture, seeded } from "../kit";

const RADIUS = 0.45;
const PULSES = 26;

/**
 * A football drawn as a network. The seams of a ball are a truncated
 * icosahedron: 60 nodes, 90 links, twelve dark patches. Signals walk the links
 * and light each node they reach.
 */
export function networkBall() {
  const root = new THREE.Group();
  const metal = brass(0.26, "#D9AE5A");
  const lacquer = new THREE.MeshPhysicalMaterial({ color: "#17100F", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });

  // Plinth, stem and cup
  const base = [[0, 0], [0.27, 0], [0.275, 0.02], [0.275, 0.13], [0.26, 0.15], [0.1, 0.165], [0.04, 0.2], [0.028, 0.27], [0.03, 0.33], [0.1, 0.37], [0.15, 0.415], [0.143, 0.42], [0, 0.385]];
  root.add(new THREE.Mesh(new THREE.LatheGeometry(base.map(([x, y]) => new THREE.Vector2(x, y)), 48), lacquer));
  for (const [r, y, t] of [[0.277, 0.03, 0.006], [0.277, 0.12, 0.006], [0.148, 0.418, 0.008], [0.042, 0.2, 0.008]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 56).rotateX(Math.PI / 2), metal);
    ring.position.y = y;
    root.add(ring);
  }

  const ball = new THREE.Group();
  ball.position.y = 0.4 + RADIUS;
  root.add(ball);

  // --- Geometry of the ball ---------------------------------------------------
  const phi = (1 + Math.sqrt(5)) / 2;
  const corners: THREE.Vector3[] = [];
  for (const a of [-1, 1])
    for (const b of [-phi, phi]) corners.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
  const nodes: THREE.Vector3[] = [];
  const patches: number[][] = corners.map(() => []);
  corners.forEach((a, i) =>
    corners.forEach((b, j) => {
      if (i === j || a.distanceTo(b) > 2.01) return;
      patches[i].push(nodes.length);
      nodes.push(a.clone().lerp(b, 1 / 3).setLength(RADIUS));
    }),
  );
  const edge = Math.min(...nodes.slice(1).map((n) => n.distanceTo(nodes[0])));
  const links: Array<[number, number]> = [];
  const next: number[][] = nodes.map(() => []);
  nodes.forEach((a, i) => {
    for (let j = i + 1; j < nodes.length; j++) {
      if (a.distanceTo(nodes[j]) > edge * 1.1) continue;
      links.push([i, j]);
      next[i].push(j);
      next[j].push(i);
    }
  });

  const patchMaterial = new THREE.MeshPhysicalMaterial({ color: "#1B0F0E", roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide });
  patches.forEach((ring, i) => {
    const axis = corners[i].clone().normalize();
    const u = nodes[ring[0]].clone().projectOnPlane(axis).normalize();
    const v = axis.clone().cross(u);
    const angle = (n: number) => Math.atan2(nodes[n].dot(v), nodes[n].dot(u));
    const ordered = [...ring].sort((a, b) => angle(a) - angle(b)).map((n) => nodes[n].clone());
    const middle = axis.clone().multiplyScalar(RADIUS * 0.965);
    const at: number[] = [];
    ordered.forEach((p, k) => {
      const q = ordered[(k + 1) % 5];
      for (const c of [middle, p.clone().lerp(middle, 0.13), q.clone().lerp(middle, 0.13)]) at.push(c.x, c.y, c.z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    g.computeVertexNormals();
    ball.add(new THREE.Mesh(g, patchMaterial));
  });

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const rods = (pairs: Array<[THREE.Vector3, THREE.Vector3]>, r: number, material: THREE.Material) => {
    const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 8), material, pairs.length);
    pairs.forEach(([a, b], i) => {
      const d = b.clone().sub(a);
      const length = d.length();
      m.compose(a.clone().lerp(b, 0.5), q.setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, length, 1));
      mesh.setMatrixAt(i, m);
    });
    return mesh;
  };
  ball.add(rods(links.map(([a, b]) => [nodes[a], nodes[b]]), 0.0062, metal));
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0185, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2 }), nodes.length);
  const rest = new THREE.Color("#F0E4D0");
  const hot = new THREE.Color("#FF5A36").multiplyScalar(2.2);
  nodes.forEach((n, i) => {
    beads.setMatrixAt(i, m.makeTranslation(n.x, n.y, n.z));
    beads.setColorAt(i, rest);
  });
  ball.add(beads);

  // Hidden layer: a smaller solid turning against the shell
  const inner = new THREE.Group();
  const hidden = corners.map((c) => c.clone().setLength(RADIUS * 0.42));
  const innerPairs: Array<[THREE.Vector3, THREE.Vector3]> = [];
  hidden.forEach((a, i) => hidden.slice(i + 1).forEach((b) => a.distanceTo(b) < RADIUS * 0.46 && innerPairs.push([a, b])));
  const crimson = new THREE.MeshStandardMaterial({ color: "#C8281E", roughness: 0.32, metalness: 0.35, emissive: "#7C1D1A", emissiveIntensity: 0.6 });
  inner.add(rods(innerPairs, 0.004, crimson));
  const cores = new THREE.InstancedMesh(new THREE.SphereGeometry(0.021, 14, 10), crimson, hidden.length);
  hidden.forEach((h, i) => cores.setMatrixAt(i, m.makeTranslation(h.x, h.y, h.z)));
  inner.add(cores);
  ball.add(inner);

  root.traverse((n) => {
    n.castShadow = true;
  });

  // --- Signals ----------------------------------------------------------------
  const rnd = seeded(41);
  const spark = radialTexture("rgba(255,214,160,1)", "rgba(255,80,40,0)", 0.2);
  const heat = nodes.map(() => 0);
  const signals = Array.from({ length: PULSES }, () => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spark, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sprite.scale.setScalar(0.085);
    ball.add(sprite);
    const from = Math.floor(rnd() * nodes.length);
    return { sprite, from, to: next[from][0], t: rnd(), speed: 0.9 + rnd() * 0.9 };
  });
  const color = new THREE.Color();
  let last = 0;

  return {
    root,
    update(time: number) {
      const dt = Math.min(0.05, Math.max(0, time - last));
      last = time;
      ball.rotation.set(0.32, time * 0.2, 0.16);
      inner.rotation.set(time * 0.24, -time * 0.42, 0);
      for (const s of signals) {
        s.t += dt * s.speed;
        if (s.t >= 1) {
          heat[s.to] = 1;
          const options = next[s.to].filter((n) => n !== s.from);
          s.from = s.to;
          s.to = options[Math.floor(rnd() * options.length)];
          s.t = 0;
        }
        s.sprite.position.lerpVectors(nodes[s.from], nodes[s.to], s.t);
      }
      heat.forEach((h, i) => {
        heat[i] = h * Math.exp(-dt * 2.4);
        beads.setColorAt(i, color.lerpColors(rest, hot, heat[i]));
      });
      if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
    },
  };
}
