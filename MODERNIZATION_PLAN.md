# Modernization Plan — NavBharat Khadi

> Companion docs: [CURRENT_STATE.md](./CURRENT_STATE.md) · [PRIORITY_LIST.md](./PRIORITY_LIST.md) · [SECURITY.md](./SECURITY.md)
> Legend: ✅ done · 🚧 in progress · ⬜ pending (needs owner action / next session)

---

## Phase 0 — Toolchain Foundation ✅

- [x] Vite 6 → **Vite 8** (rolldown-powered), `@vitejs/plugin-react` 6
- [x] TypeScript 5.7 → **5.9** (TS7 native compiler blocked on typescript-eslint support — revisit when peer range allows)
- [x] ESLint 9 → **ESLint 10** flat config rewrite: type-checked rules (`recommendedTypeChecked`), `projectService`, react-hooks v7, consistent-type-imports
- [x] **OxLint** added as fast first-pass linter (`lint:ox` + `lint:es` chained in `npm run lint`)
- [x] Prettier 3 + `prettier-plugin-tailwindcss` (class sorting); `.prettierrc.json`, `.prettierignore`
- [x] Scripts: `typecheck`, `lint`, `format`, `format:check`; engines pinned `node >=22.12`
- [x] Removed backend packages from frontend deps (`firebase-admin`, `firebase-functions`, `razorpay`) — **npm audit: 31 vulns → 0**
- [x] Fixed all build blockers: `@/*` path alias, `NewUser` export casing, unused imports — build green
- [x] Lint debt cleared: **0 errors** both linters (66 style warnings remain as `warn`)

## Phase 1 — Security Hardening ✅ (code) · ⬜ rotation (owner)

- [x] `createRazorpayOrder`: requires auth (`context.auth`), recomputes amount from Firestore prices, quantity bounds, caps cart size
- [x] Identity taken from verified token, never client payload
- [x] Webhook secret moved to `functions.config()`; timing-safe signature compare; fails closed if unset
- [x] Shipping info now accepted and persisted on the order document
- [x] Live secret scrubbed from `.env` (public key id only); `.env.example` added
- [x] Deleted stale `functions/.runtimeconfig.json`
- [x] `firestore.rules` + `storage.rules` written & wired into `firebase.json` (default-deny, role writes blocked, order docs read-only for owner)
- [x] Hosting security headers: HSTS, nosniff, frame-options, referrer-policy, permissions-policy; immutable asset caching
- [ ] 🔴 **OWNER: rotate Razorpay live key pair + webhook secret, set via CLI, deploy functions** (see SECURITY.md)
- [ ] OWNER: `firebase deploy --only firestore:rules,storage`
- [ ] Recommended: migrate admin check to custom claims (helper documented)

## Phase 2 — Design System ✅

- [x] Decision: **Tailwind v4 CSS-first tokens + cva primitives** over runtime UI libs (shadcn/MUI) for zero-dependency performance; existing @headlessui kept where used
- [x] Brand identity: khadi sand ramp + indigo-dye primary + sindoor terracotta accent, OKLCH color space
- [x] Semantic surface tokens (`bg-surface`, `text-content`, `border-line`, `accent`…) auto-flip dark mode via CSS variables — no JS ternaries needed in new code
- [x] Class-based dark mode (`@custom-variant`) synced from MyState to `<html class="dark">`
- [x] Self-hosted variable fonts: Fraunces (display serif) + Inter (body) — no Google Fonts request
- [x] Primitives: `Button` (cva variants, loading state), `Input/Textarea/FieldLabel/FieldError`, `Card/Badge/Skeleton`, `cn()` util
- [x] Signature details: handwoven texture backdrop, terracotta section underlines, focus-visible rings everywhere

## Phase 3 — React Best Practices ✅

- [x] **Rules-of-hooks crash fixed** (`ProductInfo.tsx` conditional useState after early return)
- [x] Deep-link fix: `/productInfo/:id` resolves product from context instead of router-state-only
- [x] Typed localStorage session reader (`getStoredUser`) replaces 6× untyped `JSON.parse` sites
- [x] Removed dead dual-thunk `setCart` → plain reducer action; typed catch clauses (`unknown` narrowing)
- [x] Error handling: no silent catches, toast messages preserved; `no-console` enforced at warn
- [x] Route-level `React.lazy` code splitting + Suspense fallback
- [x] A11y semantics: skip-link, landmarks, labelled controls, aria-live counters, aria-pressed toggles
- [ ] Next: TanStack Query for server state, form library (react-hook-form+zod), error boundary per route

## Phase 4 — UI/UX Renovation ✅ (core surfaces)

- [x] Navbar: brand gradient, grouped links, pill CTA, accessible mobile drawer, cart badge
- [x] Footer: editorial 12-col layout, trust narrative replacing non-functional newsletter, quick-links cleaned (dead /careers,/faq removed)
- [x] Hero: real headline composition ("Woven by hand. Worn with pride."), eyebrow, CTAs, mobile carousel w/ indicators
- [x] ProductCard: hover lift + image zoom, unavailable overlay badges, wishlist aria states, tag badges
- [x] ProductList: skeleton loading grid, error retry state, section headers w/ accent rule, "View all" affordance
- [x] Cart: sticky summary aside, qty steppers w/ disable-at-1, semantic dl totals, empty-state redesign
- [x] Checkout: sectioned card, autocomplete attrs, inline field errors, payment trust note
- [x] Login/Signup: glass cards over brand imagery, password visibility toggle, proper labels
- [x] Verified visually in browser: light/dark/mobile screenshots reviewed
- [ ] Next: Orders/Wishlist/About/Terms reskin pass, admin dashboard polish

## Phase 5 — SEO / A11y / Performance ✅

- [x] index.html: title, meta description/keywords, canonical, OG + Twitter cards, theme-color, JSON-LD `ClothingStore` schema, `<noscript>` fallback
- [x] `robots.txt` (admin paths disallowed) + `sitemap.xml`
- [x] `usePageMeta` hook wired across 10 pages
- [x] Hero image compressed **4.3MB → 248KB WebP (−94%)**; login bg optimized 530→133KB; favicon + og-image in public/
- [x] Bundle: 874KB monolith → **292KB initial** + async firebase chunk + 1–13KB per-route chunks
- [x] Razorpay SDK removed from critical path (loaded on checkout demand)
- [x] a11y: skip-to-content, focus-visible rings, semantic headings/lists, labelled icon buttons
- [ ] Next: eslint-plugin-jsx-a11y audit pass, Lighthouse CI budgets, prerender for full crawler coverage

## Phase 6 — Testing ✅ (smoke suite)

- [x] Playwright 1.x installed, chromium browser, config with preview-server webServer + trace-on-retry
- [x] Smoke suite: home hero renders, login/signup forms, guest redirect guard, 404, robots.txt — **6/6 passing**
- [x] CI artifact upload of traces/screenshots on failure
- [ ] Next: authenticated flows (mock Razorpay test mode), visual regression snapshots, Vitest unit tests (cart slice math, pricing recompute)

## Phase 7 — CI/CD & Release ✅ (CI) · ⬜ deploy (owner)

- [x] GitHub Actions: lint → typecheck → build → E2E → audit, parallel functions job (Node 20 build check)
- [x] Dead commented Vercel workflow superseded (delete after first Firebase deploy verified)
- [ ] OWNER: first `firebase deploy --only hosting:functions:firestore:rules,storage` after key rotation
- [ ] Next: Dependabot config, release tagging/changelog habit

---

## Verification Matrix (current state)

| Gate | Result |
|---|---|
| `npm run typecheck` | ✅ clean |
| `npm run lint` (oxlint + eslint) | ✅ 0 errors |
| `npm run build` | ✅ passes, split chunks |
| `npx playwright test` | ✅ 6/6 passed |
| `npm audit --omit=dev` | ✅ 0 vulnerabilities |
| Functions `tsc` | ✅ compiles |

*Last updated: 2026-08-22 (autonomous modernization session)*
