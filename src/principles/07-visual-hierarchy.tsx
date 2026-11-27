import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUpRightIcon, DownloadIcon, EyeIcon, FilterIcon, MoreHorizontalIcon, PlusIcon, RefreshCwIcon, Share2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

/* Both dashboards show exactly the same data and actions. Only the hierarchy differs. */

const useSquint = () => usePairState("vh.squint", false)

function Controls() {
  const [on, setOn] = useSquint()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      <EyeIcon className="size-3.5" />
      Squint test
    </Label>
  )
}

/** Blurs the screen like squinting: only the strongest hierarchy survives. */
function Squint({ children }: { children: React.ReactNode }) {
  const [on] = useSquint()
  return (
    <motion.div
      className="flex h-full flex-col"
      animate={{ filter: on ? "blur(5px)" : "blur(0px)" }}
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  )
}

const METRICS = {
  revenue: "$84,240",
  change: "+12.4%",
  orders: "1,284",
  visitors: "48,210",
  conversion: "2.66%",
  avgOrder: "$65.61",
  refunds: "23",
  returning: "38%",
}

const ORDERS = [
  { id: "#3021", who: "Maya Chen", amount: "$128.00" },
  { id: "#3020", who: "Jonas Berg", amount: "$64.50" },
  { id: "#3019", who: "Ana Ruiz", amount: "$212.00" },
  { id: "#3018", who: "Leo Park", amount: "$39.90" },
]

const ACTIONS = [
  { label: "Export", icon: DownloadIcon },
  { label: "Share", icon: Share2Icon },
  { label: "Filter", icon: FilterIcon },
  { label: "Refresh", icon: RefreshCwIcon },
]

function Before() {
  const rows: [string, string][] = [
    ["Revenue", METRICS.revenue],
    ["Orders", METRICS.orders],
    ["Refunds", METRICS.refunds],
    ["Visitors", METRICS.visitors],
    ["Conversion", METRICS.conversion],
    ["Avg. order", METRICS.avgOrder],
    ["MoM change", METRICS.change],
    ["Returning", METRICS.returning],
  ]
  return (
    <Squint>
      <ScreenHeader title="Analytics" subtitle="November" />
      <div className="flex flex-wrap gap-1.5 border-b px-4 py-2.5">
        {[...ACTIONS.map((a) => a.label), "New report"].map((b) => (
          <Button key={b} size="xs" variant="outline">
            {b}
          </Button>
        ))}
      </div>
      <div className="px-4 py-3">
        <div className="grid grid-cols-2 gap-1.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between rounded border px-2 py-1.5 text-[12px]">
              <span>{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 mb-1.5 text-[12px]">Recent orders</div>
        <div className="divide-y rounded border text-[12px]">
          {ORDERS.map((o) => (
            <div key={o.id} className="grid grid-cols-[56px_1fr_auto] px-2 py-1.5">
              <span>{o.id}</span>
              <span>{o.who}</span>
              <span>{o.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </Squint>
  )
}

const spark = [32, 38, 35, 44, 41, 52, 49, 58, 55, 63, 61, 72]

function Sparkline() {
  const w = 320
  const h = 48
  const max = Math.max(...spark)
  const min = Math.min(...spark)
  const pts = spark.map((v, i) => [(i / (spark.length - 1)) * w, h - ((v - min) / (max - min)) * (h - 6) - 3])
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-12 w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="vh-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgb(99 102 241)" stopOpacity="0.22" />
          <stop offset="1" stopColor="rgb(99 102 241)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill="url(#vh-fill)" />
      <path d={line} fill="none" stroke="rgb(99 102 241)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** The secondary actions are still one click away, just not competing with the data. */
function MoreMenu() {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <Button size="icon-sm" variant="ghost" aria-label="More actions" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <MoreHorizontalIcon />
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full right-0 z-20 mt-1 w-36 origin-top-right rounded-lg border bg-popover p-1 shadow-lg"
          >
            {ACTIONS.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] hover:bg-muted"
              >
                <a.icon className="size-3.5 text-muted-foreground" />
                {a.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function After() {
  const secondary: [string, string][] = [
    ["Orders", METRICS.orders],
    ["Visitors", METRICS.visitors],
    ["Conversion", METRICS.conversion],
    ["Avg. order", METRICS.avgOrder],
    ["Refunds", METRICS.refunds],
    ["Returning", METRICS.returning],
  ]
  return (
    <Squint>
      <ScreenHeader
        title="Analytics"
        subtitle="November"
        right={
          <div className="flex items-center gap-1">
            <MoreMenu />
            <Button size="sm" variant="outline">
              <PlusIcon /> New report
            </Button>
          </div>
        }
      />
      <div className="px-5 pt-4">
        <div className="text-[12px] text-muted-foreground">Revenue</div>
        <div className="mt-0.5 flex items-end gap-2.5">
          <span className="text-[38px] leading-none font-semibold tracking-tight tabular-nums">{METRICS.revenue}</span>
          <span className="mb-1 inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-400">
            <ArrowUpRightIcon className="size-3" /> {METRICS.change.slice(1)}
          </span>
        </div>
        <div className="mt-2">
          <Sparkline />
        </div>
      </div>
      <div className="mx-5 mt-3 grid grid-cols-3 gap-x-3 gap-y-2.5 border-y py-3">
        {secondary.map(([k, v]) => (
          <div key={k}>
            <div className="text-[10.5px] text-muted-foreground">{k}</div>
            <div className="text-[13px] font-medium tabular-nums">{v}</div>
          </div>
        ))}
      </div>
      <div className="px-5 pt-3">
        <div className="mb-1 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">Recent orders</div>
        {ORDERS.map((o) => (
          <div key={o.id} className="grid grid-cols-[48px_1fr_auto] py-1 text-[12px]">
            <span className="text-muted-foreground tabular-nums">{o.id}</span>
            <span className="text-muted-foreground">{o.who}</span>
            <span className="tabular-nums">{o.amount}</span>
          </div>
        ))}
      </div>
    </Squint>
  )
}

export const visualHierarchy: Example = {
  id: "visual-hierarchy",
  name: "Analytics dashboard",
  url: "shop.acme.io/analytics",
  Before,
  After,
  Controls,
}
