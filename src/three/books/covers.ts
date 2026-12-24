import { formatMonth, type ArchiveVolume, type CoverFace } from "@/content/archive";
import { seeded } from "../kit";
import { drawMotif } from "./motifs";

type Ctx = CanvasRenderingContext2D;

export type CoverFonts = Record<CoverFace | "mono", string>;

const FONT_VARIABLES: Record<CoverFace | "mono", string> = {
  poster: "--font-poster",
  didone: "--font-didone",
  garamond: "--font-cormorant",
  blackletter: "--font-blackletter",
  mincho: "--font-shippori",
  mono: "--font-jetbrains",
};

const FACE_WEIGHT: Record<CoverFace, string> = {
  poster: "400",
  didone: "italic 700",
  garamond: "italic 700",
  blackletter: "700",
  mincho: "800",
};

/** Waits for the cover faces, because canvas text silently falls back otherwise. */
export async function loadCoverFonts(): Promise<CoverFonts> {
  const style = getComputedStyle(document.documentElement);
  const fonts = {} as CoverFonts;
  for (const key of Object.keys(FONT_VARIABLES) as Array<keyof CoverFonts>) {
    fonts[key] = style.getPropertyValue(FONT_VARIABLES[key]).trim() || "Georgia, serif";
  }
  await Promise.allSettled([
    ...(Object.keys(FACE_WEIGHT) as CoverFace[]).map((face) =>
      document.fonts.load(`${FACE_WEIGHT[face]} 80px ${fonts[face]}`),
    ),
    document.fonts.load(`700 40px ${fonts.mono}`),
  ]);
  return fonts;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext("2d", { willReadFrequently: false }) as Ctx];
}

function fitText(ctx: Ctx, text: string, font: (px: number) => string, maxWidth: number, maxPx: number) {
  ctx.font = font(100);
  const px = Math.min(maxPx, (maxWidth / ctx.measureText(text).width) * 100);
  ctx.font = font(px);
  return px;
}

/** Paper fibre, scuffed edges and faded ink, so nothing looks freshly rendered. */
function age(ctx: Ctx, w: number, h: number, seed: number, scuff: string) {
  const rnd = seeded(seed);
  const [grain, g] = makeCanvas(256, 256);
  const image = g.createImageData(256, 256);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = rnd() * 255;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
    image.data[i + 3] = 34;
  }
  g.putImageData(image, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = ctx.createPattern(grain, "repeat") as CanvasPattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  ctx.fillStyle = scuff;
  const nick = (x: number, y: number, r: number) => {
    ctx.globalAlpha = 0.25 + rnd() * 0.5;
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.4 + rnd()), r * (0.3 + rnd() * 0.6), rnd() * 3, 0, 7);
    ctx.fill();
  };
  const perimeter = Math.round((w + h) / 6);
  for (let i = 0; i < perimeter; i++) {
    const u = rnd();
    const inset = rnd() * rnd() * 7;
    const r = 0.8 + rnd() * 2.6;
    if (rnd() < w / (w + h)) nick(u * w, rnd() < 0.5 ? inset : h - inset, r);
    else nick(rnd() < 0.5 ? inset : w - inset, u * h, r);
  }
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    for (let i = 0; i < 46; i++) nick(cx + (rnd() - 0.5) * 54, cy + (rnd() - 0.5) * 54, 1.5 + rnd() * 5);
  }
  ctx.globalAlpha = 1;

  const vignette = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  vignette.addColorStop(0, "rgba(30,12,6,0)");
  vignette.addColorStop(1, "rgba(30,12,6,0.3)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

function seal(ctx: Ctx, x: number, y: number, size: number, color: string, font: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.07;
  ctx.strokeRect(x, y, size * 1.42, size);
  ctx.fillStyle = color;
  ctx.font = `700 ${size * 0.62}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("IK", x + size * 0.71, y + size * 0.54);
}

export type PrintedVolume = { cover: HTMLCanvasElement; spine: HTMLCanvasElement; titlePage: HTMLCanvasElement; frontispiece: HTMLCanvasElement };

export const COVER_RATIO = 1.5;
export const SPINE_RATIO = 0.2;

export function printVolume(volume: ArchiveVolume, fonts: CoverFonts, width: number, seed: number): PrintedVolume {
  const { cover: theme } = volume;
  const height = Math.round(width * COVER_RATIO);
  const [cover, ctx] = makeCanvas(width, height);
  cover.dataset.blackletter = fonts.blackletter;

  const face = (px: number) => `${FACE_WEIGHT[theme.face]} ${px}px ${fonts[theme.face]}`;
  const margin = width * 0.085;
  const inner = width - margin * 2;

  // Measure the title first: the picture starts where it ends.
  const longest = theme.lines.reduce((a, b) => {
    ctx.font = face(100);
    return ctx.measureText(a).width > ctx.measureText(b).width ? a : b;
  });
  const cap = theme.lines.length === 1 ? width * 0.25 : width * 0.22;
  const px = fitText(ctx, longest, face, inner, cap);
  const leading = px * (theme.face === "poster" ? 1.02 : 0.9);
  const titleTop = height * 0.082;
  const titleBottom = titleTop + leading * theme.lines.length;

  drawMotif(ctx, { w: width, h: height, top: titleBottom + height * 0.01, theme });

  // A tint of paper behind the title keeps full-bleed rays off the lettering.
  if (theme.motif === "eye" || theme.motif === "stars") {
    const fade = ctx.createLinearGradient(0, 0, 0, titleBottom + height * 0.06);
    fade.addColorStop(0, theme.paper);
    fade.addColorStop(0.82, theme.paper);
    fade.addColorStop(1, `${theme.paper}00`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, titleBottom + height * 0.06);
  }

  const titleInk = theme.motif === "eye" ? theme.accent : theme.ink;
  ctx.fillStyle = titleInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 ${width * 0.0235}px ${fonts.mono}`;
  ctx.letterSpacing = `${width * 0.006}px`;
  ctx.fillText(volume.domain, width / 2, height * 0.052);
  ctx.letterSpacing = "0px";
  ctx.font = face(px);
  theme.lines.forEach((line, i) => ctx.fillText(line, width / 2, titleTop + leading * (i + 0.84)));

  const footInk = titleInk;
  const footBand = height * 0.052;
  const footerOnPicture = ["seats", "skyline", "anvil", "stars", "tulip", "eye", "cranes"].includes(theme.motif);
  if (footerOnPicture) {
    ctx.fillStyle = theme.motif === "eye" ? theme.ink : theme.paper;
    ctx.fillRect(0, height - footBand * 1.35, width, footBand * 1.35);
  }
  ctx.fillStyle = footInk;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${width * 0.022}px ${fonts.mono}`;
  ctx.fillText(formatMonth(volume.started).toUpperCase(), margin * 0.8, height - footBand * 0.68);
  seal(ctx, width - margin * 0.8 - width * 0.071, height - footBand * 0.68 - width * 0.025, width * 0.05, footInk, fonts.mono);
  age(ctx, width, height, seed, "#E9DDC6");

  // Spine
  const sw = Math.round(height * SPINE_RATIO);
  const [spine, s] = makeCanvas(sw, height);
  s.fillStyle = theme.paper;
  s.fillRect(0, 0, sw, height);
  const artHeight = sw * 1.25;
  const crop = width * 0.62;
  const focus = titleBottom + (height - titleBottom) * 0.42;
  s.drawImage(cover, (width - crop) / 2, focus - (crop * 1.25) / 2, crop, crop * 1.25, 0, 0, sw, artHeight);
  s.fillStyle = theme.ink;
  s.fillRect(0, artHeight, sw, height * 0.004);
  s.save();
  s.translate(sw / 2, artHeight + (height * 0.86 - artHeight) / 2);
  s.rotate(Math.PI / 2);
  s.textAlign = "center";
  s.textBaseline = "middle";
  s.fillStyle = titleInk;
  fitText(s, theme.spine, face, (height * 0.86 - artHeight) * 0.9, sw * 0.62);
  s.fillText(theme.spine, 0, sw * 0.03);
  s.restore();
  s.textAlign = "center";
  s.font = `700 ${sw * 0.13}px ${fonts.mono}`;
  s.fillText(volume.started.slice(0, 4), sw / 2, height * 0.89);
  seal(s, sw / 2 - sw * 0.2, height * 0.918, sw * 0.28, titleInk, fonts.mono);
  age(s, sw, height, seed + 50, "#E9DDC6");

  // Title page, seen when the book opens
  const pw = Math.round(width * 0.75);
  const ph = Math.round(pw * COVER_RATIO);
  const [titlePage, t] = makeCanvas(pw, ph);
  t.fillStyle = "#F3EAD8";
  t.fillRect(0, 0, pw, ph);
  t.strokeStyle = "#7C1D1A";
  t.lineWidth = pw * 0.004;
  t.strokeRect(pw * 0.08, ph * 0.055, pw * 0.84, ph * 0.89);
  t.lineWidth = pw * 0.0015;
  t.strokeRect(pw * 0.095, ph * 0.065, pw * 0.81, ph * 0.87);
  t.fillStyle = "#1C1514";
  t.textAlign = "center";
  t.textBaseline = "alphabetic";
  fitText(t, longest, face, pw * 0.66, pw * 0.17);
  const tLeading = Math.min(pw * 0.17, parseFloat(t.font.match(/([\d.]+)px/)?.[1] ?? "80")) * 0.98;
  theme.lines.forEach((line, i) => t.fillText(line, pw / 2, ph * 0.2 + tLeading * i));
  t.save();
  const plate = pw * 0.46;
  const plateY = ph * 0.2 + tLeading * theme.lines.length - tLeading * 0.35;
  t.globalCompositeOperation = "multiply";
  t.drawImage(cover, (width - crop) / 2, focus - crop / 2, crop, crop, pw / 2 - plate / 2, plateY, plate, plate);
  t.restore();
  t.strokeStyle = "#1C1514";
  t.lineWidth = pw * 0.004;
  t.strokeRect(pw / 2 - plate / 2, plateY, plate, plate);
  t.fillStyle = "#7C1D1A";
  t.font = `italic 600 ${pw * 0.043}px ${fonts.garamond}`;
  wrap(t, volume.headline, pw * 0.66).forEach((line, i) =>
    t.fillText(line, pw / 2, plateY + plate + ph * 0.062 + i * pw * 0.052),
  );
  t.fillStyle = "#1C1514";
  t.font = `700 ${pw * 0.021}px ${fonts.mono}`;
  t.fillText("ISHAN KUMAR", pw / 2, ph * 0.875);
  t.fillText(`BENGALURU · ${volume.started.slice(0, 4)}`, pw / 2, ph * 0.9);
  age(t, pw, ph, seed + 90, "#D9C9A8");

  gutter(t, pw, ph, 0);

  // Frontispiece: the picture alone, tipped in on the facing page
  const [frontispiece, f] = makeCanvas(pw, ph);
  f.fillStyle = "#F0E6D2";
  f.fillRect(0, 0, pw, ph);
  const painting = paintMotif(volume, Math.round(pw * 0.72), Math.round(ph * 0.7), seed + 7, fonts.blackletter);
  f.shadowColor = "rgba(50,24,12,0.4)";
  f.shadowBlur = pw * 0.02;
  f.shadowOffsetY = pw * 0.006;
  f.drawImage(painting, pw * 0.13, ph * 0.12);
  f.shadowColor = "transparent";
  f.fillStyle = "#4A3A30";
  f.textAlign = "center";
  f.font = `italic 600 ${pw * 0.036}px ${fonts.garamond}`;
  f.fillText(`Plate for ${volume.title}`, pw * 0.49, ph * 0.875);
  gutter(f, pw, ph, 1);

  return { cover, spine, titlePage, frontispiece };
}

/** Shadow where a page dives into the binding; side 0 is the left edge, 1 the right. */
function gutter(ctx: Ctx, w: number, h: number, side: 0 | 1) {
  const g = ctx.createLinearGradient(side * w, 0, side ? w * 0.78 : w * 0.22, 0);
  g.addColorStop(0, "rgba(48,24,12,0.5)");
  g.addColorStop(0.35, "rgba(48,24,12,0.14)");
  g.addColorStop(1, "rgba(48,24,12,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function wrap(ctx: Ctx, text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** The same picture without lettering, for the frames in the gallery. */
export function paintMotif(volume: ArchiveVolume, width: number, height: number, seed: number, blackletter: string) {
  const [canvas, ctx] = makeCanvas(width, height);
  canvas.dataset.blackletter = blackletter;
  drawMotif(ctx, { w: width, h: height, top: height * 0.06, theme: volume.cover });
  age(ctx, width, height, seed, volume.cover.paper);
  return canvas;
}
