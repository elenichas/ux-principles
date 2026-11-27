---
name: ux-principles
description: Audit a product's UI code against 10 core UX principles (progressive disclosure, visibility of system status, Hick's law, Fitts's law, error prevention, recognition over recall, visual hierarchy, undo over confirm, Gestalt proximity, perceived performance). Use when reviewing a repo, a screen, a flow or a pull request for usability, or when asked how the UX of an app could be improved.
---

# UX Principles

A field guide for a UX tester agent. For each principle it gives:

- **The principle:** what it means and why it matters.
- **Two worked examples:** a Before screen that breaks the principle and an After screen that applies it. Both screens do the same job; only the principle changes.
- **What to look for in a repo:** concrete signals in code and UI that the principle is broken or applied.
- **How to fix it:** the usual remedy, in the language of a code change.

Use the examples as calibration, not as templates. The goal is to recognise the same pattern in a different product.

---

## How to run an audit

1. **Understand the product first.** Read the README, routes and main screens. Identify the 3–5 most important user tasks (sign up, create X, pay, search, send, delete…). Principles matter most on these paths.
2. **Map the screens.** Find where those tasks live: pages, forms, dialogs, lists, toasts, loading states. In a React/Vue/Svelte app, start from the router and follow the components.
3. **Check each principle** against those screens, using the "What to look for" lists below. Run the app if you can; many issues (layout shift, missing feedback, tap targets) are clearer when seen than when read.
4. **Separate evidence from opinion.** Every finding must point to a file and line, or to a screen and a step. Do not report a principle as broken just because a pattern exists; check that it actually hurts a real task.
5. **Prioritise.** Rank findings by impact on the main tasks: data loss and failed tasks first, then friction and confusion, then polish.
6. **Note what is already good.** If a principle is applied well, say so briefly. It tells the team what to keep.

### Reporting format

For each finding:

```
### <Principle> — <short title>
Where: <file:line or screen → step>
What happens: <what the user experiences today, in one or two sentences>
Why it matters: <the principle, tied to this task>
Suggested change: <the concrete fix>
Severity: high | medium | low
```

Finish with a short summary: the top 3 changes that would improve the product most, and the principles that are already well applied.

### Ground rules

- Fix the problem, do not annotate it. A good fix changes the interface so the problem disappears; it does not add help text explaining the problem.
- Keep the same scope. Suggest changes that serve the existing task; do not redesign the product.
- One principle can conflict with another (for example, hiding options vs. findability). Say so when it happens and recommend a balance.
- Respect accessibility. A fix must not reduce keyboard access, contrast, focus visibility or screen reader support.

---

## 1. Progressive Disclosure

**The principle.** Show only what most people need right now. Reveal advanced or rare options only when someone asks for them. This reduces cognitive load, keeps the primary action visible, and still gives experts access to everything.

### Example A — New project form

- **Before:** A "New project" form shows all 16 fields at once: name, template, visibility, description, region, install command, Node version, build command, output dir, root directory, environment variables, webhook URL, log retention and three switches. People have to scroll past settings they will never change to reach "Create project", and cannot tell which fields are required.
- **After:** The same form shows only the 3 essential fields (project name, template, visibility) and a collapsed "Advanced settings · 13 optional settings" section. Opening it reveals the same 13 fields in place, with sensible defaults, and edits survive collapsing it again. "Create project" is always visible.

### Example B — Print dialog

- **Before:** A print dialog lists every setting at once: destination, pages, copies, colour, paper size, layout, pages per sheet, margins, scale, quality, double-sided, headers and footers, background graphics.
- **After:** The dialog shows the four settings almost everyone uses (destination, pages, copies, colour). The rest sit behind "More settings", which expands in place.

### What to look for in a repo

- Forms with many fields (roughly 7 or more) where most fields are optional or have defaults.
- Settings pages that are one long flat list with no grouping, tabs or "Advanced" section.
- Onboarding or sign-up flows that ask for everything up front instead of later, when it is needed.
- Toolbars with many buttons of equal weight, where a few are used constantly and the rest rarely.
- Signs it is already applied: `Collapsible`, `Accordion`, `<details>`, "Advanced", "More options", "Show more", stepped wizards.

### How to fix it

- Split fields into essential vs. optional. Keep the essentials visible; move the rest into a collapsible section that says how many settings it holds.
- Give every hidden field a safe default, so most people never need to open it.
- Keep hidden fields mounted (or keep their state) so values are not lost when the section closes.
- Do not hide things people need to complete the main task, or required fields.

---

## 2. Visibility of System Status

**The principle.** The system should always tell people what is going on, with timely and appropriate feedback. When an action gives no visible response, people assume it failed and try again, which creates duplicates, anxiety and lost trust.

### Example A — File upload

- **Before:** Pressing "Upload" shows nothing until the server answers a few seconds later. People press it again, and the same file ends up uploaded two or three times; extra clicks can even upload the next file by accident.
- **After:** The upload starts with immediate feedback: a progress bar, "1.6 of 4.2 MB · 2s left" and a "Uploading…" button that cannot be pressed twice. The file then moves into the "Uploaded" list, and screen readers hear "Q3-report.pdf uploaded".

### Example B — Autosave

- **Before:** A document editor saves automatically but never says so. People cannot tell whether their work is safe, especially when the connection drops.
- **After:** A small status next to the title shows "Saving…", then "Saved". When offline it shows "Offline · saved on this device", and when the connection returns it shows "Syncing changes…" and then "Saved" again.

### What to look for in a repo

- Async handlers (`onClick`, `onSubmit`, mutations, `fetch`) that do not set a pending or loading state, or set one that is never shown.
- Buttons that stay enabled while a request is in flight (double submits).
- Long operations (upload, import, export, generate, deploy) with no progress, no estimate and no completion message.
- Autosave or background sync with no saved / saving / offline indicator.
- Errors that are only logged (`console.error`) or swallowed in `catch` blocks with no message to the user.
- Missing `aria-live` regions for status changes.
- Signs it is already applied: disabled-while-pending buttons, progress bars, spinners inside the triggering control, toasts on completion, "Last saved" labels.

### How to fix it

- Respond within about 100 ms to every action: change the button state, show a spinner in place, or update optimistically.
- For anything longer than about a second, show progress; for anything longer than a few seconds, show how much is left.
- Disable the trigger while the action is running, and confirm completion where people are looking.
- Show persistent state (saved, offline, syncing) in a small, consistent place.
- Announce important status changes with `aria-live="polite"`.

---

## 3. Hick's Law

**The principle.** The time it takes to decide grows with the number and complexity of the choices. Offering a short set of clearly different options helps people decide faster and with more confidence. The full list can stay one click away.

### Example A — Pricing plans

- **Before:** A pricing page lists 7 similar plans (Free, Starter, Basic, Plus, Team, Business, Enterprise), each a few dollars and a few seats apart. People hesitate between neighbouring plans, change their selection and scroll back and forth.
- **After:** The page shows 3 clearly different plans (Free, Plus, Business), with "Compare all" in the header for anyone who wants the full list. People pick the right plan straight away.

### Example B — Cookie consent

- **Before:** A cookie banner offers 8 buttons of equal weight: Accept all, Reject all, Necessary only, Accept analytics, Accept marketing, Accept preferences, Manage settings, Learn more. People scan back and forth and are unsure what each one does.
- **After:** The banner offers 3 choices: "Reject all", "Accept all" and a quieter "Customize". Customize expands in place to show three switches (Necessary locked on, Analytics, Marketing) and a single "Save choices" button.

### What to look for in a repo

- Menus, dropdowns, toolbars or button groups with many items of equal visual weight.
- Option lists where neighbouring items differ only slightly (plans, sizes, presets, templates).
- Several primary-styled buttons on the same screen.
- Navigation with many top-level items.
- Signs it is already applied: a recommended or default option, "Most popular" badges, "Show all" or "Compare all" links, search inside long lists.

### How to fix it

- Cut the visible choices to the few that cover most people; keep the rest behind "Show all", search or a secondary screen.
- Make each visible option clearly different from the others.
- Highlight one sensible default or recommended choice.
- Use one primary action per screen; make the others secondary or tertiary.

---

## 4. Fitts's Law

**The principle.** The time needed to hit a target depends on its size and its distance. Important, frequent actions should be large and close to where the pointer or thumb already is. On phones that means the lower part of the screen, the "thumb zone". Destructive actions should not sit right next to the primary one.

### Example A — Mobile checkout button

- **Before:** On a phone checkout, "Pay" is a tiny text link in the top-right corner, right next to an equally tiny "Cancel". Aiming for Pay, people hit Cancel and lose their checkout.
- **After:** "Pay $48.00" is a full-width, 52 px tall button at the bottom of the screen, inside the thumb zone. Cancelling is a separate back arrow in the top-left, far from Pay.

### Example B — Mobile navigation

- **Before:** All navigation hides behind a hamburger menu in the top-left corner, out of thumb reach. Every move takes two taps, one of them at the far top of the screen.
- **After:** A bottom tab bar (Home, Search, Orders, Profile) keeps every main section one large, close tap away, with the current tab highlighted.

### What to look for in a repo

- Small click or tap targets: icon buttons below 44×44 px (24×24 px is the WCAG 2.2 AA minimum), text links used as primary actions, `size-6` or `h-6` icon buttons for frequent actions.
- On mobile layouts, primary actions placed at the top of the screen, or main navigation only in a top hamburger menu.
- Destructive actions (Delete, Cancel, Discard) placed right next to the primary action, with the same size and styling.
- Tiny targets in dense tables and lists (row actions, checkboxes) without a larger clickable row.
- Signs it is already applied: full-width primary buttons, sticky bottom action bars, bottom tab bars, whole rows or cards that are clickable.

### How to fix it

- Make frequent and primary targets bigger: at least 44×44 px on touch, with padding counted as part of the target.
- On mobile, move primary actions and main navigation to the bottom of the screen.
- Separate destructive actions from primary ones with distance, different styling, or a different place.
- Extend hit areas (make a whole row clickable, add invisible padding) instead of only enlarging icons.

---

## 5. Error Prevention

**The principle.** It is better to prevent errors than to report them afterwards. Constrain input so that invalid values cannot be entered, and catch likely mistakes at the moment they happen, before they cause damage.

### Example A — Booking dates

- **Before:** A booking form has free-text date fields in MM/DD/YYYY format. The check-out date is accidentally earlier than check-in. Pressing "Book now" shows an error; fixing it with "12/2/26" shows a format error; only the third try works.
- **After:** A calendar lets people pick check-in and check-out. Past dates are disabled, the range is highlighted, and a guest stepper stops at the maximum of 4. The button only becomes active once the range is valid, and it shows the result: "Book 3 nights · $540".

### Example B — Forgotten attachment

- **Before:** An email says "Please find the Q3 report attached" but has no file. It is sent anyway, and the reply comes back: "I think you forgot to attach the report?"
- **After:** On Send, the client notices that the text mentions an attachment and none is attached. It shows "Did you mean to attach a file?" with "Attach file" and "Send anyway". The report is attached and the email goes out correctly.

### What to look for in a repo

- Free-text inputs for structured values: dates, times, phone numbers, quantities, currencies, country codes (`type="text"` where a picker, `type="number"`, `type="date"` or a select would constrain it).
- Validation that only runs on submit, with no constraints while typing.
- Forms whose submit button is always enabled, even when the input cannot be valid.
- Steppers and number inputs without `min` / `max`.
- Actions with an obvious, detectable slip: sending without a mentioned attachment, publishing with an empty title, booking with an impossible range.
- Signs it is already applied: date pickers with disabled dates, masked inputs, inline validation, disabled submit until valid, smart warnings at the moment of action.

### How to fix it

- Replace free text with constrained controls where the value has a known shape.
- Disable impossible values instead of rejecting them later.
- Validate inline, as people type or leave a field, and say how to fix the problem.
- Detect the common slip for this product and warn once, at the moment of the action, with a one-click fix.

---

## 6. Recognition over Recall

**The principle.** People recognise things more easily than they remember them. Show options, recent items and previously used information instead of making people type exact details from memory.

### Example A — Sign in

- **Before:** A sign-in form asks for an email and password. The person has two accounts and cannot remember which address they used. Two guesses fail with "No account found for this email" before the third works.
- **After:** The sign-in screen shows the accounts used on this device (name, email, Work or Personal label). The person recognises and picks the right one, enters the password, and is signed in.

### Example B — Search suggestions

- **Before:** A store search box is empty until something is typed, and it needs an exact spelling. "hedphones" returns "No results", so the query has to be retyped.
- **After:** Clicking the search box shows recent searches and recently viewed products. Typing shows live suggestions that tolerate typos, so "hedphones" still suggests "Wireless headphones", which can be picked from the list.

### What to look for in a repo

- Inputs where the user must type a value the system already knows: account emails, project names, IDs, previous addresses, file paths, commands.
- Empty search fields with no recent searches, suggestions or autocomplete.
- Exact-match search (`includes`, `===`, SQL `=`) with no tolerance for typos.
- Settings or flows that refer to items by ID or code instead of name and preview.
- Hidden features reachable only by remembering a shortcut or command.
- Signs it is already applied: account choosers, autocomplete, comboboxes, "Recent" lists, previews and thumbnails, visible menus.

### How to fix it

- Show recently used and likely values before people start typing.
- Add autocomplete and typo-tolerant matching to search and lookup fields.
- Replace free-text IDs with pickers that show names, icons and previews.
- Keep important commands visible in menus, not only behind shortcuts.

---

## 7. Visual Hierarchy

**The principle.** Size, weight, contrast, colour and position tell people what matters most and where to look first. When everything has the same visual weight, nothing stands out, and people have to read every item to find the key information or the next step. A quick check is the squint test: blur the screen and see what still stands out.

### Example A — Analytics dashboard

- **Before:** A dashboard shows 8 metrics in identical small bordered boxes and 5 equal outline buttons (Export, Share, Filter, Refresh, New report). Revenue, the number people come for, looks the same as Refunds. Blurred, the screen is an even grey texture.
- **After:** Revenue is a large figure ($84,240) with its trend (+12.4%) and a sparkline. Six secondary metrics sit in a quieter grid, recent orders are muted, and rarely used actions are grouped in a "More actions" menu next to one visible "New report" button. Blurred, the revenue figure still stands out.

### Example B — Checkout page

- **Before:** A checkout lists contact, address, payment, items, subtotal, shipping and total as identical bordered rows. "Place order" is one of four equal small buttons, next to Back to cart, Apply discount and Save for later.
- **After:** Contact, shipping and payment are compact sections with "Change" links. Items sit in a tinted summary card, and the total is the largest text on the page. "Place order · $48.00" is the only full-width primary button; the other actions are small text links.

### What to look for in a repo

- Screens where most text uses the same size and weight, and most containers the same border.
- Several primary-styled buttons (`variant="default"`, `btn-primary`) on one screen, or the main action styled as secondary.
- Key numbers (totals, prices, KPIs, status) shown at the same size as labels and secondary data.
- Grids of identical cards where one item matters more than the others.
- Signs it is already applied: one clear heading per screen, a single primary button, consistent type scale tokens, muted secondary text.

### How to fix it

- Decide the one thing each screen is for, and make it the most prominent element.
- Use a type scale: large for the key figure or heading, medium for section titles, small and muted for supporting data.
- Allow one primary button per view; demote the rest to secondary, ghost or text links, or group them in a menu.
- Use colour and contrast sparingly, for meaning and emphasis, not decoration.

---

## 8. Forgiveness: Undo over Confirm

**The principle.** Asking "Are you sure?" before every action slows people down, and they quickly learn to click through the dialog without reading it. For actions that can be reversed, it is faster and safer to act immediately and offer Undo. Keep confirmation dialogs for actions that truly cannot be undone.

### Example A — Inbox

- **Before:** Deleting an email opens a "Move to Trash?" dialog every time. Clearing three notification emails takes six clicks and three dialogs.
- **After:** Each email moves to Trash instantly with one click. A toast says "3 conversations moved to Trash" with an Undo button, and Undo restores all of them. Deletes made while the toast is visible are batched together.

### Example B — Undo send

- **Before:** A chat message naming the wrong person ("Jonah" instead of "Jonas") is delivered immediately and cannot be taken back.
- **After:** A sent message shows "Sending…" with a ring that empties over 5 seconds and an Undo link. Undo takes the message back and puts the text back in the composer for editing; once the window ends it shows "Delivered".

### What to look for in a repo

- `window.confirm(...)`, `confirm(`, or confirmation dialogs (`AlertDialog`, `Modal`) in front of reversible actions: delete to trash, archive, remove from list, mark as read, move, unsubscribe.
- Hard deletes (`DELETE` requests, `.remove()`) where a soft delete with a restore window would be possible.
- Send, publish and post actions with no short undo window.
- Toasts that report a destructive action without an Undo button.
- Signs it is already applied: soft delete or trash, "Undo" in toasts, restore actions, version history.

### How to fix it

- Make reversible actions immediate, and show a toast with Undo for 5–10 seconds.
- Implement soft deletes (a flag or trash) so Undo can restore the item, or delay the real request until the undo window ends.
- For send and publish, hold the request for a few seconds and show a visible countdown with Undo.
- Keep confirmation only for irreversible, high-impact actions (delete account, permanently delete, payments), and make the dialog name exactly what will happen.

---

## 9. Gestalt: Proximity

**The principle.** Items placed close together are seen as a group. Spacing alone can show which label belongs to which field, which button belongs to which product, and where one section ends and the next begins, without extra boxes, lines or headings.

### Example A — Settings form

- **Before:** A settings form (profile, security, notifications) uses the same 12 px gap everywhere: between a label and its field, between fields, and between sections. It reads as one long list, and labels look as close to the field above as to their own.
- **After:** The same fields, with tight spacing between a label and its input, medium spacing between fields, and large spacing between sections (Profile, Security, Notifications). The structure is clear at a glance.

### Example B — Product grid

- **Before:** In a product grid, every gap is the same size, so each "Add to cart" button sits as close to the next product's image as to its own. People are not sure which button belongs to which product.
- **After:** Each product's image, name, price and button sit close together as one unit, with a clearly larger gap between products. Each product reads as a card even without a border.

### What to look for in a repo

- A single spacing value used everywhere in a form or list (`gap-3`, `space-y-3`, `margin: 12px`) instead of a scale.
- Labels with equal margin above and below, so they float between two fields.
- Buttons, captions or metadata that sit as close to a neighbouring item as to their own.
- Sections separated only by headings, with no extra spacing.
- Heavy use of borders and dividers to fix grouping that spacing should already show.
- Signs it is already applied: a spacing scale with clearly different within-group and between-group values, `fieldset` or section components.

### How to fix it

- Use at least three spacing steps: tight within an item (label to field), medium between items, large between groups or sections.
- Keep related elements closer to each other than to anything else.
- Remove borders and dividers that spacing already makes unnecessary.

---

## 10. Perceived Performance

**The principle.** How fast an interface feels matters as much as how fast it is. Show the layout immediately, reserve space for content, and update optimistically for actions that almost always succeed. If an optimistic action fails, roll it back and explain.

### Example A — Loading a feed

- **Before:** A feed shows a blank screen with a spinner until all the data arrives. Posts then appear, and images load without reserved space, pushing the content down.
- **After:** Skeleton placeholders appear instantly in the final layout, including fixed-ratio image boxes. Content replaces them in place, and nothing moves.

### Example B — Optimistic like

- **Before:** Tapping the heart on a post shows a spinner until the server answers; only then does the heart fill. On a flaky network it spins and then shows an error.
- **After:** The heart fills and the count updates instantly, while the request runs in the background. On a flaky network, the heart rolls back and a toast says "Couldn't like post. Try again."

### What to look for in a repo

- Full-screen or full-section spinners (`isLoading ? <Spinner/> : …`) where the layout is known in advance.
- Images, embeds and ads without width/height or an `aspect-ratio`, causing layout shift (CLS).
- Simple, high-success actions (like, star, follow, toggle, reorder, mark done) that wait for the server before updating the UI.
- Mutations with no rollback on error, or optimistic updates that fail silently.
- Data fetched in a sequence of requests that could run in parallel or be prefetched.
- Signs it is already applied: skeleton components, `aspect-ratio` boxes, optimistic updates (`onMutate` in TanStack Query, `useOptimistic` in React), prefetching on hover.

### How to fix it

- Replace blank spinners with skeletons that match the final layout.
- Reserve space for images and media with `aspect-ratio` or fixed dimensions.
- Make low-risk actions optimistic: update immediately, send the request, and on failure roll back with a clear message.
- Prefetch the likely next screen, and load above-the-fold content first.

---

## Quick checklist

Use this as a final pass over each important screen.

| # | Principle | Ask |
|---|-----------|-----|
| 1 | Progressive disclosure | Does the screen show only what most people need, with the rest one click away? |
| 2 | System status | Does every action get immediate, visible feedback, and is ongoing state (saving, offline, uploading) shown? |
| 3 | Hick's law | Are there only a few clearly different choices, with a sensible default? |
| 4 | Fitts's law | Are primary actions large and within reach, and destructive actions kept apart? |
| 5 | Error prevention | Can invalid input be entered at all? Are likely slips caught at the moment of action? |
| 6 | Recognition over recall | Does the UI show options and recent items instead of asking people to remember them? |
| 7 | Visual hierarchy | Is the most important element obvious when you squint? Is there one primary action? |
| 8 | Undo over confirm | Are reversible actions immediate with Undo, and confirmations kept for irreversible ones? |
| 9 | Proximity | Does spacing alone show what belongs together? |
| 10 | Perceived performance | Does the layout appear immediately, without shifting, and do simple actions update instantly? |
