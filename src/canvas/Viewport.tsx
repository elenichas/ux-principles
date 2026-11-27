import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { INTERACTIVE_Z, screenToWorld, type Point } from "./camera"
import { useCanvas } from "./CanvasProvider"

type Props = {
  children: ReactNode
  /** Called for a click (pointer down + up without dragging) on the canvas. */
  onTap?: (world: Point, target: HTMLElement) => void
}

const DRAG_THRESHOLD = 4

function isTyping() {
  const el = document.activeElement as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)
}

/** Walks up from `el` to find a demo scroll container that can still scroll in the wheel direction. */
function scrollableFor(el: HTMLElement | null, root: HTMLElement, dx: number, dy: number) {
  while (el && el !== root) {
    if (el.dataset.scrollable !== undefined) {
      const canY =
        (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) ||
        (dy < 0 && el.scrollTop > 0)
      const canX =
        (dx > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1) ||
        (dx < 0 && el.scrollLeft > 0)
      if (canY || canX) return el
    }
    el = el.parentElement
  }
  return null
}

export function Viewport({ children, onTap }: Props) {
  const api = useCanvas()
  const { store, tool, spaceHeld, setSpaceHeld, panBy, zoomAt, stopAnimation } = api
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const [panning, setPanning] = useState(false)
  const onTapRef = useRef(onTap)
  onTapRef.current = onTap

  const handMode = tool === "hand" || spaceHeld

  // Keep the viewport size in the store.
  useLayoutEffect(() => {
    const el = viewportRef.current!
    const ro = new ResizeObserver(() => store.setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    store.setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [store])

  // Apply the camera straight to the DOM: no React re-render per frame.
  useLayoutEffect(() => {
    const apply = () => {
      const { cam } = store.get()
      const world = worldRef.current
      const vp = viewportRef.current
      if (!world || !vp) return
      world.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`
      world.style.setProperty("--z", String(cam.z))
      world.dataset.lod = cam.z < INTERACTIVE_Z ? "far" : "near"
      // Dot grid: keep dots between 12 and 60px apart on screen.
      let spacing = 24 * cam.z
      while (spacing < 12) spacing *= 5
      while (spacing > 60) spacing /= 5
      vp.style.backgroundSize = `${spacing}px ${spacing}px`
      vp.style.backgroundPosition = `${cam.x}px ${cam.y}px`
    }
    apply()
    return store.subscribe(apply)
  }, [store])

  // Wheel / trackpad: scroll pans, pinch (ctrl+wheel) and ⌘+wheel zoom. Non-passive so we can preventDefault.
  useEffect(() => {
    const el = viewportRef.current!
    const onWheel = (e: WheelEvent) => {
      const zooming = e.ctrlKey || e.metaKey
      const near = store.get().cam.z >= INTERACTIVE_Z
      if (!zooming && near && scrollableFor(e.target as HTMLElement, el, e.deltaX, e.deltaY)) {
        return // let the demo's own list scroll natively
      }
      e.preventDefault()
      stopAnimation()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
      const rect = el.getBoundingClientRect()
      const p = { x: e.clientX - rect.left, y: e.clientY - rect.top }
      if (zooming) {
        const dy = Math.max(-60, Math.min(60, e.deltaY * unit))
        zoomAt(p, Math.exp(-dy * 0.01))
      } else {
        let dx = e.deltaX * unit
        let dy = e.deltaY * unit
        if (e.shiftKey && dx === 0) {
          dx = dy
          dy = 0
        }
        panBy(-dx, -dy)
      }
    }
    // Safari pinch gestures.
    let lastScale = 1
    const onGestureStart = (e: Event) => {
      e.preventDefault()
      lastScale = 1
    }
    const onGestureChange = (e: Event) => {
      e.preventDefault()
      const ge = e as Event & { scale: number; clientX: number; clientY: number }
      const rect = el.getBoundingClientRect()
      zoomAt({ x: ge.clientX - rect.left, y: ge.clientY - rect.top }, ge.scale / lastScale)
      lastScale = ge.scale
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    el.addEventListener("gesturestart", onGestureStart)
    el.addEventListener("gesturechange", onGestureChange)
    return () => {
      el.removeEventListener("wheel", onWheel)
      el.removeEventListener("gesturestart", onGestureStart)
      el.removeEventListener("gesturechange", onGestureChange)
    }
  }, [store, panBy, zoomAt, stopAnimation])

  // Space bar = temporary hand tool.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space" || isTyping()) return
      e.preventDefault()
      if (!e.repeat) setSpaceHeld(true)
    }
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceHeld(false)
    }
    const blur = () => setSpaceHeld(false)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", blur)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", blur)
    }
  }, [setSpaceHeld])

  // Pointer handling: drag to pan, two-finger pinch on touch, tap detection.
  const pointers = useRef(new Map<number, Point>())
  const gesture = useRef<{
    start: Point
    last: Point
    moved: boolean
    pinchDist?: number
    target: HTMLElement
  } | null>(null)

  const local = (e: { clientX: number; clientY: number }): Point => {
    const rect = viewportRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement
    const onDemo = !!target.closest("[data-no-pan]") && store.get().cam.z >= INTERACTIVE_Z
    const isPanButton = e.button === 1 || (e.button === 0 && (handMode || !onDemo))
    if (!isPanButton && e.pointerType !== "touch") return
    if (e.pointerType === "touch" && onDemo && !handMode && pointers.current.size === 0) {
      // A single finger on a demo interacts with the demo; a second finger will start a pinch.
      pointers.current.set(e.pointerId, local(e))
      return
    }
    if (e.button === 1) e.preventDefault()
    stopAnimation()
    viewportRef.current!.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, local(e))
    const p = local(e)
    gesture.current = { start: p, last: p, moved: false, target }
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current.pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
      gesture.current.last = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      gesture.current.moved = true
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, local(e))
    const g = gesture.current
    if (!g) return
    if (pointers.current.size >= 2 && g.pinchDist) {
      const [a, b] = [...pointers.current.values()]
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      panBy(mid.x - g.last.x, mid.y - g.last.y)
      zoomAt(mid, dist / g.pinchDist)
      g.pinchDist = dist
      g.last = mid
      return
    }
    const p = local(e)
    if (!g.moved && Math.hypot(p.x - g.start.x, p.y - g.start.y) > DRAG_THRESHOLD) {
      g.moved = true
      setPanning(true)
    }
    if (g.moved) {
      panBy(p.x - g.last.x, p.y - g.last.y)
      g.last = p
    }
  }

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    const g = gesture.current
    if (!g || pointers.current.size > 0) return
    gesture.current = null
    setPanning(false)
    if (!g.moved && e.type === "pointerup" && onTapRef.current) {
      onTapRef.current(screenToWorld(store.get().cam, local(e)), g.target)
    }
  }

  return (
    <div
      ref={viewportRef}
      className="canvas-viewport absolute inset-0 overflow-hidden"
      data-hand={handMode || undefined}
      style={{ cursor: panning ? "grabbing" : handMode ? "grab" : "default" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onAuxClick={(e) => e.button === 1 && e.preventDefault()}
      // Focus or scrollIntoView inside a demo can scroll this overflow-hidden box; the camera owns position.
      onScroll={(e) => {
        e.currentTarget.scrollTop = 0
        e.currentTarget.scrollLeft = 0
      }}
    >
      <div ref={worldRef} className="canvas-world absolute top-0 left-0 origin-top-left">
        {children}
      </div>
      {/* In hand mode, a shield keeps clicks from reaching the demos so you can grab anywhere. */}
      {handMode && <div className="absolute inset-0" />}
    </div>
  )
}
