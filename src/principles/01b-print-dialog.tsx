import { useState } from "react"
import { motion } from "motion/react"
import { ChevronDownIcon, PrinterIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { NativeSelect, Segmented } from "./kit"
import type { Example } from "./types"

/* The classic progressive-disclosure example: a print dialog. Same settings on both sides. */

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_1fr] items-center gap-3">
      <Label className="text-[12px] text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

function Essentials({ id }: { id: string }) {
  const [pages, setPages] = useState<"all" | "custom">("all")
  return (
    <>
      <Row label="Destination">
        <NativeSelect defaultValue="office">
          <option value="office">Office printer (2nd floor)</option>
          <option value="pdf">Save as PDF</option>
        </NativeSelect>
      </Row>
      <Row label="Pages">
        <div className="space-y-2">
          <Segmented
            id={`${id}-pages`}
            value={pages}
            onChange={setPages}
            options={[
              { value: "all", label: "All" },
              { value: "custom", label: "Custom" },
            ]}
          />
          {pages === "custom" && <Input placeholder="e.g. 1-5, 8" />}
        </div>
      </Row>
      <Row label="Copies">
        <Input type="number" defaultValue={1} min={1} className="w-20" />
      </Row>
      <Row label="Color">
        <NativeSelect defaultValue="color">
          <option value="color">Color</option>
          <option value="bw">Black and white</option>
        </NativeSelect>
      </Row>
    </>
  )
}

function MoreSettings() {
  return (
    <>
      <Row label="Paper size">
        <NativeSelect defaultValue="a4">
          <option value="a4">A4</option>
          <option value="letter">Letter</option>
        </NativeSelect>
      </Row>
      <Row label="Layout">
        <NativeSelect defaultValue="portrait">
          <option value="portrait">Portrait</option>
          <option value="landscape">Landscape</option>
        </NativeSelect>
      </Row>
      <Row label="Pages per sheet">
        <NativeSelect defaultValue="1">
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="4">4</option>
        </NativeSelect>
      </Row>
      <Row label="Margins">
        <NativeSelect defaultValue="default">
          <option value="default">Default</option>
          <option value="none">None</option>
        </NativeSelect>
      </Row>
      <Row label="Scale">
        <Input defaultValue="100%" className="w-20" />
      </Row>
      <Row label="Quality">
        <NativeSelect defaultValue="600">
          <option value="600">600 dpi</option>
          <option value="300">300 dpi</option>
        </NativeSelect>
      </Row>
      <div className="space-y-2 pt-1">
        {[
          ["Print on both sides", false],
          ["Headers and footers", true],
          ["Background graphics", false],
        ].map(([label, on]) => (
          <label key={label as string} className="flex items-center justify-between text-[12px] font-medium">
            {label}
            <Switch defaultChecked={on as boolean} />
          </label>
        ))}
      </div>
    </>
  )
}

function Dialog({ children }: { children: React.ReactNode }) {
  const [printed, setPrinted] = useState(false)
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b px-5 py-3.5">
        <h3 className="text-[15px] font-semibold tracking-tight">Print</h3>
        <span className="text-[12px] text-muted-foreground">3 sheets of paper</span>
      </div>
      <div data-scrollable className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {children}
      </div>
      <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-3">
        <Button variant="outline" size="sm">
          Cancel
        </Button>
        <Button size="sm" onClick={() => setPrinted(true)} disabled={printed} className="disabled:opacity-100">
          <PrinterIcon />
          {printed ? "Sent to printer" : "Print"}
        </Button>
      </div>
    </div>
  )
}

function Before() {
  return (
    <Dialog>
      <Essentials id="pr-b" />
      <MoreSettings />
    </Dialog>
  )
}

function After() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog>
      <Essentials id="pr-a" />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between border-t pt-3 text-left text-[12.5px] font-medium"
      >
        More settings
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDownIcon className="size-4 text-muted-foreground" />
        </motion.span>
      </button>
      {/* Stays mounted, so changes survive collapsing the section. */}
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
        inert={!open}
        aria-hidden={!open}
      >
        <div className="space-y-3 pt-1">
          <MoreSettings />
        </div>
      </motion.div>
    </Dialog>
  )
}

export const printDialog: Example = {
  id: "print-dialog",
  name: "Print dialog",
  url: "docs.acme.io/q4-plan",
  Before,
  After,
}
