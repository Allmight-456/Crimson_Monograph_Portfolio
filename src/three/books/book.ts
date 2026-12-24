import * as THREE from "three";
import { canvasTexture, seeded } from "../kit";
import type { PrintedVolume } from "./covers";

export const BOOK_W = 2;
export const BOOK_H = 3;
export const BOOK_D = 0.6;
const BOARD = 0.045;
const LEAVES = 7;

export type Book = {
  root: THREE.Group;
  /** 0 shut, 1 lying open at the title page. */
  setOpen: (amount: number) => void;
  /** Ambient dimming for volumes further down the shelf. */
  setShade: (shade: number) => void;
  dispose: () => void;
};

type SharedParts = {
  board: THREE.BufferGeometry;
  spine: THREE.BufferGeometry;
  block: THREE.BufferGeometry;
  leaf: THREE.BufferGeometry;
  edges: THREE.Texture;
  bump: THREE.Texture;
  leafMaterial: THREE.MeshStandardMaterial;
};

function texture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createSharedParts(leather: THREE.Texture): SharedParts {
  // The board hangs from its hinge at x = 0 and carries the print on +z.
  const board = new THREE.BoxGeometry(BOOK_W, BOOK_H, BOARD);
  board.translate(BOOK_W / 2, 0, 0);

  // A gently rounded spine: an arc across the depth, facing -x.
  const spine = new THREE.PlaneGeometry(BOOK_D, BOOK_H, 16, 1);
  const p = spine.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const across = p.getX(i);
    const u = across / (BOOK_D / 2);
    p.setXYZ(i, -0.085 * Math.sqrt(Math.max(0, 1 - u * u * 0.97)), p.getY(i), across);
  }
  spine.computeVertexNormals();

  const block = new THREE.BoxGeometry(BOOK_W * 0.965, BOOK_H * 0.965, BOOK_D - BOARD * 2);
  block.translate(BOOK_W * 0.4825 + 0.005, 0, 0);

  const leaf = new THREE.PlaneGeometry(BOOK_W * 0.955, BOOK_H * 0.96, 18, 1);
  leaf.translate(BOOK_W * 0.4775, 0, 0);

  const edges = canvasTexture(256, 256, (ctx, w, h) => {
    const rnd = seeded(3);
    ctx.fillStyle = "#E7D8B8";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      ctx.fillStyle = `rgba(96,66,36,${0.06 + rnd() * 0.28})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: "#F1E7D2",
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  return { board, spine, block, leaf, edges, bump: leather, leafMaterial };
}

export function disposeSharedParts(parts: SharedParts) {
  parts.board.dispose();
  parts.spine.dispose();
  parts.block.dispose();
  parts.leaf.dispose();
  parts.edges.dispose();
  parts.leafMaterial.dispose();
}

export function createBook(print: PrintedVolume, paper: string, parts: SharedParts): Book {
  const root = new THREE.Group();
  // The hinge sits at the left edge; shift so the shut book is centred on its root.
  const body = new THREE.Group();
  body.position.x = -BOOK_W / 2;
  root.add(body);

  const maps = {
    cover: texture(print.cover),
    spine: texture(print.spine),
    title: texture(print.titlePage),
    frontispiece: texture(print.frontispiece),
  };
  // Seen from behind once the last leaf has turned, so the print is flipped to read correctly.
  maps.frontispiece.wrapS = THREE.RepeatWrapping;
  maps.frontispiece.repeat.x = -1;
  maps.frontispiece.offset.x = 1;
  const shaded: THREE.MeshStandardMaterial[] = [];
  const standard = (params: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.62, ...params });
    m.userData.base = m.color.clone();
    shaded.push(m);
    return m;
  };
  const relief = { normalMap: parts.bump, normalScale: new THREE.Vector2(0.28, 0.28) };
  const cloth = standard({ color: new THREE.Color(paper).multiplyScalar(0.72), ...relief });
  const printed = standard({ map: maps.cover, ...relief });
  const endpaper = standard({ color: "#8E2620", roughness: 0.9 });
  const spineMaterial = standard({ map: maps.spine, side: THREE.DoubleSide, ...relief });
  const pageSide = standard({ map: parts.edges, roughness: 0.95 });
  const titleMaterial = standard({ map: maps.title, roughness: 0.95 });

  const plateMaterial = standard({ map: maps.frontispiece, roughness: 0.95, side: THREE.DoubleSide });

  // Box faces: +x, -x, +y, -y, +z, -z
  const front = new THREE.Group();
  front.position.z = BOOK_D / 2 - BOARD / 2;
  front.add(new THREE.Mesh(parts.board, [cloth, cloth, cloth, cloth, printed, endpaper]));
  body.add(front);

  const back = new THREE.Mesh(parts.board, [cloth, cloth, cloth, cloth, endpaper, cloth]);
  back.position.z = -BOOK_D / 2 + BOARD / 2;
  body.add(back);
  body.add(new THREE.Mesh(parts.spine, spineMaterial));
  body.add(new THREE.Mesh(parts.block, [pageSide, pageSide, pageSide, pageSide, titleMaterial, titleMaterial]));

  const leaves: THREE.Mesh[] = [];
  const flat = (parts.leaf.attributes.position as THREE.BufferAttribute).array as Float32Array;
  let opened = -1;

  const makeLeaves = () => {
    for (let i = 0; i < LEAVES; i++) {
      const leaf = new THREE.Mesh(parts.leaf.clone(), i === LEAVES - 1 ? plateMaterial : parts.leafMaterial);
      leaf.position.z = BOOK_D / 2 - BOARD + 0.002 + (LEAVES - i) * 0.0016;
      leaves.push(leaf);
      body.add(leaf);
    }
  };

  const bend = (leaf: THREE.Mesh, angle: number, curl: number) => {
    const attribute = leaf.geometry.attributes.position as THREE.BufferAttribute;
    // Each strip turns a little further than the last, so the sheet bows as it falls.
    const strips = 18;
    const width = (BOOK_W * 0.955) / strips;
    let x = 0;
    let z = 0;
    const xs: number[] = [0];
    const zs: number[] = [0];
    for (let s = 0; s < strips; s++) {
      const a = angle + curl * (0.5 - (s + 0.5) / strips);
      x += Math.cos(a) * width;
      z += Math.sin(a) * width;
      xs.push(x);
      zs.push(z);
    }
    for (let i = 0; i < attribute.count; i++) {
      const col = Math.round((flat[i * 3] / (BOOK_W * 0.955)) * strips);
      attribute.setXYZ(i, xs[col], flat[i * 3 + 1], zs[col]);
    }
    attribute.needsUpdate = true;
    leaf.geometry.computeVertexNormals();
  };

  return {
    root,
    setOpen(amount) {
      const a = THREE.MathUtils.clamp(amount, 0, 1);
      if (Math.abs(a - opened) < 0.0004) return;
      opened = a;
      if (a > 0 && leaves.length === 0) makeLeaves();
      const ease = (t: number) => t * t * (3 - 2 * t);
      front.rotation.y = -ease(Math.min(1, a * 1.35)) * 2.86;
      leaves.forEach((leaf, i) => {
        leaf.visible = a > 0.02;
        const start = 0.12 + i * 0.075;
        const t = ease(THREE.MathUtils.clamp((a - start) / 0.42, 0, 1));
        bend(leaf, t * (2.74 - i * 0.03), Math.sin(t * Math.PI) * 1.5 + t * 0.18);
      });
      // Shift right as the cover swings left, keeping the spread centred.
      body.position.x = -BOOK_W / 2 + ease(a) * (BOOK_W / 2);
    },
    setShade(shade) {
      for (const m of shaded) m.color.copy(m.userData.base as THREE.Color).multiplyScalar(shade);
    },
    dispose() {
      Object.values(maps).forEach((t) => t.dispose());
      shaded.forEach((m) => m.dispose());
      leaves.forEach((l) => l.geometry.dispose());
    },
  };
}
