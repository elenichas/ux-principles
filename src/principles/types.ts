import type { ComponentType } from "react"

/** One before/after pair demonstrating a principle. */
export type Example = {
  id: string
  /** Short name of the scenario, e.g. "Print dialog". */
  name: string
  device?: "desktop" | "phone"
  /** Address shown in the window chrome of desktop screens. */
  url?: string
  Before: ComponentType
  After: ComponentType
  /** Optional pair-level controls rendered in the frame header (e.g. a "squint test" toggle). */
  Controls?: ComponentType
}

export type Principle = {
  id: string
  title: string
  examples: Example[]
}
