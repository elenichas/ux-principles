import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CloudUploadIcon, FileTextIcon, Loader2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

const UPLOAD_MS = 3000
const QUEUE = [
  { name: "Q3-report.pdf", size: 4.2 },
  { name: "Brand-guidelines.pdf", size: 2.8 },
  { name: "Roadmap-2027.pdf", size: 3.1 },
]
type UploadFile = (typeof QUEUE)[number]

/** The next file to upload. Progress lives inside the card (meta line + bottom bar), so nothing around it moves. */
function SelectedFile({ file, meta, progress }: { file?: UploadFile; meta?: string; progress?: number }) {
  if (!file) {
    return (
      <div className="flex h-[70px] items-center justify-center rounded-xl border border-dashed text-[12px] text-muted-foreground">
        Drop files here to upload
      </div>
    )
  }
  return (
    <div className="relative h-[70px] overflow-hidden rounded-xl border bg-muted/30 p-3.5">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
          <FileTextIcon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium">{file.name}</div>
          <div className="text-[11.5px] text-muted-foreground tabular-nums">{meta ?? `${file.size} MB · PDF`}</div>
        </div>
      </div>
      {progress !== undefined && (
        <div
          role="progressbar"
          aria-label={`Uploading ${file.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="absolute inset-x-0 bottom-0 h-1.5 bg-foreground/5"
        >
          <div className="h-full bg-indigo-500" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  )
}

function UploadedList({ files }: { files: { name: string; size: number }[] }) {
  return (
    <div className="mt-5 flex min-h-0 flex-1 flex-col">
      <div className="mb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Uploaded</div>
      {files.length === 0 ? (
        <div className="rounded-lg border border-dashed py-6 text-center text-[12px] text-muted-foreground">
          No files yet
        </div>
      ) : (
        <ul data-scrollable className="-mx-2 min-h-0 flex-1 overflow-y-auto">
          <AnimatePresence initial={false}>
            {files.map((f) => (
              <motion.li
                key={f.name}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-lg px-2 py-2"
              >
                <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{f.name}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">{f.size} MB</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}

function Before() {
  const [index, setIndex] = useState(0)
  const [files, setFiles] = useState<{ name: string; size: number }[]>([])
  const counts = useRef<Record<string, number>>({})
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const file = QUEUE[index]

  const upload = () => {
    if (!file) return
    const n = (counts.current[file.name] = (counts.current[file.name] ?? 0) + 1) - 1
    // Nothing visible happens until the server answers — so people click again.
    timers.current.push(
      window.setTimeout(() => {
        const name = n === 0 ? file.name : file.name.replace(".pdf", ` (${n}).pdf`)
        setFiles((f) => [{ name, size: file.size }, ...f])
        if (n === 0) setIndex((i) => Math.max(i, QUEUE.indexOf(file) + 1))
      }, UPLOAD_MS),
    )
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Upload files" subtitle="Share documents with your team" />
      <div className="flex min-h-0 flex-1 flex-col px-5 py-4">
        <SelectedFile file={file} />
        <Button className="mt-3 w-full" onClick={upload} disabled={!file}>
          <CloudUploadIcon />
          Upload
        </Button>
        <UploadedList files={files} />
      </div>
    </div>
  )
}

function After() {
  const [index, setIndex] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [files, setFiles] = useState<{ name: string; size: number }[]>([])
  const [announce, setAnnounce] = useState("")
  const raf = useRef<number | null>(null)
  useEffect(() => () => void (raf.current && cancelAnimationFrame(raf.current)), [])
  const file = QUEUE[index]

  const upload = () => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    setAnnounce(`Uploading ${file.name}`)
    const start = performance.now()
    const tick = (now: number) => {
      // Slight ease-out, like a real network transfer settling.
      const t = Math.min(1, (now - start) / UPLOAD_MS)
      setProgress(Math.round((1 - Math.pow(1 - t, 1.6)) * 100))
      if (t < 1) {
        raf.current = requestAnimationFrame(tick)
        return
      }
      // The file moves into the list; the card is ready for the next one.
      setFiles((f) => [{ name: file.name, size: file.size }, ...f])
      setIndex((i) => i + 1)
      setUploading(false)
      setAnnounce(`${file.name} uploaded`)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const sent = file ? ((progress / 100) * file.size).toFixed(1) : "0"
  const left = Math.max(0, Math.ceil(((100 - progress) / 100) * (UPLOAD_MS / 1000)))

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Upload files" subtitle="Share documents with your team" />
      <div className="flex min-h-0 flex-1 flex-col px-5 py-4">
        <SelectedFile
          file={file}
          progress={uploading ? progress : undefined}
          meta={uploading && file ? `${sent} of ${file.size} MB · ${left}s left` : undefined}
        />
        <Button
          className={cn("mt-3 w-full", uploading && "disabled:opacity-70")}
          onClick={upload}
          disabled={uploading || !file}
        >
          {uploading ? <Loader2Icon className="animate-spin" /> : <CloudUploadIcon />}
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        <UploadedList files={files} />
        <span className="sr-only" aria-live="polite">
          {announce}
        </span>
      </div>
    </div>
  )
}

export const systemStatus: Example = {
  id: "system-status",
  name: "File upload",
  url: "drive.acme.io/upload",
  Before,
  After,
}
