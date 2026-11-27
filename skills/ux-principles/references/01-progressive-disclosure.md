# 1. Progressive Disclosure

**The principle.** Show only what most people need right now. Reveal advanced or rare options only when someone asks for them. This reduces cognitive load, keeps the primary action visible, and still gives experts access to everything.

## Examples

**A — New project form**
- Before: a "New project" form shows all 16 fields at once: name, template, visibility, description, region, install command, Node version, build command, output dir, root directory, environment variables, webhook URL, log retention and three switches. People scroll past settings they will never change, and cannot tell which fields matter.
- After: only the 3 essential fields (project name, template, visibility) are visible, plus a collapsed "Advanced settings · 13 optional settings" section. Opening it reveals the same 13 fields in place, each with a sensible default, and edits survive collapsing it again. "Create project" is always visible.

**B — Print dialog**
- Before: every setting is listed at once: destination, pages, copies, colour, paper size, layout, pages per sheet, margins, scale, quality, double-sided, headers and footers, background graphics.
- After: the four settings almost everyone uses (destination, pages, copies, colour) are visible; the rest sit behind "More settings", which expands in place.

## In code

```tsx
// Before: every option rendered, all with equal weight
<form>
  <NameField /><TemplatePicker /><Visibility />
  <Description /><Region /><InstallCommand /><NodeVersion /><BuildCommand />
  <OutputDir /><RootDir /><EnvVars /><Webhook /><LogRetention /><Toggles />
  <Button>Create project</Button>
</form>

// After: essentials visible, optional settings collapsed but kept mounted
<form>
  <NameField /><TemplatePicker /><Visibility />
  <Collapsible>
    <CollapsibleTrigger>Advanced settings · 13 optional settings</CollapsibleTrigger>
    <CollapsibleContent forceMount hidden={!open}>{/* same 13 fields, with defaults */}</CollapsibleContent>
  </Collapsible>
  <Button>Create project</Button>
</form>
```

## What to look for

- Forms with roughly 7 or more fields, most of them optional or with defaults.
- Settings pages that are one long flat list, with no grouping, tabs or "Advanced" section.
- Sign-up or onboarding flows that ask for everything up front instead of when it is needed.
- Toolbars where a few buttons are used constantly and many others rarely, all with equal weight.
- Already applied: `Collapsible`, `Accordion`, `<details>`, "Advanced", "More options", "Show more", stepped wizards.

## When not to apply it

- **Expert tools used daily** where people change most settings every time (pro editors, admin consoles, trading screens). Hiding things there adds clicks.
- **Required fields.** Never hide something needed to complete the task.
- **Settings people need to find often.** If analytics or support tickets show people constantly hunting for a hidden option, it should be visible.
- **Short forms** (about 5 fields or fewer). Collapsing adds a step without reducing load.

## How to fix it

- Split fields into essential and optional; keep the essentials visible and move the rest into a collapsible section that says how many settings it holds.
- Give every hidden field a safe default.
- Keep hidden fields' state when the section closes.
- For long flows, consider steps, or asking for information later, when it is needed.
