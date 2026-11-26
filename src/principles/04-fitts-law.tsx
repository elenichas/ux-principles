import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, ChevronLeftIcon, Loader2Icon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

const useOverlay = () => usePairState("fitts.overlay", false)

function Controls() {
  const [on, setOn] = useOverlay()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      Show thumb zone
    </Label>
  )
}

/** Thumb-reach heat map for one-handed use (right thumb anchored near the bottom). */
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

/** Outlines the tappable area of a target when the overlay is on. */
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
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] outline-2 outline-dashed outline-indigo-500"
          />
        )}
      </AnimatePresence>
    </span>
  )
}

function OrderSummary() {
  const items = [
    { name: "Linen shirt", meta: "Sand · M", price: "$32.00", color: "bg-amber-200" },
    { name: "Canvas tote", meta: "Natural", price: "$12.00", color: "bg-stone-300" },
  ]
  return (
    <div className="px-4">
      <div className="space-y-3">
        {items.map((i) => (
          <div key={i.name} className="flex items-center gap-3">
            <div className={cn("size-11 rounded-lg", i.color)} />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium">{i.name}</div>
              <div className="text-[11px] text-muted-foreground">{i.meta}</div>
            </div>
            <div className="text-[12.5px] font-medium tabular-nums">{i.price}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-1.5 border-t pt-3 text-[12px]">
        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span>$4.00</span>
        </div>
        <div className="flex justify-between text-[13px] font-semibold">
          <span>Total</span>
          <span>$48.00</span>
        </div>
      </div>
      <div className="mt-4 rounded-lg border p-2.5 text-[11.5px]">
        <div className="text-muted-foreground">Pay with</div>
        <div className="font-medium">Visa •••• 4242</div>
      </div>
    </div>
  )
}

type CheckoutState = "idle" | "paying" | "paid" | "cancelled"

/** Same checkout behaviour on both phones; only the targets differ. */
function useCheckout() {
  const [state, setState] = useState<CheckoutState>("idle")
  return {
    state,
    pay() {
      setState("paying")
      window.setTimeout(() => setState("paid"), 900)
    },
    cancel: () => setState("cancelled"),
    reset: () => setState("idle"),
  }
}

function Result({ kind, onBack }: { kind: "paid" | "cancelled"; onBack: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-background px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className={cn(
          "flex size-14 items-center justify-center rounded-full",
          kind === "paid" ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground",
        )}
      >
        {kind === "paid" ? <CheckIcon className="size-7" strokeWidth={3} /> : <XIcon className="size-7" />}
      </motion.div>
      <div className="mt-3 text-[15px] font-semibold">{kind === "paid" ? "Payment sent" : "Checkout cancelled"}</div>
      <p className="mt-1 text-[12px] text-muted-foreground">
        {kind === "paid" ? "Thanks! Your order is on its way." : "Your items are still in your cart."}
      </p>
      <Button size="sm" variant="outline" className="mt-4" onClick={onBack}>
        {kind === "paid" ? "Done" : "Back to checkout"}
      </Button>
    </motion.div>
  )
}

function Before() {
  const c = useCheckout()
  return (
    <div className="relative flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center justify-between px-4">
        <span className="text-[14px] font-semibold">Checkout</span>
        <span className="flex items-center gap-2 text-[12px]">
          <Target>
            <button type="button" className="text-muted-foreground" onClick={c.cancel}>
              Cancel
            </button>
          </Target>
          <Target>
            <button
              type="button"
              className="flex items-center gap-1 font-semibold text-indigo-600 disabled:opacity-100"
              onClick={c.pay}
              disabled={c.state === "paying"}
            >
              {c.state === "paying" && <Loader2Icon className="size-3 animate-spin" />}
              Pay
            </button>
          </Target>
        </span>
      </div>
      <OrderSummary />
      <ThumbZone />
      <AnimatePresence>
        {(c.state === "paid" || c.state === "cancelled") && <Result kind={c.state} onBack={c.reset} />}
      </AnimatePresence>
    </div>
  )
}

function After() {
  const c = useCheckout()
  return (
    <div className="relative flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-1 px-2">
        <Target className="rounded-full">
          <button
            type="button"
            aria-label="Cancel and go back"
            onClick={c.cancel}
            className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        </Target>
        <span className="text-[14px] font-semibold">Checkout</span>
      </div>
      <OrderSummary />
      <div className="mt-auto px-4 pb-3">
        <Target className="w-full rounded-2xl">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={c.state === "paying"}
            onClick={c.pay}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-[15px] font-semibold text-white shadow-[0_6px_16px_-6px_rgb(79_70_229/0.7)]"
          >
            {c.state === "paying" && <Loader2Icon className="size-4 animate-spin" />}
            Pay $48.00
          </motion.button>
        </Target>
      </div>
      <ThumbZone />
      <AnimatePresence>
        {(c.state === "paid" || c.state === "cancelled") && <Result kind={c.state} onBack={c.reset} />}
      </AnimatePresence>
    </div>
  )
}

export const fittsLaw: Example = {
  id: "fitts-law",
  name: "Checkout button",
  device: "phone",
  Before,
  After,
  Controls,
}
