import { useState } from "react"
import { motion } from "motion/react"
import { CheckIcon, ChevronDownIcon, FileCode2Icon, GlobeIcon, LayersIcon, Loader2Icon, LockIcon, SquareIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { NativeSelect, ScreenHeader, Segmented } from "./kit"
import type { Example } from "./types"

/* Both screens use exactly the same fields and components. The only difference is *when* the advanced ones appear. */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[12px]">{label}</Label>
      {children}
    </div>
  )
}

function SwitchRow({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center justify-between py-0.5 text-[12px] font-medium">
      {label}
      <Switch defaultChecked={defaultChecked} />
    </label>
  )
}

const templates = [
  { value: "vite", label: "Vite", icon: LayersIcon },
  { value: "next", label: "Next.js", icon: FileCode2Icon },
  { value: "blank", label: "Blank", icon: SquareIcon },
] as const

function EssentialFields({ id }: { id: string }) {
  const [template, setTemplate] = useState<string>("vite")
  const [visibility, setVisibility] = useState<"private" | "public">("private")
  return (
    <>
      <Field label="Project name">
        <Input placeholder="my-app" />
      </Field>
      <Field label="Template">
        <div className="grid grid-cols-3 gap-2">
          {templates.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTemplate(t.value)}
              aria-pressed={template === t.value}
              className={cn(
                "relative flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2.5 text-[12px] font-medium transition-colors",
                template === t.value ? "border-transparent" : "hover:bg-muted/60",
              )}
            >
              {template === t.value && (
                <motion.span
                  layoutId={`${id}-template`}
                  className="absolute inset-0 rounded-lg ring-2 ring-indigo-500"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <t.icon className="size-4 text-muted-foreground" />
              {t.label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Visibility">
        <Segmented
          id={`${id}-vis`}
          value={visibility}
          onChange={setVisibility}
          options={[
            { value: "private", label: <><LockIcon className="size-3" /> Private</> },
            { value: "public", label: <><GlobeIcon className="size-3" /> Public</> },
          ]}
        />
      </Field>
    </>
  )
}

/** 13 optional settings, each with a sensible default. */
function AdvancedFields() {
  return (
    <>
      <Field label="Description">
        <Input placeholder="What's this project for?" />
      </Field>
      <Field label="Region">
        <NativeSelect defaultValue="eu">
          <option value="eu">Europe (Frankfurt)</option>
          <option value="us">US East</option>
        </NativeSelect>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Install command">
          <Input placeholder="npm install" />
        </Field>
        <Field label="Node version">
          <NativeSelect defaultValue="22">
            <option value="22">22.x</option>
            <option value="20">20.x</option>
          </NativeSelect>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Build command">
          <Input placeholder="npm run build" />
        </Field>
        <Field label="Output dir">
          <Input placeholder="dist" />
        </Field>
      </div>
      <Field label="Root directory">
        <Input placeholder="./" />
      </Field>
      <Field label="Environment variables">
        <Textarea className="min-h-14 font-mono text-[11px]" placeholder="KEY=value" />
      </Field>
      <Field label="Webhook URL">
        <Input placeholder="https://" />
      </Field>
      <Field label="Log retention (days)">
        <Input placeholder="30" />
      </Field>
      <div className="space-y-2 pt-1">
        <SwitchRow label="Preview deployments" defaultChecked />
        <SwitchRow label="Web analytics" />
        <SwitchRow label="Require 2FA for members" />
      </div>
    </>
  )
}

/** Same footer on both screens: the primary action gives feedback and can be repeated. */
function CreateFooter() {
  const [state, setState] = useState<"idle" | "creating" | "done">("idle")
  const create = () => {
    setState("creating")
    window.setTimeout(() => setState("done"), 900)
    window.setTimeout(() => setState("idle"), 2600)
  }
  return (
    <div className="shrink-0 border-t bg-background px-5 py-3">
      <Button
        className={cn("w-full disabled:opacity-100", state === "done" && "bg-emerald-600 text-white")}
        onClick={create}
        disabled={state !== "idle"}
      >
        {state === "creating" && <Loader2Icon className="animate-spin" />}
        {state === "done" && <CheckIcon />}
        {state === "idle" ? "Create project" : state === "creating" ? "Creating…" : "Project created"}
      </Button>
    </div>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="New project" subtitle="Set up a new deployment" />
      <div data-scrollable className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {children}
      </div>
      <CreateFooter />
    </div>
  )
}

function Before() {
  return (
    <Shell>
      <EssentialFields id="pd-b" />
      <AdvancedFields />
    </Shell>
  )
}

function After() {
  const [open, setOpen] = useState(false)
  return (
    <Shell>
      <EssentialFields id="pd-a" />
      <div className="rounded-xl border">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left hover:bg-muted/50"
        >
          <span>
            <span className="block text-[13px] font-medium">Advanced settings</span>
            <span className="block text-[11.5px] text-muted-foreground">13 optional settings</span>
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          </motion.span>
        </button>
        {/* Stays mounted while collapsed, so edits survive closing the section. */}
        <motion.div
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
          inert={!open}
          aria-hidden={!open}
        >
          <div className="space-y-4 border-t px-3.5 pt-3 pb-3.5">
            <AdvancedFields />
          </div>
        </motion.div>
      </div>
    </Shell>
  )
}

export const progressiveDisclosure: Example = {
  id: "progressive-disclosure",
  name: "New project",
  url: "app.acme.io/new",
  Before,
  After,
}
