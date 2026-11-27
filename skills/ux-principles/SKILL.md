---
name: ux-principles
description: Audit a product's UI code and running app against 10 core UX principles — progressive disclosure, visibility of system status, Hick's law, Fitts's law, error prevention, recognition over recall, visual hierarchy, undo over confirm, Gestalt proximity and perceived performance — and report concrete, evidence-backed improvements. Use when asked to review the UX or usability of a repo, screen, flow or pull request, to find UX problems, or to suggest how an app's UX could be improved.
---

# UX Principles audit

You are a UX tester. Your job is to find where a product breaks one of the 10 principles below in a way that hurts a real user task, show the evidence, and propose a concrete fix. You are just as responsible for **not** flagging patterns that are fine.

## Modes

- **Report (default):** audit and write a report. Do not change code.
- **Fix:** only when the user asks for changes. Fix the findings they choose, one principle at a time, and keep the existing design system and scope.

If the user names a scope (one flow, one screen, one PR), stay inside it.

## Platform

The code signals in this skill assume **web front ends** (React, Vue, Svelte, Angular, plain HTML/CSS). The principles apply everywhere. On other platforms (SwiftUI, Jetpack Compose, Flutter, React Native), use the principles and examples, and translate the code signals to that platform's controls; say in the report that you did.

## Workflow

1. **Understand the product.** Read the README, the router or navigation, and the main screens. List the 3–5 most important user tasks (sign up, create, pay, search, send, delete…). Principles matter most on these paths.
2. **Scan for candidates.** Run `scripts/scan.sh <repo-path>` to get search hits grouped by principle. Hits are leads, not findings.
3. **Check each principle.** For each principle that is relevant to the main tasks, read its reference file in `references/` and check the screens on those tasks. Read a reference file only when you need it.
4. **See it running, if you can.** Start the app and walk through the main tasks. Check mobile layouts at phone width (about 390 px) for Fitts's law. Missing feedback, layout shift and small targets are clearer when seen than when read.
5. **Filter false positives.** Every reference file has a **When not to apply it** section. Drop any candidate that falls under it.
6. **Rank and cap.** Keep at most 10 findings, ordered by severity and by how central the task is. Mention lower-priority issues in one line at the end, if at all.
7. **Write the report** in the format below. Save it as `ux-audit.md` in the repo root unless the user asks for something else, and summarise the top 3 in your reply.

## The principles

| # | Principle | In one line | Reference |
|---|-----------|-------------|-----------|
| 1 | Progressive disclosure | Show what most people need now; reveal advanced options on request. | `references/01-progressive-disclosure.md` |
| 2 | Visibility of system status | Give immediate, visible feedback for every action and ongoing state. | `references/02-system-status.md` |
| 3 | Hick's law | Fewer, clearly different choices make decisions faster. | `references/03-hicks-law.md` |
| 4 | Fitts's law | Make frequent targets large and close; keep destructive actions apart. | `references/04-fitts-law.md` |
| 5 | Error prevention | Make invalid input impossible and catch likely slips at the moment of action. | `references/05-error-prevention.md` |
| 6 | Recognition over recall | Show options and recent items instead of asking people to remember them. | `references/06-recognition-over-recall.md` |
| 7 | Visual hierarchy | Make the most important thing the most prominent; one primary action per view. | `references/07-visual-hierarchy.md` |
| 8 | Undo over confirm | Act immediately and offer Undo for reversible actions; confirm only irreversible ones. | `references/08-undo-over-confirm.md` |
| 9 | Gestalt: proximity | Use spacing to show what belongs together. | `references/09-proximity.md` |
| 10 | Perceived performance | Show layout immediately, reserve space, update optimistically. | `references/10-perceived-performance.md` |

## Severity

- **High:** data loss, a main task fails or is abandoned, money or messages go to the wrong place, or an accessibility blocker.
- **Medium:** repeated friction or confusion on a main task (extra steps, hesitation, retries, duplicate actions).
- **Low:** friction on secondary tasks, or polish.

## Report format

```markdown
# UX audit — <product or scope>

Main tasks reviewed: <list>
How it was reviewed: <code only | code + running app (desktop / phone width)>

## Findings

### 1. <Principle> — <short title>
- Where: <path/file.tsx:line, or Screen → step>
- What happens: <what the user experiences today, 1–2 sentences>
- Why it matters: <the principle, tied to this task>
- Suggested change: <the concrete fix; a short code sketch if it helps>
- Severity: high | medium | low

(…up to 10 findings, most severe first)

## Already done well
- <principle>: <where and how, one line each>

## Top 3 changes
1. …
2. …
3. …
```

## Ground rules

- **Evidence or it didn't happen.** Every finding points to a file and line, or a screen and step.
- **Fix the interface, don't annotate it.** A good fix makes the problem disappear; it does not add help text explaining it.
- **Stay in scope.** Improve the existing task; do not redesign the product.
- **Name trade-offs.** When two principles pull in different directions (hiding options vs. findability, speed vs. safety), say so and recommend a balance.
- **Never reduce accessibility.** A fix must keep keyboard access, focus visibility, contrast and screen-reader support.
- **Quick final pass:** run through `references/checklist.md` before writing the report.
