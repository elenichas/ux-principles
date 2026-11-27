# 7. Visual Hierarchy

**The principle.** Size, weight, contrast, colour and position tell people what matters most and where to look first. When everything has the same visual weight, nothing stands out, and people have to read every item to find the key information or the next step. Quick check: the squint test — blur the screen and see what still stands out.

## Examples

**A — Analytics dashboard**
- Before: 8 metrics in identical small bordered boxes and 5 equal outline buttons (Export, Share, Filter, Refresh, New report). Revenue, the number people come for, looks the same as Refunds. Blurred, the screen is an even grey texture.
- After: revenue is a large figure ($84,240) with its trend (+12.4%) and a sparkline; six secondary metrics sit in a quieter grid; recent orders are muted; rare actions are grouped in a "More actions" menu next to one visible "New report" button. Blurred, the revenue figure still stands out.

**B — Checkout page**
- Before: contact, address, payment, items, subtotal, shipping and total are identical bordered rows. "Place order" is one of four equal small buttons (Back to cart, Apply discount, Save for later).
- After: contact, shipping and payment are compact sections with "Change" links; items sit in a tinted summary card; the total is the largest text on the page; "Place order · $48.00" is the only full-width primary button, and the other actions are small text links.

## In code

```tsx
// Before: equal weight everywhere
{metrics.map((m) => <div className="border text-xs">{m.label} {m.value}</div>)}
{actions.map((a) => <Button variant="outline" size="xs">{a}</Button>)}

// After: one hero metric, quieter secondary data, one primary action
<p className="text-muted-foreground text-xs">Revenue</p>
<p className="text-4xl font-semibold">{revenue}</p>
<dl className="grid grid-cols-3 text-sm text-muted-foreground">{secondary}</dl>
<Button>New report</Button>
<DropdownMenu>{/* Export, Share, Filter, Refresh */}</DropdownMenu>
```

## What to look for

- Screens where most text uses the same size and weight, and most containers the same border.
- Several primary-styled buttons (`variant="default"`, `btn-primary`) on one screen, or the main action styled as secondary.
- Key values (totals, prices, KPIs, status) at the same size as labels.
- Grids of identical cards where one item matters more than the rest.
- Already applied: one clear heading per screen, a single primary button, a type scale in design tokens, muted secondary text.

## When not to apply it

- **Genuinely equal items** (a photo gallery, a list of search results, a table of peers). Uniform styling is correct when nothing is more important.
- **Monitoring and ops screens** where any metric can become the important one; use state (colour for alerts) rather than permanent size differences.
- **Brand or marketing pages** with deliberate visual styles; judge only whether the key message and action are findable.

## How to fix it

- Decide the one thing each screen is for, and make it the most prominent element.
- Use a type scale: large for the key figure or heading, medium for sections, small and muted for supporting data.
- One primary button per view; demote the rest to secondary, ghost, text links, or a menu.
- Use colour and contrast for meaning and emphasis, not decoration.
