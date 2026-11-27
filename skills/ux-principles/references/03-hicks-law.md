# 3. Hick's Law

**The principle.** The time it takes to decide grows with the number and complexity of the choices. A short set of clearly different options helps people decide faster and with more confidence. The full list can stay one click away.

## Examples

**A — Pricing plans**
- Before: a pricing page lists 7 similar plans (Free, Starter, Basic, Plus, Team, Business, Enterprise), each a few dollars and a few seats apart. People hesitate between neighbouring plans, change their selection, and scroll back and forth.
- After: 3 clearly different plans (Free, Plus, Business), with "Compare all" in the header for anyone who wants the full list. People pick the right plan straight away.

**B — Cookie consent**
- Before: a cookie banner offers 8 buttons of equal weight: Accept all, Reject all, Necessary only, Accept analytics, Accept marketing, Accept preferences, Manage settings, Learn more.
- After: three choices: "Reject all", "Accept all" and a quieter "Customize". Customize expands in place to three switches (Necessary locked on, Analytics, Marketing) and one "Save choices" button.

## In code

```tsx
// Before: every option, equal weight
{PLANS.map((p) => <PlanCard key={p.id} plan={p} />)}            // 7 near-identical cards

// After: a short, distinct shortlist; the rest on request
const visible = showAll ? PLANS : PLANS.filter((p) => SHORTLIST.includes(p.id))
{visible.map((p) => <PlanCard key={p.id} plan={p} recommended={p.id === "plus"} />)}
<button onClick={() => setShowAll((s) => !s)}>{showAll ? "Show fewer" : "Compare all"}</button>
```

## What to look for

- Menus, dropdowns, toolbars or button groups with many items of equal visual weight.
- Option lists where neighbouring items differ only slightly (plans, sizes, presets, templates).
- Several primary-styled buttons on one screen.
- Navigation with many top-level items.
- Already applied: a recommended or default option, "Most popular" badges, "Show all" / "Compare all", search inside long lists.

## When not to apply it

- **Lists people search, not browse** (countries, fonts, contacts, files). Length is fine when there is search, sorting or type-ahead.
- **Familiar, well-ordered sets** (days of the week, sizes S–XL, numbered steps). Recognition is instant, so length costs little.
- **Expert menus used by habit**, where removing items breaks muscle memory.
- **Legal or regulatory choices** that must be offered with equal prominence (for example, some consent rules require "Reject" to be as easy as "Accept"). Reduce the number of choices, not their fairness.

## How to fix it

- Reduce visible choices to the few that cover most people; keep the rest behind "Show all", search or a secondary screen.
- Make each visible option clearly different.
- Highlight one sensible default or recommended choice.
- Allow one primary action per screen; make the others secondary.
