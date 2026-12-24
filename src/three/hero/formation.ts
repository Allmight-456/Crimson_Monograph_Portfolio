import * as THREE from "three";
import { FORMATIONS } from "@/content/facts";
import { bend, blockMaker, place } from "../board/blocks";
import { brass, radialTexture } from "../kit";
import { smooth } from "../stage";
import { FLOOR_Y } from "./gallery";

const SCALE = 1.35;
export const FORMATION_Z = 9.4;

/** Chapter II's first formation, rising out of the hall floor so the two chapters share one shot. */
export function floorFormation() {
  const root = new THREE.Group();
  root.position.set(0, FLOOR_Y, FORMATION_Z);
  root.scale.setScalar(SCALE);
  const formation = FORMATIONS[0];
  const make = blockMaker(brass(0.3, "#CDA04C"));
  const rings = new THREE.RingGeometry(0.48, 0.5, 56).rotateX(-Math.PI / 2);
  const puddle = new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2);
  const spill = radialTexture("rgba(255,130,40,0.75)", "rgba(210,50,10,0)", 0.32);
  const seats = formation.nodes.map((node, i) => {
    const service = make(i, node.color, node.block, i === 3);
    const piece = service.root;
    const at = place(node.x, node.y);
    piece.position.copy(at);
    const ring = new THREE.Mesh(rings, new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0 }));
    ring.position.copy(at).setY(0.01);
    const pool = new THREE.Mesh(puddle, new THREE.MeshBasicMaterial({ map: spill, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    pool.position.copy(at).setY(0.006);
    root.add(piece, ring, pool);
    return { service, piece, ring, pool, at };
  });
  const pulseMap = radialTexture("rgba(255,240,210,1)", "rgba(255,150,60,0)", 0.22);
  const links = formation.edges.map(([a, b, tactical]) => {
    const curve = bend(new THREE.QuadraticBezierCurve3(), seats[a].at, seats[b].at, Boolean(tactical));
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, tactical ? 0.012 : 0.018, 7),
      new THREE.MeshStandardMaterial({ color: tactical ? "#C8281E" : "#E0B65C", emissive: tactical ? "#7C1D1A" : "#7A4E14", metalness: 0.8, roughness: 0.3 }),
    );
    const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: pulseMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pulse.scale.setScalar(0.32);
    root.add(mesh, pulse);
    return { curve, mesh, pulse, count: mesh.geometry.index?.count ?? 0 };
  });
  root.visible = false;
  let facing = 0;

  return {
    root,
    /** Upright screens see the pitch end-on, as Chapter II's board does. */
    turn(portrait: boolean) {
      root.rotation.y = portrait ? -Math.PI / 2 : 0;
      facing = -root.rotation.y;
    },
    /** `t` runs 0 to 1 over the closing shot. */
    update(t: number, time: number) {
      root.visible = t > 0;
      if (!root.visible) return;
      seats.forEach(({ service, piece, ring, pool }, i) => {
        const up = smooth(i * 0.07, 0.3 + i * 0.07, t);
        piece.position.y = -1.3 * (1 - up);
        piece.rotation.y = facing + (1 - up) * 2.4;
        service.update(time, up * 0.45);
        ring.material.opacity = up * 0.8;
        pool.material.opacity = up;
        ring.scale.setScalar(1.7 - up * 0.7);
      });
      links.forEach(({ curve, mesh, pulse, count }, i) => {
        const drawn = smooth(0.42 + i * 0.03, 0.72 + i * 0.03, t);
        mesh.visible = drawn > 0.001;
        mesh.geometry.setDrawRange(0, Math.floor((count * drawn) / 42) * 42);
        const u = (time * 0.34 + i * 0.17) % 1;
        curve.getPoint(u, pulse.position);
        pulse.material.opacity = drawn >= 1 ? Math.sin(u * Math.PI) : 0;
      });
    },
  };
}
