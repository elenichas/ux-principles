# 9. Gestalt: Proximity

**The principle.** Items placed close together are seen as a group. Spacing alone can show which label belongs to which field, which button belongs to which product, and where one section ends and the next begins, without extra boxes, lines or headings.

## Examples

**A — Settings form**
- Before: a settings form (profile, security, notifications) uses the same 12 px gap everywhere: label to field, field to field, section to section. It reads as one long list, and labels look as close to the field above as to their own.
- After: the same fields with tight spacing between a label and its input, medium spacing between fields, and large spacing between sections (Profile, Security, Notifications). The structure is clear at a glance.

**B — Product grid**
- Before: every gap in the grid is the same size, so each "Add to cart" button sits as close to the next product's image as to its own. People can't tell which button belongs to which product.
- After: each product's image, name, price and button sit close together as one unit, with a clearly larger gap between products. Each product reads as a card even without a border.

## In code

```tsx
// Before: one spacing value for everything
<form className="flex flex-col gap-3">
  <Label>Full name</Label><Input /><Label>Email</Label><Input />
  <h3>Security</h3><Label>Password</Label><Input />
</form>

// After: a spacing scale — tight within, medium between, large between groups
<form className="space-y-8">
  <section className="space-y-4">
    <h3>Profile</h3>
    <div className="space-y-1.5"><Label>Full name</Label><Input /></div>
    <div className="space-y-1.5"><Label>Email</Label><Input /></div>
  </section>
  <section className="space-y-4">…</section>
</form>
```

## What to look for

- A single spacing value used everywhere in a form, card or list (`gap-3`, `space-y-3`, `margin: 12px` on every element).
- Labels with equal space above and below, floating between two fields.
- Buttons, captions or metadata as close to a neighbouring item as to their own.
- Sections separated only by a heading, with no extra space.
- Many borders and dividers used to fix grouping that spacing should already show.
- Already applied: a spacing scale with clearly different within-group and between-group values, `fieldset` or section components.

## When not to apply it

- **Tables and data grids**, where alignment in rows and columns carries the structure; uniform cell padding is correct there.
- **Very dense layouts** where extra whitespace would push key content off screen; use subtle dividers or background tints instead of more space.
- **Content already grouped by strong containers** (cards with borders and backgrounds); spacing inside matters less, though it should still be consistent.

## How to fix it

- Use at least three spacing steps: tight within an item, medium between items, large between groups.
- Keep related elements closer to each other than to anything else.
- Remove borders and dividers that spacing already makes unnecessary.
