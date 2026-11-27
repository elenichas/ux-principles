import { CheckIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { FRAME_H, FRAME_PAD, FRAME_W, type FrameInfo } from "./layout"
import { PairProvider } from "./pair-state"
import { Screen } from "./Screen"

type Props = {
  frame: FrameInfo
  active: boolean
  /** Render on its own (recording mode): no canvas position, no frame name. */
  standalone?: boolean
}

export function Frame({ frame, active, standalone }: Props) {
  const { principle, example, index, rect: r } = frame
  const num = String(frame.pIndex + 1).padStart(2, "0")
  const { Before, After, Controls } = example

  return (
    <div
      className={standalone ? "relative" : "absolute"}
      style={standalone ? { width: FRAME_W, height: FRAME_H } : { left: r.x, top: r.y, width: FRAME_W, height: FRAME_H }}
    >
      {/* Figma-style frame name: constant on-screen size, click to zoom to the frame. */}
      {!standalone && (<div className="absolute bottom-full left-0 pb-2" style={{ "--frame-w": `${FRAME_W}px` } as React.CSSProperties}>
        <button
          type="button"
          data-frame-label={index}
          className={cn(
            "frame-label flex items-center gap-1.5 whitespace-nowrap rounded px-1 text-[13px] font-medium transition-colors",
            active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="tabular-nums opacity-60">{num}</span>
          <span className="min-w-0 truncate">
            {principle.title} <span className="opacity-50">/ {example.name}</span>
          </span>
        </button>
      </div>)}

      <PairProvider active={active}>
        <section
          aria-label={`${principle.title}: ${example.name}`}
          className={cn(
            "flex h-full flex-col rounded-[20px] border bg-card transition-shadow duration-300",
            active
              ? "shadow-[0_2px_6px_rgb(0_0_0/0.04),0_24px_60px_-20px_rgb(0_0_0/0.18)]"
              : "shadow-[0_1px_3px_rgb(0_0_0/0.04)]",
          )}
          style={{ padding: FRAME_PAD }}
        >
          <div className="flex min-h-0 flex-1" style={{ gap: FRAME_PAD }}>
            <Side kind="before">
              <Screen device={example.device} title={example.url}>
                <Before />
              </Screen>
            </Side>
            {/* Lens switches (squint test, reveal groups…) sit at the end of the After label row. */}
            <Side kind="after" extra={Controls && <Controls />}>
              <Screen device={example.device} title={example.url}>
                <After />
              </Screen>
            </Side>
          </div>
        </section>
      </PairProvider>
    </div>
  )
}

function Side({ kind, extra, children }: { kind: "before" | "after"; extra?: React.ReactNode; children: React.ReactNode }) {
  const before = kind === "before"
  return (
    <div data-side={kind} className="flex min-w-0 flex-1 flex-col">
      <div className="mb-2.5 flex h-7 items-center gap-2">
        <span
          className={cn(
            "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold tracking-wider uppercase",
            before
              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
          )}
        >
          {before ? <XIcon className="size-3" strokeWidth={3} /> : <CheckIcon className="size-3" strokeWidth={3} />}
          {before ? "Before" : "After"}
        </span>
        {extra && (
          <div data-no-pan className="ml-auto flex items-center gap-2">
            {extra}
          </div>
        )}
      </div>
      {children}
    </div>
  )
}
