# HANDOVER — local-business-hub — 2026-11-29 (very late evening, session 2)

## STATUS AT HANDOVER

Shop + CEO dashboard both shipped this session. ONE Netlify production deploy for the shop:

- **Shop deploy** `6b0c97b179df23b42c0955be` — hero single-column rewrite + new copy + pill nowrap + welcome chooser scaled up.
- **Dashboard commit** `0a6c2b0` — "Words to use with customers" page live at https://webb-ceo-dashboard.netlify.app/webb-digital-words.html (auto-deploys from `main`).

Rollback refs if ever needed:
- Shop pre-change: `6b0c8758ca72c6222ad2968f` (previous deploy).
- Dashboard: `git -C ~/webb-ceo-dashboard revert 0a6c2b0`.

Current live URLs:
- https://shop.webbcareconsultancy.com
- https://webb-ceo-dashboard.netlify.app/webb-digital-words.html

## WHAT CHANGED THIS SESSION

### A. Shop — Hero rewrite (single clean left column)
- **Removed** the entire right column (`.hero__right`, `.hero__msg`, the cobalt "Watch our film" block, right-side "20 reasons" link).
- **Moved** "Watch our film" into the left-column CTA row next to "See the AI Starter Pack" + "Let's talk" (each button keeps its original design). Row centred so lime/ghost buttons don't stretch to the film-button's height.
- **Moved** "20 reasons you haven't sorted AI yet →" link below the CTA row on the left.
- **Replaced hero copy** verbatim per brief:
  - H1: `We Make AI Simple for You.`
  - Body (`.hero__body`): `We build 20 powerful AI tools tailored to your business, designed to revolutionise the way you work, automate everyday operations, reduce costs and give you back valuable time.`
  - Sign-off line 1: `We build it. Connect it. Show you how it works. One clear price.`
  - Sign-off line 2: `No technical headaches. No unnecessary complexity. Just intelligent automation that works for your business.`
- **Hero top pill** now one line on desktop: `white-space:nowrap` + letter-spacing reduced from `.22em` → `.14em`. Mobile ≤720px keeps wrap-friendly `white-space:normal`.
- Dead CSS for the removed right column replaced in-place (lines 16-46 of `src/index.html`).

### B. Shop — Welcome chooser scaled up
- Heading `.wd-chooser__title` ~1.6×: `clamp(42px,5.8vw,68px)` → `clamp(64px,9vw,108px)`.
- Sub-head `.wd-chooser__sub-head` ("Which best describes you?") larger: → `clamp(34px,4.8vw,52px)`.
- Both door cards ~1.5×: padding 32/34 → 48/52, min-height 200 → 300, gap 22 → 30, max-width 1120 → 1240.
- Door titles `.wd-chooser__card-title` → `clamp(32px,3.6vw,52px)` (anchored at ~2rem).
- Door sub-copy bumped to `clamp(18px,1.9vw,22px)`.
- Mobile media query at ≤720px rebalanced to match.
- Film player (already shipped prior session) keeps `object-fit:contain` + background `#06082a`.
- Cache-bust `v=20261129c` on `meet-dave.mp4/jpg` + `meet-malcolm.mp4/jpg`.

### C. Shop — Film files refreshed
- `src/video/meet-dave.mp4` (10.3 MB, duration 82.1 s) + `meet-dave-poster.jpg` (147 KB).
- `src/video/meet-malcolm.mp4` (15.7 MB, duration 110.6 s) + `meet-malcolm-poster.jpg` (154 KB).
- Copied via `cp -f` from `~/Downloads/albert-checks/{intro-story,care-story}/`. Original files left in place.

### D. Playwright verification (all pass)
- `/tmp/hero-shots.js` runs against local `python3 -m http.server`:
  - Hero at 1440×900, 1280×1024, 390×844 — pill width 656 px (fits one line on both desktop viewports), buttons in a row, 20-link under them.
  - Welcome chooser at the same viewports.
  - Dave + Malcolm playing: `paused:false`, `muted:false`, `objectFit:"contain"`, bg `rgb(6,8,42)` = `#06082a`.
- Shots saved under `~/Downloads/albert-checks/hero/` (10 PNGs).

### E. CEO dashboard — Words page
- New standalone `webb-digital-words.html` in `~/webb-ceo-dashboard/`:
  - Golden rule in a yellow banner at the top.
  - 37 terms across the 6 source groups (How we build / Websites / Being found / AI / Apps and tools / The service).
  - Each term shows **What it means** + **Say it like this** (quoted, lime background).
  - Client-side search with live highlight (`<mark>`), per-group empty-hide, `x of 37` counter.
  - `/` focuses search, `Esc` clears.
- `index.html` sidebar — new link in WEBB DIGITAL folder:
  `<a class="nav lbh" href="webb-digital-words.html" target="_blank">Words to use with customers</a>`.
  Existing `sidebarSearch` IIFE picks it up automatically for Cmd+K search.
- `netlify/functions/master-projects-updates.json` — one new entry (`2026-11-29-dashboard-words-page`, status `V`).
- Shot saved to `~/Downloads/albert-checks/words-page.png`.

## STANDING RULES IN FORCE (unchanged)
- Shop deploys ONLY via `netlify deploy --prod --dir=src --site=e08fc1be…` (per `~/local-business-hub/CLAUDE.md`).
- `src/video/` is gitignored; `build_settings.stop_builds=true` for the shop.
- NEVER delete anything in `~/Downloads/albert-checks`.
- Dashboard: `node --check app.js` before every push; keep deploys batched (15 credits per push).
- Run `~/bin/mac-tidy.sh` at the end of every job.

## KEY FILES
- `/tmp/hero-shots.js` — Playwright proofs for shop hero + welcome + films.
- `/tmp/words-shot.js` — dashboard words page shot.
- `/tmp/append-mp.py` — appends to `master-projects-updates.json` using the required `indent=1, ensure_ascii=False` format.
- `/tmp/check-mp4s.sh` — post-deploy mp4 reachability check.

## PRODUCTION URLS
- Shop: https://shop.webbcareconsultancy.com (hero + /welcome)
- Dashboard: https://webb-ceo-dashboard.netlify.app/webb-digital-words.html
