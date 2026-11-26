import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CookieIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import type { Example } from "./types"

/* The same consent decision: eight equal choices vs two clear ones, with details on request. */

function Article() {
  return (
    <div className="px-5 py-4">
      <div className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">Design</div>
      <h3 className="mt-1 text-[18px] leading-snug font-semibold tracking-tight">
        Designing forms people actually finish
      </h3>
      <div className="mt-1.5 text-[11.5px] text-muted-foreground">8 min read · Nov 26</div>
      <div className="mt-4 aspect-[2/1] rounded-lg bg-gradient-to-br from-indigo-200 via-sky-100 to-emerald-100 dark:from-indigo-900 dark:via-sky-900 dark:to-emerald-900" />
      <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
        Every extra field costs attention. The best forms ask only for what they need, explain why, and get out of
        the way once you're done.
      </p>
    </div>
  )
}

function Page({ banner, onReopen, shown }: { banner: React.ReactNode; onReopen: () => void; shown: boolean }) {
  return (
    <div className="relative flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">
        <Article />
      </div>
      <div className="flex shrink-0 justify-center border-t py-2">
        <button type="button" onClick={onReopen} className="text-[11px] text-muted-foreground hover:text-foreground">
          Cookie settings
        </button>
      </div>
      <AnimatePresence>
        {shown && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            className="absolute inset-x-3 bottom-3 rounded-xl border bg-background p-4 shadow-[0_-8px_30px_-12px_rgb(0_0_0/0.25)]"
            role="dialog"
            aria-label="Cookie consent"
          >
            {banner}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Before() {
  const [shown, setShown] = useState(true)
  const choices = [
    "Accept all",
    "Reject all",
    "Necessary only",
    "Accept analytics",
    "Accept marketing",
    "Accept preferences",
    "Manage settings",
    "Learn more",
  ]
  return (
    <Page
      shown={shown}
      onReopen={() => setShown(true)}
      banner={
        <>
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <CookieIcon className="size-4" /> We value your privacy
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
            We and our partners use cookies and similar technologies to store and access information on your device
            for analytics, personalised content, advertising and measurement.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {choices.map((c) => (
              <Button key={c} size="xs" variant="outline" onClick={() => setShown(false)}>
                {c}
              </Button>
            ))}
          </div>
        </>
      }
    />
  )
}

function After() {
  const [shown, setShown] = useState(true)
  const [custom, setCustom] = useState(false)
  const close = () => {
    setShown(false)
    setCustom(false)
  }
  return (
    <Page
      shown={shown}
      onReopen={() => setShown(true)}
      banner={
        <>
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <CookieIcon className="size-4" /> We value your privacy
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
            We use cookies for analytics and to personalise content.
          </p>
          <AnimatePresence initial={false}>
            {custom && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="mt-3 space-y-2 border-t pt-3">
                  {[
                    ["Necessary", true, true],
                    ["Analytics", false, false],
                    ["Marketing", false, false],
                  ].map(([label, on, locked]) => (
                    <label key={label as string} className="flex items-center justify-between text-[12px] font-medium">
                      {label as string}
                      <Switch defaultChecked={on as boolean} disabled={locked as boolean} />
                    </label>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {custom ? (
              <Button size="sm" className="col-span-2" onClick={close}>
                Save choices
              </Button>
            ) : (
              <>
                <Button size="sm" variant="secondary" onClick={close}>
                  Reject all
                </Button>
                <Button size="sm" onClick={close}>
                  Accept all
                </Button>
              </>
            )}
          </div>
          {!custom && (
            <button
              type="button"
              onClick={() => setCustom(true)}
              className="mt-2 w-full text-center text-[11.5px] text-muted-foreground hover:text-foreground"
            >
              Customize
            </button>
          )}
        </>
      }
    />
  )
}

export const cookieConsent: Example = {
  id: "cookie-consent",
  name: "Cookie consent",
  url: "blog.acme.io/forms",
  Before,
  After,
}
