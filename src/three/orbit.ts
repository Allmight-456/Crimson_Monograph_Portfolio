import { damp } from "./stage";

/**
 * Horizontal drag-to-turn with inertia. Vertical swipes stay with the page, so
 * a phone visitor can always scroll past.
 */
export function createTurntable(host: HTMLElement, options: { limit?: number; idle?: number } = {}) {
  const { limit = Infinity, idle = 0 } = options;
  let target = 0;
  let angle = 0;
  let velocity = 0;
  let last: number | null = null;
  let moved = 0;

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    last = e.clientX;
    moved = 0;
    velocity = 0;
    host.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (last === null) return;
    const delta = ((e.clientX - last) / Math.max(320, host.clientWidth)) * 3.6;
    last = e.clientX;
    moved += Math.abs(delta);
    velocity = delta * 60;
    target = Math.max(-limit, Math.min(limit, target + delta));
  };
  const up = () => {
    last = null;
    host.style.cursor = "grab";
  };
  host.style.touchAction = "pan-y";
  host.style.cursor = "grab";
  host.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);

  return {
    get dragging() {
      return last !== null;
    },
    /** True when the last press turned the object instead of tapping it. */
    get dragged() {
      return moved > 0.03;
    },
    update(dt: number, reduced: boolean) {
      if (last === null) {
        velocity = damp(velocity, 0, 3, dt);
        target += velocity * dt + (reduced ? 0 : idle * dt);
        if (Number.isFinite(limit)) {
          target = Math.max(-limit, Math.min(limit, target));
          target = damp(target, 0, 0.35, dt);
        }
      }
      angle = reduced ? target : damp(angle, target, 9, dt);
      return angle;
    },
    dispose() {
      host.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    },
  };
}
