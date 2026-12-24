import * as THREE from "three";
import { brass, canvasTexture, radialTexture, seeded, studioEnvironment } from "../kit";
import { createTurntable } from "../orbit";
import { createStage, damp, disposeTree, gpuIdle } from "../stage";

export type Church = { dispose: () => void };

/** One movable course of the building: where it waits, and when it lands. */
type Course = { node: THREE.Object3D; away: THREE.Vector3; spin: number; at: number };

const TAU = Math.PI * 2;

/**
 * Hagia Sophia from arithmetic: drum, dome, half-domes, buttresses and
 * minarets, each on its own course so scrolling can raise the building.
 */
export async function mountChurch(
  host: HTMLElement,
  getProgress: () => number,
  signal: AbortSignal,
): Promise<Church | null> {
  const stage = createStage(host, { shadows: true });
  const { renderer, reduced, lite } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 80);
  const environment = studioEnvironment(renderer, "#2A100C", [
    { color: "#FFE3BE", intensity: 8, position: [-8, 6, 5], size: [6, 5] },
    { color: "#FF5A3C", intensity: 3, position: [8, 2, -6], size: [6, 6] },
    { color: "#FFF3E0", intensity: 2, position: [0, 10, 0], size: [8, 8] },
  ]);
  scene.environment = environment;
  scene.environmentIntensity = 0.42;

  const city = new THREE.Group();
  scene.add(city);

  const plaster = new THREE.MeshStandardMaterial({ map: masonry("#C98A72", "#B87460"), roughness: 0.88 });
  const stone = new THREE.MeshStandardMaterial({ map: masonry("#DCC6A4", "#C9AF8A"), roughness: 0.82 });
  const lead = new THREE.MeshStandardMaterial({ color: "#8C8A86", metalness: 0.55, roughness: 0.46 });
  const seam = new THREE.MeshStandardMaterial({ color: "#6C6964", metalness: 0.6, roughness: 0.5 });
  const gilt = brass(0.24, "#E0B050");
  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFA940").multiplyScalar(1.6) });
  const jamb = new THREE.MeshStandardMaterial({ color: "#EFDDBE", roughness: 0.8 });

  const courses: Course[] = [];
  const course = (at: number, away: [number, number, number], spin = 0) => {
    const node = new THREE.Group();
    city.add(node);
    courses.push({ node, away: new THREE.Vector3(...away), spin, at });
    return node;
  };
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0, ry = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const block = (w: number, h: number, d: number) => {
    const g = new THREE.BoxGeometry(w, h, d);
    // Brick courses keep one size whatever the wall they are on
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const across = Math.abs(n.getX(i)) > 0.5 ? d : w;
      const up = Math.abs(n.getY(i)) > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * across * 0.8, uv.getY(i) * up * 0.8);
    }
    return g;
  };

  /** A ribbed lead cap: `sweep` of 2π is a dome, π a half-dome. */
  const cap = (parent: THREE.Object3D, radius: number, rise: number, ribs: number, sweep: number, y: number, x: number, z: number, start: number) => {
    const shell = new THREE.SphereGeometry(radius, Math.round(ribs * 2 * (sweep / TAU)) + 8, 24, start, sweep, 0, Math.PI / 2);
    shell.scale(1, rise / radius, 1);
    const material = lead.clone();
    material.side = THREE.DoubleSide;
    add(parent, shell, material, x, y, z);
    const count = Math.round(ribs * (sweep / TAU));
    const rib = new THREE.TorusGeometry(radius, radius * 0.0095 + 0.004, 5, 20, Math.PI / 2);
    rib.scale(1, rise / radius, 1);
    const inst = new THREE.InstancedMesh(rib, seam, count + 1);
    const m = new THREE.Matrix4();
    for (let i = 0; i <= count; i++) {
      // SphereGeometry sweeps from −x; the torus arc starts on +x
      const phi = start + (i / count) * sweep;
      m.makeRotationY(phi + Math.PI);
      inst.setMatrixAt(i, m);
    }
    inst.position.set(x, y, z);
    inst.castShadow = true;
    parent.add(inst);
  };

  // --- Arched windows --------------------------------------------------------
  const archShape = (w: number, h: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h - w / 2);
    s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
    s.closePath();
    return s;
  };
  type Opening = { x: number; y: number; z: number; ry: number };
  const windows = (parent: THREE.Object3D, w: number, h: number, list: Opening[]) => {
    const glass = new THREE.InstancedMesh(new THREE.ShapeGeometry(archShape(w, h), 8), lit, list.length);
    const outer = archShape(w * 1.5, h * 1.16);
    const inner = archShape(w, h);
    outer.holes.push(new THREE.Path(inner.getPoints(8).reverse()));
    const frameGeometry = new THREE.ExtrudeGeometry(outer, { depth: 0.035, bevelEnabled: false, curveSegments: 8 });
    const frame = new THREE.InstancedMesh(frameGeometry, jamb, list.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const one = new THREE.Vector3(1, 1, 1);
    list.forEach((o, i) => {
      q.setFromAxisAngle(up, o.ry);
      const out = new THREE.Vector3(Math.sin(o.ry), 0, Math.cos(o.ry));
      m.compose(new THREE.Vector3(o.x, o.y, o.z).addScaledVector(out, 0.012), q, one);
      glass.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(o.x, o.y - h * 0.02, o.z), q, one);
      frame.setMatrixAt(i, m);
    });
    frame.castShadow = true;
    parent.add(glass, frame);
  };
  const row = (n: number, width: number, y: number, z: number): Opening[] =>
    Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) / n - 0.5) * width, y, z, ry: 0 }));
  /** The same openings mirrored on the opposite wall. */
  const bothSides = (list: Opening[]): Opening[] => [...list, ...list.map((o) => ({ x: -o.x, y: o.y, z: -o.z, ry: Math.PI }))];
  const ends = (list: Opening[]): Opening[] => bothSides(list).map((o) => ({ x: o.z, y: o.y, z: -o.x, ry: o.ry + Math.PI / 2 }));

  // --- Plinth and aisles -----------------------------------------------------
  const base = course(0, [0, -0.6, 0]);
  for (let i = 0; i < 3; i++) add(base, block(7.9 - i * 0.24, 0.08, 6.7 - i * 0.24), stone, 0, 0.04 + i * 0.08, 0);
  const aisles = course(0.04, [0, -1.6, 0]);
  add(aisles, block(6.4, 1.15, 5.1), plaster, 0, 0.8, 0);
  add(aisles, block(6.56, 0.08, 5.26), stone, 0, 1.4, 0);
  windows(aisles, 0.2, 0.44, bothSides(row(13, 5.9, 0.72, 2.552)));
  windows(aisles, 0.2, 0.44, ends(row(9, 4.6, 0.72, 3.202)));
  for (const s of [-1, 1]) add(aisles, block(6.4, 0.12, 0.9), lead, 0, 1.49, s * 2.05);

  const gallery = course(0.1, [0, 2.0, 0]);
  add(gallery, block(5.1, 0.92, 3.9), plaster, 0, 1.92, 0);
  add(gallery, block(5.24, 0.07, 4.04), stone, 0, 2.4, 0);
  windows(gallery, 0.16, 0.36, bothSides(row(11, 4.5, 1.74, 1.952)));
  windows(gallery, 0.16, 0.36, ends(row(7, 3.2, 1.74, 2.552)));

  // --- Crossing: the square that carries the dome ----------------------------
  const crossing = course(0.18, [0, 3.2, 0]);
  add(crossing, block(3.5, 1.5, 3.5), plaster, 0, 3.1, 0);
  add(crossing, block(3.64, 0.09, 3.64), stone, 0, 3.88, 0);
  for (const s of [-1, 1]) {
    // The great tympanum arches of the north and south walls
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.1, 10, 48, Math.PI), stone);
    rim.position.set(0, 2.44, s * 1.77);
    rim.castShadow = true;
    crossing.add(rim);
  }
  windows(crossing, 0.15, 0.36, bothSides([...row(7, 2.2, 2.5, 1.752), ...row(5, 1.56, 3.02, 1.752)]));

  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const buttress = course(0.26 + (x + 1) * 0.02 + (z + 1) * 0.01, [x * 1.2, 0.4, z * 2.6]);
      add(buttress, block(0.62, 2.85, 0.95), plaster, x * 1.42, 2.62, z * 2.05);
      add(buttress, block(0.7, 0.07, 1.03), stone, x * 1.42, 4.06, z * 2.05);
      const roof = new THREE.CylinderGeometry(0.001, 0.5, 0.26, 4);
      roof.rotateY(Math.PI / 4);
      add(buttress, roof, lead, x * 1.42, 4.22, z * 2.05).scale.set(0.98, 1, 1.44);
    }

  // --- Half-domes, east and west --------------------------------------------
  for (const s of [-1, 1]) {
    const half = course(0.36 + (s + 1) * 0.03, [s * 3.1, 0.7, 0]);
    const start = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    const drum = new THREE.CylinderGeometry(1.6, 1.6, 0.5, 48, 1, true, s > 0 ? 0 : Math.PI, Math.PI);
    add(half, drum, plaster, s * 1.72, 2.66, 0);
    windows(
      half,
      0.13,
      0.3,
      Array.from({ length: 9 }, (_, i) => {
        const a = ((i + 0.5) / 9) * Math.PI + (s > 0 ? 0 : Math.PI);
        return { x: s * 1.72 + Math.sin(a) * 1.602, y: 2.5, z: Math.cos(a) * 1.602, ry: a };
      }),
    );
    cap(half, 1.66, 1.12, 34, Math.PI, 2.9, s * 1.72, 0, start);
    for (const z of [-1, 1]) {
      const exedra = course(0.44, [s * 3.4, -0.2, z * 1.7]);
      add(exedra, new THREE.CylinderGeometry(0.78, 0.78, 0.55, 32), plaster, s * 2.42, 2.05, z * 1.28);
      cap(exedra, 0.82, 0.52, 22, TAU, 2.3, s * 2.42, z * 1.28, 0);
      add(exedra, new THREE.SphereGeometry(0.05, 14, 10), gilt, s * 2.42, 2.85, z * 1.28);
    }
  }

  // --- Drum: forty windows, "suspended from heaven" --------------------------
  const drum = course(0.52, [0, 3.1, 0], 0.7);
  const DRUM_R = 1.6;
  add(drum, new THREE.CylinderGeometry(DRUM_R, DRUM_R + 0.05, 0.56, 80), plaster, 0, 4.2, 0);
  add(drum, new THREE.CylinderGeometry(DRUM_R + 0.13, DRUM_R + 0.1, 0.07, 80), stone, 0, 4.5, 0);
  const forty = Array.from({ length: 40 }, (_, i) => (i / 40) * TAU);
  windows(drum, 0.13, 0.36, forty.map((a) => ({ x: Math.sin(a) * (DRUM_R + 0.035), y: 4.02, z: Math.cos(a) * (DRUM_R + 0.035), ry: a })));
  const fins = new THREE.InstancedMesh(block(0.06, 0.5, 0.17), plaster, 40);
  const fm = new THREE.Matrix4();
  forty.forEach((a, i) => {
    const b = a + TAU / 80;
    fins.setMatrixAt(i, fm.makeRotationY(b).setPosition(Math.sin(b) * (DRUM_R + 0.08), 4.2, Math.cos(b) * (DRUM_R + 0.08)));
  });
  fins.castShadow = true;
  drum.add(fins);

  const dome = course(0.62, [0, 4.4, 0], -1.4);
  cap(dome, 1.66, 1.24, 40, TAU, 4.53, 0, 0, 0);
  add(dome, new THREE.CylinderGeometry(0.1, 0.17, 0.1, 24), gilt, 0, 5.79, 0);
  for (const [y, r] of [[5.9, 0.1], [6.06, 0.07], [6.17, 0.045]]) add(dome, new THREE.SphereGeometry(r, 20, 14), gilt, 0, y, 0);
  add(dome, new THREE.CylinderGeometry(0.012, 0.018, 0.36, 8), gilt, 0, 6.32, 0);

  // --- Minarets --------------------------------------------------------------
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const minaret = course(0.7 + (x + 1) * 0.03 + (z + 1) * 0.015, [0, -6.4, 0]);
      const mx = x * 3.72;
      const mz = z * 3.02;
      add(minaret, block(0.56, 1.3, 0.56), stone, mx, 0.8, mz);
      add(minaret, new THREE.CylinderGeometry(0.17, 0.25, 0.3, 16), stone, mx, 1.6, mz);
      add(minaret, new THREE.CylinderGeometry(0.145, 0.17, 2.9, 16), stone, mx, 3.2, mz);
      add(minaret, new THREE.CylinderGeometry(0.27, 0.16, 0.2, 20), stone, mx, 4.72, mz);
      add(minaret, new THREE.TorusGeometry(0.26, 0.018, 8, 32).rotateX(Math.PI / 2), gilt, mx, 4.9, mz);
      add(minaret, new THREE.CylinderGeometry(0.12, 0.13, 0.72, 16), stone, mx, 5.16, mz);
      add(minaret, new THREE.CylinderGeometry(0.002, 0.18, 0.92, 20), lead, mx, 5.98, mz);
      add(minaret, new THREE.SphereGeometry(0.035, 12, 8), gilt, mx, 6.47, mz);
    }

  // --- The geometer's lines --------------------------------------------------
  const ink = new THREE.LineBasicMaterial({ color: "#F0C468", transparent: true, opacity: 0.6 });
  const lines: THREE.Line[] = [];
  const line = (points: THREE.Vector3[]) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), ink);
    lines.push(l);
    city.add(l);
  };
  const circle = (r: number, y: number, vertical = 0) =>
    Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * TAU;
      return vertical
        ? new THREE.Vector3(vertical === 1 ? Math.cos(a) * r : 0, y + Math.sin(a) * r, vertical === 1 ? 0 : Math.cos(a) * r)
        : new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
  line(circle(4.95, 0.02));
  line(circle(2.55, 4.5));
  line(circle(3.1, 3.4, 1));
  line(circle(3.1, 3.4, 2));
  line([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 7.5, 0)]);
  for (const s of [-1, 1]) {
    line([new THREE.Vector3(s * 4.95, 0.02, 0), new THREE.Vector3(0, 7.0, 0)]);
    line([new THREE.Vector3(0, 0.02, s * 4.95), new THREE.Vector3(0, 7.0, 0)]);
  }

  // --- Ground, glow, light ---------------------------------------------------
  const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: "#1C0303", opacity: 0.62 }));
  ground.receiveShadow = true;
  scene.add(ground);
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: radialTexture("rgba(255,120,70,0.55)", "rgba(200,40,30,0)", 0.3), transparent: true, depthWrite: false }),
  );
  aura.scale.set(17, 13, 1);
  aura.renderOrder = -1;
  scene.add(aura);
  const sun = new THREE.SpotLight("#FFE0B4", 900, 0, 0.52, 0.8, 2);
  sun.position.set(-8.5, 9.5, 8);
  sun.target.position.set(0, 2.6, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 26;
  sun.shadow.normalBias = 0.03;
  sun.shadow.bias = -0.0003;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight("#FF5B3A", 2.6);
  back.position.set(6, 3.5, -7);
  scene.add(back);
  const birds = flock();
  scene.add(birds.root);

  let distance = 21;
  stage.onResize((w, h) => {
    camera.aspect = w / h;
    distance = Math.max(19.6, 22.5 / Math.min(1.25, camera.aspect));
    camera.updateProjectionMatrix();
  });

  const turntable = createTurntable(host, { idle: 0.07 });
  let built = reduced ? 1 : 0;
  const dispose = () => {
    turntable.dispose();
    disposeTree(scene);
    environment.dispose();
    stage.dispose();
  };
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  await gpuIdle(renderer, signal);
  if (signal.aborted) {
    dispose();
    return null;
  }

  stage.start(({ dt, time, pointer }) => {
    built = reduced ? 1 : damp(built, getProgress(), 4, dt);
    for (const c of courses) {
      const t = THREE.MathUtils.clamp((built - c.at * 0.72) / 0.36, 0, 1);
      const rest = (1 - t) * (1 - t);
      c.node.position.copy(c.away).multiplyScalar(rest);
      c.node.rotation.y = c.spin * rest;
    }
    lines.forEach((l, i) => {
      const count = l.geometry.attributes.position.count;
      const t = THREE.MathUtils.clamp(built * 2.2 - i * 0.08, 0, 1);
      l.geometry.setDrawRange(0, Math.max(2, Math.ceil(count * t)));
      l.visible = t > 0;
    });
    ink.opacity = 0.28 + (1 - built) * 0.5;
    city.rotation.y = 0.62 + turntable.update(dt, reduced) + (1 - built) * -1.1;
    const lift = 0.27 + (1 - built) * 0.22 + pointer.y * 0.04;
    camera.position.set(pointer.x * 0.5, 3 + Math.sin(lift) * distance, Math.cos(lift) * distance);
    camera.lookAt(0, 2.72, 0);
    aura.position.set(0, 3.6, -6);
    birds.update(time);
    renderer.render(scene, camera);
  });
  return { dispose };
}

function masonry(body: string, joint: string) {
  const texture = canvasTexture(512, 512, (ctx, w, h) => {
    const rnd = seeded(8);
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 24; r++) {
      const y = (r / 24) * h;
      for (let c = 0; c < 13; c++) {
        ctx.fillStyle = rnd() > 0.5 ? `rgba(255,240,214,${rnd() * 0.16})` : `rgba(60,16,8,${rnd() * 0.2})`;
        ctx.fillRect(((c + (r % 2) * 0.5) / 12) * w, y, w / 12 - 2, h / 24 - 2);
      }
      ctx.fillStyle = joint;
      ctx.globalAlpha = 0.6;
      ctx.fillRect(0, y - 1, w, 2);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 40; i++) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(58,18,10,0.16)");
      g.addColorStop(1, "rgba(58,18,10,0)");
      ctx.fillStyle = g;
      ctx.fillRect(rnd() * w, 0, 3 + rnd() * 14, h * rnd());
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** Gulls over the Bosphorus: two hinged triangles each. */
function flock() {
  const root = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: "#FAF0DE", side: THREE.DoubleSide });
  const wing = new THREE.BufferGeometry();
  wing.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.05, 0, 0, -0.05, 0.26, 0, -0.05], 3));
  const rnd = seeded(4);
  const birds = Array.from({ length: 9 }, () => {
    const bird = new THREE.Group();
    const left = new THREE.Mesh(wing, material);
    const right = new THREE.Mesh(wing, material);
    right.scale.x = -1;
    bird.add(left, right);
    root.add(bird);
    return { bird, left, right, r: 3.4 + rnd() * 2.6, y: 5.4 + rnd() * 1.5, phase: rnd() * TAU, speed: 0.11 + rnd() * 0.08 };
  });
  return {
    root,
    update(time: number) {
      for (const b of birds) {
        const a = b.phase + time * b.speed;
        b.bird.position.set(Math.cos(a) * b.r, b.y + Math.sin(time * 0.5 + b.phase) * 0.25, Math.sin(a) * b.r * 0.7);
        b.bird.rotation.y = -a;
        const flap = Math.sin(time * 7 + b.phase * 5) * 0.5 + 0.15;
        b.left.rotation.z = flap;
        b.right.rotation.z = -flap;
      }
    },
  };
}
