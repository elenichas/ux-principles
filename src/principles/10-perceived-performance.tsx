import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { HeartIcon, Loader2Icon, MessageCircleIcon, PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFrameSeen, usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* Both feeds load the same content with identical simulated network timing. */

const TEXT_MS = 1600
const IMAGE_MS = [2100, 2500, 2900, 3300]

export type Scene = "sunset" | "mountains" | "desk" | "market"
export const posts: { who: string; handle: string; color: string; text: string; scene: Scene; likes: number; comments: number }[] = [
  { who: "Maya Chen", handle: "@maya", color: "bg-sky-500", text: "Golden hour at Praia da Ursa. Worth every one of the 300 steps down.", scene: "sunset", likes: 128, comments: 12 },
  { who: "Jonas Berg", handle: "@jonas", color: "bg-amber-500", text: "Made it up to the hut. Clear skies all the way to the glacier.", scene: "mountains", likes: 342, comments: 28 },
  { who: "Ana Ruiz", handle: "@ana", color: "bg-rose-500", text: "New desk setup is done. The plants are doing better than I am.", scene: "desk", likes: 87, comments: 6 },
  { who: "Leo Park", handle: "@leo", color: "bg-emerald-500", text: "Saturday market haul: figs, tomatoes and far too much bread.", scene: "market", likes: 54, comments: 3 },
]

const useReplay = () => usePairState("perf.replay", 0)

function Controls() {
  const [n, setN] = useReplay()
  return (
    <Button variant="outline" size="sm" onClick={() => setN(n + 1)}>
      <PlayIcon /> Replay both
    </Button>
  )
}

/** Simulated network: text arrives first, then each image at its own time. Starts when the frame is first viewed. */
function useLoad() {
  const [replay] = useReplay()
  const seen = useFrameSeen()
  const [textReady, setTextReady] = useState(false)
  const [images, setImages] = useState<boolean[]>(posts.map(() => false))
  useEffect(() => {
    setTextReady(false)
    setImages(posts.map(() => false))
    if (!seen) return
    const timers = [
      window.setTimeout(() => setTextReady(true), TEXT_MS),
      ...IMAGE_MS.map((ms, i) => window.setTimeout(() => setImages((im) => im.map((v, j) => (j === i ? true : v))), ms)),
    ]
    return () => timers.forEach(clearTimeout)
  }, [replay, seen])
  return { textReady, images }
}

/** Simple illustrated "photos", so loaded media reads as content rather than placeholders. */
export function Photo({ scene, className }: { scene: Scene; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-lg", className)}>
      {scene === "sunset" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-orange-300 via-rose-300 to-amber-200" />
          <div className="absolute top-[38%] left-1/2 size-14 -translate-x-1/2 rounded-full bg-amber-100/90" />
          <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-b from-sky-600 to-sky-800" />
          <div className="absolute inset-x-[30%] bottom-[34%] h-1 rounded-full bg-amber-100/60" />
        </>
      )}
      {scene === "mountains" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-sky-400 to-sky-200" />
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-slate-500 [clip-path:polygon(0_100%,22%_35%,40%_70%,62%_10%,85%_60%,100%_40%,100%_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-white/85 [clip-path:polygon(55%_22%,62%_10%,69%_22%,65%_26%,60%_24%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[30%] bg-emerald-700" />
        </>
      )}
      {scene === "desk" && (
        <>
          <div className="absolute inset-0 bg-stone-200" />
          <div className="absolute inset-x-0 bottom-0 h-[35%] bg-amber-700/80" />
          <div className="absolute bottom-[35%] left-[30%] h-[42%] w-[40%] rounded-t-md border-4 border-neutral-800 bg-sky-200" />
          <div className="absolute bottom-[35%] left-[12%] h-[30%] w-[10%] rounded-b-md bg-orange-300" />
          <div className="absolute bottom-[60%] left-[8%] size-9 rounded-full bg-emerald-600" />
        </>
      )}
      {scene === "market" && (
        <>
          <div className="absolute inset-0 bg-amber-100" />
          <div className="absolute top-[30%] left-[10%] size-12 rounded-full bg-red-500" />
          <div className="absolute top-[45%] left-[28%] size-10 rounded-full bg-red-400" />
          <div className="absolute top-[25%] left-[50%] size-11 rounded-full bg-purple-800" />
          <div className="absolute top-[50%] left-[64%] h-10 w-24 rounded-full bg-amber-600" />
        </>
      )}
    </div>
  )
}

function Header({ post }: { post: (typeof posts)[number] }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={cn("flex size-8 items-center justify-center rounded-full text-[11px] font-semibold text-white", post.color)}>
        {post.who.split(" ").map((w) => w[0]).join("")}
      </div>
      <div className="leading-tight">
        <div className="text-[12.5px] font-semibold">{post.who}</div>
        <div className="text-[11px] text-muted-foreground">{post.handle} · 2h</div>
      </div>
    </div>
  )
}

function Actions({ post }: { post: (typeof posts)[number] }) {
  return (
    <div className="flex h-4 gap-4 text-[11px] text-muted-foreground">
      <span className="flex items-center gap-1"><HeartIcon className="size-3.5" />{post.likes}</span>
      <span className="flex items-center gap-1"><MessageCircleIcon className="size-3.5" />{post.comments}</span>
    </div>
  )
}

function FeedTop() {
  return (
    <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
      <span className="text-[15px] font-semibold tracking-tight">Feed</span>
      <span className="text-[11px] text-muted-foreground">Following</span>
    </div>
  )
}

function Before() {
  const { textReady, images } = useLoad()
  // A blank spinner, then images arrive without reserved space and push everything below them down.
  return (
    <div className="relative flex h-full flex-col">
      <FeedTop />
      {!textReady ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div data-scrollable className="min-h-0 flex-1 overflow-y-auto">
          {posts.map((p, i) => (
            <div key={p.who} className="space-y-2 border-b px-4 py-3">
              <Header post={p} />
              <p className="text-[12.5px] leading-relaxed">{p.text}</p>
              {images[i] && <Photo scene={p.scene} className="aspect-[2/1]" />}
              <Actions post={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function After() {
  const { textReady, images } = useLoad()
  return (
    <div className="relative flex h-full flex-col">
      <FeedTop />
      <div data-scrollable className="min-h-0 flex-1 overflow-y-auto">
        {posts.map((p, i) => (
          <div key={p.who} className="space-y-2 border-b px-4 py-3">
            {/* Skeleton and content occupy the same cell and crossfade in place. */}
            <div className="grid">
              <motion.div
                className="[grid-area:1/1]"
                animate={{ opacity: textReady ? 0 : 1 }}
                transition={{ duration: 0.25 }}
                aria-hidden={textReady}
              >
                <div className="flex items-center gap-2.5">
                  <div className="skeleton size-8 rounded-full" />
                  <div className="space-y-1.5">
                    <div className="skeleton h-2.5 w-24 rounded" />
                    <div className="skeleton h-2 w-16 rounded" />
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="skeleton h-2.5 w-full rounded" />
                  <div className="skeleton h-2.5 w-3/5 rounded" />
                </div>
              </motion.div>
              <motion.div
                className="[grid-area:1/1]"
                initial={false}
                animate={{ opacity: textReady ? 1 : 0 }}
                transition={{ duration: 0.3, delay: textReady ? i * 0.05 : 0 }}
                aria-hidden={!textReady}
              >
                <Header post={p} />
                <p className="mt-2 line-clamp-2 min-h-10 text-[12.5px] leading-relaxed">{p.text}</p>
              </motion.div>
            </div>
            {/* Space for the image is reserved up front, so nothing below moves when it arrives. */}
            <div className="relative aspect-[2/1] overflow-hidden rounded-lg">
              <div className="skeleton absolute inset-0" />
              <AnimatePresence>
                {images[i] && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0"
                  >
                    <Photo scene={p.scene} className="size-full rounded-none" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {textReady ? (
              <Actions post={p} />
            ) : (
              <div className="flex h-4 items-center gap-4">
                <div className="skeleton h-2.5 w-10 rounded" />
                <div className="skeleton h-2.5 w-8 rounded" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export const perceivedPerformance: Example = {
  id: "perceived-performance",
  name: "Loading a feed",
  url: "social.acme.io/feed",
  Before,
  After,
  Controls,
}
