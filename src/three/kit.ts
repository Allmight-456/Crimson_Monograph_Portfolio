import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const INK = {
  crimson: "#7C1D1A",
  scarlet: "#96191D",
  vermilion: "#C8281E",
  oxblood: "#4E1213",
  cream: "#F5EFE4",
  parchment: "#EAE2D3",
  ink: "#121010",
  gold: "#D4AF5A",
  bronze: "#9E6B43",
} as const;

let gltfLoader: GLTFLoader | null = null;

export async function loadModel(url: string): Promise<THREE.Group> {
  if (!gltfLoader) {
    gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  }
  const gltf = await gltfLoader.loadAsync(url);
  return gltf.scene;
}

export function loadTexture(url: string, options: { srgb?: boolean; repeat?: [number, number] } = {}) {
  const texture = new THREE.TextureLoader().load(url);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (options.srgb) texture.colorSpace = THREE.SRGBColorSpace;
  if (options.repeat) texture.repeat.set(...options.repeat);
  return texture;
}

export function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Panel = { color: string; intensity: number; position: [number, number, number]; size: [number, number] };

/**
 * Image-based light built from soft boxes, so brass and marble have something
 * to reflect without shipping an HDRI.
 */
export function studioEnvironment(
  renderer: THREE.WebGLRenderer,
  ambient: string,
  panels: Panel[],
) {
  const scene = new THREE.Scene();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({ color: ambient, side: THREE.BackSide }),
  );
  scene.add(shell);
  for (const panel of panels) {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    material.color.set(panel.color).multiplyScalar(panel.intensity);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...panel.size), material);
    mesh.position.set(...panel.position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  disposeSceneMeshes(scene);
  return target.texture;
}

function disposeSceneMeshes(scene: THREE.Scene) {
  scene.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      (node.material as THREE.Material).dispose();
    }
  });
}

export function brass(roughness = 0.28, color = "#C99A45") {
  return new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
}

/** Soft round sprite used for candle glow, light pools and contact shadows. */
export function radialTexture(inner: string, outer: string, falloff = 0.5) {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(falloff, outer.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) + 0.18})`));
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

const MARBLE_NOISE = /* glsl */ `
        float mHash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float mNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
          return mix(mix(mix(mHash(i),mHash(i+vec3(1,0,0)),f.x),mix(mHash(i+vec3(0,1,0)),mHash(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(mHash(i+vec3(0,0,1)),mHash(i+vec3(1,0,1)),f.x),mix(mHash(i+vec3(0,1,1)),mHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float mFbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*mNoise(p); p=p*2.03+7.1; a*=.5; } return s; }`;

/** The marble answers grazing light warmly, a cheap stand-in for subsurface scatter. */
export function marbleMaterial(color = "#EFE6D8") {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.46,
    metalness: 0,
    vertexColors: true,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
    sheen: 0.35,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color("#FFD9B0"),
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMarble;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMarble = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vMarble;
        ${MARBLE_NOISE}`,
      )
      .replace(
        "#include <color_fragment>",
        `float occ = vColor.r;
        float veins = 1. - abs(mFbm(vMarble * 5.) * 2. - 1.);
        veins = pow(veins, 9.) * .16;
        float stain = mFbm(vMarble * 3.1 + 4.);
        diffuseColor.rgb *= mix(vec3(.36,.31,.27), vec3(1.), pow(occ, 1.05));
        diffuseColor.rgb *= 1. - veins;
        diffuseColor.rgb *= mix(vec3(.95,.91,.85), vec3(1.02,1.,.98), stain * 1.3);`,
      );
  };
  return material;
}

/** Where the painted face lies on the bust: scale and offset from model units to the map. */
const FACE_FRAME = new THREE.Vector4(1.58877, -1.94093, 0.47678, 1.36729);

/**
 * Marble coloured the way Roman workshops did it: pigment over stone, thin enough that the veins still
 * show and worn through to bare white towards the base. The model carries a colour (rgb) and its
 * occlusion (a) at every vertex, and in `uv` how far the face map (u) and the shirt (v) reach; `faceMap` adds the finer painting of the face, projected from the front.
 */
export function paintedMarbleMaterial(faceMap: THREE.Texture, dequantise: THREE.Matrix4) {
  const material = new THREE.MeshPhysicalMaterial({
    color: "#D6D0C6",
    roughness: 0.5,
    vertexColors: true,
    clearcoat: 0.16,
    clearcoatRoughness: 0.45,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.faceMap = { value: faceMap };
    shader.uniforms.faceFrame = { value: FACE_FRAME };
    shader.uniforms.dequantise = { value: dequantise };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 dequantise;\nvarying vec3 vMarble;\nvarying vec2 vPart;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMarble = (dequantise * vec4(position, 1.)).xyz;\nvPart = uv;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform sampler2D faceMap;\nuniform vec4 faceFrame;\nvarying vec3 vMarble;\nvarying vec2 vPart;\n${MARBLE_NOISE}`)
      .replace(
        "#include <color_fragment>",
        `float occ = vColor.a;
        vec2 faceUv = vMarble.xy * faceFrame.xy + faceFrame.zw;
        vec4 fine = texture2D(faceMap, faceUv);
        float face = smoothstep(.05, .6, vPart.x);
        vec3 pigment = mix(pow(vColor.rgb, vec3(2.2)), fine.rgb, face);
        // His shirt: coral stripes on cream, each with a darker thread at its edge
        float stripe = abs(fract(atan(vMarble.x - .0104, vMarble.z + .0934) * 3.5014) - .5);
        float soft = fwidth(stripe) + .015;
        float shirt = smoothstep(.35, .65, vPart.y);
        pigment = mix(pigment, mix(vec3(.80,.68,.55), vec3(.58,.14,.13), smoothstep(.25 + soft, .25 - soft, stripe)), shirt);
        pigment *= 1. - .3 * shirt * smoothstep(.02 + soft, .0, abs(stripe - .27));
        pigment = mix(vec3(dot(pigment, vec3(.3,.59,.11))), pigment, .84) * vec3(1.03,1.,1.02); // the gallery light is warm already
        float glaze = face * smoothstep(.75, .55, fine.a);
        float veins = pow(1. - abs(mFbm(vMarble * 9.) * 2. - 1.), 9.);
        float stain = mFbm(vMarble * 5.5 + 4.);
        float grain = mFbm(vMarble * 34. + 9.);
        // Bare stone at the lower edge
        float worn = smoothstep(.13, .035, vMarble.y + (stain - .5) * .22 + (grain - .5) * .08);
        vec3 stone = diffuseColor.rgb * mix(vec3(.95,.91,.85), vec3(1.02,1.,.98), stain * 1.3) * (1. - veins * .16);
        vec3 coat = pigment * mix(.93, 1.07, stain) * (1. - veins * .10 * (1. - glaze));
        coat = mix(coat, stone, .07 * (1. - glaze));
        diffuseColor.rgb = mix(coat, stone, worn) * mix(vec3(.40,.31,.27), vec3(1.), pow(occ, 1.05));`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, glaze);");
  };
  return material;
}

export type BookOptions = {
  width: number;
  height: number;
  depth: number;
  color: string;
  bands?: string;
  leather: THREE.Texture;
};

/** A plain leather-bound volume for still-life stacks: boards, rounded spine, raised bands, pages. */
export function leatherBook({ width, height, depth, color, bands = INK.gold, leather }: BookOptions) {
  const group = new THREE.Group();
  const hide = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.52,
    normalMap: leather,
    normalScale: new THREE.Vector2(0.55, 0.55),
  });
  const gilt = brass(0.34, bands);
  const pages = new THREE.MeshStandardMaterial({ color: "#D9C6A0", roughness: 0.9, map: pageEdges() });

  const board = depth * 0.09;
  for (const side of [-1, 1]) {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(width, height, board), hide);
    cover.position.z = side * (depth / 2 - board / 2);
    group.add(cover);
  }
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.95, height * 0.955, depth - board * 2),
    pages,
  );
  block.position.x = -width * 0.01;
  group.add(block);

  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(depth / 2, depth / 2, height, 20, 1, false, Math.PI, Math.PI),
    hide,
  );
  spine.scale.x = 0.42;
  spine.position.x = -width / 2;
  group.add(spine);

  for (const y of [-0.36, -0.17, 0.17, 0.36]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(depth / 2, depth * 0.035, 6, 20, Math.PI), hide);
    band.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    band.scale.y = 0.44;
    band.position.set(-width / 2, y * height, 0);
    group.add(band);
    for (const off of [-0.028, 0.028]) {
      const line = new THREE.Mesh(
        new THREE.TorusGeometry(depth / 2 + 0.002, depth * 0.009, 4, 20, Math.PI),
        gilt,
      );
      line.rotation.copy(band.rotation);
      line.scale.y = 0.44;
      line.position.set(-width / 2, (y + off) * height, 0);
      group.add(line);
    }
  }
  group.traverse((n) => {
    n.castShadow = true;
    n.receiveShadow = true;
  });
  return group;
}

let edgeTexture: THREE.CanvasTexture | null = null;
function pageEdges() {
  if (edgeTexture) return edgeTexture;
  edgeTexture = canvasTexture(256, 256, (ctx, w, h) => {
    const rnd = seeded(7);
    ctx.fillStyle = "#EADBBC";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(92,62,32,${0.1 + rnd() * 0.32})`;
      ctx.fillRect(0, y, w, 1);
    }
  });
  return edgeTexture;
}
