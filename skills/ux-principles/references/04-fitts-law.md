# 4. Fitts's Law

**The principle.** The time needed to hit a target depends on its size and its distance. Important, frequent actions should be large and close to where the pointer or thumb already is. On phones that means the lower part of the screen, the "thumb zone". Destructive actions should not sit right next to the primary one.

## Examples

**A — Mobile checkout button**
- Before: on a phone checkout, "Pay" is a tiny text link in the top-right corner, right next to an equally tiny "Cancel". Aiming for Pay, people hit Cancel and lose their checkout.
- After: "Pay $48.00" is a full-width, 52 px tall button at the bottom of the screen, inside the thumb zone. Cancelling is a back arrow in the top-left, far from Pay.

**B — Mobile navigation**
- Before: all navigation hides behind a hamburger menu in the top-left corner, out of thumb reach. Every move takes two taps, one at the far top of the screen.
- After: a bottom tab bar (Home, Search, Orders, Profile) keeps every main section one large, close tap away, with the current tab highlighted.

## In code

```tsx
// Before: tiny adjacent text targets in the top bar
<header className="flex justify-between">
  <h1>Checkout</h1>
  <span className="text-xs"><button onClick={cancel}>Cancel</button> <button onClick={pay}>Pay</button></span>
</header>

// After: large primary action at the bottom, cancel separated
<header><button aria-label="Cancel and go back" className="size-11" onClick={cancel}><ChevronLeft /></button></header>
<footer className="sticky bottom-0 p-4">
  <button className="h-13 w-full text-base" onClick={pay}>Pay $48.00</button>
</footer>
```

## What to look for

- Small targets: icon buttons under 44×44 px (24×24 px is the WCAG 2.2 AA minimum), text links used as primary actions, `size-6` / `h-6` icon buttons for frequent actions.
- On mobile layouts: primary actions at the top of the screen, main navigation only in a top hamburger menu.
- Destructive actions (Delete, Cancel, Discard) right next to the primary action, with the same size and styling.
- Tiny row actions and checkboxes in dense tables and lists, without a larger clickable row.
- Already applied: full-width primary buttons, sticky bottom action bars, bottom tab bars, clickable rows and cards.

## When not to apply it

- **Desktop, pointer-first apps** don't need a thumb zone; there, distance from the current pointer position and target size still matter, but "move it to the bottom" does not.
- **Rare, secondary actions** can be small and out of the way on purpose; making everything big destroys hierarchy.
- **Dense data tools** (spreadsheets, IDEs) trade target size for information density; extend hit areas instead of enlarging visuals.
- **Destructive actions should be harder to hit by accident.** Do not make Delete bigger and closer in the name of Fitts's law.

## How to fix it

- At least 44×44 px for touch targets, counting padding.
- On mobile, move primary actions and main navigation to the bottom.
- Separate destructive actions from primary ones with distance, different styling or a different place.
- Extend hit areas (whole-row click, invisible padding) rather than only enlarging icons.
