# 2. Visibility of System Status

**The principle.** The system should always tell people what is going on, with timely and appropriate feedback. When an action gives no visible response, people assume it failed and try again, which creates duplicates, anxiety and lost trust.

## Examples

**A — File upload**
- Before: pressing "Upload" shows nothing until the server answers a few seconds later. People press it again; the same file is uploaded twice and the next file gets uploaded by accident.
- After: the upload starts with immediate feedback: a progress bar, "1.6 of 4.2 MB · 2s left", and an "Uploading…" button that cannot be pressed twice. The file then moves into the "Uploaded" list, and screen readers hear "Q3-report.pdf uploaded".

**B — Autosave**
- Before: a document editor saves automatically but never says so. People cannot tell whether their work is safe, especially when the connection drops.
- After: a small status next to the title shows "Saving…", then "Saved". Offline it shows "Offline · saved on this device"; when the connection returns it shows "Syncing changes…" and then "Saved".

## In code

```tsx
// Before: no pending state; the button can be pressed again and again
<Button onClick={() => upload(file)}>Upload</Button>

// After: immediate feedback, progress, no double submit, announced result
<Button onClick={start} disabled={uploading}>
  {uploading ? <><Spinner /> Uploading…</> : "Upload"}
</Button>
{uploading && <Progress value={progress} aria-label={`${sent} of ${size} MB`} />}
<span className="sr-only" aria-live="polite">{announcement}</span>
```

## What to look for

- Async handlers (`onClick`, `onSubmit`, mutations, `fetch`) that set no pending state, or set one that is never shown.
- Submit buttons that stay enabled while a request is in flight.
- Long operations (upload, import, export, generate, deploy) with no progress, estimate or completion message.
- Autosave or background sync with no saved / saving / offline indicator.
- Errors only logged (`console.error`) or swallowed in `catch`, with nothing shown to the user.
- No `aria-live` region for important status changes.
- Already applied: disabled-while-pending buttons, inline spinners, progress bars, completion toasts, "Last saved" labels.

## When not to apply it

- **Instant actions** (under about 100 ms) that visibly change the screen already; adding a spinner just causes flicker.
- **Background work the user didn't start and doesn't depend on** (analytics, prefetching). Surfacing it is noise.
- **Already-visible results.** If the action's result appears in place immediately (a toggled switch, a checked item), an extra toast is redundant.

## How to fix it

- Respond within about 100 ms to every action: change the button state, show a spinner in place, or update optimistically.
- For work over about 1 second, show progress; for work over a few seconds, show how much is left.
- Disable the trigger while it runs, and confirm completion where the user is looking.
- Show persistent state (saved, offline, syncing) in one small, consistent place.
- Announce important status changes with `aria-live="polite"`.
