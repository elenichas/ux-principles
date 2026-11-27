# 6. Recognition over Recall

**The principle.** People recognise things more easily than they remember them. Show options, recent items and previously used information instead of making people type exact details from memory.

## Examples

**A — Sign in**
- Before: a sign-in form asks for an email and password. The person has two accounts and cannot remember which address they used; two guesses fail with "No account found for this email" before the third works.
- After: the sign-in screen shows the accounts used on this device (name, email, Work or Personal label). The person recognises and picks the right one, enters the password and is signed in.

**B — Search suggestions**
- Before: a store search box is empty until something is typed, and needs an exact spelling. "hedphones" returns "No results", so the query has to be retyped.
- After: clicking the box shows recent searches and recently viewed products. Typing shows live, typo-tolerant suggestions, so "hedphones" still suggests "Wireless headphones".

## In code

```tsx
// Before: exact match, nothing until you type
const results = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))

// After: show recents on focus; tolerate typos while typing
{q === "" ? <Recent searches={recent} viewed={recentlyViewed} />
          : <Suggestions items={fuzzy(q, products)} onPick={open} />}
```

## What to look for

- Inputs where people must type something the system already knows: account emails, project names, IDs, previous addresses, file paths, commands.
- Empty search fields with no recent searches, suggestions or autocomplete.
- Exact-match search (`includes`, `===`, SQL `=` / `LIKE` without fuzziness) for user-facing lookup.
- Items referred to by ID or code instead of name and preview.
- Features reachable only through a remembered shortcut or command.
- Already applied: account choosers, autocomplete, comboboxes, "Recent" lists, previews and thumbnails, visible menus.

## When not to apply it

- **Secrets.** Never pre-fill or suggest passwords, one-time codes or security answers (password managers handle this).
- **Shared or public devices**, where showing previous accounts or searches leaks private information; offer a way to clear or disable it.
- **Power-user shortcuts and command palettes** are fine as an *addition* to visible menus; they only break this principle when they are the only way in.

## How to fix it

- Show recently used and likely values before people start typing.
- Add autocomplete and typo-tolerant matching to search and lookup.
- Replace free-text IDs with pickers that show names, icons and previews.
- Keep important commands visible in menus, not only behind shortcuts.
