import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import {
  createCanvasStore,
  fitRect as fitRectMath,
  interpolateCamera,
  zoomAround,
  type Camera,
  type CanvasState,
  type CanvasStore,
  type Insets,
  type Point,
  type Rect,
} from "./camera"

export type Tool = "move" | "hand"

type CanvasApi = {
  store: CanvasStore
  tool: Tool
  setTool: (t: Tool) => void
  spaceHeld: boolean
  setSpaceHeld: (v: boolean) => void
  /** Space reserved by floating UI (sidebar, toolbar) when fitting content. */
  insets: Insets
  setInsets: (i: Insets) => void
  setCamera: (c: Camera) => void
  panBy: (dx: number, dy: number) => void
  zoomAt: (p: Point, factor: number) => void
  zoomToCenter: (z: number, animate?: boolean) => void
  flyTo: (c: Camera, duration?: number) => void
  fitRect: (r: Rect, opts?: { animate?: boolean; maxZ?: number; padding?: number }) => void
  stopAnimation: () => void
}

const Ctx = createContext<CanvasApi | null>(null)

export function CanvasProvider({ children }: { children: ReactNode }) {
  const store = useMemo(
    () =>
      createCanvasStore({
        cam: { x: 0, y: 0, z: 1 },
        size: { w: window.innerWidth, h: window.innerHeight },
      }),
    [],
  )
  const [tool, setTool] = useState<Tool>("move")
  const [spaceHeld, setSpaceHeld] = useState(false)
  const [insets, setInsetsState] = useState<Insets>({ top: 72, right: 24, bottom: 88, left: 24 })
  const insetsRef = useRef(insets)
  const raf = useRef<number | null>(null)

  const setInsets = useCallback((i: Insets) => {
    insetsRef.current = i
    setInsetsState(i)
  }, [])

  const stopAnimation = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current)
    raf.current = null
  }, [])

  const setCamera = useCallback((c: Camera) => store.setCam(c), [store])

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const { cam } = store.get()
      store.setCam({ ...cam, x: cam.x + dx, y: cam.y + dy })
    },
    [store],
  )

  const zoomAt = useCallback(
    (p: Point, factor: number) => {
      const { cam } = store.get()
      store.setCam(zoomAround(cam, p, cam.z * factor))
    },
    [store],
  )

  const flyTo = useCallback(
    (target: Camera, duration = 520) => {
      stopAnimation()
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const from = store.get().cam
      if (reduce || duration <= 0) {
        store.setCam(target)
        return
      }
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        store.setCam(interpolateCamera(from, target, store.get().size, t))
        raf.current = t < 1 ? requestAnimationFrame(step) : null
      }
      raf.current = requestAnimationFrame(step)
    },
    [store, stopAnimation],
  )

  const zoomToCenter = useCallback(
    (z: number, animate = true) => {
      const { cam, size } = store.get()
      const next = zoomAround(cam, { x: size.w / 2, y: size.h / 2 }, z)
      if (animate) flyTo(next, 260)
      else store.setCam(next)
    },
    [store, flyTo],
  )

  const fitRect = useCallback(
    (r: Rect, opts: { animate?: boolean; maxZ?: number; padding?: number } = {}) => {
      const { animate = true, maxZ = 1.25, padding = 24 } = opts
      const i = insetsRef.current
      const target = fitRectMath(
        r,
        store.get().size,
        {
          top: i.top + padding,
          right: i.right + padding,
          bottom: i.bottom + padding,
          left: i.left + padding,
        },
        maxZ,
      )
      if (animate) flyTo(target)
      else store.setCam(target)
    },
    [store, flyTo],
  )

  const api = useMemo<CanvasApi>(
    () => ({
      store,
      tool,
      setTool,
      spaceHeld,
      setSpaceHeld,
      insets,
      setInsets,
      setCamera,
      panBy,
      zoomAt,
      zoomToCenter,
      flyTo,
      fitRect,
      stopAnimation,
    }),
    [store, tool, spaceHeld, insets, setInsets, setCamera, panBy, zoomAt, zoomToCenter, flyTo, fitRect, stopAnimation],
  )

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useCanvas() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useCanvas must be used inside <CanvasProvider>")
  return ctx
}

/** Subscribe to a derived value of the canvas state. Return primitives or stable references. */
export function useCanvasSelector<T>(selector: (s: CanvasState) => T): T {
  const { store } = useCanvas()
  return useSyncExternalStore(store.subscribe, () => selector(store.get()))
}
