import { useMemo, useState } from "react"
import { AnimatePresence, motion, useAnimationControls } from "motion/react"
import { AlertCircleIcon, CheckCircle2Icon, ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

const NIGHTLY = 180
const DAY = 86_400_000
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
const mmddyyyy = (d: Date) =>
  `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}`

function parse(s: string): Date | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim())
  if (!m) return null
  const d = new Date(+m[3], +m[1] - 1, +m[2])
  return d.getMonth() === +m[1] - 1 ? d : null
}

function Listing() {
  return (
    <div className="flex items-center gap-3 rounded-xl border p-2">
      <div className="size-10 rounded-lg bg-gradient-to-br from-sky-300 to-indigo-400" />
      <div>
        <div className="text-[13px] font-medium">Alfama Loft</div>
        <div className="text-[11.5px] text-muted-foreground">Lisbon · ${NIGHTLY} / night</div>
      </div>
    </div>
  )
}

function Before() {
  const today = startOfDay(new Date())
  // A very common slip: check-out typed as a date before check-in.
  const [checkIn, setCheckIn] = useState(mmddyyyy(new Date(today.getTime() + 3 * DAY)))
  const [checkOut, setCheckOut] = useState(mmddyyyy(new Date(today.getTime() + 1 * DAY)))
  const [guests, setGuests] = useState("2")
  const [errors, setErrors] = useState<{ field: "in" | "out" | "guests"; msg: string }[]>([])
  const [booked, setBooked] = useState(false)
  const shake = useAnimationControls()

  const submit = () => {
    const e: { field: "in" | "out" | "guests"; msg: string }[] = []
    const a = parse(checkIn)
    const b = parse(checkOut)
    if (!a) e.push({ field: "in", msg: "Check-in must be in MM/DD/YYYY format." })
    else if (a < today) e.push({ field: "in", msg: "Check-in can't be in the past." })
    if (!b) e.push({ field: "out", msg: "Check-out must be in MM/DD/YYYY format." })
    if (a && b && b <= a) e.push({ field: "out", msg: "Check-out must be after check-in." })
    const g = Number(guests)
    if (!Number.isInteger(g) || g < 1 || g > 4) e.push({ field: "guests", msg: "Guests must be between 1 and 4." })
    setErrors(e)
    if (e.length) {
      shake.start({ x: [0, -8, 8, -6, 6, -2, 0], transition: { duration: 0.4 } })
    } else setBooked(true)
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Book your stay" />
      <div className="flex-1 space-y-3 px-5 py-4">
        <Listing />
        <AnimatePresence>
          {errors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5 text-[11.5px] text-rose-700 dark:text-rose-400">
                <div className="mb-1 flex items-center gap-1.5 font-semibold">
                  <AlertCircleIcon className="size-3.5" /> {errors.length} {errors.length === 1 ? "problem" : "problems"} with your booking
                </div>
                <ul className="list-disc space-y-0.5 pl-5">
                  {errors.map((e) => (
                    <li key={e.msg}>{e.msg}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-[12px]">Check-in</Label>
            <Input value={checkIn} onChange={(e) => setCheckIn(e.target.value)} placeholder="MM/DD/YYYY" aria-invalid={errors.some((e) => e.field === "in")} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[12px]">Check-out</Label>
            <Input value={checkOut} onChange={(e) => setCheckOut(e.target.value)} placeholder="MM/DD/YYYY" aria-invalid={errors.some((e) => e.field === "out")} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-[12px]">Guests</Label>
          <Input value={guests} onChange={(e) => setGuests(e.target.value)} aria-invalid={errors.some((e) => e.field === "guests")} />
        </div>
        {/* Only the action shakes: the feedback points at where the attempt failed. */}
        <motion.div animate={shake}>
          <Button className="w-full" onClick={submit} disabled={booked}>
            {booked && <CheckCircle2Icon />}
            {booked ? "Booking confirmed" : "Book now"}
          </Button>
        </motion.div>
      </div>
    </div>
  )
}

function After() {
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [start, setStart] = useState<Date | null>(null)
  const [end, setEnd] = useState<Date | null>(null)
  const [hover, setHover] = useState<Date | null>(null)
  const [guests, setGuests] = useState(2)
  const [booked, setBooked] = useState(false)

  const days = useMemo(() => {
    const first = month.getDay()
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [
      ...Array.from({ length: first }, () => null),
      ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
    ]
  }, [month])

  const picking = !!start && !end
  const rangeEnd = end ?? (picking && hover && hover > start! ? hover : null)
  const nights = start && end ? Math.round((end.getTime() - start.getTime()) / DAY) : 0
  const canGoBack = month > new Date(today.getFullYear(), today.getMonth(), 1)

  // Like real date pickers: a date before the current check-in simply becomes the new check-in,
  // so a check-out before check-in can never be selected.
  const pick = (d: Date) => {
    if (!start || end || d <= start) {
      setStart(d)
      setEnd(null)
    } else setEnd(d)
    setBooked(false)
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Book your stay" />
      <div className="flex-1 space-y-3 px-5 py-4">
        <Listing />
        <div className="grid grid-cols-2 gap-2">
          <DateChip
            label="Check-in"
            value={start}
            active={!start}
            onClick={() => {
              setStart(null)
              setEnd(null)
              setBooked(false)
            }}
          />
          <DateChip
            label="Check-out"
            value={end}
            active={picking}
            onClick={() => {
              setEnd(null)
              setBooked(false)
            }}
          />
        </div>
        <div className="rounded-xl border px-3 pt-2 pb-2.5">
          <div className="mb-1 flex items-center justify-between">
            <Button size="icon-xs" variant="ghost" disabled={!canGoBack} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month">
              <ChevronLeftIcon />
            </Button>
            <span className="text-[12.5px] font-semibold">
              {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
            <Button size="icon-xs" variant="ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month">
              <ChevronRightIcon />
            </Button>
          </div>
          <div className="grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span key={i} className="py-0.5">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7" onMouseLeave={() => setHover(null)}>
            {days.map((d, i) => {
              if (!d) return <span key={i} />
              const past = d < today
              const isStart = start && d.getTime() === start.getTime()
              const isEnd = rangeEnd && d.getTime() === rangeEnd.getTime()
              const inRange = start && rangeEnd && d > start && d < rangeEnd
              return (
                <button
                  key={i}
                  type="button"
                  disabled={past}
                  title={past ? "Past dates can't be booked" : undefined}
                  onClick={() => pick(d)}
                  onMouseEnter={() => setHover(d)}
                  className={cn(
                    "relative h-[26px] text-[11.5px] tabular-nums transition-colors",
                    past && "cursor-not-allowed text-muted-foreground/35",
                    inRange && "bg-indigo-500/10",
                    isStart && rangeEnd && "rounded-l-full bg-indigo-500/10",
                    isEnd && "rounded-r-full bg-indigo-500/10",
                  )}
                >
                  <span
                    className={cn(
                      "mx-auto flex size-[26px] items-center justify-center rounded-full",
                      !past && !isStart && !isEnd && "hover:bg-muted",
                      (isStart || (isEnd && end)) && "bg-indigo-600 font-semibold text-white",
                      isEnd && !end && "ring-2 ring-indigo-500/60",
                    )}
                  >
                    {d.getDate()}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border px-3 py-1.5">
          <span className="text-[12.5px] font-medium">Guests</span>
          <div className="flex items-center gap-2.5">
            <Button size="icon-xs" variant="outline" disabled={guests <= 1} onClick={() => setGuests(guests - 1)} aria-label="Fewer guests">
              <MinusIcon />
            </Button>
            <span className="w-3 text-center text-[13px] font-medium tabular-nums">{guests}</span>
            <Button size="icon-xs" variant="outline" disabled={guests >= 4} onClick={() => setGuests(guests + 1)} aria-label="More guests">
              <PlusIcon />
            </Button>
          </div>
        </div>
        <Button className="w-full" disabled={!nights || booked} onClick={() => setBooked(true)}>
          {booked && <CheckCircle2Icon />}
          {booked ? "Booking confirmed" : nights ? `Book ${nights} night${nights > 1 ? "s" : ""} · $${nights * NIGHTLY}` : "Book now"}
        </Button>
      </div>
    </div>
  )
}

function DateChip({ label, value, active, onClick }: { label: string; value: Date | null; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg border px-2.5 py-1.5 text-left transition-colors",
        active ? "border-indigo-500 ring-1 ring-indigo-500" : "hover:bg-muted/50",
      )}
    >
      <div className="text-[10.5px] font-medium text-muted-foreground">{label}</div>
      <div className={cn("text-[12.5px] font-medium", !value && "text-muted-foreground")}>{value ? fmt(value) : "Add date"}</div>
    </button>
  )
}

export const errorPrevention: Example = {
  id: "error-prevention",
  name: "Booking dates",
  url: "stays.acme.io/alfama-loft",
  Before,
  After,
}
