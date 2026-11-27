# 8. Forgiveness: Undo over Confirm

**The principle.** Asking "Are you sure?" before every action slows people down, and they quickly learn to click through the dialog without reading it. For actions that can be reversed, it is faster and safer to act immediately and offer Undo. Keep confirmation dialogs for actions that truly cannot be undone.

## Examples

**A — Inbox**
- Before: deleting an email opens a "Move to Trash?" dialog every time. Clearing three notification emails takes six clicks and three dialogs.
- After: each email moves to Trash instantly with one click. A toast says "3 conversations moved to Trash" with an Undo button that restores them all. Deletes made while the toast is visible are batched.

**B — Undo send**
- Before: a chat message naming the wrong person ("Jonah" instead of "Jonas") is delivered immediately and cannot be taken back.
- After: a sent message shows "Sending…" with a ring that empties over 5 seconds and an Undo link. Undo takes the message back and puts the text back in the composer; once the window ends it shows "Delivered".

## In code

```tsx
// Before: a dialog in front of a reversible action
const onDelete = (id) => { if (window.confirm("Move to Trash?")) api.trash(id) }

// After: act now, offer Undo, restore on demand
const onDelete = (id) => {
  trashLocally(id)                        // soft delete: item disappears immediately
  toast("Moved to Trash", { action: { label: "Undo", onClick: () => restore(id) } })
}

// Undo send: hold the real request until the undo window ends
const send = (msg) => { const t = setTimeout(() => api.send(msg), 5000); showPending(msg, () => clearTimeout(t)) }
```

## What to look for

- `window.confirm(`, `confirm(`, or `AlertDialog` / `Modal` in front of reversible actions: delete to trash, archive, remove from list, mark as read, move, unsubscribe.
- Hard deletes (`DELETE` requests, `.remove()`) where a soft delete with a restore window is possible.
- Send, publish and post actions with no undo window.
- Toasts reporting a destructive action with no Undo button.
- Already applied: soft delete / trash, Undo in toasts, restore actions, version history.

## When not to apply it

- **Irreversible or high-impact actions**: deleting an account, permanently deleting data, payments, sending money, sending to large audiences, actions with legal effect. Keep a confirmation, and name exactly what will happen ("Delete 'Q4 plan' permanently").
- **Actions with external side effects you can't recall** (an email already delivered by a third party, a webhook already fired). Undo would lie; use a delay before the real action instead, or confirm.
- **Bulk destructive operations** on many items; a confirmation that states the count is appropriate.

## How to fix it

- Make reversible actions immediate, with a toast offering Undo for 5–10 seconds.
- Implement soft deletes so Undo can restore, or delay the real request until the undo window ends.
- For send and publish, hold the request briefly with a visible countdown and Undo.
- Keep confirmations only for irreversible actions, with specific wording and the destructive button clearly styled.
