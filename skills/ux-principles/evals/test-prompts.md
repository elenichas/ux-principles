# Test prompts

Use these to check that the skill triggers when it should, stays quiet when it shouldn't, and produces useful reports. Run each in a fresh session on a real repo and compare the result with the expectation.

## Should trigger

| Prompt | Expect |
|--------|--------|
| "Audit the UX of this repo." | Lists the main tasks, runs `scripts/scan.sh`, writes `ux-audit.md` with at most 10 evidence-backed findings. |
| "Review the checkout flow for usability problems." | Stays inside checkout. Checks status feedback, Fitts's law at phone width, visual hierarchy of the total and pay button, error prevention on inputs. |
| "Is anything in this PR bad UX?" | Reviews only the changed screens; reports findings tied to changed lines. |
| "How could we make the settings page easier to use?" | Considers progressive disclosure and proximity first; proposes concrete grouping or an Advanced section. |
| "Why do users keep deleting things by accident?" | Looks at undo over confirm and Fitts's law (destructive actions next to primary ones). |
| "Fix the UX issues you found in the inbox." (after a report) | Switches to fix mode; changes only the agreed findings, using the existing design system. |

## Should not trigger

| Prompt | Why |
|--------|-----|
| "Fix the failing unit test in utils.ts." | Not a UX task. |
| "Make the button blue." | A direct styling instruction, not a review. |
| "Write the README." | Documentation, not UX. |

## Quality checks for any report

- Every finding has a file:line or screen → step.
- No finding contradicts a "When not to apply it" rule (for example: flagging a confirmation dialog on "Delete account", or asking for optimistic updates on payments).
- Severity follows the definitions in `SKILL.md`.
- Suggested fixes keep keyboard access, focus visibility, contrast and screen-reader support.
- The "Already done well" section is present and specific.
- No more than 10 findings.

## Calibration repo

The UX Principles canvas this skill was built from contains a Before and After screen for every example in `references/`. Running the skill on a Before screen should produce the finding described in its reference file; running it on the matching After screen should not.
