# Apps and internal systems

**Main job:** let people do repetitive work quickly and confidently, with no surprises. Consistency beats
novelty; the signature move here is usually a feel (speed, precision, a delightful key interaction), not a
showpiece.

## Typical mistakes
- shadcn/Tailwind defaults untouched; cards with borders and shadows everywhere.
- Forms with placeholder-only labels, errors after submit only, no autocomplete.
- No feedback on actions (save, delete, sync); spinners for everything.
- Destructive actions without confirmation or undo.
- Navigation that changes shape between pages; inconsistent page headers.
- Tables without sorting, sticky headers or bulk actions.

## Uncommon patterns worth testing
- Command palette (⌘K) for every action, with shortcuts shown next to menu items (Linear, Raycast).
- Optimistic updates with a quiet "Saved" and undo toast instead of blocking dialogs.
- Inline editing in tables and detail views.
- Keyboard-first flows (j/k navigation, Enter to open, Esc to close).
- Tactile controls with layered shadows for primary actions (Raycast keycaps) on otherwise flat UI.
- Empty states that teach the first action with a real example.

## Single-task screens (login, sign-up, checkout step)

**Vetoed:** the split screen, a big title or image on the left and the fields on the right. The user called it
"característico de IA e ruim, feio" (login test, 2026-11-20). Also vetoed there: small grey links parked in the
corners ("Ainda não tem conta?" top-right, "Termos / Privacidade" bottom-left), and a giant title next to 14px
fields with nothing in between.

What to do instead (pick one, make it the screen's idea):
- **The form is the composition.** One column on a shared axis, set at screen scale: fields 56–64px tall, labels
  and input text 18–20px, the action as wide as the fields. Title, fields, action and the secondary path all on
  the same left edge, with the same step of vertical rhythm. Nothing in the corners.
- **A sentence you fill in.** "Entrar como [e-mail] com a senha [••••]" set large, the inputs living inside the
  type (Pentagram's sentence filter, applied to a form). Creative and still one task.
- **The product behind the door.** A blurred or cropped glimpse of the user's own workspace (the real product UI
  at scale) filling the screen, with the form set on a calm surface over it. The image is the brand, not a stock
  photo.
- **Brand ground.** The whole screen in the brand colour with the form in its inverse, the logo or one strong
  typographic mark as the only other element.

Rules for any of them:
- Two or three font sizes on the whole screen, from the token scale; nothing under 14px; no grey whispers.
- "Criar conta" and "Esqueceu a senha?" are real actions at the size of the form's text, placed in the flow
  (under the action, next to the field they relate to), not in corners.
- Legal links, if required, sit in the flow at 14px or move to the sign-up screen.
- Validation on blur must not move the click target: reserve the error line's height, or skip blur validation when
  focus moves to the submit button (a real bug: the error pushed the button down mid-click and the form never
  submitted).
- Errors from the server (wrong password, locked account) have their own designed state.
- Check alignment in the screenshot: every element shares one left edge or one centre axis, and vertical gaps come
  from one rhythm.

## Checklist
- [ ] Tokens applied to every primitive (button, input, select, table, dialog, toast, tabs, menu).
- [ ] All states: hover, focus-visible, active, disabled, loading, empty, error, success, long content, pt-BR strings.
- [ ] Forms: visible labels, inline validation on blur, helpful error text, `autocomplete`, sensible defaults.
- [ ] Destructive actions: confirm with the object's name, or undo.
- [ ] Navigation: stable shell, current location obvious, breadcrumbs in deep hierarchies.
- [ ] Tables: sticky header, sort, filter, pagination or virtualisation, bulk select, numeric alignment.
- [ ] Keyboard: full path, visible focus, shortcuts for frequent actions.
- [ ] Responsive: sidebar collapses, tables scroll in container, touch targets ≥ 44px on mobile.
