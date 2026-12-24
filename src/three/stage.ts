import * as THREE from "three";

export type StageFrame = {
  /** Seconds since the previous rendered frame, clamped so tab switches don't jump. */
  dt: number;
  /** Seconds of visible time. Frozen when the visitor prefers reduced motion. */
  time: number;
  width: number;
  height: number;
  pointer: THREE.Vector2;
};

export type Stage = {
  renderer: THREE.WebGLRenderer;
  canvas: HTMLCanvasElement;
  reduced: boolean;
  /** True on phones and low-core machines: fewer lights, no planar reflections. */
  lite: boolean;
  start: (onFrame: (frame: StageFrame) => void) => void;
  onResize: (cb: (width: number, height: number) => void) => void;
  dispose: () => void;
};

type StageOptions = {
  shadows?: boolean;
  maxDpr?: number;
  toneMapping?: THREE.ToneMapping;
};

/**
 * Owns one WebGL canvas inside `host`: sizing, pausing while off screen, and
 * stepping resolution down when a GPU cannot hold the frame budget.
 * Throws when WebGL is unavailable so callers can keep their static fallback.
 */
export function createStage(host: HTMLElement, options: StageOptions = {}): Stage {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite =
    window.matchMedia("(max-width: 767px)").matches ||
    (navigator.hardwareConcurrency ?? 8) <= 4;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const maxDpr = Math.min(options.maxDpr ?? 2, lite ? 1.5 : 2);
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = options.toneMapping ?? THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = Boolean(options.shadows);
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    display: "block",
  });
  host.appendChild(canvas);

  const pointer = new THREE.Vector2();
  const resizeCallbacks: Array<(w: number, h: number) => void> = [];
  let width = 0;
  let height = 0;
  let frameCallback: ((frame: StageFrame) => void) | null = null;
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  let disposed = false;
  let slowFrames = 0;
  let sampled = 0;

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    if (w === width && h === height) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    resizeCallbacks.forEach((cb) => cb(w, h));
  };

  const adaptResolution = (rawDt: number) => {
    sampled += 1;
    if (rawDt > 1 / 40) slowFrames += 1;
    if (sampled < 60) return;
    if (slowFrames > 30 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.35);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
    }
    sampled = 0;
    slowFrames = 0;
  };

  const tick = (now: number) => {
    raf = 0;
    if (disposed || !onScreen || document.hidden) return;
    raf = requestAnimationFrame(tick);
    const rawDt = last === 0 ? 1 / 60 : (now - last) / 1000;
    last = now;
    const dt = Math.min(rawDt, 1 / 20);
    if (!reduced) time += dt;
    adaptResolution(rawDt);
    frameCallback?.({ dt, time, width, height, pointer });
  };

  const wake = () => {
    if (raf !== 0 || disposed || !frameCallback || !onScreen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = host.getBoundingClientRect();
    pointer.set(
      THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1),
      THREE.MathUtils.clamp(1 - ((e.clientY - rect.top) / rect.height) * 2, -1, 1),
    );
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibility = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      wake();
    },
    { rootMargin: "80px" },
  );
  visibility.observe(host);
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  resize();

  return {
    renderer,
    canvas,
    reduced,
    lite,
    start(cb) {
      frameCallback = cb;
      wake();
    },
    onResize(cb) {
      resizeCallbacks.push(cb);
      cb(width, height);
    },
    dispose() {
      disposed = true;
      if (raf !== 0) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", onPointerMove);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

/** Releases every geometry, material and texture reachable from `root`. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    mesh.geometry?.dispose?.();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (!material) continue;
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.dispose();
      }
      material.dispose();
    }
  });
}

/** Resolves once the GPU has finished everything queued so far, without blocking the page. */
export async function gpuIdle(renderer: THREE.WebGLRenderer, signal: AbortSignal) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!fence) return;
  gl.flush();
  const deadline = performance.now() + 6000;
  while (!signal.aborted && performance.now() < deadline) {
    const state = gl.clientWaitSync(fence, 0, 0);
    if (state !== gl.TIMEOUT_EXPIRED) break;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  gl.deleteSync(fence);
}

/** Frame-rate independent exponential approach. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function smooth(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}
