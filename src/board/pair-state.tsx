import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"

/**
 * State shared by the Before and After screens of one pair, plus the frame's
 * header controls — e.g. a "Squint test" switch that both screens react to.
 */
type PairStore = {
  state: Record<string, unknown>
  set: (key: string, value: unknown) => void
  /** True once the frame has been the focused frame at least once. */
  seen: boolean
}

const PairCtx = createContext<PairStore | null>(null)

export function PairProvider({ children, active }: { children: ReactNode; active: boolean }) {
  const [state, setState] = useState<Record<string, unknown>>({})
  const [seen, setSeen] = useState(active)
  useEffect(() => {
    if (active) setSeen(true)
  }, [active])
  const set = useCallback((key: string, value: unknown) => {
    setState((s) => ({ ...s, [key]: value }))
  }, [])
  return <PairCtx.Provider value={{ state, set, seen }}>{children}</PairCtx.Provider>
}

function usePair() {
  const ctx = useContext(PairCtx)
  if (!ctx) throw new Error("Must be used inside <PairProvider>")
  return ctx
}

export function usePairState<T>(key: string, initial: T): [T, (v: T) => void] {
  const ctx = usePair()
  const value = (key in ctx.state ? ctx.state[key] : initial) as T
  const setValue = useCallback((v: T) => ctx.set(key, v), [ctx, key])
  return [value, setValue]
}

/** Whether the viewer has arrived at this frame yet — used to start time-based demos on arrival. */
export function useFrameSeen() {
  return usePair().seen
}
