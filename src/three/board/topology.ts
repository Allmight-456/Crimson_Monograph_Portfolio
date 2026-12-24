import * as THREE from "three";
import { MATCHDAY_433_SLOTS, type FormationTopology, type ServiceBlock } from "@/content/facts";
import { brass, canvasTexture, radialTexture, seeded, studioEnvironment } from "../kit";
import { createTurntable } from "../orbit";
import { createStage, damp, disposeTree, gpuIdle } from "../stage";
import { bend, blockMaker, place } from "./blocks";

const W = 7.7;
const D = 3.7;
const NODES = 7;
const MAX_EDGES = 10;
/** The service each formation turns on stands a little larger. */
const LEAD = 3;

export type BoardState = { formation: FormationTopology; matchday: boolean; selected: number };
export type BoardLabel = { x: number; y: number };
export type TopologyBoard = { set: (state: BoardState) => void; dispose: () => void };

export async function mountTopologyBoard(
  host: HTMLElement,
  initial: BoardState,
  onLabels: (labels: BoardLabel[]) => void,
  onSelect: (index: number) => void,
  signal: AbortSignal,
): Promise<TopologyBoard | null> {
  const stage = createStage(host, { shadows: true });
  const { renderer, canvas, reduced, lite } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 40);
  const environment = studioEnvironment(renderer, "#140C0A", [
    { color: "#FFE6C4", intensity: 9, position: [-6, 7, 3], size: [5, 3] },
    { color: "#FF6A4A", intensity: 3, position: [7, 3, -5], size: [4, 5] },
    { color: "#FFFFFF", intensity: 4, position: [2, 9, 5], size: [6, 1.2] },
  ]);
  scene.environment = environment;
  scene.environmentIntensity = 0.6;

  const table = new THREE.Group();
  scene.add(table);

  // --- Slab -----------------------------------------------------------------
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.16, D), [
    ...Array(2).fill(new THREE.MeshStandardMaterial({ color: "#1B1412", roughness: 0.35 })),
    new THREE.MeshPhysicalMaterial({ map: pitch(), roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.12 }),
    ...Array(3).fill(new THREE.MeshStandardMaterial({ color: "#1B1412", roughness: 0.35 })),
  ]);
  slab.position.y = -0.08;
  slab.receiveShadow = true;
  table.add(slab);
  const gilt = brass(0.3, "#CDA04C");
  for (const [w, d, x, z] of [
    [W + 0.16, 0.08, 0, D / 2 + 0.04],
    [W + 0.16, 0.08, 0, -D / 2 - 0.04],
    [0.08, D, W / 2 + 0.04, 0],
    [0.08, D, -W / 2 - 0.04, 0],
  ]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, d), gilt);
    rail.position.set(x, -0.08, z);
    table.add(rail);
  }

  // --- Light ----------------------------------------------------------------
  const key = new THREE.SpotLight("#FFE7C8", 215, 0, 0.6, 0.7, 2);
  key.position.set(-3.6, 6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 14;
  key.shadow.normalBias = 0.02;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.PointLight("#FF7A55", 9, 0, 2);
  rim.position.set(6.2, 1.5, -4.6); // low enough that its reflection misses the slab
  scene.add(rim);

  // --- Services -------------------------------------------------------------
  const make = blockMaker(gilt);
  const underglow = new THREE.MeshBasicMaterial({
    map: radialTexture("rgba(255,170,90,0.55)", "rgba(200,60,30,0)", 0.3),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const puddle = new THREE.PlaneGeometry(1.35, 1.35).rotateX(-Math.PI / 2);
  const pieces = Array.from({ length: NODES }, (_, i) => {
    const node = initial.formation.nodes[i];
    const block: ServiceBlock = node?.block ?? "rack";
    const service = make(i, node?.color ?? "#C8281E", block, i === LEAD);
    const { root, lacquer } = service;
    const light = new THREE.Mesh(puddle, underglow);
    light.position.y = 0.003;
    table.add(light);
    const reach = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.9, 10), new THREE.MeshBasicMaterial({ visible: false }));
    reach.position.y = 0.45;
    reach.userData.index = i;
    root.add(reach);
    table.add(root);
    return { service, light, block, next: block, size: root.scale.x, root, lacquer, reach, from: new THREE.Vector3(), to: new THREE.Vector3(), now: new THREE.Vector3(), color: new THREE.Color(), t: 1, lift: 0, folding: false };
  });

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.503, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#FFD98A", transparent: true, opacity: 0.95 }),
  );
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: radialTexture("rgba(255,196,110,0.5)", "rgba(255,140,60,0)", 0.25),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.y = 0.006;
  pool.position.y = 0.004;
  table.add(halo, pool);

  // --- Links ----------------------------------------------------------------
  const pulseMap = radialTexture("rgba(255,240,210,1)", "rgba(255,150,60,0)", 0.22);
  const links = Array.from({ length: MAX_EDGES }, () => {
    const material = new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.3, emissive: "#000000" });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.castShadow = true;
    table.add(mesh);
    const pulses = [0, 0.5].map((phase) => {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: pulseMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      sprite.scale.setScalar(0.24);
      sprite.userData.phase = phase;
      table.add(sprite);
      return sprite;
    });
    return { mesh, material, pulses, curve: new THREE.QuadraticBezierCurve3() };
  });

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 24), new THREE.MeshPhysicalMaterial({ map: football(), roughness: 0.35, clearcoat: 0.5 }));
  ball.castShadow = true;
  ball.visible = false;
  table.add(ball);
  const pass = { edge: 0, t: 0, from: 0, to: 2 };

  // --- State ----------------------------------------------------------------
  let state = initial;
  let dirty = true;
  const target = (s: BoardState, i: number) => {
    const slot = s.matchday ? MATCHDAY_433_SLOTS[i] : s.formation.nodes[i];
    return place(slot?.x ?? 350, slot?.y ?? 120);
  };
  const apply = (next: BoardState, instant: boolean) => {
    const moved = instant || next.formation !== state.formation || next.matchday !== state.matchday;
    state = next;
    pieces.forEach((p, i) => {
      p.color.set(next.formation.nodes[i]?.color ?? "#C8281E");
      p.next = next.formation.nodes[i]?.block ?? p.next;
      if (!moved) return;
      p.from.copy(p.now);
      p.to.copy(target(next, i));
      p.t = instant || reduced ? 1 : -i * 0.05;
      if (p.t === 1) p.now.copy(p.to);
    });
    dirty = true;
  };
  apply(initial, true);
  pieces.forEach((p) => p.lacquer.color.copy(p.color));

  const rebuildLinks = () => {
    links.forEach((link, i) => {
      const edge = state.formation.edges[i];
      link.mesh.visible = Boolean(edge);
      link.pulses.forEach((s) => (s.visible = Boolean(edge)));
      if (!edge) return;
      bend(link.curve, pieces[edge[0]].now, pieces[edge[1]].now, Boolean(edge[2]));
      link.mesh.geometry.dispose();
      link.mesh.geometry = new THREE.TubeGeometry(link.curve, 26, edge[2] ? 0.011 : 0.017, 7);
    });
  };

  // --- Interaction ----------------------------------------------------------
  const turntable = createTurntable(host, { limit: 0.8 });
  const ray = new THREE.Raycaster();
  const cursor = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    cursor.set(((e.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(cursor, camera);
    const hit = ray.intersectObjects(pieces.map((p) => p.reach))[0];
    if (hit) onSelect(hit.object.userData.index as number);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !turntable.dragging) pick(e);
  };
  const onUp = (e: PointerEvent) => {
    if (!turntable.dragged) pick(e);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);

  let distance = 9.4;
  let portrait = false;
  stage.onResize((w, h) => {
    camera.aspect = w / h;
    // Keep the whole slab in frame at any width
    portrait = camera.aspect < 1;
    distance = portrait ? Math.max(13.4, 9.3 / camera.aspect) : Math.max(8.3, 13.8 / camera.aspect);
    camera.updateProjectionMatrix();
  });

  const labels: BoardLabel[] = Array.from({ length: NODES }, () => ({ x: 0, y: 0 }));
  const at = new THREE.Vector3();
  let entrance = reduced ? 1 : 0;
  let pitchTilt = 0;

  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  await gpuIdle(renderer, signal);
  const dispose = () => {
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    turntable.dispose();
    disposeTree(scene);
    environment.dispose();
    stage.dispose();
  };
  if (signal.aborted) {
    dispose();
    return null;
  }

  stage.start(({ dt, time, width, height, pointer }) => {
    const rect = host.getBoundingClientRect();
    const seen = rect.top < window.innerHeight * 0.72;
    if (seen) entrance = damp(entrance, 1, 2.2, dt);
    const yaw = turntable.update(dt, reduced);
    // Phones see the pitch end-on, the way a pitch map is drawn upright.
    table.rotation.y = yaw + pointer.x * 0.05 + (1 - entrance) * -0.9 - (portrait ? Math.PI / 2 : 0);
    table.position.y = (1 - entrance) * -0.8;
    pitchTilt = damp(pitchTilt, state.matchday ? 1 : 0, 3, dt);
    const back = distance * (1 + (portrait ? 0.1 : 0.42) * Math.abs(Math.sin(yaw)));
    const elevation = (portrait ? 0.92 : 0.62) + pitchTilt * (portrait ? 0.1 : 0.24) + pointer.y * 0.035 - (1 - entrance) * 0.3;
    camera.position.set(0, Math.sin(elevation) * back, Math.cos(elevation) * back);
    camera.lookAt(0, portrait ? 0.1 : 0.02, 0);

    let moving = dirty;
    pieces.forEach((p, i) => {
      if (p.t < 1) {
        p.t = Math.min(1, p.t + dt * 1.7);
        const t = THREE.MathUtils.smootherstep(Math.max(0, p.t), 0, 1);
        p.now.lerpVectors(p.from, p.to, t);
        p.now.y = Math.sin(t * Math.PI) * 0.55;
        // Fold away at the top of the arc and open as the next service
        const change = p.next !== p.block || p.folding;
        if (change) {
          p.folding = p.t < 1;
          p.root.scale.setScalar(p.size * Math.max(0.02, Math.abs(Math.cos(t * Math.PI))));
        }
        moving = true;
      }
      if (p.next !== p.block && (p.t >= 1 || p.t > 0.5)) {
        p.block = p.next;
        p.service.shape(p.block);
        if (p.t >= 1) p.root.scale.setScalar(p.size);
      }
      const selected = i === state.selected;
      p.lift = damp(p.lift, selected ? 1 : 0, 8, dt);
      p.root.position.copy(p.now);
      p.root.position.y += p.lift * (0.07 + (reduced ? 0 : Math.sin(time * 2.2) * 0.02));
      // They face the reader however the board is turned upright
      p.root.rotation.y = (portrait ? Math.PI / 2 : 0) + (reduced ? 0 : Math.sin(time * 0.9) * p.lift * 0.4);
      p.light.position.x = p.now.x;
      p.light.position.z = p.now.z;
      p.service.update(reduced ? 0 : time, p.lift);
      p.lacquer.color.lerp(p.color, 1 - Math.exp(-6 * dt));
      p.lacquer.emissive.copy(p.color).multiplyScalar(p.lift * 0.14);
      at.copy(p.now).setY(0);
      table.localToWorld(at);
      at.z += 0.36;
      at.project(camera);
      labels[i].x = (at.x * 0.5 + 0.5) * width;
      labels[i].y = (0.5 - at.y * 0.5) * height;
    });
    if (moving) rebuildLinks();
    dirty = false;

    const chosen = pieces[state.selected];
    if (chosen) {
      halo.position.x = pool.position.x = damp(halo.position.x, chosen.now.x, 12, dt);
      halo.position.z = pool.position.z = damp(halo.position.z, chosen.now.z, 12, dt);
      halo.scale.setScalar(state.selected === LEAD ? 1.2 : 1);
    }

    links.forEach((link, i) => {
      const edge = state.formation.edges[i];
      if (!edge) return;
      const live = edge[0] === state.selected || edge[1] === state.selected;
      link.material.color.set(live ? "#F0C468" : edge[2] ? "#C8281E" : "#7D6A5C");
      link.material.emissive.set(live ? "#8A5A16" : edge[2] ? "#4A0B08" : "#000000");
      link.pulses.forEach((s) => {
        const t = (time * 0.32 + (s.userData.phase as number) + i * 0.13) % 1;
        link.curve.getPoint(t, s.position);
        s.material.opacity = (live ? 1 : 0.35) * Math.sin(t * Math.PI);
        s.scale.setScalar(live ? 0.3 : 0.17);
      });
    });

    ball.visible = state.matchday;
    if (state.matchday) {
      // The ball follows real links, so the passing lanes are the architecture.
      pass.t += reduced ? 0 : dt * 0.95;
      if (pass.t >= 1.12) {
        const out = state.formation.edges.filter((e) => e[0] === pass.to || e[1] === pass.to);
        const next = out[Math.floor(time * 7.3) % Math.max(1, out.length)];
        pass.from = pass.to;
        if (next) pass.to = next[0] === pass.from ? next[1] : next[0];
        pass.t = 0;
      }
      const a = pieces[pass.from].now;
      const b = pieces[pass.to].now;
      const t = Math.min(1, pass.t);
      ball.position.lerpVectors(a, b, 0.12 + t * 0.76);
      ball.position.y = 0.13 + Math.sin(t * Math.PI) * 0.5;
      ball.position.z += 0.24;
      ball.rotation.x += dt * 7;
      ball.rotation.z += dt * 3;
    }
    renderer.render(scene, camera);
    onLabels(labels);
  });

  return { set: (next) => apply(next, false), dispose };
}

/** Black marble with the pitch inlaid in brass. */
function pitch() {
  return canvasTexture(2048, 984, (ctx, w, h) => {
    const rnd = seeded(31);
    ctx.fillStyle = "#1A1311";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "rgba(124,29,26,0.16)" : "rgba(0,0,0,0.16)";
      ctx.fillRect((i / 9) * w, 0, w / 9, h);
    }
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      let x = rnd() * w;
      let y = rnd() * h;
      ctx.moveTo(x, y);
      for (let k = 0; k < 14; k++) {
        x += (rnd() - 0.35) * 110;
        y += (rnd() - 0.5) * 70;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(226,196,160,${0.03 + rnd() * 0.1})`;
      ctx.lineWidth = 0.6 + rnd() * 2;
      ctx.stroke();
    }
    ctx.strokeStyle = "#D4AF5A";
    ctx.fillStyle = "#D4AF5A";
    ctx.lineWidth = 5;
    const m = 58;
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.beginPath();
    ctx.moveTo(w / 2, m);
    ctx.lineTo(w / 2, h - m);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 152, 0, 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 9, 0, 7);
    ctx.fill();
    for (const s of [0, 1]) {
      const x = s ? w - m : m;
      const dir = s ? -1 : 1;
      ctx.strokeRect(x, h / 2 - 260, dir * 270, 520);
      ctx.strokeRect(x, h / 2 - 118, dir * 96, 236);
      ctx.beginPath();
      ctx.arc(x + dir * 190, h / 2, 7, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + dir * 190, h / 2, 146, s ? Math.PI - 0.99 : -0.99, s ? Math.PI + 0.99 : 0.99);
      ctx.stroke();
      for (const y of [m, h - m]) {
        ctx.beginPath();
        const start = s ? (y === m ? Math.PI / 2 : Math.PI) : y === m ? 0 : -Math.PI / 2;
        ctx.arc(x, y, 26, start, start + Math.PI / 2);
        ctx.stroke();
      }
    }
  });
}

/** Classic black-and-white panels: a patch around each vertex of an icosahedron. */
function football() {
  const p = (1 + Math.sqrt(5)) / 2;
  const vertices: THREE.Vector3[] = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) {
    vertices.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
  }
  vertices.forEach((v) => v.normalize());
  return canvasTexture(256, 128, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const v = new THREE.Vector3();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        v.setFromSphericalCoords(1, ((y + 0.5) / h) * Math.PI, (x / w) * Math.PI * 2);
        const near = vertices.map((c) => c.dot(v)).sort((a, b) => b - a);
        const seam = near[0] - near[1] < 0.02 && near[0] < 0.94;
        const tone = near[0] > 0.945 ? 22 : seam ? 150 : 240;
        img.data.set([tone, tone * 0.97, tone * 0.92, 255], (y * w + x) * 4);
      }
    ctx.putImageData(img, 0, 0);
  });
}
