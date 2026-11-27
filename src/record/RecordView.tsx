import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Frame } from "@/board/Frame"
import { FRAME_H, FRAME_W, FRAMES } from "@/board/layout"
import { installDemo } from "./demo"

/** Height of the frame name above the card, in frame pixels. */
const LABEL_H = 40

/**
 * Recording mode: /?record=<example-id> renders a single frame, centred on the dotted canvas,
 * with no app chrome. Used to capture one clean video per before/after pair.
 */
export function RecordView({ id }: { id: string }) {
  const frame = FRAMES.find((f) => f.example.id === id)
  const ref = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)

  useLayoutEffect(() => {
    document.documentElement.classList.remove("dark")
    const fit = () => setZoom(Math.min((window.innerWidth * 0.92) / FRAME_W, (window.innerHeight * 0.92) / (FRAME_H + LABEL_H)))
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])

  useEffect(() => {
    installDemo(() => ref.current)
  }, [])

  if (!frame) return <div className="p-8 text-sm">Unknown example “{id}”.</div>

  return (
    <div
      className="canvas-viewport flex h-full w-full items-center justify-center"
      style={{ backgroundSize: `${24 * zoom}px ${24 * zoom}px` }}
    >
      {/* CSS zoom (not transform) keeps layout measurements and animations exact. */}
      <div ref={ref} style={{ zoom }}>
        {/* The frame name, as on the canvas, so every video says which principle and screen it shows. */}
        <div className="flex items-center gap-2 px-1 text-[17px] font-medium tracking-tight" style={{ height: LABEL_H, width: FRAME_W }}>
          <span className="tabular-nums text-muted-foreground">{String(frame.pIndex + 1).padStart(2, "0")}</span>
          <span className="text-foreground">
            {frame.principle.title} <span className="text-muted-foreground">/ {frame.example.name}</span>
          </span>
        </div>
        <Frame frame={frame} active standalone />
      </div>
    </div>
  )
}
