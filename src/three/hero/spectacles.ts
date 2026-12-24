import * as THREE from "three";

/** Middle of the face and the lens centres, in the sculpture's own units (the bust is one unit tall). */
const MID = 0.0115;
const LENS = { x: 0.111, y: 0.547, rx: 0.0755, ry: 0.0685 };

/** The lenses lean in at the cheek and wrap a little towards the temples. */
const front = (x: number, y: number) =>
  new THREE.Vector3(MID + x, y, 0.262 + (y - 0.6) * 0.2 - Math.max(0, Math.abs(x) - 0.03) ** 2 * 1.1);

const rod = (points: THREE.Vector3[], radius: number, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), closed ? 96 : 48, radius, 10, closed);

/** His round wire frames: a fine rim, a heavier brow, and arms that hook behind the ears. */
export function spectacles() {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#3A3431", metalness: 0.85, roughness: 0.34 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#FFF4E4",
    transparent: true,
    opacity: 0.05,
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    depthWrite: false,
  });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material = metal) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = material === metal;
    group.add(mesh);
  };
  const rim = (side: number, angle: number, grow = 0) =>
    front(side * (LENS.x + Math.cos(angle) * (LENS.rx + grow)), LENS.y + Math.sin(angle) * (LENS.ry + grow));

  for (const side of [-1, 1]) {
    const ring = Array.from({ length: 40 }, (_, i) => rim(side, (i / 40) * Math.PI * 2));
    add(rod(ring, 0.002, true));
    add(rod(Array.from({ length: 18 }, (_, i) => rim(side, 0.28 + (i / 17) * 2.5, 0.001)), 0.0032));

    const pane = new THREE.BufferGeometry().setFromPoints([front(side * LENS.x, LENS.y), ...ring]);
    pane.setIndex(ring.flatMap((_, i) => (side > 0 ? [0, 1 + i, 1 + ((i + 1) % 40)] : [0, 1 + ((i + 1) % 40), 1 + i])));
    pane.computeVertexNormals();
    add(pane, glass);

    const hinge = rim(side, 0.34, 0.001);
    add(
      rod(
        [
          hinge,
          new THREE.Vector3(MID + side * 0.203, 0.584, 0.205),
          new THREE.Vector3(MID + side * 0.207, 0.586, 0.1),
          new THREE.Vector3(MID + side * 0.206, 0.587, -0.03),
          new THREE.Vector3(MID + side * 0.202, 0.572, -0.09),
          new THREE.Vector3(MID + side * 0.196, 0.53, -0.125),
        ],
        0.003,
      ),
    );
    // Nose pad and the wire that carries it
    add(rod([rim(side, Math.PI * 0.99), new THREE.Vector3(MID + side * 0.03, 0.547, 0.246), new THREE.Vector3(MID + side * 0.027, 0.54, 0.24)], 0.0011));
  }
  const arch = [-1, -0.5, 0, 0.5, 1].map((t) => {
    const p = front(t * 0.039, 0.572 + (1 - t * t) * 0.007);
    p.z += (1 - t * t) * 0.006;
    return p;
  });
  add(rod(arch, 0.0028));
  return group;
}
