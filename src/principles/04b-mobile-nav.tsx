import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronRightIcon, HomeIcon, MenuIcon, PackageIcon, SearchIcon, UserIcon, XIcon, type LucideIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* The same four destinations: behind a hamburger in the top corner vs a tab bar in the thumb zone. */

const useOverlay = () => usePairState("nav.overlay", false)

function Controls() {
  const [on, setOn] = useOverlay()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      Show thumb zone
    </Label>
  )
}

function ThumbZone() {
  const [on] = useOverlay()
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(ellipse 150% 62% at 50% 102%, rgb(16 185 129 / 0.3) 0 50%, rgb(245 158 11 / 0.22) 50% 76%, rgb(244 63 94 / 0.2) 76%)",
          }}
        />
      )}
    </AnimatePresence>
  )
}

function Target({ children, className }: { children: React.ReactNode; className?: string }) {
  const [on] = useOverlay()
  return (
    <span className={cn("relative inline-flex", className)}>
      {children}
      <AnimatePresence>
        {on && (
          <motion.span
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] outline-2 outline-indigo-500 outline-dashed"
          />
        )}
      </AnimatePresence>
    </span>
  )
}

type Tab = "home" | "search" | "orders" | "profile"
const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "search", label: "Search", icon: SearchIcon },
  { id: "orders", label: "Orders", icon: PackageIcon },
  { id: "profile", label: "Profile", icon: UserIcon },
]

function PageContent({ tab }: { tab: Tab }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="px-4 pt-1"
      >
        {tab === "home" && (
          <>
            <div className="text-[18px] font-semibold tracking-tight">New this week</div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[
                ["Linen shirt", "$32", "bg-amber-200"],
                ["Canvas tote", "$12", "bg-stone-300"],
                ["Wool beanie", "$18", "bg-rose-200"],
                ["Field jacket", "$89", "bg-emerald-200"],
              ].map(([n, p, c]) => (
                <div key={n}>
                  <div className={cn("aspect-square rounded-xl", c)} />
                  <div className="mt-1.5 text-[11.5px] font-medium">{n}</div>
                  <div className="text-[11px] text-muted-foreground">{p}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === "search" && (
          <>
            <div className="text-[18px] font-semibold tracking-tight">Search</div>
            <Input className="mt-3" placeholder="Search products" />
          </>
        )}
        {tab === "orders" && (
          <>
            <div className="text-[18px] font-semibold tracking-tight">Orders</div>
            {["#3021 · Arriving Friday", "#2987 · Delivered"].map((o) => (
              <div key={o} className="mt-3 flex items-center justify-between rounded-xl border p-3 text-[12px]">
                {o}
                <ChevronRightIcon className="size-4 text-muted-foreground" />
              </div>
            ))}
          </>
        )}
        {tab === "profile" && (
          <>
            <div className="text-[18px] font-semibold tracking-tight">Profile</div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-indigo-500 text-[13px] font-semibold text-white">AM</div>
              <div>
                <div className="text-[13px] font-medium">Alex Morgan</div>
                <div className="text-[11px] text-muted-foreground">alex@acme.io</div>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

function Before() {
  const [tab, setTab] = useState<Tab>("home")
  const [open, setOpen] = useState(false)
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center px-2">
        <Target className="rounded-full">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
          >
            <MenuIcon className="size-5" />
          </button>
        </Target>
        <span className="ml-1 text-[14px] font-semibold">Acme</span>
      </div>
      <PageContent tab={tab} />
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-black/30"
              onClick={() => setOpen(false)}
            />
            <motion.nav
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              className="absolute inset-y-0 left-0 z-10 w-[72%] bg-background p-3 shadow-xl"
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="mb-2 flex size-9 items-center justify-center rounded-full hover:bg-muted"
              >
                <XIcon className="size-5" />
              </button>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px]",
                    tab === t.id ? "bg-muted font-medium" : "hover:bg-muted/60",
                  )}
                >
                  <t.icon className="size-4" />
                  {t.label}
                </button>
              ))}
            </motion.nav>
          </>
        )}
      </AnimatePresence>
      <ThumbZone />
    </div>
  )
}

function After() {
  const [tab, setTab] = useState<Tab>("home")
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="flex h-11 shrink-0 items-center px-4">
        <span className="text-[14px] font-semibold">Acme</span>
      </div>
      <div className="min-h-0 flex-1">
        <PageContent tab={tab} />
      </div>
      <nav className="flex shrink-0 border-t px-1.5 pt-1 pb-1.5">
        {TABS.map((t) => (
          <Target key={t.id} className="flex-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "relative flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] font-medium",
                tab === t.id ? "text-indigo-600 dark:text-indigo-400" : "text-muted-foreground",
              )}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="nav-tab"
                  className="absolute inset-x-2 inset-y-1 rounded-xl bg-indigo-500/10"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <t.icon className="relative size-5" />
              <span className="relative">{t.label}</span>
            </button>
          </Target>
        ))}
      </nav>
      <ThumbZone />
    </div>
  )
}

export const mobileNav: Example = {
  id: "mobile-nav",
  name: "Mobile navigation",
  device: "phone",
  Before,
  After,
  Controls,
}
