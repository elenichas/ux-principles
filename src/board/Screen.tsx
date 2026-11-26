import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { SCREEN_H, SCREEN_W } from "./layout"

type Props = {
  device?: "desktop" | "phone"
  title?: string
  children: ReactNode
}

/** A device-like shell for one demo screen. Everything inside receives pointer events (no canvas panning). */
export function Screen({ device = "desktop", title, children }: Props) {
  if (device === "phone") {
    return (
      <div
        data-no-pan
        style={{ width: SCREEN_W, height: SCREEN_H }}
        className="relative flex justify-center"
      >
        <div className="relative flex h-full w-[300px] flex-col overflow-hidden rounded-[40px] border-[7px] border-neutral-900 bg-background shadow-[0_12px_40px_-12px_rgb(0_0_0/0.35)] dark:border-neutral-700">
          <div className="flex h-9 shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-semibold">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2 h-[18px] w-20 -translate-x-1/2 rounded-full bg-neutral-900 dark:bg-neutral-700" />
            <span className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-[2px] bg-foreground/80" />
              <span className="h-2.5 w-5 rounded-[3px] border border-foreground/60 p-px">
                <span className="block h-full w-3/4 rounded-[1px] bg-foreground/80" />
              </span>
            </span>
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
          <div className="flex h-5 shrink-0 items-center justify-center">
            <span className="h-1 w-24 rounded-full bg-foreground/80" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      data-no-pan
      style={{ width: SCREEN_W, height: SCREEN_H }}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border bg-background",
        "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-8px_rgb(0_0_0/0.12)]",
      )}
    >
      <div className="flex h-8 shrink-0 items-center gap-1.5 border-b bg-muted/40 px-3">
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        {title && (
          <span className="flex-1 pr-10 text-center text-[11px] font-medium text-muted-foreground">
            {title}
          </span>
        )}
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
