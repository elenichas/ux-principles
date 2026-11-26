import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckCircle2Icon, FileTextIcon, PaperclipIcon, SendIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Example } from "./types"

/* The same email that says "attached" but has no file. One client sends it; the other catches it at Send. */

const BODY = `Hi Maya,

Please find the Q3 report attached. Let me know if anything is unclear before Thursday's review.

Thanks,
Alex`

const mentionsAttachment = (s: string) => /\battach(ed|ment|ments)?\b/i.test(s)

type Stage = "compose" | "sent"

function useCompose() {
  const [body, setBody] = useState(BODY)
  const [files, setFiles] = useState<string[]>([])
  const [stage, setStage] = useState<Stage>("compose")
  return {
    body,
    setBody,
    files,
    attach: () => setFiles((f) => (f.length ? f : ["Q3-report.pdf"])),
    remove: () => setFiles([]),
    stage,
    send: () => setStage("sent"),
    reset: () => {
      setBody(BODY)
      setFiles([])
      setStage("compose")
    },
  }
}

function Compose({
  c,
  onSend,
  warning,
}: {
  c: ReturnType<typeof useCompose>
  onSend: () => void
  warning?: React.ReactNode
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center border-b px-4 text-[13px] font-semibold">New message</div>
      <div className="shrink-0 space-y-0 border-b px-4 text-[12px]">
        <div className="flex h-9 items-center gap-2 border-b">
          <span className="text-muted-foreground">To</span>
          <span className="rounded-full bg-muted px-2 py-0.5 font-medium">Maya Chen</span>
        </div>
        <div className="flex h-9 items-center gap-2">
          <span className="text-muted-foreground">Subject</span>
          <span className="font-medium">Q3 report</span>
        </div>
      </div>
      <textarea
        value={c.body}
        onChange={(e) => c.setBody(e.target.value)}
        spellCheck={false}
        className="min-h-0 flex-1 resize-none bg-transparent px-4 py-3 text-[12.5px] leading-relaxed outline-none"
      />
      <AnimatePresence initial={false}>
        {c.files.map((f) => (
          <motion.div
            key={f}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="mx-4 mb-2 flex items-center gap-2 rounded-lg border bg-muted/40 px-2.5 py-2 text-[12px]"
          >
            <FileTextIcon className="size-4 text-rose-500" />
            <span className="flex-1 font-medium">{f}</span>
            <span className="text-[11px] text-muted-foreground">4.2 MB</span>
            <button type="button" onClick={c.remove} aria-label="Remove attachment" className="text-muted-foreground hover:text-foreground">
              <XIcon className="size-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <AnimatePresence initial={false}>{warning}</AnimatePresence>
      <div className="flex shrink-0 items-center gap-2 border-t px-4 py-2.5">
        <Button size="sm" onClick={onSend}>
          <SendIcon /> Send
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="Attach file" onClick={c.attach}>
          <PaperclipIcon />
        </Button>
      </div>
    </div>
  )
}

/** After sending: the sent message, and later Maya's reply. */
function Sent({ hadFile, onNew }: { hadFile: boolean; onNew: () => void }) {
  const [reply, setReply] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setReply(true), 1600)
    return () => clearTimeout(id)
  }, [])
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center justify-between border-b px-4">
        <span className="text-[13px] font-semibold">Q3 report</span>
        <Button size="xs" variant="outline" onClick={onNew}>
          New message
        </Button>
      </div>
      <div className="space-y-3 p-4">
        <div className="rounded-xl border p-3">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-medium">Alex Morgan → Maya Chen</span>
            <span className="flex items-center gap-1 text-emerald-600">
              <CheckCircle2Icon className="size-3.5" /> Sent
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-[12px] text-muted-foreground">Please find the Q3 report attached…</p>
          {hadFile && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px]">
              <FileTextIcon className="size-3.5 text-rose-500" /> Q3-report.pdf
            </div>
          )}
        </div>
        <AnimatePresence>
          {reply && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border bg-muted/30 p-3"
            >
              <div className="flex items-center gap-2 text-[11.5px] font-medium">
                <span className="flex size-6 items-center justify-center rounded-full bg-sky-500 text-[10px] font-semibold text-white">MC</span>
                Maya Chen
                <span className="ml-auto font-normal text-muted-foreground">now</span>
              </div>
              <p className="mt-1.5 text-[12px]">
                {hadFile ? "Got it, thanks! I'll read it before Thursday." : "Hi Alex, I think you forgot to attach the report?"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Before() {
  const c = useCompose()
  if (c.stage === "sent") return <Sent hadFile={c.files.length > 0} onNew={c.reset} />
  return <Compose c={c} onSend={c.send} />
}

function After() {
  const c = useCompose()
  const [warn, setWarn] = useState(false)
  if (c.stage === "sent") return <Sent hadFile={c.files.length > 0} onNew={() => { c.reset(); setWarn(false) }} />

  const send = () => {
    // Caught at the moment of sending, only when the text mentions an attachment and none is there.
    if (mentionsAttachment(c.body) && c.files.length === 0) setWarn(true)
    else c.send()
  }

  return (
    <Compose
      c={c}
      onSend={send}
      warning={
        warn &&
        c.files.length === 0 && (
          <motion.div
            key="warn"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0 overflow-hidden"
            role="alertdialog"
          >
            <div className="mx-4 mb-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
              <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                <PaperclipIcon className="size-3.5" /> Did you mean to attach a file?
              </div>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                Your message mentions an attachment, but nothing is attached.
              </p>
              <div className="mt-2.5 flex justify-end gap-2">
                <Button size="xs" variant="ghost" onClick={c.send}>
                  Send anyway
                </Button>
                <Button
                  size="xs"
                  onClick={() => {
                    c.attach()
                    setWarn(false)
                  }}
                >
                  Attach file
                </Button>
              </div>
            </div>
          </motion.div>
        )
      }
    />
  )
}

export const forgottenAttachment: Example = {
  id: "forgotten-attachment",
  name: "Forgotten attachment",
  url: "mail.acme.io/compose",
  Before,
  After,
}
