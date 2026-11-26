import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCheckIcon, SendIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* The same chat. Before: Send is instant and final. After: a short window to take it back. */

const UNDO_MS = 5000
const DRAFT = "Sounds good, I'll send the signed contract to Jonas tonight."

type Msg = { id: number; text: string; mine: boolean; pending?: boolean }
const THREAD: Msg[] = [
  { id: 1, text: "Hey! Are we still on for the contract review?", mine: false },
  { id: 2, text: "Yes, I've signed it this morning.", mine: true },
  { id: 3, text: "Great. Can you get it to Jonas before Friday?", mine: false },
]

function Thread({ messages, onUndo }: { messages: Msg[]; onUndo?: (id: number) => void }) {
  // Scroll only this list (never scrollIntoView, which would also scroll the canvas).
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])
  return (
    <div ref={list} data-scrollable className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
      <AnimatePresence initial={false}>
        {messages.map((m) => (
          <motion.div
            key={m.id}
            layout
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
            className={cn("flex flex-col", m.mine ? "items-end" : "items-start")}
          >
            <div
              className={cn(
                "max-w-[78%] rounded-2xl px-3 py-2 text-[12.5px] leading-snug transition-opacity",
                m.mine ? "rounded-br-md bg-indigo-600 text-white" : "rounded-bl-md bg-muted",
                m.pending && "opacity-60",
              )}
            >
              {m.text}
            </div>
            {m.mine && m.id > 3 && (
              <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
                {m.pending ? (
                  <>
                    <Countdown />
                    Sending ·
                    <button type="button" onClick={() => onUndo?.(m.id)} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                      Undo
                    </button>
                  </>
                ) : (
                  <>
                    <CheckCheckIcon className="size-3" /> Delivered
                  </>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** A ring that empties over the undo window. */
function Countdown() {
  return (
    <svg viewBox="0 0 16 16" className="size-3 -rotate-90">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <motion.circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        initial={{ pathLength: 1 }}
        animate={{ pathLength: 0 }}
        transition={{ duration: UNDO_MS / 1000, ease: "linear" }}
      />
    </svg>
  )
}

function Chat({ messages, draft, setDraft, onSend, onUndo }: {
  messages: Msg[]
  draft: string
  setDraft: (s: string) => void
  onSend: () => void
  onUndo?: (id: number) => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b px-4">
        <span className="flex size-7 items-center justify-center rounded-full bg-sky-500 text-[10.5px] font-semibold text-white">MC</span>
        <div className="leading-tight">
          <div className="text-[13px] font-semibold">Maya Chen</div>
          <div className="text-[10.5px] text-emerald-600">Online</div>
        </div>
      </div>
      <Thread messages={messages} onUndo={onUndo} />
      <form
        className="flex shrink-0 items-end gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim()) onSend()
        }}
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={2}
          placeholder="Message"
          className="min-h-0 flex-1 resize-none rounded-xl border bg-transparent px-3 py-2 text-[12.5px] outline-none focus-visible:border-ring"
        />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
          <SendIcon />
        </Button>
      </form>
    </div>
  )
}

function Before() {
  const [messages, setMessages] = useState(THREAD)
  const [draft, setDraft] = useState(DRAFT)
  const nextId = useRef(4)
  return (
    <Chat
      messages={messages}
      draft={draft}
      setDraft={setDraft}
      onSend={() => {
        setMessages((m) => [...m, { id: nextId.current++, text: draft.trim(), mine: true }])
        setDraft("")
      }}
    />
  )
}

function After() {
  const [messages, setMessages] = useState(THREAD)
  const [draft, setDraft] = useState(DRAFT)
  const nextId = useRef(4)
  const timers = useRef(new Map<number, number>())
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])

  const send = () => {
    const id = nextId.current++
    setMessages((m) => [...m, { id, text: draft.trim(), mine: true, pending: true }])
    setDraft("")
    timers.current.set(
      id,
      window.setTimeout(() => {
        setMessages((m) => m.map((x) => (x.id === id ? { ...x, pending: false } : x)))
        timers.current.delete(id)
      }, UNDO_MS),
    )
  }

  // Undo takes the message back and puts the text back in the composer for editing.
  const undo = (id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    const msg = messages.find((m) => m.id === id)
    setMessages((m) => m.filter((x) => x.id !== id))
    if (msg) setDraft(msg.text)
  }

  return <Chat messages={messages} draft={draft} setDraft={setDraft} onSend={send} onUndo={undo} />
}

export const undoSend: Example = {
  id: "undo-send",
  name: "Undo send",
  url: "chat.acme.io/maya",
  Before,
  After,
}
