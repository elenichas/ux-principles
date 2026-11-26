import { useRef, useState } from "react"
import { AnimatePresence, motion, useAnimationControls } from "motion/react"
import { BookmarkIcon, HeartIcon, Loader2Icon, MessageCircleIcon, WifiOffIcon } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import { Photo, posts } from "./10-perceived-performance"
import type { Example } from "./types"

/* The same server, same 900ms round trip. Before waits for it; After updates instantly and reconciles. */

const LATENCY = 900
const useFlaky = () => usePairState("like.flaky", false)

function Controls() {
  const [on, setOn] = useFlaky()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      <WifiOffIcon className="size-3.5" />
      Flaky network
    </Label>
  )
}

const FEED = posts.slice(0, 2)

/** Simulated request: resolves after the latency, or fails when the network is flaky. */
function request(fail: boolean) {
  return new Promise<void>((resolve, reject) => window.setTimeout(() => (fail ? reject() : resolve()), LATENCY))
}

function Toast({ text }: { text: string | null }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          role="status"
          className="absolute inset-x-4 bottom-3 z-10 rounded-lg bg-neutral-900 px-3 py-2 text-[12px] text-white shadow-lg dark:bg-neutral-100 dark:text-neutral-900"
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function useToast() {
  const [text, setText] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  return {
    text,
    show: (s: string) => {
      setText(s)
      window.clearTimeout(t.current)
      t.current = window.setTimeout(() => setText(null), 2200)
    },
  }
}

type LikeButtonProps = { liked: boolean; pending: boolean; count: number; onClick: () => void; controls?: ReturnType<typeof useAnimationControls> }

function LikeButton({ liked, pending, count, onClick, controls }: LikeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
    >
      <span className="flex size-5 items-center justify-center">
        {pending ? (
          <Loader2Icon className="size-4 animate-spin" />
        ) : (
          <motion.span animate={controls}>
            <HeartIcon className={cn("size-[18px] transition-colors", liked && "fill-rose-500 text-rose-500")} />
          </motion.span>
        )}
      </span>
      <span className="tabular-nums">{count}</span>
    </button>
  )
}

function Post({ post, like }: { post: (typeof FEED)[number]; like: React.ReactNode }) {
  return (
    <div className="space-y-2 border-b px-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <div className={cn("flex size-8 items-center justify-center rounded-full text-[11px] font-semibold text-white", post.color)}>
          {post.who.split(" ").map((w) => w[0]).join("")}
        </div>
        <div className="leading-tight">
          <div className="text-[12.5px] font-semibold">{post.who}</div>
          <div className="text-[11px] text-muted-foreground">{post.handle} · 2h</div>
        </div>
      </div>
      <p className="text-[12.5px] leading-relaxed">{post.text}</p>
      <Photo scene={post.scene} className="aspect-[3/1]" />
      <div className="flex items-center gap-4">
        {like}
        <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <MessageCircleIcon className="size-[18px]" /> {post.comments}
        </span>
        <BookmarkIcon className="ml-auto size-[18px] text-muted-foreground" />
      </div>
    </div>
  )
}

function Feed({ children, toast }: { children: React.ReactNode; toast: string | null }) {
  return (
    <div className="relative flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
        <span className="text-[15px] font-semibold tracking-tight">Feed</span>
        <span className="text-[11px] text-muted-foreground">Following</span>
      </div>
      <div data-scrollable className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </div>
      <Toast text={toast} />
    </div>
  )
}

/* ---------- Before: wait for the server ---------- */

function PessimisticLike({ post, onError }: { post: (typeof FEED)[number]; onError: () => void }) {
  const [flaky] = useFlaky()
  const [liked, setLiked] = useState(false)
  const [pending, setPending] = useState(false)
  const toggle = async () => {
    if (pending) return
    setPending(true)
    try {
      await request(flaky)
      setLiked((l) => !l)
    } catch {
      onError()
    } finally {
      setPending(false)
    }
  }
  return <LikeButton liked={liked} pending={pending} count={post.likes + (liked ? 1 : 0)} onClick={toggle} />
}

function Before() {
  const toast = useToast()
  return (
    <Feed toast={toast.text}>
      {FEED.map((p) => (
        <Post key={p.who} post={p} like={<PessimisticLike post={p} onError={() => toast.show("Couldn't like post. Try again.")} />} />
      ))}
    </Feed>
  )
}

/* ---------- After: update now, reconcile later ---------- */

function OptimisticLike({ post, onError }: { post: (typeof FEED)[number]; onError: () => void }) {
  const [flaky] = useFlaky()
  const [liked, setLiked] = useState(false)
  const controls = useAnimationControls()
  const toggle = async () => {
    const next = !liked
    setLiked(next)
    if (next) controls.start({ scale: [1, 1.35, 1], transition: { duration: 0.3 } })
    try {
      await request(flaky)
    } catch {
      // Roll back and tell the user, so the optimistic state never lies for long.
      setLiked(!next)
      controls.start({ x: [0, -3, 3, -2, 0], transition: { duration: 0.3 } })
      onError()
    }
  }
  return <LikeButton liked={liked} pending={false} count={post.likes + (liked ? 1 : 0)} onClick={toggle} controls={controls} />
}

function After() {
  const toast = useToast()
  return (
    <Feed toast={toast.text}>
      {FEED.map((p) => (
        <Post key={p.who} post={p} like={<OptimisticLike post={p} onError={() => toast.show("Couldn't like post. Try again.")} />} />
      ))}
    </Feed>
  )
}

export const optimisticLike: Example = {
  id: "optimistic-like",
  name: "Optimistic like",
  url: "social.acme.io/feed",
  Before,
  After,
  Controls,
}
