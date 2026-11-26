import { useLayoutEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCanvas } from "@/canvas/CanvasProvider"
import { useBoardNavigation, useCurrentFrame } from "@/board/Board"
import { principles } from "@/principles/registry"
import { FRAMES } from "@/board/layout"
import { cn } from "@/lib/utils"

const WIDTH = 264
const MARGIN = 12

/** Layers-style panel listing every principle; click to fly to its frame. */
export function Sidebar() {
  const [open, setOpen] = useState(true)
  const { setInsets } = useCanvas()
  const { goTo } = useBoardNavigation()
  const current = useCurrentFrame()

  useLayoutEffect(() => {
    setInsets({ top: 64, right: 24, bottom: 80, left: open ? WIDTH + MARGIN * 2 : 24 })
  }, [open, setInsets])

  return (
    <div className="pointer-events-none absolute top-3 bottom-3 left-3 z-30 flex">
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.aside
            key="open"
            initial={{ x: -WIDTH - 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -WIDTH - 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            style={{ width: WIDTH }}
            className="pointer-events-auto flex max-h-full flex-col self-start rounded-2xl border bg-background shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)]"
          >
            <div className="flex items-start justify-between gap-2 border-b px-4 pt-3.5 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Logo />
                  <span className="text-[14px] font-semibold tracking-tight">UX Principles</span>
                </div>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  {principles.length} principles · {FRAMES.length} before / after pairs
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Collapse panel">
                <PanelLeftCloseIcon />
              </Button>
            </div>
            <nav className="min-h-0 overflow-y-auto p-1.5">
              <div className="px-2.5 pt-1.5 pb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                Frames
              </div>
              {principles.map((p, pi) => {
                const frames = FRAMES.filter((f) => f.pIndex === pi)
                const activeHere = FRAMES[current]?.pIndex === pi
                return (
                  <div key={p.id}>
                    <button
                      type="button"
                      onClick={() => goTo(frames[0].index)}
                      className={cn(
                        "relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[12.5px] transition-colors",
                        activeHere ? "font-medium text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      <span className="w-5 text-[11px] tabular-nums opacity-60">{String(pi + 1).padStart(2, "0")}</span>
                      <span className="truncate">{p.title}</span>
                    </button>
                    {/* Only the current principle shows its examples, so the list stays short. */}
                    <AnimatePresence initial={false}>
                      {activeHere && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          {frames.map((f) => (
                            <button
                              key={f.example.id}
                              type="button"
                              onClick={() => goTo(f.index)}
                              aria-current={f.index === current ? "true" : undefined}
                              className={cn(
                                "relative flex w-full items-center rounded-lg py-1.5 pr-2.5 pl-10 text-left text-[12px] transition-colors",
                                f.index === current ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {f.index === current && (
                                <motion.span
                                  layoutId="sidebar-active"
                                  className="absolute inset-0 rounded-lg bg-muted"
                                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                                />
                              )}
                              <span className="relative truncate">{f.example.name}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </nav>
          </motion.aside>
        ) : (
          <motion.div
            key="closed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="pointer-events-auto self-start rounded-xl border bg-background p-1 shadow-sm"
          >
            <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label="Show panel">
              <PanelLeftOpenIcon />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Logo() {
  return (
    <span className="grid size-5 grid-cols-2 gap-[2px] rounded-md bg-foreground p-[3px]">
      <span className="rounded-[2px] bg-rose-400" />
      <span className="rounded-[2px] bg-emerald-400" />
      <span className="rounded-[2px] bg-background/40" />
      <span className="rounded-[2px] bg-background/80" />
    </span>
  )
}
