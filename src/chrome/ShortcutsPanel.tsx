import { useEffect } from "react"
import { AnimatePresence, motion } from "motion/react"
import { XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"

const groups: { title: string; items: [string, string[]][] }[] = [
  {
    title: "Navigate",
    items: [
      ["Pan", ["Scroll", "or drag the background"]],
      ["Pan anywhere", ["Space", "+ drag"]],
      ["Zoom", ["Pinch", "or ⌘ + scroll"]],
      ["Next / previous principle", ["→", "←"]],
      ["Zoom to current frame", ["⇧", "2"]],
      ["Zoom to fit all", ["⇧", "1"]],
      ["Zoom to 100%", ["⇧", "0"]],
      ["Zoom in / out", ["⌘", "+", "−"]],
    ],
  },
  {
    title: "Tools",
    items: [
      ["Move & interact", ["V"]],
      ["Hand", ["H"]],
      ["Show shortcuts", ["?"]],
    ],
  },
]

export function ShortcutsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 500, damping: 36 }}
          role="dialog"
          aria-label="Keyboard shortcuts"
          className="absolute bottom-[68px] left-1/2 z-40 w-[340px] -translate-x-1/2 rounded-2xl border bg-background p-4 shadow-[0_16px_50px_-12px_rgb(0_0_0/0.25)]"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[13px] font-semibold">Keyboard shortcuts</span>
            <Button variant="ghost" size="icon-xs" onClick={onClose} aria-label="Close">
              <XIcon />
            </Button>
          </div>
          {groups.map((g) => (
            <div key={g.title} className="mt-3">
              <div className="mb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">{g.title}</div>
              {g.items.map(([label, keys]) => (
                <div key={label} className="flex items-center justify-between py-1 text-[12.5px]">
                  <span>{label}</span>
                  <span className="flex items-center gap-1">
                    {keys.map((k) =>
                      k.length > 6 ? (
                        <span key={k} className="text-[11px] text-muted-foreground">{k}</span>
                      ) : (
                        <Kbd key={k}>{k}</Kbd>
                      ),
                    )}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
