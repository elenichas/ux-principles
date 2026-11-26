import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, ScanIcon, ShoppingBagIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/* The same product grid, no borders on either side. Only spacing decides what belongs together. */

const useReveal = () => usePairState("grid.reveal", false)

function Controls() {
  const [on, setOn] = useReveal()
  return (
    <Label className="flex h-7 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium">
      <Switch checked={on} onCheckedChange={setOn} size="sm" />
      <ScanIcon className="size-3.5" />
      Reveal groups
    </Label>
  )
}

const PRODUCTS = [
  { name: "Linen shirt", price: "$32", color: "bg-amber-200" },
  { name: "Canvas tote", price: "$12", color: "bg-stone-300" },
  { name: "Wool beanie", price: "$18", color: "bg-rose-200" },
  { name: "Field jacket", price: "$89", color: "bg-emerald-200" },
]

function useCart() {
  const [count, setCount] = useState(0)
  const [added, setAdded] = useState<string | null>(null)
  return {
    count,
    added,
    add: (name: string) => {
      setCount((c) => c + 1)
      setAdded(name)
      window.setTimeout(() => setAdded((a) => (a === name ? null : a)), 1200)
    },
  }
}

function Shop({ count, children }: { count: number; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center justify-between border-b px-4">
        <span className="text-[14px] font-semibold tracking-tight">New arrivals</span>
        <span className="relative">
          <ShoppingBagIcon className="size-5" />
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-indigo-600 text-[9.5px] font-semibold text-white"
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      <div data-scrollable className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {children}
      </div>
    </div>
  )
}

function AddButton({ name, cart }: { name: string; cart: ReturnType<typeof useCart> }) {
  const done = cart.added === name
  return (
    <Button size="xs" variant="outline" className="w-full" onClick={() => cart.add(name)}>
      {done && <CheckIcon />}
      {done ? "Added" : "Add to cart"}
    </Button>
  )
}

/** A gap between items; tinted when "Reveal groups" is on so gap sizes can be compared. */
function Gap() {
  const [on] = useReveal()
  return (
    <div className="relative h-3">
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 inset-y-0.5 rounded-sm bg-amber-400/45"
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function Before() {
  const cart = useCart()
  // Every gap is 12px — inside a product and between rows — so a button is as close to the
  // next product's image as to its own price.
  return (
    <Shop count={cart.count}>
      <div className="grid grid-cols-2 gap-x-3">
        {PRODUCTS.map((p) => (
          <div key={p.name}>
            <div className={cn("aspect-[4/3] rounded-lg", p.color)} />
            <Gap />
            <div className="text-[12.5px] font-medium">{p.name}</div>
            <Gap />
            <div className="text-[12.5px] text-muted-foreground">{p.price}</div>
            <Gap />
            <AddButton name={p.name} cart={cart} />
            <Gap />
          </div>
        ))}
      </div>
    </Shop>
  )
}

function After() {
  const cart = useCart()
  const [on] = useReveal()
  return (
    <Shop count={cart.count}>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6">
        {PRODUCTS.map((p, i) => (
          <div key={p.name} className="relative">
            <div className={cn("aspect-[4/3] rounded-lg", p.color)} />
            <div className="mt-2 text-[12.5px] font-medium">{p.name}</div>
            <div className="text-[12.5px] text-muted-foreground">{p.price}</div>
            <div className="mt-2">
              <AddButton name={p.name} cart={cart} />
            </div>
            <AnimatePresence>
              {on && (
                <motion.div
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="pointer-events-none absolute -inset-1.5 rounded-xl border-2 border-dashed border-indigo-500 bg-indigo-500/[0.04]"
                />
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Shop>
  )
}

export const productGrid: Example = {
  id: "product-grid",
  name: "Product grid",
  url: "shop.acme.io/new",
  Before,
  After,
  Controls,
}
