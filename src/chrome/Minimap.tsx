import { useRef } from "react"
import { useCanvas, useCanvasSelector } from "@/canvas/CanvasProvider"
import { centerOn, visibleWorldRect } from "@/canvas/camera"
import { useCurrentFrame } from "@/board/Board"
import { boardBounds, FRAMES } from "@/board/layout"

const W = 168
const PAD = 300

/** Overview of the whole board; click or drag to move the camera. */
export function Minimap() {
  const { store, setCamera, flyTo, stopAnimation } = useCanvas()
  const cam = useCanvasSelector((s) => s.cam)
  const size = useCanvasSelector((s) => s.size)
  const current = useCurrentFrame()
  const dragging = useRef(false)

  const b = boardBounds()
  const world = { x: b.x - PAD, y: b.y - PAD, w: b.w + PAD * 2, h: b.h + PAD * 2 }
  const s = W / world.w
  const H = world.h * s
  const v = visibleWorldRect(cam, size)

  const toWorld = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: world.x + (e.clientX - r.left) / s, y: world.y + (e.clientY - r.top) / s }
  }

  return (
    <div className="absolute right-3 bottom-3 z-30 rounded-xl border bg-background p-2 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)]">
      <svg
        width={W}
        height={H}
        className="block cursor-pointer touch-none overflow-hidden rounded-md bg-[var(--canvas-bg)]"
        aria-label="Minimap"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = true
          stopAnimation()
          const st = store.get()
          flyTo(centerOn(st.cam, st.size, toWorld(e)), 300)
        }}
        onPointerMove={(e) => {
          if (!dragging.current || e.buttons === 0) return
          stopAnimation()
          const st = store.get()
          setCamera(centerOn(st.cam, st.size, toWorld(e)))
        }}
        onPointerUp={() => (dragging.current = false)}
      >
        {FRAMES.map((f, i) => {
          const r = f.rect
          return (
            <rect
              key={i}
              x={(r.x - world.x) * s}
              y={(r.y - world.y) * s}
              width={r.w * s}
              height={r.h * s}
              rx={2}
              className={i === current ? "fill-foreground/30" : "fill-foreground/12"}
            />
          )
        })}
        <rect
          x={(v.x - world.x) * s}
          y={(v.y - world.y) * s}
          width={v.w * s}
          height={v.h * s}
          rx={2}
          className="fill-indigo-500/10 stroke-indigo-500"
          strokeWidth={1.5}
        />
      </svg>
    </div>
  )
}
