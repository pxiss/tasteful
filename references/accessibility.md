# Accessibility (WCAG 2.2 AA, practical)

Accessibility is part of finish, not a separate pass. These checks run in every review.

## Contrast
- Text < 24px (< 18.66px bold): 4.5:1. Large text, icons, input borders, focus rings, chart lines: 3:1.
- Check with `palette.mjs --check <tokens.css>`; over images/video, test the worst area of the image and add a
  scrim (gradient in the image's own dark tone) if needed.
- Never convey state by colour alone (add icon, text or shape).

## Keyboard and focus
- Everything interactive reachable with Tab in visual order; no traps; Esc closes overlays and returns focus.
- Visible `:focus-visible` on every control: e.g. `outline: 2px solid var(--focus-ring); outline-offset: 3px;`
  `screenshot-matrix.mjs` reports controls whose focus shows no ring.
- Skip link to main content on pages with long navigation.
- Custom widgets (tabs, menus, dialogs, comboboxes) follow the ARIA Authoring Practices patterns; prefer native
  elements (`button`, `details/summary`, `dialog`, `select`) where they fit.

## Targets and input
- Touch targets ≥ 44×44 CSS px on mobile (WCAG 2.5.8 minimum is 24×24; 44 is the bar here). layout-audit checks.
- Inputs have visible labels (not placeholder-only), `autocomplete` attributes, error messages tied with
  `aria-describedby`, and errors that say how to fix.

## Motion
- `prefers-reduced-motion: reduce` gets a designed static version (motion.md §4).
- Anything that moves for more than 5 seconds (carousels, videos, ambient 3D) has a pause control (Mercury puts
  one on every looping visual).
- No flashing above 3 per second.

## Semantics
- One `h1`, headings in order, landmarks (`header`, `nav`, `main`, `footer`).
- Split-text effects keep the original text accessible: `aria-label` on the container, spans `aria-hidden`.
- Canvas/WebGL content has a text equivalent nearby or an `aria-label`; decorative canvases `aria-hidden="true"`.
- Images: meaningful `alt`; decorative `alt=""`.
- `lang` on `html` (pt-BR / en) so screen readers and hyphenation behave.

## Zoom and reflow
- Works at 200% zoom and at 320px width without horizontal scroll (layout-audit at 360 covers most of it).
- Use `rem` for type so user font-size preferences apply.
