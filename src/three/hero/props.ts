import * as THREE from "three";
import { brass, canvasTexture, INK, leatherBook, seeded } from "../kit";

function shadowed<T extends THREE.Object3D>(object: T): T {
  object.traverse((n) => {
    n.castShadow = true;
    n.receiveShadow = true;
  });
  return object;
}

const SCREEN_LINES = [
  "$ rasputin --loop",
  "recall   fts5 + vectors, fused by rrf",
  "decide   one loop, no router",
  "act      mcp tools, blocklist checked",
  "remember who / where / when",
  "eval     golden set ........ pass",
  "",
  "$ amadeus promote --skill",
  "waiting for a named human_",
];

/** A thin aluminium laptop, lid turned to the viewer, screen lighting whoever reads it. */
export function laptop(sans: string) {
  const root = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: "#C9C3B9", metalness: 0.6, roughness: 0.36 });
  const W = 0.98;
  const D = 0.66;
  const slab = (w: number, h: number, t: number, radius: number) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + radius, y);
    s.lineTo(x + w - radius, y);
    s.absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - radius);
    s.absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
    s.lineTo(x + radius, y + h);
    s.absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + radius);
    s.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 10 });
    g.translate(0, 0, -t / 2);
    return g;
  };
  const base = new THREE.Mesh(slab(W, D, 0.018, 0.035), shell);
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.016;
  root.add(base);
  const keys = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.86, D * 0.44),
    new THREE.MeshStandardMaterial({
      roughness: 0.7,
      map: canvasTexture(512, 256, (ctx, w, h) => {
        ctx.fillStyle = "#1A1817";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#35302E";
        for (let r = 0; r < 5; r++)
          for (let c = 0; c < 14; c++) {
            ctx.beginPath();
            ctx.roundRect(6 + c * 36, 6 + r * 50, 31, 43, 5);
            ctx.fill();
          }
      }),
    }),
  );
  keys.rotation.set(-Math.PI / 2, 0, Math.PI);
  keys.position.set(0, 0.031, 0.09);
  root.add(keys);

  // The hinge is on the viewer's side; the lid leans towards us so he can read it.
  const lid = new THREE.Group();
  lid.position.set(0, 0.025, D / 2 - 0.01);
  lid.rotation.x = 0.3;
  const back = new THREE.Mesh(slab(W, D, 0.012, 0.035), shell);
  back.position.y = D / 2;
  lid.add(back);
  const screenMap = canvasTexture(1024, 680, (ctx, w, h) => {
    ctx.fillStyle = "#FFF3DE";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#7C1D1A";
    ctx.fillRect(0, 0, w, 44);
    ctx.font = "600 33px ui-monospace, Menlo, monospace";
    SCREEN_LINES.forEach((line, i) => {
      ctx.fillStyle = line.startsWith("$") ? "#B3231B" : "#2A1B17";
      ctx.fillText(line, 48, 118 + i * 58);
    });
  });
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W * 0.955, D * 0.93),
    new THREE.MeshBasicMaterial({ map: screenMap, toneMapped: false }),
  );
  screen.rotation.y = Math.PI;
  screen.position.set(0, D / 2, -0.0115);
  lid.add(screen);
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.13),
    new THREE.MeshStandardMaterial({
      transparent: true,
      metalness: 0.9,
      roughness: 0.2,
      color: "#5C544D",
      emissive: "#FFE9C8",
      emissiveIntensity: 0.8,
      alphaMap: canvasTexture(1024, 256, (ctx, w, h) => {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fff";
        ctx.font = `600 142px ${sans}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Emergent Labs", w / 2, h / 2 + 6, w - 20);
      }, false),
    }),
  );
  mark.position.set(0, D / 2, 0.0115);
  lid.add(mark);
  root.add(lid);
  shadowed(root);
  screen.castShadow = false;
  return root;
}

/** A processor out of its socket: gold contacts, a mirror-polished die and its memory stacks. */
export function chip() {
  const root = new THREE.Group();
  const gold = brass(0.22, "#E0B65C");
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    root.add(mesh);
  };
  const traces = canvasTexture(512, 512, (ctx, w) => {
    ctx.fillStyle = "#5E1518";
    ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = "#D8A94E";
    ctx.lineWidth = 3;
    for (let side = 0; side < 4; side++) {
      ctx.save();
      ctx.translate(w / 2, w / 2);
      ctx.rotate((side * Math.PI) / 2);
      for (let i = -9; i <= 9; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 12, -150);
        ctx.lineTo(i * 12, -176);
        ctx.lineTo(i * 24, -176 - Math.abs(i) * 3.4 - 12);
        ctx.lineTo(i * 24, -232);
        ctx.stroke();
        ctx.fillStyle = "#E0B65C";
        ctx.fillRect(i * 24 - 6, -250, 12, 22);
      }
      ctx.restore();
    }
  });
  const board = new THREE.MeshPhysicalMaterial({ map: traces, roughness: 0.35, clearcoat: 0.6 });
  add(0.4, 0.016, 0.4, 0, 0.014, 0, board);
  add(0.38, 0.008, 0.38, 0, 0.004, 0, gold);
  add(0.22, 0.012, 0.23, 0, 0.026, 0, new THREE.MeshStandardMaterial({ color: "#1A1412", roughness: 0.5 }));
  const die = canvasTexture(256, 256, (ctx, w) => {
    ctx.fillStyle = "#B9A58D";
    ctx.fillRect(0, 0, w, w);
    const rnd = seeded(12);
    const tones = ["#8E5A48", "#C7A777", "#73433A", "#D9C6A4", "#A4705A"];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
        ctx.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
        ctx.fillStyle = "rgba(255,240,210,0.35)";
        for (let k = 0; k < 4; k++) ctx.fillRect(x * 32 + 5, y * 32 + 5 + k * 6, 22, 2);
      }
  });
  add(0.13, 0.012, 0.15, 0, 0.037, 0, new THREE.MeshPhysicalMaterial({ map: die, metalness: 0.75, roughness: 0.18, clearcoat: 1 }));
  const memory = new THREE.MeshStandardMaterial({ color: "#2A1C19", roughness: 0.28, metalness: 0.4 });
  for (const x of [-0.088, 0.088]) for (const z of [-0.05, 0.004, 0.058]) add(0.034, 0.014, 0.046, x, 0.038, z, memory);
  return shadowed(root);
}

export function quillAndInk() {
  const root = new THREE.Group();
  const pot = [[0, 0], [0.085, 0], [0.095, 0.02], [0.09, 0.075], [0.05, 0.1], [0.042, 0.12], [0.056, 0.135], [0.046, 0.137], [0.036, 0.115]].map(
    ([x, y]) => new THREE.Vector2(x, y),
  );
  root.add(new THREE.Mesh(new THREE.LatheGeometry(pot, 32), new THREE.MeshPhysicalMaterial({ color: "#161112", roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide })));

  const vane = canvasTexture(128, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.6;
    for (let y = 8; y < h * 0.8; y += 1.6) {
      const u = y / (h * 0.8);
      const half = Math.sin(Math.min(1, u * 1.18 + 0.08) * Math.PI * 0.86) * w * 0.44;
      const nick = Math.sin(y * 0.31) > 0.93 ? 0.55 : 1;
      for (const side of [-1, 1]) {
        ctx.strokeStyle = `rgba(${236 - u * 20},${226 - u * 26},${206 - u * 36},0.95)`;
        ctx.beginPath();
        ctx.moveTo(w / 2, y + 20);
        ctx.quadraticCurveTo(w / 2 + side * half * 0.6, y + 8, w / 2 + side * half * nick, y - 12);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = "#C9B184";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2, 14);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
  });
  const g = new THREE.PlaneGeometry(0.2, 0.95, 4, 24);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = (p.getY(i) + 0.475) / 0.95;
    p.setXYZ(i, p.getX(i) - v * v * 0.24, p.getY(i) + 0.475, Math.abs(p.getX(i)) * 0.35);
  }
  g.computeVertexNormals();
  const quill = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: vane, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8 }));
  quill.position.y = 0.03;
  quill.rotation.set(0.1, 0.35, 0.22);
  root.add(quill);
  return shadowed(root);
}

export function parchmentRoll() {
  const root = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: "#DCC79C", roughness: 0.85, side: THREE.DoubleSide });
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 6;
    points.push(new THREE.Vector2(Math.cos(a) * (0.028 + i * 0.0006), Math.sin(a) * (0.028 + i * 0.0006)));
  }
  const vertices: number[] = [];
  const index: number[] = [];
  points.forEach((pt, i) => {
    vertices.push(pt.x, pt.y, -0.46, pt.x, pt.y, 0.46);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  root.add(new THREE.Mesh(g, paper));
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.05, 28, 1, true), new THREE.MeshStandardMaterial({ color: INK.vermilion, roughness: 0.5, side: THREE.DoubleSide }));
  ribbon.rotation.x = Math.PI / 2;
  root.add(ribbon);
  return shadowed(root);
}

export function bookStack(leather: THREE.Texture, specs: Array<[string, number, number, number, number]>) {
  const root = new THREE.Group();
  let y = 0;
  for (const [color, width, height, depth, turn] of specs) {
    const book = leatherBook({ width, height, depth, color, leather });
    // Lay it flat with the spine towards the viewer.
    const lying = new THREE.Group();
    book.rotation.set(-Math.PI / 2, 0, 0);
    lying.add(book);
    lying.rotation.y = Math.PI / 2 + turn;
    lying.position.y = y + depth / 2;
    y += depth;
    root.add(lying);
  }
  return { root, height: y };
}

/** Velvet thrown over the desk edge; the folds deepen as it falls. */
export function velvetDrape(width: number, topDepth: number, drop: number) {
  const cols = 120;
  const rows = 70;
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const p = g.attributes.position as THREE.BufferAttribute;
  const total = topDepth + drop;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
    const s = (0.5 - p.getY(i)) * total;
    const hang = Math.max(0, s - topDepth);
    const k = Math.min(1, hang / 0.5);
    const fold = Math.sin(u * 31 + Math.sin(u * 9) * 1.6) * 0.055 + Math.sin(u * 67 + 1) * 0.014;
    const ruck = Math.sin(u * 14 + s * 5) * 0.008 * (1 - k);
    const x = (u - 0.5) * width * (1 - k * 0.05) + Math.sin(s * 3) * 0.015;
    const round = 0.03;
    const onTop = s < topDepth;
    p.setXYZ(
      i,
      x,
      onTop ? 0.012 + ruck + Math.abs(fold) * 0.22 : 0.012 - hang,
      onTop ? s - topDepth : round + fold * k + hang * 0.06,
    );
  }
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({
      color: "#4A0D16",
      roughness: 0.85,
      sheen: 1,
      sheenRoughness: 0.32,
      sheenColor: new THREE.Color("#C2404C"),
      side: THREE.DoubleSide,
    }),
  );
  return shadowed(mesh);
}
