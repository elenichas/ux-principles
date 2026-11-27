import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AlertCircleIcon, ArrowLeftIcon, CheckCircle2Icon, ChevronRightIcon, UserPlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import type { Example } from "./types"

/*
 * Signing in, the classic recall task. Same app, same accounts.
 * Before: remember which email you used. After: recognise your account in a list.
 */

type Account = { name: string; email: string; tag: string; color: string }
const ACCOUNTS: Account[] = [
  { name: "Alex Morgan", email: "alex@acme.io", tag: "Work", color: "bg-indigo-500" },
  { name: "Alex Morgan", email: "alex.morgan@gmail.com", tag: "Personal", color: "bg-emerald-500" },
]

function Brand({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6 text-center">
      <div className="mx-auto grid size-9 grid-cols-2 gap-[3px] rounded-lg bg-foreground p-[5px]">
        <span className="rounded-[2px] bg-rose-400" />
        <span className="rounded-[2px] bg-emerald-400" />
        <span className="rounded-[2px] bg-background/40" />
        <span className="rounded-[2px] bg-background/80" />
      </div>
      <h3 className="mt-4 text-[18px] font-semibold tracking-tight">{title}</h3>
      <p className="mt-1 text-[12.5px] text-muted-foreground">{subtitle}</p>
    </div>
  )
}

function Avatar({ a, size = "size-9" }: { a: Account; size?: string }) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white", a.color, size)}>
      AM
    </span>
  )
}

function SignedIn({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500 text-white"
      >
        <CheckCircle2Icon className="size-6" />
      </motion.div>
      <div className="mt-3 text-[15px] font-semibold">Welcome back, Alex</div>
      <div className="text-[12px] text-muted-foreground">Signed in as {email}</div>
      <Button size="sm" variant="outline" className="mt-4" onClick={onSignOut}>
        Sign out
      </Button>
    </motion.div>
  )
}

function Page({ children }: { children: React.ReactNode }) {
  return <div className="flex h-full flex-col justify-center px-8">{children}</div>
}

/* ---------------- Before: recall ---------------- */

function Before() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(false)
  const [signedIn, setSignedIn] = useState<string | null>(null)

  if (signedIn)
    return (
      <Page>
        <SignedIn email={signedIn} onSignOut={() => { setSignedIn(null); setEmail(""); setPassword("") }} />
      </Page>
    )

  const submit = () => {
    // Only the address you actually signed up with works — which one was it?
    const known = ACCOUNTS.some((a) => a.email === email.trim().toLowerCase())
    if (!known) setError(true)
    else setSignedIn(email.trim().toLowerCase())
  }

  return (
    <Page>
      <Brand title="Sign in to Acme" subtitle="Enter your email and password" />
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div className="space-y-1.5">
          <Label className="text-[12px]">Email</Label>
          <Input
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError(false)
            }}
            placeholder="you@example.com"
            aria-invalid={error}
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-[12px]">Password</Label>
            <button type="button" className="text-[11.5px] text-muted-foreground hover:text-foreground">
              Forgot password?
            </button>
          </div>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-1.5 overflow-hidden text-[12px] text-rose-600 dark:text-rose-400"
            >
              <AlertCircleIcon className="size-3.5 shrink-0" /> No account found for this email.
            </motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" className="w-full" disabled={!email.trim() || !password}>
          Sign in
        </Button>
      </form>
    </Page>
  )
}

/* ---------------- After: recognition ---------------- */

function After() {
  const [chosen, setChosen] = useState<Account | null>(null)
  const [password, setPassword] = useState("")
  const [signedIn, setSignedIn] = useState<string | null>(null)

  if (signedIn)
    return (
      <Page>
        <SignedIn email={signedIn} onSignOut={() => { setSignedIn(null); setChosen(null); setPassword("") }} />
      </Page>
    )

  return (
    <Page>
      <AnimatePresence mode="wait" initial={false}>
        {!chosen ? (
          <motion.div key="choose" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
            <Brand title="Choose an account" subtitle="to continue to Acme" />
            <div className="divide-y overflow-hidden rounded-xl border">
              {ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => setChosen(a)}
                  className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-muted/60"
                >
                  <Avatar a={a} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[13px] font-medium">
                      {a.name}
                      <span className="rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground">{a.tag}</span>
                    </div>
                    <div className="truncate text-[12px] text-muted-foreground">{a.email}</div>
                  </div>
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </button>
              ))}
              <button type="button" className="flex w-full items-center gap-3 px-3.5 py-3 text-left text-[13px] transition-colors hover:bg-muted/60">
                <span className="flex size-9 items-center justify-center rounded-full border border-dashed">
                  <UserPlusIcon className="size-4 text-muted-foreground" />
                </span>
                Use another account
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="password"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.18 }}
            onSubmit={(e) => {
              e.preventDefault()
              if (password) setSignedIn(chosen.email)
            }}
          >
            <Brand title="Welcome back" subtitle="Enter your password to continue" />
            {/* The chosen account stays visible: you can see exactly who you're signing in as. */}
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="mx-auto mb-4 flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[12px] hover:bg-muted/60"
            >
              <Avatar a={chosen} size="size-6 text-[9px]" />
              {chosen.email}
              <ArrowLeftIcon className="size-3 text-muted-foreground" />
            </button>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-[12px]">Password</Label>
                <button type="button" className="text-[11.5px] text-muted-foreground hover:text-foreground">
                  Forgot password?
                </button>
              </div>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
            </div>
            <Button type="submit" className="mt-3 w-full" disabled={!password}>
              Sign in
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </Page>
  )
}

export const recognitionOverRecall: Example = {
  id: "sign-in",
  name: "Sign in",
  url: "app.acme.io/login",
  Before,
  After,
}
