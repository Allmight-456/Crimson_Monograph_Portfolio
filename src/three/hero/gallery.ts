import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { CoverFonts } from "../books/covers";
import { brass, canvasTexture, loadModel, radialTexture, seeded } from "../kit";
import { PAPERS, paintPaper } from "./papers";

export const FLOOR_Y = -1.1;
const HALF = 8;
const FAR = -5.2;
const NEAR = 24;
const CEILING = 6.6;
const LENGTH = NEAR - FAR;

/** The scarlet sheet the still life is staged against, laced to a timber frame. */
export function redBackdrop(wood: THREE.Material) {
  const root = new THREE.Group();
  const W = 10.4;
  const H = 5.1;
  const g = new THREE.PlaneGeometry(W, H, 180, 90);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / W + 0.5;
    const v = p.getY(i) / H + 0.5;
    const edge = Math.min(u, 1 - u) * W;
    const top = (1 - v) * H;
    // Taut between eyelets, slack where nothing holds it
    const scallopTop = Math.abs(Math.sin(u * Math.PI * 11)) * 0.1 * Math.exp(-top * 3);
    const scallopSide = Math.abs(Math.sin(v * Math.PI * 6)) * 0.1 * Math.exp(-edge * 3);
    const folds = Math.sin(u * 16 + v * 2.2) * 0.018 + Math.sin(u * 41 - v * 3) * 0.006;
    const side = u < 0.5 ? 1 : -1;
    p.setXYZ(i, p.getX(i) + side * scallopSide, p.getY(i) - scallopTop, folds * (0.4 + (1 - v)) - v * 0.02);
  }
  g.computeVertexNormals();
  const cloth = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({ color: "#7E3436", emissive: "#96191D", emissiveIntensity: 0.62, roughness: 0.96, side: THREE.DoubleSide }),
  );
  cloth.receiveShadow = true;
  root.add(cloth);

  const pole = (x: number, y: number, length: number, turned: boolean) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, length, 14), wood);
    m.position.set(x, y, -0.02);
    if (turned) m.rotation.z = Math.PI / 2;
    root.add(m);
  };
  const fx = W / 2 + 0.24;
  const fy = H / 2 + 0.22;
  pole(-fx, 0.05, H + 1.2, false);
  pole(fx, 0.05, H + 1.2, false);
  pole(0, fy, W + 1.1, true);
  for (const s of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 12), wood);
    brace.position.set(s * (fx + 0.02), -1.4, -0.75);
    brace.rotation.x = 0.46;
    root.add(brace);
  }
  const rope = new THREE.MeshStandardMaterial({ color: "#CDB890", roughness: 1 });
  const lace = (x0: number, y0: number, x1: number, y1: number) => {
    const from = new THREE.Vector3(x0, y0, 0.03);
    const to = new THREE.Vector3(x1, y1, 0.03);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, from.distanceTo(to), 6), rope);
    m.position.copy(from).lerp(to, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    root.add(m);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 6, 18), rope);
    loop.position.set(x1, y1, 0);
    if (Math.abs(x1) > W / 2) loop.rotation.x = Math.PI / 2;
    else loop.rotation.y = Math.PI / 2;
    root.add(loop);
  };
  for (let i = 0; i <= 11; i++) lace((i / 11 - 0.5) * W * 0.995, H / 2 - 0.03, (i / 11 - 0.5) * W * 0.995, fy);
  for (let i = 0; i < 6; i++) {
    const y = (i / 6 - 0.5) * H;
    lace(-W / 2 + 0.03, y, -fx, y);
    lace(W / 2 - 0.03, y, fx, y);
  }
  return root;
}

const FLOOR_SHADER = {
  name: "MarbleFloor",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uMirror: { value: 1 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vProj;
    varying vec3 vWorld;
    void main() {
      vProj = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vWorld = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uMirror;
    varying vec4 vProj;
    varying vec3 vWorld;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a*noise(p); p = p*2.1+3.7; a *= .5; } return s; }
    float pool(vec2 c, float r) { vec2 d = vWorld.xz - c; return exp(-dot(d, d) / (r*r)); }
    void main() {
      vec2 q = vec2(vWorld.x + vWorld.z, vWorld.x - vWorld.z) * .62;
      vec2 cell = floor(q), f = fract(q);
      vec2 aa = fwidth(q) * .75;
      vec2 t = smoothstep(vec2(.5) - aa, vec2(.5) + aa, abs(fract(q * .5) - .5) * 2.);
      float check = mix(t.x, 1. - t.x, t.y);
      check = mix(check, .5, clamp(max(aa.x, aa.y) - .35, 0., 1.));
      float id = hash(cell);
      float vein = pow(1. - abs(fbm(vWorld.xz * 1.6 + id * 9.) * 2. - 1.), 7.);
      vec3 pale = mix(vec3(.60,.53,.43), vec3(.42,.33,.25), vein * .8) * (.86 + id * .22);
      vec3 dark = mix(vec3(.035,.028,.026), vec3(.20,.13,.09), vein * .55);
      vec3 tile = mix(dark, pale, check);
      vec2 joint = smoothstep(vec2(0.), aa * 1.2 + .012, min(f, 1. - f));
      tile *= mix(.35, 1., min(joint.x, joint.y));

      float light = .07 + pool(vec2(0., 1.8), 3.6) * .85;
      light += (pool(vec2(-6.2, 3.4), 3.) + pool(vec2(6.2, 3.4), 3.) + pool(vec2(-6.2, 11.), 3.2) + pool(vec2(6.2, 11.), 3.2)) * .5;
      light += pool(vec2(0., 9.4), 4.6) * .5;
      vec3 col = tile * light * vec3(1.02, .9, .76);

      if (uMirror > .5) {
        vec3 view = normalize(cameraPosition - vWorld);
        float fres = .10 + .62 * pow(1. - max(view.y, 0.), 4.);
        vec2 uv = vProj.xy / vProj.w;
        float ripple = (fbm(vWorld.xz * 5.) - .5) * .006;
        vec3 m = vec3(0.);
        for (int i = -2; i <= 2; i++) {
          vec3 s = texture2D(tDiffuse, uv + vec2(ripple + float(i) * .0012, float(i) * .0034)).rgb;
          // A sliver seen edge-on in the half-float mirror can be NaN; one would blacken the blur.
          if (!any(isnan(s)) && !any(isinf(s))) m += min(s, vec3(4.));
        }
        col += (m / 5.) * fres * mix(.72, 1., check);
      }
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function marbleFloor(lite: boolean) {
  const geometry = new THREE.PlaneGeometry(HALF * 2, LENGTH);
  const place = (mesh: THREE.Mesh) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, FLOOR_Y, (NEAR + FAR) / 2);
    return mesh;
  };
  if (lite) {
    const material = new THREE.ShaderMaterial({
      ...FLOOR_SHADER,
      uniforms: { ...THREE.UniformsUtils.clone(FLOOR_SHADER.uniforms), uMirror: { value: 0 }, textureMatrix: { value: new THREE.Matrix4() } },
    });
    return place(new THREE.Mesh(geometry, material));
  }
  return place(new Reflector(geometry, { textureWidth: 1024, textureHeight: 640, clipBias: 0.002, multisample: 0, shader: FLOOR_SHADER }));
}

function damask() {
  const t = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#DCCDBB";
    ctx.fillRect(0, 0, w, h);
    const motif = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#CDB9A3";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -58);
        ctx.bezierCurveTo(s * 44, -34, s * 46, 14, 0, 52);
        ctx.bezierCurveTo(s * 20, 10, s * 16, -20, 0, -58);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 42, 30, 9, 22, s * 0.8, 0, 7);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(0, -6, 6, 26, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    };
    motif(64, 64);
    motif(192, 192);
    motif(64, 320);
    motif(192, -64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

type Hanging = { x: number; y: number; z: number; ry: number; scale: number; depth?: number; map: THREE.Texture };
const EASEL = { x: 5.5, z: 1.5, turn: 0.34 };

/** A studio easel sized to the canvas it carries. */
function easelStand(h: Hanging, wood: THREE.Material) {
  const root = new THREE.Group();
  root.position.set(h.x, FLOOR_Y, h.z);
  root.rotation.y = h.ry;
  const beam = (from: [number, number, number], to: [number, number, number], thick: number) => {
    const a = new THREE.Vector3(...from);
    const d = new THREE.Vector3(...to).sub(a);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(thick, d.length(), thick * 0.7), wood);
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    root.add(mesh);
  };
  const foot = h.y - FLOOR_Y - 0.31 * h.scale;
  for (const s of [-1, 1]) beam([s * 0.82, 0, -0.02], [s * 0.2, 3.7, -0.16], 0.09);
  beam([0, 0, -1.1], [0, 3.6, -0.18], 0.08);
  beam([-0.95, foot, 0.02], [0.95, foot, 0.02], 0.12);
  beam([0, foot, -0.12], [0, 3.95, -0.12], 0.07);
  return root;
}

export type Gallery = {
  root: THREE.Group;
  update: (time: number) => void;
};

/** The hall around the backdrop: walls, framed papers and candelabra. Its lights are made separately. */
export async function buildGallery(wood: THREE.Material, fonts: CoverFonts, lite: boolean): Promise<Gallery> {
  const [frameModel, candleModel] = await Promise.all([
    loadModel("/models/fancy_picture_frame_02.glb"),
    loadModel("/models/brass_candleholders.glb"),
  ]);
  const root = new THREE.Group();
  const gilt = brass(0.42, "#C8A468");
  const wallHeight = CEILING - FLOOR_Y;
  const midY = (CEILING + FLOOR_Y) / 2;

  const paper = damask();
  const wallMap = paper.clone();
  wallMap.repeat.set(LENGTH / 1.5, wallHeight / 1.5);
  const wallMaterial = new THREE.MeshStandardMaterial({ map: wallMap, roughness: 0.92 });
  const endMap = paper.clone();
  endMap.repeat.set((HALF * 2) / 1.5, wallHeight / 1.5);
  const endMaterial = new THREE.MeshStandardMaterial({ map: endMap, roughness: 0.92 });
  const plinth = new THREE.MeshStandardMaterial({ color: "#4E1213", roughness: 0.32, metalness: 0.05 });
  const stone = new THREE.MeshStandardMaterial({ color: "#C9BBA3", roughness: 0.7 });

  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(LENGTH, wallHeight), wallMaterial);
    wall.rotation.y = -side * Math.PI * 0.5;
    wall.position.set(side * HALF, midY, (NEAR + FAR) / 2);
    root.add(wall);
    const dado = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, LENGTH), plinth);
    dado.position.set(side * (HALF - 0.05), FLOOR_Y + 0.5, (NEAR + FAR) / 2);
    root.add(dado);
    for (const [y, h] of [[FLOOR_Y + 1.03, 0.07], [FLOOR_Y + 0.06, 0.12], [CEILING - 0.5, 0.14], [CEILING - 0.16, 0.3]]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, h, LENGTH), gilt);
      rail.position.set(side * (HALF - 0.08), y, (NEAR + FAR) / 2);
      root.add(rail);
    }
  }
  const end = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, wallHeight), endMaterial);
  end.position.set(0, midY, FAR);
  root.add(end);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, LENGTH), new THREE.MeshStandardMaterial({ color: "#1B110D", roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, CEILING, (NEAR + FAR) / 2);
  root.add(ceiling);
  const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(HALF * 2, 0.34, 0.3), wood, 14);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 14; i++) beams.setMatrixAt(i, m4.makeTranslation(0, CEILING - 0.17, FAR + 1.2 + i * 2.3));
  root.add(beams);
  for (const x of [-4.2, 0, 4.2]) {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, LENGTH), wood);
    purlin.position.set(x, CEILING - 0.12, (NEAR + FAR) / 2);
    root.add(purlin);
  }

  // Framed work. One carved frame, instanced for every canvas in the hall.
  let frameMesh: THREE.Mesh | null = null;
  frameModel.traverse((n) => {
    if (n instanceof THREE.Mesh && !frameMesh) frameMesh = n;
  });
  const carved = frameMesh as THREE.Mesh | null;
  carved?.updateWorldMatrix(true, false);

  const hangings: Hanging[] = [];
  const CANVAS_W = 0.4;
  const CANVAS_H = 0.51;
  // Narrow screens only see the middle of the hall, so the easels stand closer in
  const spot = lite ? { x: 3.7, z: 2.6, turn: 0.2 } : EASEL;
  PAPERS.forEach((paper, i) => {
    const easel = i < 2;
    const map = new THREE.CanvasTexture(paintPaper(paper, (easel ? 900 : 640) * (lite ? 0.55 : 1), fonts));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const side = i % 2 ? 1 : -1;
    if (easel) {
      const h: Hanging = { x: side * spot.x, y: 0.98, z: spot.z, ry: -side * spot.turn, scale: 3.8, map };
      hangings.push(h);
      root.add(easelStand(h, wood));
    } else {
      hangings.push({ x: side * (HALF - 0.08), y: 2.15, z: 3.9 + Math.floor((i - 2) / 2) * 3.3, ry: -side * Math.PI * 0.5, scale: 4.1, depth: 0.45, map });
    }
  });

  if (carved) {
    const frames = new THREE.InstancedMesh(carved.geometry, carved.material, hangings.length);
    const pose = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    hangings.forEach((h, i) => {
      pose.compose(new THREE.Vector3(h.x, h.y, h.z), q.setFromAxisAngle(up, h.ry), new THREE.Vector3(h.scale, h.scale, h.scale * (h.depth ?? 1)));
      frames.setMatrixAt(i, pose.multiply(carved.matrixWorld));
    });
    root.add(frames);
  }
  const pictureGeometry = new THREE.PlaneGeometry(CANVAS_W, CANVAS_H);
  for (const h of hangings) {
    const picture = new THREE.Mesh(
      pictureGeometry,
      new THREE.MeshStandardMaterial({ map: h.map, emissiveMap: h.map, emissive: "#ffffff", emissiveIntensity: 0.26, roughness: 0.55 }),
    );
    picture.position.set(h.x, h.y - 0.004 * h.scale, h.z).add(new THREE.Vector3(Math.sin(h.ry), 0, Math.cos(h.ry)).multiplyScalar(0.012 * h.scale));
    picture.rotation.y = h.ry;
    picture.scale.setScalar(h.scale);
    root.add(picture);
  }

  // Candelabra on plinths, plus their light
  const glow = radialTexture("rgba(255,196,110,0.9)", "rgba(255,120,30,0)", 0.18);
  const halos: THREE.Sprite[] = [];
  let tall: THREE.Object3D | null = null;
  candleModel.traverse((n) => {
    if (n.name.includes("candleholder_03")) tall = n;
  });
  const candelabrum = tall as THREE.Object3D | null;
  // Measured rather than assumed, so the glow always sits on the flames
  const candleBox = new THREE.Box3();
  if (candelabrum) {
    candleModel.updateWorldMatrix(true, true);
    candleBox.setFromObject(candelabrum);
  }
  const candleHeight = Math.max(0.01, candleBox.max.y - candleBox.min.y);
  const pedestal = new THREE.CylinderGeometry(0.24, 0.3, 1.25, 28);
  const stands: Array<[number, number, number]> = [[-7.1, 2.3, 1.3], [7.1, 2.3, 1.3], [-7.1, 8.85, 1.3], [7.1, 8.85, 1.3], [-7.1, 15.4, 1.3], [7.1, 15.4, 1.3]];
  for (const [x, z, tallness] of stands) {
    const base = new THREE.Mesh(pedestal, plinth);
    base.position.set(x, FLOOR_Y + 0.625, z);
    root.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.28, 0.08, 28), stone);
    cap.position.set(x, FLOOR_Y + 1.28, z);
    root.add(cap);
    if (candelabrum) {
      const c = candelabrum.clone();
      candelabrum.matrixWorld.decompose(c.position, c.quaternion, c.scale);
      const holder = new THREE.Group();
      c.position.set(c.position.x - (candleBox.min.x + candleBox.max.x) / 2, c.position.y - candleBox.min.y, c.position.z - (candleBox.min.z + candleBox.max.z) / 2);
      holder.add(c);
      holder.position.set(x, FLOOR_Y + 1.32, z);
      holder.scale.setScalar(tallness / candleHeight);
      root.add(holder);
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
    halo.position.set(x, FLOOR_Y + 1.32 + 0.92 * tallness, z);
    halo.scale.setScalar(2.5);
    root.add(halo);
    halos.push(halo);
  }
  const flicker = seeded(5);
  const phases = halos.map(() => flicker() * 10);
  return {
    root,
    update(time) {
      halos.forEach((h, i) => {
        const f = 1 + Math.sin(time * 9 + phases[i]) * 0.03 + Math.sin(time * 23 + phases[i] * 3) * 0.025;
        h.scale.setScalar(2.5 * f);
      });
    },
  };
}

/**
 * Candlelight for the hall. Separate from the hall itself because the number of
 * lights is baked into every compiled material: all of them must exist from the first frame.
 */
export function hallLights(lite: boolean) {
  const root = new THREE.Group();
  const lights = [[-5.4, 3.8, 20], [5.4, 3.8, 20], [-5, 11, 26], [5, 11, 26]].filter(([, z]) => !lite || z > 5).map(([x, z, power]) => {
    const light = new THREE.PointLight("#FFE9D6", 0, 15, 1.7);
    light.position.set(x, 2.1, z);
    root.add(light);
    return { light, power: lite ? power * 1.5 : power };
  });
  return {
    root,
    update(time: number, level: number) {
      lights.forEach(({ light, power }, i) => {
        light.intensity = power * level * (1 + Math.sin(time * 8 + i * 1.9) * 0.035);
      });
    },
  };
}
