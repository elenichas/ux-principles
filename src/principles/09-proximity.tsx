import { AnimatePresence, motion } from "motion/react"
import { ScanIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { usePairState } from "@/board/pair-state"
import { cn } from "@/lib/utils"
import { ScreenHeader } from "./kit"
import type { Example } from "./types"

const useReveal = () => usePairState("prox.reveal", false)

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

/** With "Reveal groups" on, outlines a group the eye perceives. */
function Perceived({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [on] = useReveal()
  return (
    <div className={cn("relative", className)}>
      {children}
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, delay }}
            className="pointer-events-none absolute -inset-1.5 z-10 rounded-lg border-2 border-dashed border-indigo-500 bg-indigo-500/[0.04]"
          />
        )}
      </AnimatePresence>
    </div>
  )
}

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h4 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{children}</h4>
)
const SwitchRow = ({ label, on }: { label: string; on?: boolean }) => (
  <label className="flex items-center justify-between text-[12px] font-medium">
    {label} <Switch defaultChecked={on} />
  </label>
)

/** A gap between two items. With "Reveal groups" on, it is tinted so you can compare gap sizes. */
function Gap() {
  const [on] = useReveal()
  return (
    <div className="relative h-3 shrink-0">
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 inset-y-0.5 rounded-sm bg-amber-400/45"
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function Before() {
  // The same content as After, but every gap is identical (12px): headings and labels sit as close to
  // the previous item as to the one they belong to, so nothing reads as a group.
  const items: React.ReactNode[] = [
    <Heading key="h1">Profile</Heading>,
    <Label key="l1" className="text-[12px]">Full name</Label>,
    <Input key="i1" defaultValue="Alex Morgan" />,
    <Label key="l2" className="text-[12px]">Email</Label>,
    <Input key="i2" defaultValue="alex@acme.io" />,
    <Heading key="h2">Security</Heading>,
    <Label key="l3" className="text-[12px]">Current password</Label>,
    <Input key="i3" type="password" defaultValue="hunter22" />,
    <SwitchRow key="s1" label="Two-factor authentication" on />,
    <Heading key="h3">Notifications</Heading>,
    <SwitchRow key="s2" label="Email notifications" on />,
    <SwitchRow key="s3" label="Product updates" />,
    <SwitchRow key="s4" label="Weekly digest" />,
  ]
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Settings" />
      <div data-scrollable className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4">
        {items.map((item, i) => (
          <div key={i}>
            {i > 0 && <Gap />}
            {item}
          </div>
        ))}
        <Gap />
        <Button className="self-start" size="sm">Save changes</Button>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[12px]">{label}</Label>
      {children}
    </div>
  )
}

function Section({ title, children, delay }: { title: string; children: React.ReactNode; delay: number }) {
  return (
    <Perceived delay={delay}>
      <section>
        <div className="mb-2">
          <Heading>{title}</Heading>
        </div>
        <div className="space-y-2.5">{children}</div>
      </section>
    </Perceived>
  )
}

function After() {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Settings" />
      <div data-scrollable className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-4">
        <Section title="Profile" delay={0}>
          <Field label="Full name">
            <Input defaultValue="Alex Morgan" />
          </Field>
          <Field label="Email">
            <Input defaultValue="alex@acme.io" />
          </Field>
        </Section>
        <Section title="Security" delay={0.06}>
          <Field label="Current password">
            <Input type="password" defaultValue="hunter22" />
          </Field>
          <SwitchRow label="Two-factor authentication" on />
        </Section>
        <Section title="Notifications" delay={0.12}>
          <SwitchRow label="Email notifications" on />
          <SwitchRow label="Product updates" />
          <SwitchRow label="Weekly digest" />
        </Section>
        <Button size="sm">Save changes</Button>
      </div>
    </div>
  )
}

export const proximity: Example = {
  id: "proximity",
  name: "Settings form",
  url: "app.acme.io/settings",
  Before,
  After,
  Controls,
}
