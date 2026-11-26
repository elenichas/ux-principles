import { useState } from "react"
import { motion } from "motion/react"
import { CheckIcon, ChevronLeftIcon, EyeIcon, LockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* The same checkout, same information and actions. Only the hierarchy differs. */

const useSquint = () => usePairState("checkout.squint", false)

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

const ITEMS = [
  { name: "Linen shirt", meta: "Sand · M", price: "$32.00", color: "bg-amber-200" },
  { name: "Canvas tote", meta: "Natural", price: "$12.00", color: "bg-stone-300" },
]

function usePlace() {
  const [placed, setPlaced] = useState(false)
  return { placed, place: () => setPlaced(true) }
}

function Before() {
  const { placed, place } = usePlace()
  const rows: [string, string][] = [
    ["Contact", "alex@acme.io"],
    ["Ship to", "Rua das Flores 12, Lisbon"],
    ["Payment", "Visa •••• 4242"],
    ["Linen shirt (Sand · M)", "$32.00"],
    ["Canvas tote (Natural)", "$12.00"],
    ["Subtotal", "$44.00"],
    ["Shipping", "$4.00"],
    ["Total", "$48.00"],
  ]
  return (
    <Squint>
      <div className="border-b px-4 py-3 text-[13px] font-semibold">Checkout</div>
      <div className="space-y-1.5 px-4 py-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between rounded border px-2.5 py-1.5 text-[12px]">
            <span>{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 px-4">
        {["Back to cart", "Apply discount", "Save for later", placed ? "Order placed" : "Place order"].map((b) => (
          <Button key={b} size="xs" variant="outline" onClick={b === "Place order" ? place : undefined}>
            {b}
          </Button>
        ))}
      </div>
    </Squint>
  )
}

function Section({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <div>
        <div className="text-[11px] text-muted-foreground">{label}</div>
        <div className="text-[12.5px]">{value}</div>
        {sub && <div className="text-[11.5px] text-muted-foreground">{sub}</div>}
      </div>
      <button type="button" className="text-[11.5px] text-muted-foreground hover:text-foreground">
        Change
      </button>
    </div>
  )
}

function After() {
  const { placed, place } = usePlace()
  return (
    <Squint>
      <div className="flex items-center gap-1 border-b px-2 py-2">
        <Button size="icon-sm" variant="ghost" aria-label="Back to cart">
          <ChevronLeftIcon />
        </Button>
        <span className="text-[13px] font-semibold">Checkout</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-1">
        <div className="divide-y">
          <Section label="Contact" value="alex@acme.io" />
          <Section label="Ship to" value="Alex Morgan" sub="Rua das Flores 12, Lisbon" />
          <Section label="Payment" value="Visa •••• 4242" />
        </div>
        <div className="mt-2 rounded-xl bg-muted/50 p-3">
          {ITEMS.map((i) => (
            <div key={i.name} className="flex items-center gap-2.5 py-1">
              <div className={cn("size-8 rounded-md", i.color)} />
              <div className="flex-1">
                <div className="text-[12px] font-medium">{i.name}</div>
                <div className="text-[10.5px] text-muted-foreground">{i.meta}</div>
              </div>
              <span className="text-[12px] tabular-nums">{i.price}</span>
            </div>
          ))}
          <div className="mt-2 space-y-0.5 border-t pt-2 text-[11.5px] text-muted-foreground">
            <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">$44.00</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="tabular-nums">$4.00</span></div>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-[13px] font-medium">Total</span>
            <span className="text-[22px] font-semibold tracking-tight tabular-nums">$48.00</span>
          </div>
        </div>
        <button type="button" className="mt-2 self-start text-[11.5px] text-muted-foreground hover:text-foreground">
          Add discount code
        </button>
        <div className="mt-auto pb-3">
          <Button
            className={cn("h-10 w-full text-[13.5px] disabled:opacity-100", placed && "bg-emerald-600 text-white")}
            onClick={place}
            disabled={placed}
          >
            {placed ? <CheckIcon /> : <LockIcon />}
            {placed ? "Order placed" : "Place order · $48.00"}
          </Button>
          <button type="button" className="mt-2 w-full text-center text-[11.5px] text-muted-foreground hover:text-foreground">
            Save for later
          </button>
        </div>
      </div>
    </Squint>
  )
}

export const checkoutPage: Example = {
  id: "checkout-page",
  name: "Checkout page",
  url: "shop.acme.io/checkout",
  Before,
  After,
  Controls,
}
