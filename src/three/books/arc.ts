import * as THREE from "three";
import type { ArchiveVolume } from "@/content/archive";
import { loadTexture, radialTexture, studioEnvironment } from "../kit";
import { createStage, damp, smooth } from "../stage";
import { BOOK_H, createBook, createSharedParts, disposeSharedParts, type Book } from "./book";
import { loadCoverFonts, printVolume } from "./covers";

export type BookArc = {
  goTo: (index: number) => void;
  step: (delta: number) => void;
  setOpen: (open: boolean) => void;
  dispose: () => void;
};

type ArcCallbacks = {
  onSelect: (index: number) => void;
  onActivate: () => void;
  onReady: () => void;
};

type Pose = { x: number; y: number; z: number; ry: number };

const NEAR_GAP = 1.7;
const STEP = 0.98;

/** Where a volume stands, `o` places from the centre. Zero faces out; the rest show their spines. */
function shelfPose(o: number): Pose {
  const side = Math.sign(o);
  const d = Math.abs(o);
  const turn = smooth(0, 1, d);
  const along = d <= 1 ? NEAR_GAP * d : NEAR_GAP + (d - 1) * STEP;
  const depth = -(1 - Math.cos(Math.min(1, d) * Math.PI * 0.5)) * 0.9 - Math.max(0, d - 1) * 1.5;
  return {
    x: side * along * (1 + Math.max(0, d - 1) * 0.012),
    y: 0,
    z: depth,
    ry: turn * (Math.PI / 2 - side * 0.05),
  };
}

function wrapOffset(value: number, count: number) {
  return ((((value + count / 2) % count) + count) % count) - count / 2;
}

export async function mountBookArc(
  host: HTMLElement,
  volumes: ArchiveVolume[],
  startIndex: number,
  callbacks: ArcCallbacks,
  signal: AbortSignal,
): Promise<BookArc | null> {
  const stage = createStage(host);
  const { renderer, canvas } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);

  const environment = studioEnvironment(renderer, "#B8AC99", [
    { color: "#FFFFFF", intensity: 5, position: [-6, 7, 8], size: [8, 6] },
    { color: "#FFEBD0", intensity: 2.6, position: [8, 3, 6], size: [4, 8] },
  ]);
  scene.environment = environment;
  scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight("#FFF4E2", 1.9);
  key.position.set(-3.5, 5, 9);
  scene.add(key);

  const leather = loadTexture("/tex/leather-normal.webp", { repeat: [1.4, 2.1] });
  const parts = createSharedParts(leather);

  const contact = radialTexture("rgba(60,34,20,0.62)", "rgba(60,34,20,0)", 0.5);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(19, 9),
    new THREE.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false, opacity: 0.55 }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, -BOOK_H / 2 - 0.12, -3);
  scene.add(pool);

  const books: Book[] = [];
  const hitTargets: THREE.Object3D[] = [];
  const count = volumes.length;
  let position = startIndex;
  let target = startIndex;
  let selected = startIndex;
  let opening = 0;
  let openTarget = 0;
  let entrance = stage.reduced ? 1 : 0;
  let hovered = -1;
  let seen = false;

  const release = () => {
    books.forEach((b) => b?.dispose());
    disposeSharedParts(parts);
    leather.dispose();
    contact.dispose();
    environment.dispose();
    pool.geometry.dispose();
    (pool.material as THREE.Material).dispose();
    stage.dispose();
  };

  const fonts = await loadCoverFonts();
  const printWidth = stage.lite ? 420 : 720;
  // Print the volumes nearest the centre first and yield between each one.
  const order = volumes.map((_, i) => i).sort((a, b) => Math.abs(wrapOffset(a - startIndex, count)) - Math.abs(wrapOffset(b - startIndex, count)));
  for (const index of order) {
    if (signal.aborted) {
      release();
      return null;
    }
    const volume = volumes[index];
    const book = createBook(printVolume(volume, fonts, printWidth, index + 1), volume.cover.paper, parts);
    book.root.userData.index = index;
    books[index] = book;
    hitTargets.push(book.root);
    scene.add(book.root);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  let narrow = false;
  // Matches the reading panel, which sits beside the book only on wide landscape screens.
  const sideBySide = window.matchMedia("(min-width: 1024px) and (orientation: landscape)");
  let stacked = !sideBySide.matches;
  stage.onResize((w, h) => {
    const aspect = w / h;
    narrow = aspect < 0.9;
    camera.aspect = aspect;
    stacked = !sideBySide.matches;
    // Short windows get a wider lens so the shelf stays clear of the heading.
    camera.fov = narrow ? 34 : 26 * THREE.MathUtils.clamp(760 / h, 1, 1.28);
    camera.updateProjectionMatrix();
  });

  const nearestTurn = (index: number) => position + wrapOffset(index - position, count);

  const select = (next: number) => {
    target = next;
    const index = ((Math.round(next) % count) + count) % count;
    if (index !== selected) {
      selected = index;
      callbacks.onSelect(index);
    }
  };

  // Pointer: drag to run along the shelf, click a spine to pull it, click the cover to open it.
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2);
    raycaster.setFromCamera(ndc, camera);
    let node: THREE.Object3D | null = raycaster.intersectObjects(hitTargets, true)[0]?.object ?? null;
    while (node && node.userData.index === undefined) node = node.parent;
    return node ? (node.userData.index as number) : -1;
  };
  let drag: { x: number; y: number; from: number; moved: boolean; id: number } | null = null;

  const onDown = (e: PointerEvent) => {
    if (openTarget === 1 || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag = { x: e.clientX, y: e.clientY, from: target, moved: false, id: e.pointerId };
  };
  const onMove = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = "grabbing";
      }
      if (drag.moved) {
        target = drag.from - dx / (narrow ? 90 : 130);
        select(target);
      }
      return;
    }
    if (e.pointerType !== "mouse" || openTarget === 1) return;
    hovered = pick(e);
    canvas.style.cursor = hovered >= 0 ? "pointer" : "grab";
  };
  const onUp = (e: PointerEvent) => {
    if (!drag) return;
    const wasDrag = drag.moved;
    drag = null;
    canvas.style.cursor = "grab";
    if (wasDrag) {
      select(Math.round(target));
      return;
    }
    if (e.type !== "pointerup") return;
    const index = pick(e);
    if (index === selected) callbacks.onActivate();
    else if (index >= 0) select(Math.round(nearestTurn(index)));
  };
  const onLeave = () => {
    hovered = -1;
  };
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  const lift = new Float32Array(count);
  let lookX = 0;
  let lookY = 0;

  stage.start(({ dt, time, pointer }) => {
    if (stage.reduced) {
      position = target;
      opening = openTarget;
    } else {
      position = damp(position, target, 7, dt);
      opening = damp(opening, openTarget, openTarget ? 2.6 : 4.5, dt);
      // The shelf fans out of a single stack the first time it is seen.
      if (seen) entrance = Math.min(1, entrance + dt / 1.7);
    }
    const fan = smooth(0, 1, entrance);
    const o = smooth(0, 1, opening);

    lookX = damp(lookX, pointer.x, 4, dt);
    lookY = damp(lookY, pointer.y, 4, dt);

    for (let i = 0; i < count; i++) {
      const offset = wrapOffset(i - position, count);
      const d = Math.abs(offset);
      const pose = shelfPose(offset * fan);
      const { root } = books[i];
      const centre = Math.max(0, 1 - d);
      const own = i === selected ? o : 0;

      lift[i] = damp(lift[i], hovered === i && i !== selected ? 1 : 0, 10, dt);
      const rest = own > 0.001 ? 1 - own : 1;

      root.position.set(
        pose.x + (i === selected ? 0 : Math.sign(offset) * o * 1.2) + own * (stacked ? 0 : -2.3),
        pose.y + lift[i] * 0.14 + centre * Math.sin(time * 1.1) * 0.025 * rest + own * (stacked ? 1.45 : 0.04) - (i === selected ? 0 : o * 0.9),
        pose.z + lift[i] * 0.3 + centre * 0.55 + own * (stacked ? -3.4 : -2.5) - (i === selected ? 0 : o * 5),
      );
      root.rotation.set(
        centre * lookY * -0.1 * rest - own * 0.14,
        pose.ry + centre * lookX * 0.32 * rest + own * (0.16 + lookX * 0.08) + (1 - fan) * 0.9,
        0,
      );
      const edge = THREE.MathUtils.clamp(count / 2 - d, 0, 1);
      root.scale.setScalar(Math.max(0.001, edge * (0.86 + 0.14 * fan)));
      root.visible = edge > 0.01 && (i === selected || o < 0.985);
      books[i].setOpen(own);
      books[i].setShade((1 - Math.min(0.34, d * 0.045)) * (i === selected ? 1 : 1 - o * 0.4));
    }

    (pool.material as THREE.MeshBasicMaterial).opacity = 0.55 * fan * (1 - o * 0.75);
    camera.position.set(lookX * 0.35, 0.42 + lookY * 0.12, narrow ? 12.4 : 12);
    camera.lookAt(0, narrow ? 0.1 : 0.12, -0.4);
    renderer.render(scene, camera);
  });

  const firstSight = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) seen = true;
    },
    { threshold: 0.4 },
  );
  firstSight.observe(host);

  callbacks.onReady();

  return {
    goTo: (index) => select(Math.round(nearestTurn(index))),
    step: (delta) => select(Math.round(target) + delta),
    setOpen: (open) => {
      openTarget = open ? 1 : 0;
      hovered = -1;
      target = Math.round(target);
      canvas.style.cursor = open ? "default" : "grab";
    },
    dispose() {
      firstSight.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      release();
    },
  };
}
