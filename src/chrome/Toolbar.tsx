import type { ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HandIcon,
  KeyboardIcon,
  MaximizeIcon,
  MinusIcon,
  MonitorIcon,
  MoonIcon,
  MousePointer2Icon,
  PlusIcon,
  SunIcon,
} from "lucide-react"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useCanvas, useCanvasSelector } from "@/canvas/CanvasProvider"
import { useBoardNavigation, useCurrentFrame } from "@/board/Board"
import { cn } from "@/lib/utils"
import type { Theme } from "./theme"

function ToolButton({
  label,
  shortcut,
  active,
  onClick,
  children,
}: {
  label: string
  shortcut?: string
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          className={cn(
            "relative flex size-8 items-center justify-center rounded-lg transition-colors [&_svg]:size-4",
            active ? "text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {active && (
            <motion.span
              layoutId="tool-active"
              className="absolute inset-0 rounded-lg bg-indigo-600"
              transition={{ type: "spring", stiffness: 600, damping: 40 }}
            />
          )}
          <span className="relative">{children}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8}>
        {label} {shortcut && <Kbd className="ml-1">{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}

const Divider = () => <span className="mx-1 h-5 w-px bg-border" />

const panel =
  "pointer-events-auto flex items-center rounded-xl border bg-background p-1 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)]"

/** Bottom-centre tool + zoom bar. */
export function Toolbar({ onShowShortcuts }: { onShowShortcuts: () => void }) {
  const { tool, setTool, spaceHeld, zoomToCenter, store } = useCanvas()
  const { fitAll } = useBoardNavigation()
  const z = useCanvasSelector((s) => s.cam.z)
  const effective = spaceHeld ? "hand" : tool

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center">
      <div className={panel}>
        <ToolButton label="Move & interact" shortcut="V" active={effective === "move"} onClick={() => setTool("move")}>
          <MousePointer2Icon />
        </ToolButton>
        <ToolButton label="Hand (pan anywhere)" shortcut="H" active={effective === "hand"} onClick={() => setTool("hand")}>
          <HandIcon />
        </ToolButton>
        <Divider />
        <ToolButton label="Zoom out" shortcut="⌘ −" onClick={() => zoomToCenter(store.get().cam.z / 1.25)}>
          <MinusIcon />
        </ToolButton>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => zoomToCenter(1)}
              className="h-8 w-14 rounded-lg text-[12px] font-medium tabular-nums hover:bg-muted"
              aria-label="Zoom to 100%"
            >
              {Math.round(z * 100)}%
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={8}>
            Zoom to 100% <Kbd className="ml-1">⇧ 0</Kbd>
          </TooltipContent>
        </Tooltip>
        <ToolButton label="Zoom in" shortcut="⌘ +" onClick={() => zoomToCenter(store.get().cam.z * 1.25)}>
          <PlusIcon />
        </ToolButton>
        <ToolButton label="Zoom to fit all" shortcut="⇧ 1" onClick={fitAll}>
          <MaximizeIcon />
        </ToolButton>
        <Divider />
        <ToolButton label="Keyboard shortcuts" shortcut="?" onClick={onShowShortcuts}>
          <KeyboardIcon />
        </ToolButton>
      </div>
    </div>
  )
}

/** Top-right frame stepper and theme switch. */
export function TopBar({ theme, onTheme }: { theme: Theme; onTheme: (t: Theme) => void }) {
  const { step, count } = useBoardNavigation()
  const current = useCurrentFrame()
  const nextTheme: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" }
  const ThemeIcon = theme === "light" ? SunIcon : theme === "dark" ? MoonIcon : MonitorIcon

  return (
    <div className="pointer-events-none absolute top-3 right-3 z-30 flex gap-2">
      <div className={panel}>
        <ToolButton label="Previous principle" shortcut="←" onClick={() => step(-1)}>
          <ChevronLeftIcon />
        </ToolButton>
        <span className="relative w-14 overflow-hidden text-center text-[12px] font-medium tabular-nums">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              className="inline-block"
            >
              {String(current + 1).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
          <span className="text-muted-foreground"> / {count}</span>
        </span>
        <ToolButton label="Next principle" shortcut="→" onClick={() => step(1)}>
          <ChevronRightIcon />
        </ToolButton>
      </div>
      <div className={panel}>
        <ToolButton label={`Theme: ${theme}`} onClick={() => onTheme(nextTheme[theme])}>
          <ThemeIcon />
        </ToolButton>
      </div>
    </div>
  )
}
