import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

/* One catalogue, one card component, no preselection on either side. Only the number of options changes. */

type Plan = { name: string; price: number | null; who: string; features: [string, string] }

const CATALOGUE: Plan[] = [
  { name: "Free", price: 0, who: "Just you", features: ["1 GB storage", "Basic reports"] },
  { name: "Starter", price: 6, who: "Up to 2 people", features: ["10 GB storage", "Basic reports"] },
  { name: "Basic", price: 9, who: "Up to 3 people", features: ["25 GB storage", "Chat support"] },
  { name: "Plus", price: 14, who: "Up to 5 people", features: ["50 GB storage", "Shared workspaces"] },
  { name: "Team", price: 19, who: "Up to 10 people", features: ["100 GB storage", "Audit log"] },
  { name: "Business", price: 29, who: "Up to 25 people", features: ["500 GB storage", "SSO"] },
  { name: "Enterprise", price: null, who: "Unlimited people", features: ["Unlimited storage", "Dedicated support"] },
]
const SHORTLIST = ["Free", "Plus", "Business"]

function Price({ value }: { value: number | null }) {
  if (value === null) return <span className="text-[13px] font-semibold">Custom</span>
  if (value === 0) return <span className="text-[13px] font-semibold">$0</span>
  return (
    <span className="text-[13px] font-semibold">
      ${value}
      <span className="text-[11px] font-normal text-muted-foreground">/user/mo</span>
    </span>
  )
}

function PlanCard({ plan, selected, onSelect }: { plan: Plan; selected: boolean; onSelect: () => void }) {
  return (
    <motion.button
      layout="position"
      type="button"
      role="radio"
      aria-checked={selected}
      whileTap={{ scale: 0.985 }}
      onClick={onSelect}
      className={cn(
        "w-full rounded-xl border px-3.5 py-2.5 text-left transition-[border-color,box-shadow]",
        selected ? "border-indigo-500 ring-1 ring-indigo-500" : "hover:border-foreground/20",
      )}
    >
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-semibold">{plan.name}</span>
        <Price value={plan.price} />
      </div>
      <div className="text-[11.5px] text-muted-foreground">{plan.who}</div>
      <ul className="mt-1.5 flex gap-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-1 text-[11.5px]">
            <CheckIcon className="size-3 text-emerald-600" /> {f}
          </li>
        ))}
      </ul>
    </motion.button>
  )
}

function PricingPage({ plans, headerRight }: { plans: Plan[]; headerRight?: React.ReactNode }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Choose your plan" subtitle="Billed monthly · cancel anytime" right={headerRight} />
      <div data-scrollable role="radiogroup" className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
        <AnimatePresence initial={false}>
          {plans.map((p) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <PlanCard
                plan={p}
                selected={chosen === p.name}
                onSelect={() => {
                  setChosen(p.name)
                  setConfirmed(false)
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="shrink-0 border-t px-4 py-3">
        <Button
          className={cn("w-full disabled:opacity-50", confirmed && "bg-emerald-600 text-white disabled:opacity-100")}
          disabled={!chosen || confirmed}
          onClick={() => setConfirmed(true)}
        >
          {confirmed && <CheckIcon />}
          {!chosen ? "Select a plan" : confirmed ? `${chosen} plan selected` : `Continue with ${chosen}`}
        </Button>
      </div>
    </div>
  )
}

function Before() {
  return <PricingPage plans={CATALOGUE} />
}

function After() {
  const [all, setAll] = useState(false)
  return (
    <PricingPage
      plans={all ? CATALOGUE : CATALOGUE.filter((p) => SHORTLIST.includes(p.name))}
      headerRight={
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          className="text-[12px] font-medium whitespace-nowrap text-indigo-600 hover:underline dark:text-indigo-400"
        >
          {all ? "Show fewer" : "Compare all"}
        </button>
      }
    />
  )
}

export const hicksLaw: Example = {
  id: "hicks-law",
  name: "Pricing plans",
  url: "acme.io/pricing",
  Before,
  After,
}
