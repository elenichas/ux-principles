import type { Rect } from "@/canvas/camera"
import { principles } from "@/principles/registry"
import type { Example, Principle } from "@/principles/types"

export const SCREEN_W = 380
export const SCREEN_H = 560
export const FRAME_PAD = 28
export const FRAME_W = FRAME_PAD * 3 + SCREEN_W * 2 // 844
export const FRAME_H = 654

/* Each principle is a group of its example frames side by side; groups sit two per row. */
const EXAMPLE_GAP = 64
const GROUP_GAP_X = 260
const GROUP_GAP_Y = 200
const GROUPS_PER_ROW = 2
const MAX_EXAMPLES = Math.max(...principles.map((p) => p.examples.length))
const GROUP_W = MAX_EXAMPLES * FRAME_W + (MAX_EXAMPLES - 1) * EXAMPLE_GAP

export type FrameInfo = {
  index: number
  principle: Principle
  example: Example
  pIndex: number
  eIndex: number
  rect: Rect
}

export const FRAMES: FrameInfo[] = principles
  .flatMap((principle, pIndex) =>
    principle.examples.map((example, eIndex) => ({
      principle,
      example,
      pIndex,
      eIndex,
      rect: {
        x: (pIndex % GROUPS_PER_ROW) * (GROUP_W + GROUP_GAP_X) + eIndex * (FRAME_W + EXAMPLE_GAP),
        y: Math.floor(pIndex / GROUPS_PER_ROW) * (FRAME_H + GROUP_GAP_Y),
        w: FRAME_W,
        h: FRAME_H,
      },
    })),
  )
  .map((f, index) => ({ ...f, index }))

export const FRAME_COUNT = FRAMES.length

export const frameRect = (index: number): Rect => FRAMES[index].rect

export function boundsOf(rects: Rect[]): Rect {
  const minX = Math.min(...rects.map((r) => r.x))
  const minY = Math.min(...rects.map((r) => r.y))
  const maxX = Math.max(...rects.map((r) => r.x + r.w))
  const maxY = Math.max(...rects.map((r) => r.y + r.h))
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

export const boardBounds = () => boundsOf(FRAMES.map((f) => f.rect))

export function nearestFrame(p: { x: number; y: number }): number {
  let best = 0
  let bestD = Infinity
  for (const f of FRAMES) {
    const r = f.rect
    const dx = Math.max(r.x - p.x, 0, p.x - (r.x + r.w))
    const dy = Math.max(r.y - p.y, 0, p.y - (r.y + r.h))
    const d = dx * dx + dy * dy
    if (d < bestD) {
      bestD = d
      best = f.index
    }
  }
  return best
}

export function frameAt(p: { x: number; y: number }): number | null {
  for (const f of FRAMES) {
    const r = f.rect
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - 40 && p.y <= r.y + r.h) return f.index
  }
  return null
}
