"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type SceneStatus = "idle" | "ready" | "unavailable";
type Disposable = { dispose: () => void };

/**
 * Loads a WebGL scene when its host nears the viewport and tears it down on
 * unmount. `mount` must dynamically import three.js so it stays out of the
 * first load. Status turns "unavailable" where WebGL is missing.
 */
export function useScene<T extends Disposable>(
  hostRef: RefObject<HTMLElement | null>,
  mount: (host: HTMLElement, signal: AbortSignal) => Promise<T | null>,
) {
  const sceneRef = useRef<T | null>(null);
  const mountRef = useRef(mount);
  const [status, setStatus] = useState<SceneStatus>("idle");

  useEffect(() => {
    mountRef.current = mount;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const controller = new AbortController();
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        approach.disconnect();
        mountRef
          .current(host, controller.signal)
          .then((scene) => {
            if (controller.signal.aborted) {
              scene?.dispose();
              return;
            }
            sceneRef.current = scene;
            setStatus(scene ? "ready" : "unavailable");
          })
          .catch(() => {
            if (!controller.signal.aborted) setStatus("unavailable");
          });
      },
      { rootMargin: "900px" },
    );
    approach.observe(host);
    return () => {
      controller.abort();
      approach.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [hostRef]);

  return { sceneRef, status };
}
