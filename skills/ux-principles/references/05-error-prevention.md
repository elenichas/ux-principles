# 5. Error Prevention

**The principle.** It is better to prevent errors than to report them afterwards. Constrain input so invalid values cannot be entered, and catch likely mistakes at the moment they happen, before they cause damage.

## Examples

**A — Booking dates**
- Before: free-text date fields in MM/DD/YYYY format. Check-out is accidentally earlier than check-in; "Book now" shows an error; fixing it with "12/2/26" shows a format error; only the third try works.
- After: a calendar for check-in and check-out. Past dates are disabled, the range is highlighted, and a guest stepper stops at the maximum of 4. The button only becomes active once the range is valid, and shows the result: "Book 3 nights · $540".

**B — Forgotten attachment**
- Before: an email says "Please find the Q3 report attached" but has no file. It is sent anyway, and the reply comes back: "I think you forgot to attach the report?"
- After: on Send, the client notices the text mentions an attachment and none is attached, and shows "Did you mean to attach a file?" with "Attach file" and "Send anyway".

## In code

```tsx
// Before: free text, validated only on submit
<input type="text" placeholder="MM/DD/YYYY" value={checkOut} onChange={…} />
<button onClick={submitAndShowErrors}>Book now</button>

// After: constrained input; impossible values can't be chosen
<RangeCalendar disabled={{ before: today }} min={1} onSelect={setRange} />
<Stepper value={guests} min={1} max={4} onChange={setGuests} />
<button disabled={!range.valid}>Book {nights} nights · ${nights * price}</button>

// Catch the likely slip at the moment of action
const send = () => (mentionsAttachment(body) && !files.length ? setWarn(true) : doSend())
```

## What to look for

- Free-text inputs for structured values: dates, times, phone numbers, quantities, currencies (`type="text"` where `type="date"`, `type="number"`, a picker or a select would constrain it).
- Validation that runs only on submit.
- Submit buttons that are always enabled, even when the input cannot be valid.
- Number inputs and steppers without `min` / `max`.
- Obvious, detectable slips for this product: sending without a mentioned attachment, publishing with an empty title, booking an impossible range.
- Already applied: pickers with disabled values, input masks, inline validation, disabled submit until valid, smart warnings at the moment of action.

## When not to apply it

- **Free-form input that is genuinely free** (names, addresses, notes). Over-constraining it rejects valid input; validate gently or not at all.
- **Disabling submit with no explanation.** If people can't tell why a button is disabled, show inline guidance instead, or keep it enabled and validate inline.
- **Warnings that fire too often.** A check that is usually wrong trains people to ignore it; only warn on likely slips.

## How to fix it

- Replace free text with constrained controls where the value has a known shape.
- Disable impossible values instead of rejecting them later.
- Validate inline, and say how to fix the problem.
- Detect the product's common slip and warn once, at the moment of action, with a one-click fix.
