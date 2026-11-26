import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, CloudOffIcon, FileTextIcon, Loader2Icon, WifiOffIcon } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import type { Example } from "./types"

/* A document editor that autosaves. Both save the same way; only one tells you about it. */

const useOffline = () => usePairState("autosave.offline", false)

function Controls() {
  const [on, setOn] = useOffline()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      <WifiOffIcon className="size-3.5" />
      Go offline
    </Label>
  )
}

const INITIAL = `Goals for Q4

1. Ship the new onboarding flow to all customers.
2. Cut first-response time in support to under 2 hours.
3. Hire two product designers.

Open questions
- Do we pause the mobile redesign until January?`

function DocShell({
  status,
  onEdit,
}: {
  status?: React.ReactNode
  onEdit: () => void
}) {
  const [text, setText] = useState(INITIAL)
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b px-4">
        <FileTextIcon className="size-4 text-indigo-500" />
        <span className="text-[13.5px] font-semibold">Q4 plan</span>
        <div className="ml-auto">{status}</div>
      </div>
      <div className="flex shrink-0 items-center gap-1 border-b px-3 py-1.5 text-[12px] text-muted-foreground">
        {["B", "I", "U"].map((b) => (
          <span key={b} className="flex size-6 items-center justify-center rounded font-semibold hover:bg-muted">
            {b}
          </span>
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        <span className="rounded px-1.5 py-0.5 hover:bg-muted">Normal text</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onEdit()
        }}
        spellCheck={false}
        className="min-h-0 flex-1 resize-none bg-transparent px-5 py-4 text-[13px] leading-relaxed outline-none"
      />
    </div>
  )
}

function Before() {
  // Saves exactly like After — it just never says so.
  return <DocShell onEdit={() => {}} />
}

type Status = "saved" | "saving" | "offline" | "syncing"

function SaveStatus({ status }: { status: Status }) {
  const content = {
    saving: (
      <>
        <Loader2Icon className="size-3.5 animate-spin" /> Saving…
      </>
    ),
    syncing: (
      <>
        <Loader2Icon className="size-3.5 animate-spin" /> Syncing changes…
      </>
    ),
    saved: (
      <>
        <CheckIcon className="size-3.5" /> Saved
      </>
    ),
    offline: (
      <>
        <CloudOffIcon className="size-3.5" /> Offline · saved on this device
      </>
    ),
  }[status]
  return (
    <div className="relative h-5 overflow-hidden" aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className={
            "flex h-5 items-center gap-1.5 text-[11.5px] font-medium " +
            (status === "offline" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")
          }
        >
          {content}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

function After() {
  const [offline] = useOffline()
  const [status, setStatus] = useState<Status>("saved")
  const timer = useRef<number | undefined>(undefined)
  const dirty = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Reconnecting syncs anything saved locally.
  useEffect(() => {
    window.clearTimeout(timer.current)
    if (offline) {
      setStatus("offline")
      return
    }
    if (dirty.current) {
      setStatus("syncing")
      timer.current = window.setTimeout(() => {
        dirty.current = false
        setStatus("saved")
      }, 1100)
    } else setStatus("saved")
  }, [offline])

  const onEdit = () => {
    dirty.current = true
    if (offline) return
    setStatus("saving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      dirty.current = false
      setStatus("saved")
    }, 900)
  }

  return <DocShell status={<SaveStatus status={status} />} onEdit={onEdit} />
}

export const autosave: Example = {
  id: "autosave",
  name: "Autosave",
  url: "docs.acme.io/q4-plan",
  Before,
  After,
  Controls,
}
