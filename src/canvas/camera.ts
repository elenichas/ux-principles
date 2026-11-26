export type Camera = { x: number; y: number; z: number }
export type Size = { w: number; h: number }
export type Rect = { x: number; y: number; w: number; h: number }
export type Point = { x: number; y: number }
export type Insets = { top: number; right: number; bottom: number; left: number }

export type CanvasState = { cam: Camera; size: Size }

export const MIN_Z = 0.08
export const MAX_Z = 4
/** Below this zoom level the demos stop receiving pointer events (overview mode). */
export const INTERACTIVE_Z = 0.4

export const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z))

export function createCanvasStore(initial: CanvasState) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    setCam(cam: Camera) {
      state = { ...state, cam }
      listeners.forEach((l) => l())
    },
    setSize(size: Size) {
      state = { ...state, size }
      listeners.forEach((l) => l())
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
export type CanvasStore = ReturnType<typeof createCanvasStore>

/** Zoom so that the world point under `p` (viewport coords) stays under `p`. */
export function zoomAround(cam: Camera, p: Point, nextZ: number): Camera {
  const z = clampZ(nextZ)
  const wx = (p.x - cam.x) / cam.z
  const wy = (p.y - cam.y) / cam.z
  return { x: p.x - wx * z, y: p.y - wy * z, z }
}

export function screenToWorld(cam: Camera, p: Point): Point {
  return { x: (p.x - cam.x) / cam.z, y: (p.y - cam.y) / cam.z }
}

export function fitRect(
  rect: Rect,
  size: Size,
  insets: Insets,
  maxZ = MAX_Z,
): Camera {
  const availW = Math.max(1, size.w - insets.left - insets.right)
  const availH = Math.max(1, size.h - insets.top - insets.bottom)
  const z = clampZ(Math.min(availW / rect.w, availH / rect.h, maxZ))
  const cx = insets.left + availW / 2
  const cy = insets.top + availH / 2
  return {
    x: cx - (rect.x + rect.w / 2) * z,
    y: cy - (rect.y + rect.h / 2) * z,
    z,
  }
}

/** Centre a world point in the viewport, keeping zoom. */
export function centerOn(cam: Camera, size: Size, p: Point): Camera {
  return { x: size.w / 2 - p.x * cam.z, y: size.h / 2 - p.y * cam.z, z: cam.z }
}

export function visibleWorldRect(cam: Camera, size: Size): Rect {
  return { x: -cam.x / cam.z, y: -cam.y / cam.z, w: size.w / cam.z, h: size.h / cam.z }
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

/**
 * Interpolates between two cameras: the zoom moves in log space and the
 * world-space centre moves linearly, so fly-to feels like Figma's zoom-to-frame.
 */
export function interpolateCamera(a: Camera, b: Camera, size: Size, t: number): Camera {
  const e = easeInOutCubic(t)
  const ca = screenToWorld(a, { x: size.w / 2, y: size.h / 2 })
  const cb = screenToWorld(b, { x: size.w / 2, y: size.h / 2 })
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e)
  const cx = ca.x + (cb.x - ca.x) * e
  const cy = ca.y + (cb.y - ca.y) * e
  return { x: size.w / 2 - cx * z, y: size.h / 2 - cy * z, z }
}
