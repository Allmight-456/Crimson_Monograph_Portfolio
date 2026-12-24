import * as THREE from "three";
import { loadCoverFonts } from "../books/covers";
import { loadModel, loadTexture, marbleMaterial, paintedMarbleMaterial, radialTexture, seeded, studioEnvironment } from "../kit";
import { createStage, damp, disposeTree, gpuIdle, smooth } from "../stage";
import { floorFormation, FORMATION_Z } from "./formation";
import { buildGallery, FLOOR_Y, hallLights, marbleFloor, redBackdrop, type Gallery } from "./gallery";
import { lectureBook } from "./lectureBook";
import { networkBall } from "./networkBall";
import { bookStack, chip, laptop, parchmentRoll, quillAndInk, velvetDrape } from "./props";

/** Camera placed on a cylinder around the target, so moves between shots become orbits. */
type Shot = {
  at: number;
  angle: number;
  radius: number;
  height: number;
  target: [number, number, number];
  fov: number;
};

const SHOTS: Shot[] = [
  { at: 0, angle: 0, radius: 5.9, height: 1.0, target: [0, 0.72, 0], fov: 31 },
  { at: 0.05, angle: 0, radius: 5.9, height: 1.0, target: [0, 0.72, 0], fov: 31 },
  { at: 0.23, angle: -0.36, radius: 3.0, height: 1.2, target: [0.62, 1.12, 0], fov: 33 },
  { at: 0.3, angle: -0.26, radius: 3.05, height: 1.2, target: [0.62, 1.12, 0], fov: 33 },
  { at: 0.46, angle: 0.22, radius: 11.4, height: 1.5, target: [0, 1.0, 0], fov: 37 },
  { at: 0.52, angle: 0.12, radius: 12, height: 1.5, target: [0, 1.05, 0], fov: 37 },
  { at: 0.66, angle: 0, radius: 18.6, height: 1.7, target: [0, 1.3, 0], fov: 43 },
  { at: 0.72, angle: 0, radius: 19, height: 1.8, target: [0, 1.3, 0], fov: 43 },
  { at: 0.92, angle: 0, radius: 19.4, height: 4.9, target: [0, FLOOR_Y + 0.2, FORMATION_Z], fov: 34 },
  { at: 1, angle: 0, radius: 19.2, height: 5.2, target: [0, FLOOR_Y + 0.2, FORMATION_Z], fov: 34 },
];
/** The stretch of the film in which Chapter II's services rise from the floor. */
const RISE = [0.72, 0.95] as const;

/** The sculpture is one unit tall. */
const BUST_HEIGHT = 1.5;
const SOCLE_HEIGHT = 0.36;

export const ANCHORS = {
  network: [-1.78, 1.42, 0.3],
  bust: [0.1, 1.68, 0.26],
  book: [1.5, 0.72, 0.05],
} as const satisfies Record<string, readonly [number, number, number]>;
export type AnchorId = keyof typeof ANCHORS;

export type FilmFrame = {
  progress: number;
  anchors: Record<AnchorId, { x: number; y: number }>;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  time: number;
};

export type Film = { dispose: () => void };

export async function mountFilm(
  host: HTMLElement,
  getProgress: () => number,
  onFrame: (frame: FilmFrame) => void,
  onReady: () => void,
  signal: AbortSignal,
): Promise<Film | null> {
  const stage = createStage(host, { shadows: true });
  const { renderer, lite } = stage;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0E0908");
  const camera = new THREE.PerspectiveCamera(31, 1, 0.05, 60);
  camera.layers.enable(1);

  const environment = studioEnvironment(renderer, "#20100C", [
    { color: "#FFE2BC", intensity: 9, position: [-7, 6, 5], size: [5, 5] },
    { color: "#FF7A5A", intensity: 1.1, position: [0, 2, -9], size: [12, 7] },
    { color: "#FFD9A6", intensity: 3.5, position: [8, 3, 3], size: [2.4, 6] },
    { color: "#FFF6E8", intensity: 2.5, position: [0, 9, 2], size: [6, 2] },
  ]);
  scene.environment = environment;
  scene.environmentIntensity = 0.3;

  const release = () => {
    disposeTree(scene);
    environment.dispose();
    stage.dispose();
  };

  // Fetched while the desk is being built
  const assets = Promise.all([loadCoverFonts(), loadModel("/models/ishan.glb"), new THREE.TextureLoader().loadAsync("/models/ishan-paint.webp")]);

  // --- Desk -----------------------------------------------------------------
  const woodMap = loadTexture("/tex/wood-color.webp", { srgb: true, repeat: [3, 1] });
  const deskWood = new THREE.MeshStandardMaterial({ map: woodMap, color: "#A06C4A", roughness: 0.48 });
  const roughWood = new THREE.MeshStandardMaterial({ map: woodMap, color: "#7A5236", roughness: 0.8 });
  const still = new THREE.Group();
  scene.add(still);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), deskWood);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    still.add(m);
  };
  box(6.4, 0.1, 2.3, 0, -0.05, 0.15);
  box(6.1, 0.2, 2.05, 0, -0.2, 0.15);
  for (const x of [-2.85, 2.85]) for (const z of [-0.75, 1.05]) box(0.2, 1.0, 0.2, x, FLOOR_Y + 0.5, z);
  box(5.7, 0.09, 0.09, 0, FLOOR_Y + 0.22, 0.15);

  const leather = loadTexture("/tex/leather-normal.webp", { repeat: [1.5, 2] });
  const tower = bookStack(leather, [
    ["#5A1A14", 0.86, 1.24, 0.21, 0.06],
    ["#C9A574", 0.8, 1.14, 0.17, -0.1],
    ["#96191D", 0.72, 1.02, 0.15, 0.14],
  ]);
  tower.root.position.set(-1.82, 0, 0.02);
  still.add(tower.root);
  const network = networkBall();
  network.root.position.set(-1.8, tower.height, 0.02);
  still.add(network.root);

  const second = bookStack(leather, [
    ["#6B241A", 0.78, 1.08, 0.18, -0.12],
    ["#3A2016", 0.72, 1.0, 0.14, 0.1],
  ]);
  second.root.position.set(2.74, 0, 0.2);
  still.add(second.root);

  const [fonts, sculpture, faceMap] = await assets;
  if (signal.aborted) {
    release();
    return null;
  }
  const machine = laptop(getComputedStyle(document.body).fontFamily);
  machine.position.set(-0.42, 0.014, 0.72);
  machine.rotation.y = 0.2;
  still.add(machine);
  const book = lectureBook(fonts);
  book.root.position.set(1.48, 0.56, -0.16);
  book.root.rotation.set(-0.24, -0.26, 0);
  still.add(book.root);
  const ink = quillAndInk();
  ink.position.set(-1.12, 0, 0.62);
  still.add(ink);
  const roll = parchmentRoll();
  roll.position.set(1.72, 0.09, 0.86);
  roll.rotation.y = 1.18;
  still.add(roll);
  const drape = velvetDrape(1.9, 1.15, 0.92);
  drape.position.set(-0.25, 0, 1.31);
  still.add(drape);

  const backdrop = redBackdrop(roughWood);
  backdrop.position.set(0, 1.75, -1.85);
  scene.add(backdrop);
  scene.add(marbleFloor(lite));

  // --- Light ----------------------------------------------------------------
  const key = new THREE.SpotLight("#FFF1E0", 130, 0, 0.5, 0.8, 2);
  key.position.set(-4.9, 4.1, 2.9);
  key.target.position.set(0.1, 0.6, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 13;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight("#FF8A62", 40, 0, 0.7, 0.9, 2);
  rim.position.set(2.7, 3.0, -2.3); // behind his ear, so it edges the head and stays off the nose
  rim.target.position.set(0, 1, 0);
  // Without a shadow it shines through his head onto the nose
  rim.castShadow = true;
  rim.shadow.mapSize.setScalar(lite ? 512 : 1024);
  rim.shadow.camera.near = 0.8;
  rim.shadow.camera.far = 8;
  rim.shadow.bias = -0.0006;
  rim.shadow.normalBias = 0.02;
  rim.shadow.radius = 4;
  scene.add(rim, rim.target);
  const screenGlow = new THREE.PointLight("#FFE6C0", 1.5, 4, 1.8);
  screenGlow.position.set(-0.3, 0.55, 0.62);
  scene.add(screenGlow);

  const fill = new THREE.PointLight("#FFEFDF", 5.5, 6, 1.6);
  fill.position.set(0.9, 1.5, 3.4);
  scene.add(fill);

  const motes = dust();
  scene.add(motes);

  // --- Scans ----------------------------------------------------------------
  faceMap.colorSpace = THREE.SRGBColorSpace;
  faceMap.anisotropy = 8;
  faceMap.flipY = false;
  sculpture.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      n.updateMatrix();
      n.material = paintedMarbleMaterial(faceMap, n.matrix);
      n.material.side = THREE.DoubleSide; // deep undercuts in the hair may show a sliver of their far side
      n.castShadow = n.receiveShadow = true;
    }
  });
  const bust = new THREE.Group();
  sculpture.scale.setScalar(BUST_HEIGHT);
  sculpture.position.y = SOCLE_HEIGHT - 0.03;
  bust.add(sculpture, socle(marbleMaterial("#7E1D1C")));
  bust.position.set(0.02, 0, -0.16);
  still.add(bust);

  const processor = chip();
  processor.position.set(0.8, 0, 0.88);
  processor.rotation.y = -0.35;
  still.add(processor);
  processor.traverse((n) => {
    n.castShadow = true;
    n.layers.set(1);
  });

  const hall = hallLights(lite);
  scene.add(hall.root);

  const flame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: radialTexture("rgba(255,240,214,0.55)", "rgba(255,190,120,0)", 0.3),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  flame.position.set(-0.36, 0.5, 0.5);
  flame.scale.set(1.7, 1.25, 1);
  scene.add(flame);

  // --- Camera ---------------------------------------------------------------
  let formation: ReturnType<typeof floorFormation> | null = null;
  let reach = 1;
  let widen = 0;
  let portrait = false;
  stage.onResize((w, h) => {
    const aspect = w / h;
    camera.aspect = aspect;
    // Narrow screens step back and widen instead of cropping the bust.
    reach = aspect < 0.8 ? 1.12 : aspect < 1.25 ? 1.1 : 1;
    widen = aspect < 0.8 ? 13 : aspect < 1.25 ? 6 : 0;
    portrait = aspect < 1;
    formation?.turn(portrait);
  });
  const target = new THREE.Vector3();
  const projected = new THREE.Vector3();
  let progress = getProgress();
  let swayX = 0;
  let swayY = 0;

  const aim = (p: number) => {
    let i = 0;
    while (i < SHOTS.length - 2 && p > SHOTS[i + 1].at) i++;
    const a = SHOTS[i];
    const b = SHOTS[i + 1];
    const raw = THREE.MathUtils.clamp((p - a.at) / (b.at - a.at), 0, 1);
    const t = raw * raw * (3 - 2 * raw);
    const mix = (x: number, y: number) => x + (y - x) * t;
    const close = 1 - smooth(0.5, 0.9, p) * 0.75;
    const angle = mix(a.angle, b.angle) + swayX * 0.075 * close;
    const radius = mix(a.radius, b.radius) * (p > 0.6 ? 1 : reach);
    // Upright screens keep him in the middle and open the lens further once the hall appears
    target.set(mix(a.target[0], b.target[0]) * (portrait ? 0.35 : 1), mix(a.target[1], b.target[1]), mix(a.target[2], b.target[2]));
    camera.position.set(
      target.x + Math.sin(angle) * radius,
      mix(a.height, b.height) + swayY * 0.12 * close,
      Math.cos(angle) * radius,
    );
    camera.fov = mix(a.fov, b.fov) + widen * (1 + smooth(0.36, 0.62, p) * 0.9);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  };

  const anchors = Object.fromEntries(Object.keys(ANCHORS).map((k) => [k, { x: 0, y: 0 }])) as FilmFrame["anchors"];

  // Warm up before the curtain lifts. Compiling is not enough: drivers build the
  // real pipeline on first draw, so draw once and wait for the GPU.
  aim(0);
  await renderer.compileAsync(scene, camera);
  if (!signal.aborted) {
    renderer.render(scene, camera);
    await gpuIdle(renderer, signal);
  }
  if (signal.aborted) {
    release();
    return null;
  }

  // The hall arrives after the first shot is live, one material at a time, so it never holds up the page.
  let gallery: Gallery | null = null;
  let rehearsal: (() => void) | null = null;
  let level = 0;
  const openHall = async () => {
    const built = await buildGallery(roughWood, fonts, lite);
    if (signal.aborted) {
      disposeTree(built.root);
      return;
    }
    const pieces = floorFormation();
    pieces.root.visible = true;
    const wings = new THREE.Group();
    wings.add(built.root, pieces.root);
    wings.visible = false;
    scene.add(wings);
    await renderer.compileAsync(wings, camera, scene);
    const kinds = new Map<unknown, THREE.Mesh>();
    wings.traverse((n) => {
      if (n instanceof THREE.Mesh) kinds.set(n.material, n);
    });
    // Each material on its own first, then everything together
    const parts = [...kinds.values(), null];
    const spy = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
    for (const part of parts) {
      if (signal.aborted) return;
      await new Promise<void>((done) => {
        rehearsal = () => {
          const hidden: THREE.Object3D[] = [];
          wings.visible = true;
          for (const n of part ? [still, backdrop, ...parts] : []) {
            if (!n || n === part || !n.visible) continue;
            n.visible = false;
            hidden.push(n);
          }
          const culled = part?.frustumCulled ?? true;
          if (part) part.frustumCulled = false;
          spy.position.set(0, 1.4, 18);
          spy.lookAt(0, 1, 6);
          renderer.render(scene, spy);
          if (part) part.frustumCulled = culled;
          wings.visible = false;
          hidden.forEach((n) => (n.visible = true));
          done();
        };
      });
      await gpuIdle(renderer, signal);
    }
    if (signal.aborted) return;
    wings.visible = true;
    gallery = built;
    pieces.turn(portrait);
    formation = pieces;
    host.dataset.hall = "ready";
  };

  stage.start(({ dt, time, width, height, pointer }) => {
    progress = stage.reduced ? getProgress() : damp(progress, getProgress(), 5.5, dt);
    swayX = damp(swayX, pointer.x, 2.4, dt);
    swayY = damp(swayY, pointer.y, 2.4, dt);
    aim(progress);
    network.update(time);
    if (progress < 0.6) book.update(time);
    if (gallery) {
      level = damp(level, 1, 3, dt);
      gallery.update(time);
      gallery.root.visible = progress > 0.02 || camera.aspect > 1.7;
    }
    hall.update(time, level);
    formation?.update(THREE.MathUtils.clamp((progress - RISE[0]) / (RISE[1] - RISE[0]), 0, 1), time);
    motes.rotation.y = time * 0.012;
    // He faces the room, with the slightest turn for the close-up.
    const turn = smooth(0.06, 0.24, progress) * (1 - smooth(0.31, 0.47, progress));
    bust.rotation.y = swayX * 0.04 + turn * 0.12;
    flame.material.opacity = (0.85 + Math.sin(time * 1.7) * 0.05) * (1 - turn * 0.8);
    rehearsal?.();
    rehearsal = null;
    renderer.render(scene, camera);

    for (const id of Object.keys(ANCHORS) as AnchorId[]) {
      projected.fromArray(ANCHORS[id] as unknown as number[]).project(camera);
      anchors[id].x = (projected.x * 0.5 + 0.5) * width;
      anchors[id].y = (0.5 - projected.y * 0.5) * height;
    }
    onFrame({ progress, anchors, canvas: stage.canvas, width, height, time });
  });
  onReady();
  openHall().catch(() => undefined);

  return { dispose: release };
}

/** The turned foot the sculpture stands on. */
function socle(material: THREE.Material) {
  const h = SOCLE_HEIGHT;
  const profile = [
    [0, 0], [0.29, 0], [0.29, 0.07], [0.27, 0.085], [0.28, 0.115], [0.25, 0.135],
    [0.17, 0.17], [0.145, 0.22], [0.155, 0.275], [0.2, 0.3], [0.2, h], [0, h],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const turned = new THREE.LatheGeometry(profile, 72);
  // The marble reads its occlusion from vertex colour: none here
  turned.setAttribute("color", new THREE.BufferAttribute(new Float32Array(turned.attributes.position.count * 3).fill(1), 3));
  const m = new THREE.Mesh(turned, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function dust() {
  const rnd = seeded(17);
  const count = 170;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rnd() - 0.5) * 8;
    positions[i * 3 + 1] = rnd() * 4 - 0.4;
    positions[i * 3 + 2] = rnd() * 5 - 1.2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(
    g,
    new THREE.PointsMaterial({
      size: 0.022,
      map: radialTexture("rgba(255,232,200,0.9)", "rgba(255,232,200,0)", 0.4),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
}

