import * as THREE from "three";
import type { CoverFonts } from "../books/covers";

type Ctx = CanvasRenderingContext2D;
const W = 640;
const H = 900;
const PAPER = "#EFE4CD";
const INK = "#16100F";
const RED = "#C8281E";
const GOLD = "#D4AF5A";
const CREAM = "#F5EFE4";

const CANDIDATES = ["mat", "sofa", "floor", "roof", "moon"];
/** Raw scores for the next word. Everything drawn on the page is computed from these. */
const LOGITS = [3.2, 2.4, 1.9, 0.9, -0.4];
const TOKENS = ["the", "agent", "reads", "the", "log", "and", "acts"];

export function softmax(logits: number[], temperature: number) {
  const top = Math.max(...logits);
  const weights = logits.map((z) => Math.exp((z - top) / temperature));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => w / sum);
}

function page(ctx: Ctx, fonts: CoverFonts, side: -1 | 1, title: string, note: string[]) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = INK;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 60px ${fonts.garamond}`;
  ctx.fillText(title, 52, 92);
  ctx.fillStyle = INK;
  ctx.fillRect(44, 122, W - 88, 590);
  ctx.fillStyle = "#4A2C22";
  ctx.font = `600 30px ${fonts.garamond}`;
  note.forEach((line, i) => ctx.fillText(line, 52, 766 + i * 38));
  const fold = ctx.createLinearGradient(side === 1 ? 0 : W, 0, side === 1 ? W * 0.2 : W * 0.8, 0);
  fold.addColorStop(0, "rgba(50,24,14,0.55)");
  fold.addColorStop(1, "rgba(50,24,14,0)");
  return () => {
    ctx.fillStyle = fold;
    ctx.fillRect(0, 0, W, H);
  };
}

/** p = softmax(z / T), with T sweeping between sharp and flat. */
function temperaturePage(ctx: Ctx, fonts: CoverFonts, time: number) {
  const finish = page(ctx, fonts, -1, "Temperature", ["Low T repeats the safest word.", "High T lets the long tail speak."]);
  const T = Math.exp(Math.sin(time * 0.55) * 1.05) * 0.8;
  const p = softmax(LOGITS, T);

  ctx.fillStyle = CREAM;
  ctx.font = `italic 600 34px ${fonts.garamond}`;
  ctx.fillText("the cat sat on the", 76, 180);
  const width = ctx.measureText("the cat sat on the ").width;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(76 + width, 150, 92, 38);

  const left = 178;
  const full = 330;
  p.forEach((v, i) => {
    const y = 228 + i * 58;
    ctx.fillStyle = "rgba(245,239,228,0.1)";
    ctx.fillRect(left, y, full, 34);
    ctx.fillStyle = i === 0 ? RED : i === 1 ? "#D9743F" : i === 2 ? GOLD : i === 3 ? "#CDB48A" : "#EADFC8";
    ctx.fillRect(left, y, Math.max(2, full * v), 34);
    ctx.fillStyle = CREAM;
    ctx.textAlign = "right";
    ctx.font = `600 32px ${fonts.garamond}`;
    ctx.fillText(CANDIDATES[i], left - 16, y + 27);
    ctx.textAlign = "left";
    ctx.font = `500 21px ${fonts.mono}`;
    ctx.fillText(v.toFixed(2), left + full + 10, y + 25);
  });

  // T on a log track
  const u = (Math.log(T / 0.8) / 1.05 + 1) / 2;
  ctx.fillStyle = "rgba(245,239,228,0.35)";
  ctx.fillRect(178, 556, 330, 3);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(178 + u * 330, 557, 13, 0, 7);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = `italic 600 38px ${fonts.garamond}`;
  ctx.fillText("T", 116, 569);
  ctx.font = `500 21px ${fonts.mono}`;
  ctx.fillText(T.toFixed(2), 518, 564);

  // p_i = e^{z_i/T} / Σ e^{z_j/T}
  ctx.font = `italic 600 42px ${fonts.garamond}`;
  ctx.fillText("p", 178, 656);
  ctx.fillText("=", 230, 656);
  ctx.fillText("e", 312, 634);
  ctx.fillText("Σ", 280, 690);
  ctx.fillText("e", 330, 690);
  ctx.font = `italic 600 24px ${fonts.garamond}`;
  ctx.fillText("i", 200, 666);
  ctx.fillText("z / T", 334, 616);
  ctx.fillText("z / T", 352, 674);
  ctx.font = `italic 600 17px ${fonts.garamond}`;
  ctx.fillText("i", 345, 622);
  ctx.fillText("j", 363, 680);
  ctx.fillText("j", 304, 698);
  ctx.fillRect(272, 646, 142, 2.5);
  finish();
}

/** Causal attention, one row per step. Finished columns are the cache. */
function cachePage(ctx: Ctx, fonts: CoverFonts, time: number) {
  const finish = page(ctx, fonts, 1, "The KV cache", ["Old keys and values stay put.", "Each step computes one new row."]);
  const n = TOKENS.length;
  const cell = 60;
  const x0 = 148;
  const y0 = 262;
  const clock = (time * 0.85) % (n + 1.6);
  const step = Math.min(n - 1, Math.floor(clock));
  const grow = Math.min(1, (clock - step) * 1.6);

  ctx.font = `600 27px ${fonts.garamond}`;
  for (let i = 0; i < n; i++) {
    const known = i <= step;
    ctx.fillStyle = i === step ? "#FF7A55" : known ? GOLD : "rgba(245,239,228,0.28)";
    ctx.save();
    ctx.translate(x0 + i * cell + 38, y0 - 14);
    ctx.rotate(-0.72);
    ctx.textAlign = "left";
    ctx.fillText(TOKENS[i], 0, 0);
    ctx.restore();
    ctx.textAlign = "right";
    ctx.fillText(TOKENS[i], x0 - 14, y0 + i * cell + 38);
  }
  for (let r = 0; r < n; r++) {
    // Scores favour recent tokens and one content word, then go through a real softmax
    const row = softmax(Array.from({ length: r + 1 }, (_, c) => 1.7 * Math.cos(r * 2.1 + c * 1.3) - (r - c) * 0.18), 1);
    for (let c = 0; c < n; c++) {
      const x = x0 + c * cell;
      const y = y0 + r * cell;
      ctx.strokeStyle = "rgba(245,239,228,0.14)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      if (c > r || r > step) continue;
      const reveal = r === step ? Math.max(0, Math.min(1, grow * (r + 1) - c)) : 1;
      const size = (cell - 12) * Math.sqrt(row[c]) * reveal;
      ctx.fillStyle = r === step ? RED : `rgba(212,175,90,${0.3 + row[c] * 0.6})`;
      ctx.beginPath();
      ctx.arc(x + cell / 2, y + cell / 2, size / 2, 0, 7);
      ctx.fill();
    }
  }
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  if (step > 0) ctx.strokeRect(x0, y0, step * cell, step * cell);
  ctx.textAlign = "left";
  finish();
}

/** The book on the stand: two live pages, repainted a few times a second. */
export function lectureBook(fonts: CoverFonts) {
  const root = new THREE.Group();
  const make = (side: -1 | 1) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d") as Ctx;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const g = new THREE.PlaneGeometry(0.72, 1.0, 24, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) + 0.36) / 0.72;
      const fromSpine = side === 1 ? u : 1 - u;
      p.setZ(i, Math.sin(Math.min(1, fromSpine * 1.7) * Math.PI) * 0.055 + fromSpine * 0.03);
    }
    g.computeVertexNormals();
    const sheet = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.85, side: THREE.DoubleSide }),
    );
    sheet.position.set(side * 0.36, 0, 0.05);
    sheet.receiveShadow = true;
    root.add(sheet);
    return { ctx, map };
  };
  const left = make(-1);
  const right = make(1);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.98, 0.07), new THREE.MeshStandardMaterial({ color: "#CDB88E", roughness: 0.95 }));
  const cover = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.06, 0.03), new THREE.MeshStandardMaterial({ color: "#3A1613", roughness: 0.6 }));
  cover.position.z = -0.045;
  pages.castShadow = cover.castShadow = true;
  root.add(pages, cover);

  temperaturePage(left.ctx, fonts, 2);
  cachePage(right.ctx, fonts, 5.4);
  let due = 0;
  let turn = 0;
  return {
    root,
    /** One page per repaint, so a frame never uploads two textures. */
    update(time: number) {
      if (time < due) return;
      due = time + 1 / 22;
      turn ^= 1;
      if (turn) {
        temperaturePage(left.ctx, fonts, time + 2);
        left.map.needsUpdate = true;
      } else {
        cachePage(right.ctx, fonts, time + 5.4);
        right.map.needsUpdate = true;
      }
    },
  };
}
