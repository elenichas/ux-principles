import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { InboxIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

const UNDO_MS = 5000

type Email = { id: number; from: string; subject: string; time: string; color: string }
const INBOX: Email[] = [
  { id: 1, from: "Maya Chen", subject: "Q4 roadmap — final review", time: "9:41", color: "bg-sky-500" },
  { id: 2, from: "Stripe", subject: "Your November invoice", time: "9:02", color: "bg-indigo-500" },
  { id: 3, from: "Jonas Berg", subject: "Re: Design crit notes", time: "Yesterday", color: "bg-amber-500" },
  { id: 4, from: "Figma", subject: "Ana commented on Checkout v3", time: "Yesterday", color: "bg-rose-500" },
  { id: 5, from: "Leo Park", subject: "Lunch on Friday?", time: "Mon", color: "bg-emerald-500" },
  { id: 6, from: "GitHub", subject: "[acme/web] PR #482 merged", time: "Mon", color: "bg-neutral-700" },
]

function Row({ email, onDelete }: { email: Email; onDelete: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, x: -40 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="flex items-center gap-3 border-b px-4 py-2.5">
        <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white", email.color)}>
          {email.from.split(" ").map((w) => w[0]).join("").slice(0, 2)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] leading-5 font-medium">{email.from}</div>
          <div className="truncate text-[12px] leading-5 text-muted-foreground">{email.subject}</div>
        </div>
        {/* Time and action share one right-aligned column, so every row lines up on the same edge. */}
        <div className="flex shrink-0 flex-col items-end">
          <span className="text-[11px] leading-5 text-muted-foreground tabular-nums">{email.time}</span>
          <Button
            size="icon-xs"
            variant="ghost"
            onClick={onDelete}
            aria-label={`Move email from ${email.from} to Trash`}
            className="-mr-[7px] size-6 text-muted-foreground hover:text-foreground [&_svg]:size-3.5!"
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

/** Shared inbox model: trashed messages keep their original position, so restoring puts them back exactly. */
function useInbox() {
  const [trashed, setTrashed] = useState<number[]>([])
  const emails = INBOX.filter((e) => !trashed.includes(e.id))
  return {
    emails,
    trash: (ids: number[]) => setTrashed((t) => [...t, ...ids]),
    restore: (ids: number[]) => setTrashed((t) => t.filter((id) => !ids.includes(id))),
    restoreAll: () => setTrashed([]),
  }
}

function InboxList({ emails, onDelete, onRestoreAll }: { emails: Email[]; onDelete: (e: Email) => void; onRestoreAll: () => void }) {
  return (
    <div className="min-h-0 flex-1">
      <AnimatePresence initial={false}>
        {emails.map((e) => (
          <Row key={e.id} email={e} onDelete={() => onDelete(e)} />
        ))}
      </AnimatePresence>
      {!emails.length && (
        <div className="flex flex-col items-center py-16 text-center text-[12px] text-muted-foreground">
          <InboxIcon className="mb-2 size-6" /> You're all caught up
          <Button size="xs" variant="ghost" className="mt-2" onClick={onRestoreAll}>
            Restore from Trash
          </Button>
        </div>
      )}
    </div>
  )
}

function Before() {
  const inbox = useInbox()
  const [confirming, setConfirming] = useState<Email | null>(null)

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader title="Inbox" subtitle={`${inbox.emails.length} conversations`} />
      <InboxList emails={inbox.emails} onDelete={setConfirming} onRestoreAll={inbox.restoreAll} />
      <AnimatePresence>
        {confirming && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 p-6"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
              role="alertdialog"
              className="w-full rounded-xl border bg-background p-4 shadow-xl"
            >
              <div className="text-[14px] font-semibold">Move to Trash?</div>
              <p className="mt-1 text-[12px] text-muted-foreground">
                “{confirming.subject}” will be moved to Trash.
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setConfirming(null)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    inbox.trash([confirming.id])
                    setConfirming(null)
                  }}
                >
                  Move to Trash
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function After() {
  const inbox = useInbox()
  // Deletes made while the toast is visible are batched, so one Undo restores all of them.
  const [pending, setPending] = useState<{ ids: number[]; subject: string; key: number } | null>(null)

  useEffect(() => {
    if (!pending) return
    const id = window.setTimeout(() => setPending(null), UNDO_MS)
    return () => clearTimeout(id)
  }, [pending])

  const remove = (e: Email) => {
    inbox.trash([e.id])
    setPending((p) => ({ ids: [...(p?.ids ?? []), e.id], subject: e.subject, key: Date.now() }))
  }

  const undo = () => {
    if (!pending) return
    inbox.restore(pending.ids)
    setPending(null)
  }

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader title="Inbox" subtitle={`${inbox.emails.length} conversations`} />
      <InboxList emails={inbox.emails} onDelete={remove} onRestoreAll={inbox.restoreAll} />
      <AnimatePresence>
        {pending && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 36 }}
            className="absolute inset-x-3 bottom-3 z-10 overflow-hidden rounded-xl bg-neutral-900 text-white shadow-xl dark:bg-neutral-100 dark:text-neutral-900"
            role="status"
          >
            <div className="flex items-center gap-3 px-3.5 py-2.5">
              <Trash2Icon className="size-4 shrink-0 opacity-70" />
              <span className="flex-1 truncate text-[12.5px]">
                {pending.ids.length === 1
                  ? `“${pending.subject}” moved to Trash`
                  : `${pending.ids.length} conversations moved to Trash`}
              </span>
              <button type="button" onClick={undo} className="rounded-md px-2 py-1 text-[12.5px] font-semibold text-indigo-300 hover:bg-white/10 dark:text-indigo-600 dark:hover:bg-black/5">
                Undo
              </button>
            </div>
            {/* The shrinking bar shows how long Undo stays available; it restarts with each new delete. */}
            <motion.div
              key={pending.key}
              className="h-0.5 origin-left bg-indigo-400"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: UNDO_MS / 1000, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export const undo: Example = {
  id: "undo",
  name: "Inbox",
  url: "mail.acme.io/inbox",
  Before,
  After,
}
