# Adding a reference ("tasteful add <url>")

Triggered when the user says "tasteful add <url>", "add this site to the references", "salva essa
referência", or when phase 3 finds a reference worth keeping and the user agrees. Never add to the
bank without asking.

1. **Pick an id**: short kebab-case of the brand (`mercury`, `linear-changelog`). Check
   `library/references.yaml` for duplicates; if the URL is already there, offer to recapture instead.
2. **Capture**: `node scripts/capture.mjs <url> --id <id>`.
   - Exit 3 = robots.txt disallows; exit 4 = login wall or paywall. Don't work around either. Ask the user for
     screenshots or a recording, save them as `library/captures/<id>/user-*.png`, and analyse by eye.
3. **Look**: `node scripts/contact-sheet.mjs library/captures/<id>/frames --out library/captures/<id>/sheet.png --per 9`
   then open `desktop-fold.png`, the sheets, `hover-*.jpg`, `mobile-fold.png`.
4. **Analyse**: write `library/captures/<id>/analysis.md` with the 15 axes
   (references/analysis-parameters.md), using `tokens.md` for real values.
5. **Draft the entry** and show it to the user for confirmation:

```yaml
- id: <id>
  url: <url>
  tier: bar | good | detail      # bar = standard of excellence; detail = borrow one element only
  surface: [landing | dashboard | app-system | blog-editorial | ecommerce | creative-artistic]
  tags: [<8 tags max, concrete: dark, mono-body, scroll-drawn-line, …>]
  vibe: { expressive: 1-5, dense: 1-5, warm: 1-5, experimental: 1-5, animated: 1-5 }
  learn_from: "<the transferable principle, one or two sentences>"
  signature_moves: ["<the one recognisable thing>"]
  avoid_copying: ["<assets, logo, copy, proprietary fonts>"]
  captured_at: YYYY-MM-DD
  capture_dir: captures/<id>/
  note: "<what the user said they like about it, in their words>"
```

6. On confirmation, append it to `library/references.yaml` and tell the user the one-line summary.

Recapture rule: when an entry's `captured_at` is older than 90 days and it's selected for a project,
rerun `capture.mjs` with the same id before relying on it (sites change).
