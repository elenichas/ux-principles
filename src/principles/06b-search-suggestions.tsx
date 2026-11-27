import { useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ClockIcon, SearchIcon, XIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* One store, one catalogue. Before: you must recall exactly what things are called. After: the store shows you. */

type Product = { name: string; price: string; color: string }
const CATALOGUE: Product[] = [
  { name: "Wireless headphones", price: "$129", color: "bg-neutral-300" },
  { name: "Noise-cancelling headphones", price: "$249", color: "bg-slate-400" },
  { name: "Headphone stand", price: "$29", color: "bg-amber-200" },
  { name: "Rain jacket", price: "$89", color: "bg-sky-300" },
  { name: "Running shoes", price: "$110", color: "bg-rose-300" },
  { name: "Linen shirt", price: "$32", color: "bg-amber-100" },
  { name: "Canvas tote", price: "$12", color: "bg-stone-300" },
  { name: "Desk lamp", price: "$45", color: "bg-emerald-200" },
]
const RECENT_SEARCHES = ["rain jacket", "linen"]
const RECENTLY_VIEWED = [CATALOGUE[1], CATALOGUE[4], CATALOGUE[7]]

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

/** Forgiving match: prefixes and small typos ("hedphones") still find things. */
function fuzzy(q: string) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return CATALOGUE.filter((p) => {
    const names = p.name.toLowerCase().split(/[\s-]+/)
    return words.every((w) => names.some((n) => n.startsWith(w) || (w.length >= 4 && lev(w, n.slice(0, w.length + 1)) <= 2)))
  })
}

/** Strict match: only the exact text you typed. */
const exact = (q: string) => CATALOGUE.filter((p) => p.name.toLowerCase().includes(q.toLowerCase().trim()))

function Thumb({ p, size = "size-10" }: { p: Product; size?: string }) {
  return <div className={cn("shrink-0 rounded-lg", p.color, size)} />
}

function Results({ query, items }: { query: string; items: Product[] }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 py-3">
      <div className="mb-2 text-[11.5px] text-muted-foreground">
        {items.length ? `${items.length} results for “${query}”` : `No results for “${query}”`}
      </div>
      <div className="space-y-2">
        {items.map((p) => (
          <div key={p.name} className="flex items-center gap-3">
            <Thumb p={p} />
            <div className="flex-1 text-[12.5px] font-medium">{p.name}</div>
            <div className="text-[12.5px] tabular-nums">{p.price}</div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function Store({ bar, children }: { bar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative flex h-full flex-col">
      <div className="shrink-0 border-b px-4 py-3">
        <div className="mb-2.5 text-[15px] font-semibold tracking-tight">Acme Store</div>
        {bar}
      </div>
      <div data-scrollable className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  )
}

function SearchField({
  value,
  onChange,
  onSubmit,
  onFocus,
  onClear,
}: {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  onFocus?: () => void
  onClear: () => void
}) {
  return (
    <form
      className="relative"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} onFocus={onFocus} placeholder="Search products" className="pr-8 pl-8" />
      {value && (
        <button type="button" onClick={onClear} aria-label="Clear search" className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground">
          <XIcon className="size-3.5" />
        </button>
      )}
    </form>
  )
}

function Before() {
  const [q, setQ] = useState("")
  const [submitted, setSubmitted] = useState<string | null>(null)
  return (
    <Store
      bar={
        <SearchField
          value={q}
          onChange={setQ}
          onSubmit={() => q.trim() && setSubmitted(q.trim())}
          onClear={() => {
            setQ("")
            setSubmitted(null)
          }}
        />
      }
    >
      {submitted && <Results query={submitted} items={exact(submitted)} />}
    </Store>
  )
}

function After() {
  const [q, setQ] = useState("")
  const [submitted, setSubmitted] = useState<string | null>(null)
  const suggestions = useMemo(() => fuzzy(q), [q])
  const run = (term: string) => {
    setQ(term)
    setSubmitted(term)
  }
  return (
    <Store
      bar={
        <SearchField
          value={q}
          onChange={(v) => {
            setQ(v)
            setSubmitted(null)
          }}
          onSubmit={() => q.trim() && setSubmitted(q.trim())}
          onClear={() => {
            setQ("")
            setSubmitted(null)
          }}
        />
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        {submitted ? (
          <Results key="results" query={submitted} items={fuzzy(submitted)} />
        ) : q.trim() ? (
          <motion.div key="suggest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-2">
            {suggestions.length === 0 && <div className="px-2 py-6 text-center text-[12px] text-muted-foreground">No matches</div>}
            {suggestions.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => run(p.name)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-muted"
              >
                <Thumb p={p} size="size-8" />
                <span className="flex-1 text-[12.5px]">{p.name}</span>
                <span className="text-[11.5px] text-muted-foreground">{p.price}</span>
              </button>
            ))}
          </motion.div>
        ) : (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-4 py-3">
            <div className="mb-2 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">Recent searches</div>
            <div className="flex flex-wrap gap-1.5">
              {RECENT_SEARCHES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => run(r)}
                  className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] hover:bg-muted"
                >
                  <ClockIcon className="size-3 text-muted-foreground" /> {r}
                </button>
              ))}
            </div>
            <div className="mt-5 mb-2 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">Recently viewed</div>
            <div className="grid grid-cols-3 gap-2.5">
              {RECENTLY_VIEWED.map((p) => (
                <button key={p.name} type="button" onClick={() => run(p.name)} className="text-left">
                  <Thumb p={p} size="aspect-square w-full" />
                  <div className="mt-1.5 line-clamp-2 text-[11px] leading-snug font-medium">{p.name}</div>
                  <div className="text-[11px] text-muted-foreground">{p.price}</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Store>
  )
}

export const searchSuggestions: Example = {
  id: "search-suggestions",
  name: "Search suggestions",
  url: "store.acme.io",
  Before,
  After,
}
