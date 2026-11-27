import { useCallback, useEffect, useLayoutEffect } from "react"
import { MotionConfig } from "motion/react"
import { useCanvas, useCanvasSelector } from "@/canvas/CanvasProvider"
import { Viewport } from "@/canvas/Viewport"
import { INTERACTIVE_Z, screenToWorld, type CanvasState, type Point } from "@/canvas/camera"
import { Frame } from "./Frame"
import { boardBounds, FRAME_COUNT as COUNT, FRAMES, frameAt, frameRect, nearestFrame } from "./layout"

/** Frame closest to the centre of the visible canvas area. */
const currentFrameOf = (s: CanvasState) =>
  nearestFrame(screenToWorld(s.cam, { x: s.size.w / 2, y: s.size.h / 2 }))

export function useCurrentFrame() {
  return useCanvasSelector(currentFrameOf)
}

export function useBoardNavigation() {
  const { fitRect, store } = useCanvas()
  const goTo = useCallback((i: number) => fitRect(frameRect((i + COUNT) % COUNT)), [fitRect])
  const fitAll = useCallback(() => fitRect(boardBounds(), { padding: 48 }), [fitRect])
  const step = useCallback(
    (dir: 1 | -1) => goTo(currentFrameOf(store.get()) + dir),
    [goTo, store],
  )
  return { goTo, fitAll, step, count: COUNT }
}

export function Board() {
  const api = useCanvas()
  const { store, fitRect } = api
  const current = useCurrentFrame()

  // Open on the first frame.
  useLayoutEffect(() => {
    fitRect(frameRect(0), { animate: false })
  }, [fitRect])

  // Layout animations inside the scaled world need measurements in world space.
  const transformPagePoint = useCallback(
    (p: Point) => screenToWorld(store.get().cam, p),
    [store],
  )

  const onTap = useCallback(
    (world: Point, target: HTMLElement) => {
      const label = target.closest<HTMLElement>("[data-frame-label]")
      if (label) {
        fitRect(frameRect(Number(label.dataset.frameLabel)))
        return
      }
      // In overview, clicking a frame zooms into it.
      if (store.get().cam.z < INTERACTIVE_Z) {
        const hit = frameAt(world)
        if (hit !== null) fitRect(frameRect(hit))
      }
    },
    [fitRect, store],
  )

  return (
    <Viewport onTap={onTap}>
      <MotionConfig transformPagePoint={transformPagePoint} reducedMotion="user">
        {FRAMES.map((f) => (
          <Frame key={`${f.principle.id}/${f.example.id}`} frame={f} active={f.index === current} />
        ))}
      </MotionConfig>
    </Viewport>
  )
}

function isTyping() {
  const el = document.activeElement as HTMLElement | null
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))
}

/** Figma-style keyboard shortcuts. */
export function useShortcuts(toggleHelp: () => void) {
  const { setTool, zoomToCenter, store } = useCanvas()
  const { step, fitAll, goTo } = useBoardNavigation()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && (e.key === "=" || e.key === "+")) {
        e.preventDefault()
        zoomToCenter(store.get().cam.z * 1.25)
        return
      }
      if (mod && e.key === "-") {
        e.preventDefault()
        zoomToCenter(store.get().cam.z / 1.25)
        return
      }
      if (mod && e.key === "0") {
        e.preventDefault()
        zoomToCenter(1)
        return
      }
      if (mod || e.altKey || isTyping()) return

      if (e.shiftKey && e.code === "Digit1") fitAll()
      else if (e.shiftKey && e.code === "Digit2") goTo(currentFrameOf(store.get()))
      else if (e.shiftKey && e.code === "Digit0") zoomToCenter(1)
      else if (e.key === "?") toggleHelp()
      else if (e.key === "v" || e.key === "V") setTool("move")
      else if (e.key === "h" || e.key === "H") setTool("hand")
      else if (e.key === "ArrowRight" || e.key === "n") {
        e.preventDefault()
        step(1)
      } else if (e.key === "ArrowLeft" || e.key === "p") {
        e.preventDefault()
        step(-1)
      } else return
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [setTool, zoomToCenter, store, step, fitAll, goTo, toggleHelp])
}
