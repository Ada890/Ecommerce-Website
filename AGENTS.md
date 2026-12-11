# AGENTS.md — NavBharat Khadi

Project instructions for coding agents. Read `DESIGN.md` before any UI work —
it is the single source of truth for tokens and component patterns.

## Commands

```bash
npm run verify     # oxlint (type-aware) + tsgo typecheck + knip — must pass before commit
npm run build      # production build (also regenerates dist/sitemap.xml)
npx playwright test # e2e suite (serves dist via vite preview on :4173)
npm --prefix functions run lint   # functions typecheck (predeploy runs this)
```

## Architecture rules

- All shared types live in `src/types/type.ts`. No duplicate local copies.
- Design tokens live in `src/index.css` (`@theme` + semantic surface tokens).
  Prefer semantic utilities (`bg-surface`, `text-content-strong`, `border-line`,
  `text-danger`, …) over palette classes or hex values.
- Dialogs: always the portal `<dialog>` in `src/components/ui/Modal.tsx`.
- Modal/toast feedback bottom-right; loading states via `src/components/Loader.tsx`.
- Money formatting: `formatINR` from `src/utility/format.ts`.
- Dates: order timestamps are normalized by `src/utility/normalizeOrder.ts`.
- Modals, view transitions and the theme reveal must respect
  `prefers-reduced-motion` (global CSS handles most of this).
- Razorpay secrets are server-side only (Cloud Functions). Never add a
  `VITE_`-prefixed secret.

## Deploying (Firebase project: navbharat-khadi)

Targeted deploy (the `createOrder` v2 function is deployed but **not** in this
codebase — never blind-deploy all functions or it may be deleted):

```bash
npm run build
npx firebase deploy --only hosting,functions:createCustomPayment,functions:razorpayWebhook,functions:createRazorpayOrder,firestore:rules,storage --project navbharat-khadi --non-interactive
```

Notes:

- Functions runtime is Node 22 (`firebase.json`); Node 20 was decommissioned.
- Storage rules target is `storage` (not `storage:rules`).
- `firebase.json` hosting headers already cache hashed assets immutably.

## Backlog / plans

### Observability (planned, not yet implemented)

Analytics is initialized in `src/firebase/FirebaseConfig.tsx` but emits no
events. Plan:

1. Lazy-load Analytics (dynamic `import()` on idle) — it currently ships in
   the initial firebase chunk.
2. Add a typed `src/utility/analytics.ts` helper and emit:
   `view_item` (product detail), `add_to_cart`, `begin_checkout`,
   `purchase` (order id only, no PII), `search`, `filter_apply`,
   `wishlist_toggle`, `custom_payment_created` (admin console).
   Never send emails, phone numbers, addresses, or payment identifiers.
3. Functions: structured logs for Razorpay failures including Razorpay
   `statusCode` and error `code`/`description` (no secrets, no full payloads)
   plus the internal `customPaymentId` as a correlation id.
4. Decide on error tracking (Sentry vs Firebase Crashlytics for web) before
   adding any new vendor script.

### Config migration (deferred — before March 2027)

`functions.config()` / Cloud Runtime Config is deprecated and shuts down in
March 2027. Migrate Razorpay `key_id`/`key_secret`/`webhook_secret` to
`defineSecret`/params, then upgrade `firebase-admin` (14.x) and
`firebase-functions` (7.x); this also clears the remaining moderate audit
vulnerabilities in the `@google-cloud/storage` transitive chain
(`npm --prefix functions audit`).

### Image optimization (planned)

1. Client: compress/resize uploads in `useStorageUpload` (canvas → WebP,
   max ~1600px long edge) so originals stop being 1.3–3.8 MB PNGs.
2. Firebase Storage: set `cacheControl: 'public, max-age=31536000, immutable'`
   on upload (filenames are timestamped) and backfill existing objects with a
   one-off Admin SDK script. Today Storage serves `max-age=0`.
3. Later, if traffic grows: responsive `srcset` variants and/or the Storage
   resize extension (requires Blaze).

### Initial-load size (planned)

- Dynamic-import Analytics and Storage so the storefront doesn’t pay for
  admin-only code. Route-level code splitting already exists.

### Scaling prep

`MyState` loads the whole catalogue; admin loads all users/orders. Before
the catalogue grows: Firestore composite indexes + server-side
pagination/search, and single-document fetch on the product detail page.

### Product share previews (deferred)

WhatsApp/Facebook don’t run JavaScript, so product deep-links currently show
the homepage OG tags. Proper fix is build-time prerendering of per-product
HTML meta (the sitemap plugin already enumerates products at build time) or
SSR. Homepage sharing (`public/og-image.jpg`, 1200×630) already works.

### Accessibility verification status

Verified in Chromium (keyboard, contrast check, 320px reflow, reduced-motion
emulation) on public routes. Still pending: real screen-reader passes
(NVDA/JAWS/VoiceOver/TalkBack) and admin/checkout form flows with assistive
tech. See DESIGN.md for the tokens/components behind the fixes.