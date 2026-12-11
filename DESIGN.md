# NavBharat Khadi — Design System

Single source of visual truth: `src/index.css` (Tailwind v4 `@theme`).
Components never hardcode hex colors; they use tokens below.

## Typography

| Token | Font | Used for |
| --- | --- | --- |
| `font-sans` | Inter Variable | Storefront body copy, UI labels |
| `font-display` | Fraunces Variable | Storefront headings, brand name |
| `font-admin` | Inter Variable (tabular figures) | Admin console copy, tables, forms |
| `font-admin-display` | Fraunces Variable | Admin page titles |
| `font-mono` | System mono | Order IDs, money, metadata |

Admin text scale: `text-admin-xs` (0.75rem), `text-admin-sm` (0.8125rem),
`text-admin-base` (0.9375rem), `text-admin-lg`, `text-admin-xl`, `text-admin-kpi` (1.75rem).

Wrap admin screens in `.admin-surface` to get the admin font stack, tabular numerals
and tighter tracking without repeating utility classes.

Fonts are bundled with `@fontsource-variable/*` imports in `src/main.tsx` — no external
font requests, so first paint is not blocked on a third-party connection.

## Color

Semantic tokens (flip automatically with `.dark` on `<html>`):

| Token | Utility | Purpose |
| --- | --- | --- |
| `--surface` | `bg-surface` | Page background |
| `--surface-alt` | `bg-surface-alt` | Section / table header background |
| `--surface-raised` | `bg-surface-raised` | Cards, dialogs, dropdowns |
| `--content-strong` | `text-content-strong` | Headings, primary text |
| `--content` | `text-content` | Body text |
| `--content-muted` | `text-content-muted` | Secondary text, captions |
| `--line` | `border-line` | Borders and dividers |
| `--accent` | `text-accent` / `bg-accent` | Primary actions, links, focus ring |
| `--highlight` | `bg-highlight` | Sale / secondary emphasis |
| `--success` / `--warning` / `--danger` | `text-success` etc. | Status text (always paired with a text label, never colour alone) |

`--content-muted` is tuned for small-text contrast (khadi-700 on light, khadi-400 on dark).

Palettes: `khadi-*` (warm sand neutrals), `indigo-dye-*` (primary brand),
`sindoor-*` (terracotta highlight), `charcoal-*` (dark surfaces), `ink` (warm near-black).

Prefer semantic tokens in new code. Palette utilities are for one-off brand moments.

## Shape & motion

- `rounded-card` (0.75rem) for cards, dialogs, inputs.
- `shadow-card` and `shadow-card-hover` for hover elevation.
- `animate-fade-up` / `animate-fade-in` for entrance motion.
- `--product-media-max-h` (`min(78vh, 40rem)`) caps the product detail image so a
  portrait photo never fills a wide viewport; the gallery keeps `object-contain`.
- Theme switches use a whole-page circular reveal (`withThemeReveal`) whose radius
  follows a logarithmic curve out of the toggle button.
- All transitions respect the user's reduced-motion setting via the base stylesheet.

## Components

- `src/components/ui/Button.tsx` — variants (`primary`, `secondary`, `ghost`, `danger`) and sizes via `cva`.
- `src/components/ui/Card.tsx` — `Card`, `Badge`.
- `src/components/ui/Input.tsx` — `Input`, `Textarea`, `FieldLabel`, `FieldError`.
- `src/components/Loader.tsx` — centred ring spinner with a live-region label;
  use `fullScreen` only for the app-level route fallback, inline by default.
- `src/components/ui/PageState.tsx` — `ProductGridSkeleton`, `EmptyState`, `ErrorState`
  for consistent loading / empty / error screens.
- `src/components/ui/ProductImage.tsx` + `src/components/ui/StatusPill.tsx` — shared
  product thumbnail (landscape letterboxed) and stock pill (text + dot).
- `src/context/WishlistContext.tsx` — one live wishlist subscription for the whole
  app; cards never fetch the user doc individually. `formatINR` lives in
  `src/utility/format.ts`.
- Recent views persist per user (uid or guest) in localStorage via
  `src/utility/recentViews.ts`: newest-first, de-duplicated, capped at 12, recorded
  on the product detail page, pruned with a toast when a product is deleted.
- Social sharing: `public/og-image.jpg` is the 1200×630 OG/Twitter image
  (WhatsApp/Facebook); `usePageMeta` rewrites OG/Twitter tags per route.
- `src/components/ui/Modal.tsx` — portal-rendered native `<dialog>` with `showModal()`,
  light dismiss and Escape handling. Always use this for dialogs; do not hand-roll overlays.

## Accessibility rules

- One `<h1>` per page (`usePageMeta` sets the document title alongside it).
- Interactive elements are real `button`/`a`/`input` elements; no clickable `div`s.
- Focus ring: 2px `--accent`, offset 2px, applied globally in `:focus-visible`.
- Tables scroll horizontally inside a labelled region; totals and KPIs use tabular numerals.