import type { CoverMotif, CoverTheme } from "@/content/archive";
import { seeded } from "../kit";

type Ctx = CanvasRenderingContext2D;
/** `top` is where the picture may begin: below the title on a cover, 0 in a frame. */
type Area = { w: number; h: number; top: number; theme: CoverTheme };

const TAU = Math.PI * 2;

function circle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, r), 0, TAU);
}

/** Printed dot shading: dot size follows `tone(x, y)` in 0..1. */
function halftone(
  ctx: Ctx,
  box: [number, number, number, number],
  step: number,
  color: string,
  tone: (x: number, y: number) => number,
) {
  const [x0, y0, x1, y1] = box;
  ctx.fillStyle = color;
  ctx.beginPath();
  let row = 0;
  for (let y = y0; y < y1; y += step * 0.866) {
    const shift = row++ % 2 ? step / 2 : 0;
    for (let x = x0 + shift; x < x1; x += step) {
      const r = Math.sqrt(Math.min(1, Math.max(0, tone(x, y)))) * step * 0.62;
      if (r < 0.4) continue;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
  }
  ctx.fill();
}

function eye(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w / 2;
  const cy = top + (h - top) * 0.52;
  ctx.fillStyle = theme.ink;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    const half = TAU / 36 / 4.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - half) * h, cy + Math.sin(a - half) * h);
    ctx.lineTo(cx + Math.cos(a + half) * h, cy + Math.sin(a + half) * h);
    ctx.fill();
  }
  const R = w * 0.4;
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? theme.accent : theme.ink;
    circle(ctx, cx + Math.sin(i * 0.9) * i * 1.6, cy, R * (1 - i * 0.062));
    ctx.fill();
  }
  // Almond of the eye
  const ew = R * 0.98;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - ew, cy);
  ctx.quadraticCurveTo(cx, cy - ew * 0.92, cx + ew, cy);
  ctx.quadraticCurveTo(cx, cy + ew * 0.78, cx - ew, cy);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.lineWidth = w * 0.02;
  ctx.strokeStyle = theme.ink;
  ctx.stroke();
  ctx.clip();
  halftone(ctx, [cx - ew, cy - ew, cx + ew, cy + ew], w / 70, theme.paper, (x, y) =>
    Math.max(0, (cy - y) / (ew * 0.75) + 0.15) * (0.4 + Math.abs(x - cx) / ew),
  );
  ctx.fillStyle = theme.paper;
  circle(ctx, cx, cy - ew * 0.04, ew * 0.4);
  ctx.fill();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = w * 0.006;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * ew * 0.2, cy - ew * 0.04 + Math.sin(a) * ew * 0.2);
    ctx.lineTo(cx + Math.cos(a) * ew * (i % 2 ? 0.38 : 0.31), cy - ew * 0.04 + Math.sin(a) * ew * (i % 2 ? 0.38 : 0.31));
    ctx.stroke();
  }
  ctx.fillStyle = theme.ink;
  circle(ctx, cx, cy - ew * 0.04, ew * 0.19);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  circle(ctx, cx + ew * 0.08, cy - ew * 0.13, ew * 0.055);
  ctx.fill();
  ctx.restore();
}

function staves(ctx: Ctx, { w, h, top, theme }: Area) {
  const moonY = top + (h - top) * 0.33;
  ctx.fillStyle = theme.accent;
  circle(ctx, w * 0.5, moonY, w * 0.27);
  ctx.fill();
  halftone(ctx, [w * 0.2, moonY - w * 0.3, w * 0.8, moonY + w * 0.3], w / 80, theme.paper, (x, y) => {
    const d = Math.hypot(x - w * 0.62, y - moonY - w * 0.12) / (w * 0.4);
    return Math.hypot(x - w * 0.5, y - moonY) < w * 0.275 ? (1 - d) * 0.75 : 0;
  });
  const wave = (x: number, line: number) => {
    const u = x / w;
    return (
      top + (h - top) * 0.62 +
      Math.sin(u * 5.4 + 0.4) * h * 0.055 * (1 + u) +
      (line - 2) * h * (0.018 + 0.03 * u * u)
    );
  };
  ctx.lineCap = "round";
  for (let line = 0; line < 5; line++) {
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = w * 0.0052;
    ctx.beginPath();
    for (let x = -10; x <= w + 10; x += 8) ctx.lineTo(x, wave(x, line));
    ctx.stroke();
  }
  const notes = [0.12, 0.24, 0.33, 0.47, 0.58, 0.71, 0.86];
  const heads: Array<[number, number]> = notes.map((u, i) => [u * w, wave(u * w, [3, 1, 2, 0, 3, 1, 2][i])]);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = w * 0.004;
  ctx.setLineDash([w * 0.012, w * 0.012]);
  ctx.beginPath();
  heads.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  heads.forEach(([x, y], i) => {
    const s = w * (0.02 + 0.012 * (x / w));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    ctx.fillStyle = i === 3 ? "#C8281E" : theme.ink;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.35, s, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = i === 3 ? "#C8281E" : theme.ink;
    ctx.lineWidth = w * 0.008;
    ctx.beginPath();
    ctx.moveTo(x + s * 1.15, y - s * 0.4);
    ctx.lineTo(x + s * 1.15, y - h * 0.13);
    ctx.stroke();
  });
}

function seats(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w / 2;
  const cy = h * 1.16;
  const r0 = h - top;
  // Stage light falling on the only seat that is taken
  const beam = ctx.createLinearGradient(0, top - h * 0.1, 0, h);
  beam.addColorStop(0, "rgba(239,228,203,0.0)");
  beam.addColorStop(1, "rgba(239,228,203,0.22)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(w * 0.72, top - h * 0.1);
  ctx.lineTo(w * 0.36, h);
  ctx.lineTo(w * 0.86, h);
  ctx.closePath();
  ctx.fill();
  for (let row = 0; row < 7; row++) {
    const r = r0 * (1.06 - row * 0.115);
    const size = w * (0.05 + row * 0.0062);
    const count = Math.floor((r * 1.7) / (size * 1.55));
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + ((i - (count - 1) / 2) * size * 1.55) / r;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (x < -size || x > w + size || y > h + size) continue;
      const taken = row === 3 && i === Math.floor(count * 0.6);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = taken ? theme.accent : theme.ink;
      const s = size;
      ctx.beginPath();
      ctx.roundRect(-s * 0.5, -s * 0.72, s, s * 0.86, [s * 0.36, s * 0.36, s * 0.08, s * 0.08]);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-s * 0.62, s * 0.2, s * 1.24, s * 0.34, s * 0.12);
      ctx.fill();
      if (!taken) {
        ctx.fillStyle = theme.paper;
        ctx.globalAlpha = 0.32 + row * 0.02;
        ctx.beginPath();
        ctx.roundRect(-s * 0.36, -s * 0.52, s * 0.72, s * 0.5, s * 0.2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  }
}

function manuscript(ctx: Ctx, { w, h, top, theme }: Area) {
  const gold = "#C79A3B";
  const m = w * 0.13;
  const y0 = top + (h - top) * 0.04;
  const size = w * 0.5;
  ctx.fillStyle = theme.accent;
  ctx.fillRect(m, y0, size, size);
  ctx.strokeStyle = gold;
  ctx.lineWidth = w * 0.014;
  ctx.strokeRect(m, y0, size, size);
  ctx.lineWidth = w * 0.004;
  ctx.strokeRect(m + w * 0.018, y0 + w * 0.018, size - w * 0.036, size - w * 0.036);
  // Vine scrolls behind the initial
  ctx.save();
  ctx.beginPath();
  ctx.rect(m + w * 0.02, y0 + w * 0.02, size - w * 0.04, size - w * 0.04);
  ctx.clip();
  ctx.strokeStyle = gold;
  ctx.lineWidth = w * 0.007;
  for (const [vx, vy, dir] of [[0.22, 0.25, 1], [0.78, 0.25, -1], [0.2, 0.76, -1], [0.8, 0.76, 1]]) {
    ctx.beginPath();
    for (let t = 0; t < 14; t += 0.15) {
      const r = size * 0.021 * t * 0.8;
      ctx.lineTo(m + size * vx + Math.cos(t * dir) * r, y0 + size * vy + Math.sin(t * dir) * r);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = theme.paper;
  ctx.font = `700 ${size * 0.98}px ${ctx.canvas.dataset.blackletter || "serif"}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("A", m + size / 2, y0 + size * 0.54);
  // Lines of text flowing around the initial
  const rnd = seeded(12);
  const lh = h * 0.0205;
  for (let y = y0 + lh * 0.4; y < h * 0.9; y += lh) {
    const beside = y < y0 + size + lh * 0.6;
    let x = beside ? m + size + w * 0.045 : m;
    const end = w - m;
    ctx.fillStyle = theme.ink;
    while (x < end - w * 0.02) {
      const word = Math.min(end - x, w * (0.02 + rnd() * 0.075));
      ctx.globalAlpha = 0.82;
      ctx.fillRect(x, y, word, lh * 0.34);
      for (let k = x; k < x + word - 3; k += w * 0.011) ctx.fillRect(k, y - lh * 0.2 * rnd(), w * 0.004, lh * 0.5);
      x += word + w * 0.013;
    }
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = gold;
  ctx.lineWidth = w * 0.006;
  ctx.beginPath();
  for (let y = y0; y < h * 0.9; y += 6) ctx.lineTo(m * 0.55 + Math.sin(y / (h * 0.022)) * w * 0.016, y);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const y = y0 + i * h * 0.062;
    if (y > h * 0.9) break;
    ctx.fillStyle = i % 2 ? theme.accent : "#9E6B43";
    ctx.beginPath();
    ctx.ellipse(m * 0.55 + (i % 2 ? 1 : -1) * w * 0.027, y, w * 0.021, w * 0.01, i % 2 ? -0.7 : 0.7, 0, TAU);
    ctx.fill();
  }
}

function tulip(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w * 0.5;
  const cy = top + (h - top) * 0.4;
  const R = w * 0.36;
  // Stem and leaves
  ctx.lineCap = "round";
  ctx.strokeStyle = "#8A5C3C";
  ctx.lineWidth = w * 0.022;
  ctx.beginPath();
  ctx.moveTo(cx, cy + R * 0.42);
  ctx.quadraticCurveTo(cx + w * 0.05, cy + R * 1.4, cx - w * 0.015, h + 20);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? "#6B4630" : "#A6754C";
    ctx.beginPath();
    ctx.moveTo(cx, h + 10);
    ctx.bezierCurveTo(cx + side * w * 0.12, h * 0.95, cx + side * w * 0.34, cy + R * 1.35, cx + side * w * 0.27, cy + R * 0.98);
    ctx.bezierCurveTo(cx + side * w * 0.2, cy + R * 1.5, cx + side * w * 0.05, h * 0.92, cx, h + 10);
    ctx.fill();
  }
  // Striped "Semper Augustus" petals
  const petal = (dx: number, lean: number, wide: number, tall: number, tint: string) => {
    ctx.save();
    ctx.translate(cx + dx, cy + R * 0.46);
    ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wide, -tall * 0.2, -wide * 0.95, -tall * 0.78, 0, -tall);
    ctx.bezierCurveTo(wide * 0.95, -tall * 0.78, wide, -tall * 0.2, 0, 0);
    ctx.fillStyle = tint;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = theme.accent;
    for (let i = -7; i <= 7; i++) {
      ctx.lineWidth = w * (0.004 + (Math.abs(i * 7) % 5) * 0.0026);
      ctx.beginPath();
      ctx.moveTo(i * wide * 0.03, 0);
      ctx.bezierCurveTo(i * wide * 0.2, -tall * 0.3, i * wide * 0.19, -tall * 0.62, i * wide * 0.06 + Math.sin(i * 3) * wide * 0.06, -tall * (0.8 + 0.18 * Math.abs(Math.sin(i * 2.3))));
      ctx.stroke();
    }
    halftone(ctx, [-wide, -tall, wide, 0], w / 110, "#6E1512", (_x, y) => (1 + y / tall) * 0.55 - 0.08);
    ctx.restore();
  };
  petal(-R * 0.16, -0.36, R * 0.36, R * 0.98, "#E6D3B8");
  petal(R * 0.16, 0.36, R * 0.36, R * 0.98, "#E0CBAE");
  petal(0, 0, R * 0.42, R * 1.02, "#F4E6CF");
  petal(-R * 0.2, -0.2, R * 0.32, R * 0.8, "#EFDDC2");
  petal(R * 0.22, 0.24, R * 0.3, R * 0.76, "#EAD6BA");
  // The bubble
  const film = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.2, cx, cy, R * 1.12);
  film.addColorStop(0, "rgba(255,255,255,0)");
  film.addColorStop(0.82, "rgba(240,226,204,0.04)");
  film.addColorStop(0.95, "rgba(217,177,92,0.32)");
  film.addColorStop(1, "rgba(240,226,204,0.6)");
  ctx.fillStyle = film;
  circle(ctx, cx, cy, R * 1.12);
  ctx.fill();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = w * 0.004;
  ctx.stroke();
  ctx.lineWidth = w * 0.013;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.99, Math.PI * 1.1, Math.PI * 1.36);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.99, Math.PI * 0.18, Math.PI * 0.27);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function branches(ctx: Ctx, { w, h, top, theme }: Area) {
  const baseY = h * 0.915;
  ctx.fillStyle = theme.accent;
  circle(ctx, w * 0.5, top + (h - top) * 0.36, w * 0.36);
  ctx.fill();
  const rnd = seeded(41);
  const tips: Array<[number, number]> = [];
  const grow = (x: number, y: number, a: number, len: number, wide: number, depth: number) => {
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = wide;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a - 0.2) * len * 0.5, y + Math.sin(a - 0.2) * len * 0.5, x2, y2);
    ctx.stroke();
    if (depth === 0) {
      tips.push([x2, y2]);
      return;
    }
    const spread = 0.34 + rnd() * 0.2;
    grow(x2, y2, a - spread, len * (0.7 + rnd() * 0.12), wide * 0.64, depth - 1);
    grow(x2, y2, a + spread * (0.7 + rnd() * 0.5), len * (0.7 + rnd() * 0.12), wide * 0.64, depth - 1);
    if (rnd() > 0.72) grow(x2, y2, a, len * 0.6, wide * 0.5, depth - 1);
  };
  const reach = Math.min((h - top) * 0.22, w * 0.27);
  grow(w * 0.5, baseY, -Math.PI / 2, reach, w * 0.062, 5);
  tips.forEach(([x, y], i) => {
    ctx.fillStyle = i % 5 === 0 ? theme.accent : theme.paper;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = w * 0.005;
    circle(ctx, x, y, w * (i % 5 === 0 ? 0.017 : 0.012));
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = theme.ink;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, baseY + h * 0.012, w * 0.4, h * 0.013, 0, 0, TAU);
  ctx.fill();
}

function nautilus(ctx: Ctx, { w, h, top, theme }: Area) {
  const R = Math.min(w * 0.55, (h - top) * 0.56);
  const cx = w * 0.5 - R * 0.21;
  const cy = top + (h - top) * 0.47 + R * 0.16;
  const b = 0.176;
  const turns = TAU * 3;
  const phase = -0.32;
  const inner = Math.exp(-b * TAU);
  const point = (t: number, k = 1): [number, number] => {
    const r = R * Math.exp(b * (t - turns)) * k;
    return [cx + Math.cos(t + phase) * r, cy + Math.sin(t + phase) * r];
  };
  // Golden-section scaffolding behind the shell
  ctx.strokeStyle = "#C79A3B";
  ctx.lineWidth = w * 0.0028;
  for (const k of [1, 0.576, 0.332, 0.19]) {
    circle(ctx, cx, cy, R * k);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, h * 0.93);
  ctx.stroke();

  ctx.beginPath();
  for (let t = turns - TAU; t <= turns; t += 0.03) ctx.lineTo(...point(t));
  ctx.closePath();
  ctx.fillStyle = theme.ink;
  ctx.fill();
  // Chambers, each cut from the last by the same ratio
  let t0 = turns - 0.05;
  for (let i = 0; i < 40 && t0 > TAU * 0.6; i++) {
    const span = i === 0 ? 1.15 : 0.3;
    const t1 = t0 - span;
    ctx.beginPath();
    for (let t = t0; t >= t1; t -= 0.02) ctx.lineTo(...point(t, 0.96));
    for (let u = 0; u <= 1; u += 0.1) {
      ctx.lineTo(...point(t1 - 0.2 * Math.sin(u * Math.PI), mix(0.96, inner * 1.05, u)));
    }
    for (let t = t1; t <= t0; t += 0.02) ctx.lineTo(...point(t, inner * 1.05));
    for (let u = 1; u >= 0; u -= 0.1) {
      ctx.lineTo(...point(t0 - (i === 0 ? 0 : 0.2) * Math.sin(u * Math.PI), mix(0.96, inner * 1.05, u)));
    }
    ctx.closePath();
    ctx.fillStyle = i === 0 ? "#D4AF5A" : i % 2 ? "#F6ECD9" : "#D9A98A";
    ctx.fill();
    t0 = t1 - 0.045;
  }
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function stars(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w * 0.5;
  const cy = top + (h - top) * 0.42;
  const rnd = seeded(88);
  ctx.lineCap = "round";
  // Long-exposure star trails around the pole
  for (let i = 0; i < 120; i++) {
    const r = w * (0.03 + rnd() * 0.75);
    const a = rnd() * TAU;
    ctx.globalAlpha = 0.25 + rnd() * 0.7;
    ctx.strokeStyle = rnd() > 0.8 ? theme.accent : theme.ink;
    ctx.lineWidth = w * (0.0015 + rnd() * 0.0045);
    ctx.beginPath();
    ctx.arc(cx, cy, r, a, a + 0.25 + rnd() * 0.85);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU - Math.PI / 2;
    const r = i % 4 === 0 ? w * 0.13 : i % 2 === 0 ? w * 0.06 : w * 0.02;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.fill();
  const ridge = (base: number, amp: number, color: string, seed: number) => {
    const r = seeded(seed);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    let y = base;
    for (let x = 0; x <= w + 40; x += w / 16) {
      y = base + (r() - 0.5) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  };
  ridge(h * 0.84, h * 0.09, "#6A1D20", 4);
  ridge(h * 0.9, h * 0.06, "#170709", 9);
  // A small figure with a ladder, looking up
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = w * 0.005;
  const lx = w * 0.62;
  const ly = h * 0.89;
  for (const o of [0, w * 0.035]) {
    ctx.beginPath();
    ctx.moveTo(lx + o, ly);
    ctx.lineTo(lx + o - w * 0.07, ly - h * 0.17);
    ctx.stroke();
  }
  for (let i = 1; i < 10; i++) {
    const u = i / 10;
    ctx.beginPath();
    ctx.moveTo(lx - w * 0.07 * u, ly - h * 0.17 * u);
    ctx.lineTo(lx + w * 0.035 - w * 0.07 * u, ly - h * 0.17 * u);
    ctx.stroke();
  }
  ctx.fillStyle = theme.ink;
  circle(ctx, w * 0.55, ly - h * 0.034, w * 0.0125);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(w * 0.538, ly - h * 0.026, w * 0.025, h * 0.03, w * 0.008);
  ctx.fill();
}

function skyline(ctx: Ctx, { w, h, top, theme }: Area) {
  const base = h * 0.93;
  const cy = top + (h - top) * 0.36;
  ctx.fillStyle = theme.accent;
  circle(ctx, w * 0.62, cy, w * 0.27);
  ctx.fill();
  const heights = [0.24, 0.38, 0.31, 0.52, 0.44, 0.66, 0.58, 0.82];
  const gap = w * 0.018;
  const bw = (w * 0.84 - gap * 7) / 8;
  heights.forEach((v, i) => {
    const x = w * 0.08 + i * (bw + gap);
    const bh = v * (base - top) * 0.92;
    ctx.fillStyle = i === 5 ? theme.accent : theme.ink;
    ctx.fillRect(x, base - bh, bw, bh);
    // Lit windows turn the bar chart into a street
    const r = seeded(20 + i);
    for (let y = base - bh + bw * 0.3; y < base - bw * 0.3; y += bw * 0.36) {
      for (let c = 0; c < 3; c++) {
        if (r() < 0.45) continue;
        ctx.fillStyle = i === 5 ? theme.paper : r() > 0.8 ? "#D4AF5A" : theme.paper;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(x + bw * (0.16 + c * 0.25), y, bw * 0.15, bw * 0.19);
        ctx.globalAlpha = 1;
      }
    }
  });
  ctx.fillStyle = theme.ink;
  ctx.fillRect(w * 0.05, base, w * 0.9, h * 0.006);
  ctx.strokeStyle = theme.paper;
  ctx.lineWidth = w * 0.013;
  ctx.lineJoin = "round";
  ctx.beginPath();
  heights.forEach((v, i) =>
    ctx.lineTo(w * 0.08 + bw / 2 + i * (bw + gap), base - v * (base - top) * 0.92 - h * 0.045),
  );
  ctx.stroke();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = w * 0.006;
  ctx.stroke();
}

function anvil(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w * 0.5;
  const cy = top + (h - top) * 0.6;
  const rnd = seeded(33);
  const glow = ctx.createRadialGradient(cx, cy - h * 0.06, 0, cx, cy - h * 0.06, w * 0.62);
  glow.addColorStop(0, "rgba(255,170,70,0.95)");
  glow.addColorStop(0.25, "rgba(224,89,42,0.62)");
  glow.addColorStop(1, "rgba(224,89,42,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const a = -Math.PI * (0.04 + rnd() * 0.92);
    const r0 = w * (0.05 + rnd() * 0.16);
    const r1 = r0 + w * (0.05 + rnd() * 0.32);
    ctx.strokeStyle = rnd() > 0.55 ? theme.ink : theme.accent;
    ctx.lineWidth = w * (0.002 + rnd() * 0.006);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy - h * 0.06 + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy - h * 0.06 + Math.sin(a) * r1);
    ctx.stroke();
  }
  const s = w * 0.34;
  const y = cy - s * 0.1;
  ctx.fillStyle = "#0B0808";
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = w * 0.006;
  ctx.beginPath();
  ctx.moveTo(cx - s * 1.18, y - s * 0.04);
  ctx.quadraticCurveTo(cx - s * 0.8, y - s * 0.02, cx - s * 0.62, y - s * 0.16);
  ctx.lineTo(cx + s * 0.95, y - s * 0.16);
  ctx.lineTo(cx + s * 0.95, y + s * 0.12);
  ctx.quadraticCurveTo(cx + s * 0.42, y + s * 0.16, cx + s * 0.34, y + s * 0.52);
  ctx.quadraticCurveTo(cx + s * 0.36, y + s * 0.72, cx + s * 0.72, y + s * 0.8);
  ctx.lineTo(cx + s * 0.72, y + s * 0.98);
  ctx.lineTo(cx - s * 0.72, y + s * 0.98);
  ctx.lineTo(cx - s * 0.72, y + s * 0.8);
  ctx.quadraticCurveTo(cx - s * 0.36, y + s * 0.72, cx - s * 0.34, y + s * 0.52);
  ctx.quadraticCurveTo(cx - s * 0.44, y + s * 0.22, cx - s * 1.18, y - s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD08A";
  ctx.fillRect(cx - s * 0.34, y - s * 0.23, s * 0.72, s * 0.075);
  ctx.fillStyle = "#0B0808";
  ctx.fillRect(cx - s * 0.98, y + s * 0.98, s * 1.96, h);
}

function cranes(ctx: Ctx, { w, h, top, theme }: Area) {
  ctx.fillStyle = theme.accent;
  circle(ctx, w * 0.36, top + (h - top) * 0.34, w * 0.25);
  ctx.fill();
  // A crane in profile: trailing legs, long neck, wings lifted or pressed down
  const bird = (x: number, y: number, s: number, lift: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12);
    ctx.fillStyle = theme.ink;
    ctx.beginPath();
    ctx.moveTo(-s * 1.5, s * 0.16);
    ctx.quadraticCurveTo(-s * 0.7, s * 0.02, -s * 0.38, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.2, s * 0.42, -s * 0.07);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.02, s * 1.2, -s * 0.2);
    ctx.lineTo(s * 1.58, -s * 0.17);
    ctx.lineTo(s * 1.24, -s * 0.09);
    ctx.quadraticCurveTo(s * 0.9, s * 0.09, s * 0.4, s * 0.1);
    ctx.quadraticCurveTo(0, s * 0.22, -s * 0.4, s * 0.09);
    ctx.quadraticCurveTo(-s * 0.8, s * 0.1, -s * 1.5, s * 0.16);
    ctx.fill();
    const wing = (dir: number, reach: number, sweep: number) => {
      ctx.beginPath();
      ctx.moveTo(s * 0.36, -s * 0.05);
      ctx.bezierCurveTo(s * 0.42, dir * s * 0.5, s * (0.1 - sweep), dir * s * reach * 0.85, -s * (0.35 + sweep), dir * s * reach);
      for (let f = 1; f <= 5; f++) {
        const u = f / 5;
        ctx.lineTo(-s * (0.35 + sweep) + s * u * 0.12 - s * 0.16 * (1 - u), dir * s * reach * (1 - u * 0.62));
        ctx.lineTo(-s * (0.24 + sweep * (1 - u)) + s * u * 0.06, dir * s * reach * (1 - u * 0.66));
      }
      ctx.lineTo(-s * 0.36, 0);
      ctx.fill();
    };
    wing(-1, 1.15 * lift, 0.28);
    wing(lift > 0.8 ? -1 : 1, 0.8, -0.1);
    ctx.restore();
    ctx.fillStyle = theme.accent;
    circle(ctx, x + s * 1.17, y - s * 0.36, s * 0.055);
    ctx.fill();
  };
  const flock: Array<[number, number, number, number]> = [
    [0.66, 0.2, 0.135, 1],
    [0.36, 0.36, 0.115, 0.7],
    [0.8, 0.44, 0.1, 0.72],
    [0.53, 0.56, 0.085, 1],
    [0.2, 0.62, 0.07, 0.7],
    [0.76, 0.66, 0.06, 1],
  ];
  for (const [x, y, s, lift] of flock) bird(w * x, top + (h - top) * y, w * s, lift);
  // The far shore: a ruled, ordered sea
  for (let i = 0; i < 17; i++) {
    const y = h * 0.8 + i * i * h * 0.00062 + i * h * 0.0035;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = w * (0.0025 + i * 0.0006);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      ctx.lineTo(x, y + Math.sin(x / (w * 0.05) + i * 1.3) * h * 0.0022 * (1 + i * 0.1));
    }
    ctx.stroke();
  }
}

function dial(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w * 0.5;
  const cy = top + (h - top) * 0.47;
  const R = Math.min(w * 0.41, (h - top) * 0.42);
  const ring = (r: number, lw: number, color = theme.accent) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w * lw;
    circle(ctx, cx, cy, r);
    ctx.stroke();
  };
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  circle(ctx, cx + w * 0.012, cy + w * 0.016, R * 1.02);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  circle(ctx, cx, cy, R);
  ctx.fill();
  ctx.fillStyle = theme.paper;
  circle(ctx, cx, cy, R * 0.95);
  ctx.fill();
  ring(R * 0.8, 0.003);
  ring(R * 0.56, 0.005);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU;
    const long = i % 6 === 0;
    ctx.strokeStyle = long ? theme.ink : theme.accent;
    ctx.lineWidth = w * (long ? 0.006 : 0.0025);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92);
    ctx.lineTo(cx + Math.cos(a) * R * (long ? 0.8 : 0.86), cy + Math.sin(a) * R * (long ? 0.8 : 0.86));
    ctx.stroke();
  }
  ctx.fillStyle = theme.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${R * 0.12}px Georgia, serif`;
  ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => {
    const a = (i / 12) * TAU - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * R * 0.68, cy + Math.sin(a) * R * 0.68);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(n, 0, 0);
    ctx.restore();
  });
  // Eccentric ring of an astrolabe
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = w * 0.01;
  circle(ctx, cx + R * 0.12, cy - R * 0.14, R * 0.36);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    ctx.fillStyle = i === 2 ? "#D9432C" : theme.accent;
    circle(ctx, cx + R * 0.12 + Math.cos(a) * R * 0.36, cy - R * 0.14 + Math.sin(a) * R * 0.36, w * (i === 2 ? 0.022 : 0.012));
    ctx.fill();
  }
  const hand = (a: number, len: number, wide: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = theme.ink;
    ctx.beginPath();
    ctx.moveTo(-len * 0.2, 0);
    ctx.lineTo(0, -wide);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, wide);
    ctx.fill();
    ctx.restore();
  };
  hand(-0.9, R * 0.78, R * 0.03);
  hand(-2.3, R * 0.5, R * 0.045);
  ctx.fillStyle = theme.accent;
  circle(ctx, cx, cy, R * 0.05);
  ctx.fill();
}

function owl(ctx: Ctx, { w, h, top, theme }: Area) {
  const cx = w * 0.5;
  const s = Math.min(w * 0.33, (h - top) * 0.3);
  const cy = top + (h - top) * 0.38;
  ctx.fillStyle = theme.accent;
  circle(ctx, cx, cy + s * 0.1, s * 1.18);
  ctx.fill();
  ctx.fillStyle = theme.ink;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.78, cy - s * 0.95);
  ctx.quadraticCurveTo(cx, cy - s * 0.55, cx + s * 0.78, cy - s * 0.95);
  ctx.bezierCurveTo(cx + s * 0.95, cy, cx + s * 0.85, cy + s * 1.1, cx, cy + s * 1.5);
  ctx.bezierCurveTo(cx - s * 0.85, cy + s * 1.1, cx - s * 0.95, cy, cx - s * 0.78, cy - s * 0.95);
  ctx.fill();
  // Feather scales on the breast
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = w * 0.005;
  for (let row = 0; row < 6; row++) {
    const y = cy + s * (0.42 + row * 0.15);
    const count = 6 - row;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(cx + (i - (count - 1) / 2) * s * 0.2, y, s * 0.1, 0, Math.PI);
      ctx.stroke();
    }
  }
  for (const side of [-1, 1]) {
    const x = cx + side * s * 0.34;
    const y = cy - s * 0.18;
    ctx.fillStyle = theme.accent;
    circle(ctx, x, y, s * 0.33);
    ctx.fill();
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = w * 0.004;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * s * 0.22, y + Math.sin(a) * s * 0.22);
      ctx.lineTo(x + Math.cos(a) * s * 0.31, y + Math.sin(a) * s * 0.31);
      ctx.stroke();
    }
    ctx.fillStyle = "#D39B2E";
    circle(ctx, x, y, s * 0.19);
    ctx.fill();
    ctx.fillStyle = theme.ink;
    circle(ctx, x, y, s * 0.11);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    circle(ctx, x + s * 0.04, y - s * 0.05, s * 0.03);
    ctx.fill();
  }
  ctx.fillStyle = "#D39B2E";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.08, cy - s * 0.04);
  ctx.lineTo(cx + s * 0.08, cy - s * 0.04);
  ctx.lineTo(cx, cy + s * 0.2);
  ctx.fill();
  // The open book it stands on
  const by = cy + s * 1.62;
  for (const side of [-1, 1]) {
    ctx.fillStyle = theme.accent;
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = w * 0.007;
    ctx.beginPath();
    ctx.moveTo(cx, by - s * 0.1);
    ctx.bezierCurveTo(cx + side * s * 0.4, by - s * 0.34, cx + side * s * 0.9, by - s * 0.22, cx + side * s * 1.2, by - s * 0.12);
    ctx.lineTo(cx + side * s * 1.2, by + s * 0.2);
    ctx.bezierCurveTo(cx + side * s * 0.9, by + s * 0.1, cx + side * s * 0.4, by, cx, by + s * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

const MOTIFS: Record<CoverMotif, (ctx: Ctx, area: Area) => void> = {
  eye,
  staves,
  seats,
  manuscript,
  tulip,
  branches,
  nautilus,
  stars,
  skyline,
  anvil,
  cranes,
  dial,
  owl,
};

export function drawMotif(ctx: Ctx, area: Area) {
  ctx.save();
  ctx.fillStyle = area.theme.paper;
  ctx.fillRect(0, 0, area.w, area.h);
  MOTIFS[area.theme.motif](ctx, area);
  ctx.restore();
}
