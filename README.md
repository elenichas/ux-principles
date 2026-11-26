<img src="assets/icon.svg" width="64" height="64" alt="">

# UX Principles Canvas

An infinite, Figma/Miro-style canvas of interactive **before / after** screen pairs, each showing one UX principle.
Built with React, TypeScript, Tailwind CSS v4, shadcn/ui and Motion.

```bash
npm install
npm run dev
```

## Principles

Each principle has two before/after examples, shown side by side on the canvas.

| # | Principle | Example 1 | Example 2 |
|---|-----------|-----------|-----------|
| 01 | Progressive Disclosure | New project form | Print dialog |
| 02 | Visibility of System Status | File upload | Autosave (lens: go offline) |
| 03 | Hick's Law | Pricing plans | Cookie consent |
| 04 | Fitts's Law | Checkout button (lens: thumb zone) | Mobile navigation (lens: thumb zone) |
| 05 | Error Prevention | Booking dates | Forgotten attachment |
| 06 | Recognition over Recall | Sign in (remembered accounts) | Search suggestions |
| 07 | Visual Hierarchy | Analytics dashboard (lens: squint) | Checkout page (lens: squint) |
| 08 | Undo over Confirm | Inbox: move to Trash | Undo send |
| 09 | Gestalt: Proximity | Settings form (lens: reveal groups) | Product grid (lens: reveal groups) |
| 10 | Perceived Performance | Loading a feed (replay) | Optimistic like (lens: flaky network) |

Design rules: each pair changes only the principle, and there is no explanatory text inside the screens.
The After screen makes the point by fixing the problem.

## Canvas controls

| Action | Input |
|---|---|
| Pan | Scroll / trackpad, drag the background, <kbd>Space</kbd> + drag, middle mouse, or the Hand tool (<kbd>H</kbd>) |
| Zoom | Pinch, <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + scroll, <kbd>⌘</kbd> <kbd>+</kbd> / <kbd>−</kbd> |
| Next / previous principle | <kbd>→</kbd> / <kbd>←</kbd> |
| Fit all · fit current frame · 100% | <kbd>⇧1</kbd> · <kbd>⇧2</kbd> · <kbd>⇧0</kbd> |
| Shortcuts | <kbd>?</kbd> |

Below 40% zoom the demos stop taking pointer input: drag anywhere to pan and click a frame to fly into it.

## Structure

```
src/
  canvas/       camera math, store, pan/zoom viewport (no library)
  board/        frame layout, Frame + Screen shells, pair-shared state
  chrome/       sidebar, toolbar, minimap, shortcuts, theme
  principles/   one file per principle + registry.ts
```

### Adding an example

Create a file in `src/principles/` exporting an `Example` (`id`, `name`, `Before`, `After`, optional
`device`, `url` and `Controls`) and add it to a principle's `examples` in `src/principles/registry.ts`.
It appears on the canvas next to its siblings, in the sidebar and in the minimap.

- Use `usePairState(key, initial)` for state shared by both screens and the header controls (toggles, timers, replay).
- Mark inner scroll areas with `data-scrollable` so the wheel scrolls them instead of panning the canvas.
