import type { CoverFonts } from "../books/covers";
import { seeded } from "../kit";

type Ctx = CanvasRenderingContext2D;
type Tone = { ground: string; ink: string; accent: string; soft: string };

const SCARLET: Tone = { ground: "#96191D", ink: "#F5EFE4", accent: "#E9C46F", soft: "#C24A3C" };
const CREAM: Tone = { ground: "#EFE4CF", ink: "#2A1210", accent: "#B3231B", soft: "#D3B98F" };
const NIGHT: Tone = { ground: "#191110", ink: "#F5EFE4", accent: "#E9C46F", soft: "#7C1D1A" };
const ROUGE: Tone = { ground: "#5E1520", ink: "#F7EBDA", accent: "#F0A17B", soft: "#94303A" };
const SAND: Tone = { ground: "#D9C09A", ink: "#3A1412", accent: "#96191D", soft: "#BC9A6C" };

export type Paper = {
  id: string;
  title: string[];
  authors: string;
  year: number;
  tone: Tone;
  figure: (ctx: Ctx, tone: Tone, font: string) => void;
};

// Every figure is drawn in a 1000 x 1275 frame, between y = 380 and y = 1090.
const W = 1000;
const H = 1275;

const text = (ctx: Ctx, s: string, x: number, y: number, px: number, font: string, align: CanvasTextAlign = "center", style = "600") => {
  ctx.font = `${style} ${px}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
};
const line = (ctx: Ctx, points: Array<[number, number]>, width: number, color: string) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
};
const arrow = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, width: number, color: string) => {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const head = width * 3.6;
  line(ctx, [[x0, y0], [x1 - Math.cos(a) * head * 0.8, y1 - Math.sin(a) * head * 0.8]], width, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (const s of [-1, 1]) ctx.lineTo(x1 - Math.cos(a + s * 0.48) * head, y1 - Math.sin(a + s * 0.48) * head);
  ctx.fill();
};
const dot = (ctx: Ctx, x: number, y: number, r: number, fill: string, stroke?: string) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  if (!stroke) return;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 5;
  ctx.stroke();
};
const block = (ctx: Ctx, label: string, cx: number, cy: number, w: number, h: number, fill: string, ink: string, font: string, px = 33) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 10);
  ctx.fill();
  ctx.fillStyle = ink;
  text(ctx, label, cx, cy + 2, px, font, "center", "700");
};

/** Encoder and decoder, layer by layer, as in the paper's first figure. */
function transformer(ctx: Ctx, t: Tone, font: string) {
  const column = (cx: number, layers: Array<[string, number]>, shell: [number, number]) => {
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(cx - 190, shell[0], 380, shell[1] - shell[0], 22);
    ctx.stroke();
    line(ctx, [[cx, 1072], [cx, 424]], 5, t.ink);
    for (const [label, y] of layers) {
      const norm = label === "Add & Norm";
      const attention = label.includes("Attention");
      block(ctx, label, cx, y, 320, norm ? 36 : 52, norm ? t.ink : attention ? t.accent : t.soft, norm || attention ? t.ground : t.ink, font, norm ? 28 : 34);
    }
  };
  column(262, [["Add & Norm", 678], ["Feed Forward", 730], ["Add & Norm", 812], ["Attention", 864], ["Embedding", 1040]], [640, 914]);
  column(738, [["Softmax", 424], ["Linear", 486], ["Add & Norm", 572], ["Feed Forward", 624], ["Add & Norm", 702], ["Attention", 754], ["Add & Norm", 832], ["Masked Attention", 884], ["Embedding", 1040]], [536, 932]);
  line(ctx, [[262, 640], [262, 596], [500, 596], [500, 754]], 5, t.ink);
  arrow(ctx, 500, 754, 576, 754, 5, t.ink);
  // The encoder column stops at its hand-over
  ctx.fillStyle = t.ground;
  ctx.fillRect(252, 416, 20, 176);
  for (const cx of [262, 738]) {
    dot(ctx, cx, 974, 22, t.ground, t.ink);
    line(ctx, [[cx - 12, 974], [cx + 12, 974]], 5, t.ink);
    line(ctx, [[cx, 962], [cx, 986]], 5, t.ink);
  }
  ctx.fillStyle = t.ink;
  text(ctx, "N×", 72, 612, 44, font, "left", "italic 700");
  text(ctx, "N×", 940, 508, 44, font, "right", "italic 700");
}

/** Loss falls along one straight line in log-log space as compute grows. */
function scaling(ctx: Ctx, t: Tone, font: string) {
  const x0 = 150;
  const y1 = 1010;
  line(ctx, [[x0, 410], [x0, y1], [930, y1]], 6, t.ink);
  for (let i = 1; i < 7; i++) line(ctx, [[x0 + i * 112, y1], [x0 + i * 112, y1 + 14]], 4, t.ink);
  for (let i = 0; i < 6; i++) line(ctx, [[x0 - 14, 440 + i * 98], [x0, 440 + i * 98]], 4, t.ink);
  const law = (x: number) => 462 + (x - 170) * 0.6;
  const shades = ["#F0C56A", "#E8A054", "#DB7440", "#C8472E", "#A92A24", "#8A1F22"];
  shades.forEach((color, i) => {
    // Each model leaves the law once it is too small for the compute it is given
    const touch = 240 + i * 120;
    const pts: Array<[number, number]> = [];
    for (let x = Math.max(170, touch - 150); x <= 900; x += 6) {
      const d = x - touch;
      pts.push([x, d > 0 ? law(touch) + 28 * (1 - Math.exp(-d / 46)) : law(x) - (d * d) / 260]);
    }
    line(ctx, pts, 9, color);
  });
  ctx.setLineDash([22, 16]);
  line(ctx, [[176, law(176) + 24], [900, law(900) + 24]], 6, t.ink);
  ctx.setLineDash([]);
  ctx.fillStyle = t.ink;
  text(ctx, "compute", 540, 1062, 46, font, "center", "italic 700");
  ctx.save();
  ctx.translate(82, 700);
  ctx.rotate(-Math.PI / 2);
  text(ctx, "test loss", 0, 0, 46, font, "center", "italic 700");
  ctx.restore();
  text(ctx, "L ∝ C", 690, 470, 74, font, "center", "italic 700");
  text(ctx, "−α", 806, 440, 44, font, "center", "italic 700");
}

/** Activity forward in ink, error backward in the accent. */
function backprop(ctx: Ctx, t: Tone) {
  const layers = [4, 5, 5, 2].map((n, l) => Array.from({ length: n }, (_, i): [number, number] => [170 + l * 220, 730 + (i - (n - 1) / 2) * 138]));
  layers.slice(1).forEach((layer, l) =>
    layer.forEach((b, j) => layers[l].forEach((a, i) => line(ctx, [a, b], 2 + ((i * 7 + j * 5 + l) % 5) * 1.5, t.soft))),
  );
  const route = [layers[3][0], layers[2][1], layers[1][3], layers[0][2]];
  route.slice(1).forEach((b, i) => arrow(ctx, route[i][0] - 34, route[i][1], b[0] + 40, b[1], 13, t.accent));
  layers.forEach((layer) => layer.forEach(([x, y]) => dot(ctx, x, y, 35, route.some((r) => r[0] === x && r[1] === y) ? t.accent : t.ground, t.ink)));
}

/** Five convolutional volumes shrinking into three dense layers. */
function alexnet(ctx: Ctx, t: Tone) {
  const stages = [[250, 26], [190, 46], [140, 74], [112, 92], [112, 92], [112, 74]];
  ctx.save();
  ctx.translate(62, 108);
  ctx.scale(0.855, 0.855);
  let x = 0;
  stages.forEach(([size, depth], i) => {
    const k = 0.5;
    const y = 800 - size;
    const fill = i === 0 ? t.accent : t.soft;
    ctx.lineWidth = 5;
    ctx.strokeStyle = t.ink;
    const face = (pts: Array<[number, number]>, color: string) => {
      ctx.beginPath();
      pts.forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    };
    const s = size * k;
    const dy = size * 1.35;
    face([[x, y + s * 0.6], [x + s, y], [x + s, y + dy], [x, y + dy + s * 0.6]], fill);
    face([[x + s, y], [x + s + depth, y], [x + s + depth, y + dy], [x + s, y + dy]], t.ground);
    const w = s * 0.3;
    ctx.fillStyle = t.ink;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.4, y + dy * 0.55);
    ctx.lineTo(x + s * 0.4 + w, y + dy * 0.55 - w * 0.6);
    ctx.lineTo(x + s * 0.4 + w, y + dy * 0.55 + w * 0.5);
    ctx.lineTo(x + s * 0.4, y + dy * 0.55 + w * 1.1);
    ctx.fill();
    x += s + depth + 14;
  });
  [[330, 20], [330, 20], [190, 20]].forEach(([h, w], i) => {
    ctx.fillStyle = i === 2 ? t.accent : t.ink;
    ctx.fillRect(x + 6 + i * 36, 760 - h / 2, w, h);
  });
  ctx.restore();
}

/** Sound at the foot, stacked recurrent layers above, time running right. */
function recurrent(ctx: Ctx, t: Tone) {
  const rnd = seeded(3);
  for (let i = 0; i < 96; i++) {
    const x = 90 + i * 8.6;
    const a = (0.25 + Math.abs(Math.sin(i * 0.13) * Math.cos(i * 0.051 + 1))) * (0.5 + rnd() * 0.7) * 74;
    line(ctx, [[x, 1020 - a], [x, 1020 + a]], 5, t.accent);
  }
  const xs = [160, 330, 500, 670, 840];
  [860, 700, 540].forEach((y, l) => {
    xs.forEach((x, i) => {
      arrow(ctx, x, y + (l ? 122 : 84), x, y + 44, 6, t.ink);
      if (i < 4) arrow(ctx, x + 42, y, xs[i + 1] - 42, y, 6, t.accent);
      ctx.fillStyle = l === 1 ? t.soft : t.ground;
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(x - 40, y - 38, 80, 76, 14);
      ctx.fill();
      ctx.stroke();
    });
  });
  xs.forEach((x) => arrow(ctx, x, 500, x, 420, 6, t.ink));
}

/** king − man + woman ≈ queen */
function word2vec(ctx: Ctx, t: Tone, font: string) {
  for (let i = 0; i < 8; i++) {
    line(ctx, [[90, 420 + i * 88], [910, 420 + i * 88]], 2, t.soft);
    line(ctx, [[110 + i * 112, 400], [110 + i * 112, 1056]], 2, t.soft);
  }
  const p: Record<string, [number, number]> = { man: [230, 930], woman: [600, 1000], king: [340, 560], queen: [710, 630] };
  arrow(ctx, ...p.man, ...p.king, 12, t.ink);
  arrow(ctx, ...p.woman, ...p.queen, 12, t.ink);
  arrow(ctx, ...p.man, ...p.woman, 12, t.accent);
  arrow(ctx, ...p.king, ...p.queen, 12, t.accent);
  for (const [word, [x, y]] of Object.entries(p)) {
    dot(ctx, x, y, 18, word === "queen" ? t.accent : t.ink);
    ctx.fillStyle = t.ink;
    const above = y < 800;
    text(ctx, word, x + (word === "queen" ? 40 : 0), y + (above ? -56 : 56), 68, font, "center", "italic 700");
  }
}

/** Which French word looked at which English one: the diagonal bends where the languages do. */
function alignment(ctx: Ctx, t: Tone, font: string) {
  const en = ["the", "agreement", "on", "the", "European", "Economic", "Area"];
  const fr = ["l'", "accord", "sur", "la", "zone", "économique", "européenne"];
  const map = [0, 1, 2, 3, 6, 5, 4];
  const x0 = 330;
  const y0 = 570;
  const c = 78;
  fr.forEach((word, r) => {
    ctx.fillStyle = t.ink;
    text(ctx, word, x0 - 18, y0 + r * c + c / 2, 42, font, "right", "italic 700");
    en.forEach((_, k) => {
      const d = Math.abs(map[r] - k);
      ctx.globalAlpha = d === 0 ? 1 : d === 1 ? 0.3 : 0.07;
      ctx.fillStyle = d === 0 ? t.accent : t.ink;
      ctx.fillRect(x0 + k * c + 3, y0 + r * c + 3, c - 6, c - 6);
      ctx.globalAlpha = 1;
    });
  });
  en.forEach((word, k) => {
    ctx.save();
    ctx.translate(x0 + k * c + c * 0.55, y0 - 16);
    ctx.rotate(-0.95);
    ctx.fillStyle = t.ink;
    text(ctx, word, 0, 0, 42, font, "left", "italic 700");
    ctx.restore();
  });
}

/** One gate wakes two experts and leaves the rest asleep. */
function experts(ctx: Ctx, t: Tone, font: string) {
  const xs = [140, 284, 428, 572, 716, 860];
  const awake = [1, 4];
  xs.forEach((x, i) => {
    const on = awake.includes(i);
    line(ctx, [[500, 960], [x, 800]], on ? 12 : 4, on ? t.accent : t.soft);
    line(ctx, [[x, 640], [500, 480]], on ? 12 : 4, on ? t.accent : t.soft);
    ctx.fillStyle = on ? t.accent : t.ground;
    ctx.strokeStyle = on ? t.accent : t.soft;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x - 56, 640, 112, 160, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? t.ground : t.soft;
    text(ctx, String(i + 1), x, 724, 78, font, "center", "italic 700");
  });
  block(ctx, "gate", 500, 996, 240, 86, t.ink, t.ground, font, 60);
  dot(ctx, 500, 462, 44, t.ground, t.ink);
  ctx.fillStyle = t.ink;
  text(ctx, "Σ", 500, 464, 60, font);
}

/** A question fetches its pages before the model answers. */
function retrieval(ctx: Ctx, t: Tone, font: string) {
  const rnd = seeded(8);
  [0, 1, 2, 3].forEach((i) => {
    const x = 330 + i * 92;
    const y = 640 - i * 48;
    ctx.fillStyle = i === 3 ? t.accent : t.ink;
    ctx.strokeStyle = t.ground;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(x - 118, y - 140, 236, 300, 12);
    ctx.fill();
    ctx.stroke();
    for (let k = 0; k < 7; k++) line(ctx, [[x - 84, y - 92 + k * 34], [x - 84 + 90 + rnd() * 78, y - 92 + k * 34]], 8, t.ground);
  });
  block(ctx, "question", 220, 1000, 260, 90, t.ground, t.ink, font, 56);
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(90, 955, 260, 90);
  block(ctx, "generator", 750, 1000, 310, 100, t.ink, t.ground, font, 58);
  arrow(ctx, 220, 946, 270, 822, 11, t.accent);
  arrow(ctx, 640, 690, 740, 936, 11, t.accent);
  arrow(ctx, 356, 1000, 586, 1000, 8, t.ink);
}

/** Thought, action, observation, and round again. */
function react(ctx: Ctx, t: Tone, font: string) {
  const words = ["Thought", "Action", "Observation"];
  const cx = 500;
  const cy = 760;
  const R = 235;
  words.forEach((_, i) => {
    const a0 = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.5;
    const a1 = a0 + (Math.PI * 2) / 3 - 1.0;
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.stroke();
    const x = cx + Math.cos(a1) * R;
    const y = cy + Math.sin(a1) * R;
    arrow(ctx, x, y, x - Math.sin(a1 + 0.12) * 50, y + Math.cos(a1 + 0.12) * 50, 14, t.accent);
  });
  words.forEach((word, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    block(ctx, word, cx + Math.cos(a) * R * 1.06, cy + Math.sin(a) * R * 1.06, i === 2 ? 340 : 280, 100, i === 1 ? t.ink : t.soft, i === 1 ? t.ground : t.ink, font, 62);
  });
}

/** Two on easels beside the desk, then eight along the walls in the order the ideas arrived. */
export const PAPERS: Paper[] = [
  { id: "attention", title: ["Attention Is", "All You Need"], authors: "Vaswani, Shazeer, Parmar et al.", year: 2017, tone: SCARLET, figure: transformer },
  { id: "scaling", title: ["Scaling Laws for Neural", "Language Models"], authors: "Kaplan, McCandlish, Henighan et al.", year: 2020, tone: CREAM, figure: scaling },
  { id: "backprop", title: ["Learning representations by", "back-propagating errors"], authors: "Rumelhart, Hinton, Williams", year: 1986, tone: SAND, figure: backprop },
  { id: "alexnet", title: ["ImageNet Classification with", "Deep Convolutional Neural Networks"], authors: "Krizhevsky, Sutskever, Hinton", year: 2012, tone: ROUGE, figure: alexnet },
  { id: "speech", title: ["Speech Recognition with", "Deep Recurrent Neural Networks"], authors: "Graves, Mohamed, Hinton", year: 2013, tone: NIGHT, figure: recurrent },
  { id: "word2vec", title: ["Word Representations", "in Vector Space"], authors: "Mikolov, Chen, Corrado, Dean", year: 2013, tone: CREAM, figure: word2vec },
  { id: "alignment", title: ["Learning to Align", "and Translate"], authors: "Bahdanau, Cho, Bengio", year: 2014, tone: SCARLET, figure: alignment },
  { id: "experts", title: ["Sparsely-Gated", "Mixture-of-Experts"], authors: "Shazeer, Mirhoseini, Maziarz et al.", year: 2017, tone: NIGHT, figure: experts },
  { id: "rag", title: ["Retrieval-Augmented", "Generation"], authors: "Lewis, Perez, Piktus et al.", year: 2020, tone: SAND, figure: retrieval },
  { id: "react", title: ["ReAct: Reasoning", "and Acting"], authors: "Yao, Zhao, Yu et al.", year: 2022, tone: ROUGE, figure: react },
];

export function paintPaper(paper: Paper, width: number, fonts: CoverFonts) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round((width * H) / W);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const font = fonts.garamond;
  const { tone } = paper;
  ctx.scale(width / W, width / W);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.fillStyle = tone.ground;
  ctx.fillRect(0, 0, W, H);

  ctx.font = `700 100px ${font}`;
  const widest = Math.max(...paper.title.map((s) => ctx.measureText(s).width));
  const px = Math.min(118, (860 / widest) * 100);
  ctx.fillStyle = tone.ink;
  paper.title.forEach((s, i) => text(ctx, s, 70, 130 + px * 0.1 + i * px * 0.96, px, font, "left", i ? "italic 700" : "700"));
  paper.figure(ctx, tone, font);
  ctx.fillStyle = tone.ink;
  text(ctx, paper.authors, 70, 1186, 44, font, "left", "600");
  text(ctx, String(paper.year), 930, 1182, 78, font, "right", "italic 700");

  // Brush drag and a little varnish, so it reads as paint in a frame
  const rnd = seeded(paper.year + paper.id.length);
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,240,215,0.022)" : "rgba(40,10,5,0.03)";
    ctx.fillRect(rnd() * W - 60, rnd() * H, 60 + rnd() * 240, 2 + rnd() * 5);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, W * 0.45, W / 2, H / 2, W * 0.95);
  v.addColorStop(0, "rgba(30,8,4,0)");
  v.addColorStop(1, "rgba(30,8,4,0.34)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  return canvas;
}
