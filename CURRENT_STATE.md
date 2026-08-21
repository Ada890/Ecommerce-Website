# CURRENT STATE — NavBharat Khadi E-Commerce

> **Audit date:** 22 Aug 2026
> **Repo:** `sprint` (branch `main`, 67 commits, Mar 2025 – Sep 2025)
> **Status:** 🔴 **HIGH RISK — production store with live payment credentials exposed and no server-side authorization. Do not add features until P0 items are fixed.**

---

## 1. Project Overview

An e-commerce storefront (products, cart, wishlist, orders, admin dashboard) for a Khadi retail shop in Mudhol, Karnataka.

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript ~5.7, Vite 6.2, Tailwind CSS 4.0 |
| State | Redux Toolkit (cart) + legacy React Context (`MyState`/`myContext`) + new half-migrated `AuthContext` |
| Backend | Firebase — Auth, Firestore, Storage, Hosting, Cloud Functions v1 |
| Payments | Razorpay (live mode `rzp_live_...`) via callable function + webhook |
| CI/CD | None effective (GitHub Actions workflow fully commented out; last deploy artifact dated **16 Sep 2025**) |

**Last commit:** 16 Sep 2025 (~11 months stale). Last built/deployed bundle: 16 Sep 2025.

---

## 2. Critical Security Findings (P0 — fix immediately)

### 2.1 LIVE Razorpay secret shipped to the browser 🔴
`.env` contains:
```
VITE_RAZORPAY_KEY_ID=rzp_live_0ydG4yNGUUQAV8
VITE_RAZORPAY_KEY_SECRET=0keI5Rw2TEfIldNn8h51HQfE
```
Any variable prefixed `VITE_` is **embedded into the public JS bundle** by Vite. The live-mode key secret is downloadable by every visitor.
*(Mitigating: `.env` is gitignored and was never committed — verified via git history scan. But the deployed bundle leaks it regardless.)*

**Action:** Rotate the Razorpay key pair NOW (Dashboard → Regenerate). The secret must exist only in the Cloud Function config/secret manager.

### 2.2 Webhook secret hardcoded and committed 🔴
`functions/src/index.ts:9`
```ts
const RAZORPAY_WEBHOOK_SECRET = 'l8a9l0a@AD';
```
This is in git history (commit `9b15516`). Anyone with repo access can forge `payment.captured` webhooks and mark arbitrary orders as paid without paying.

**Action:** Move to `functions.config()` / Secret Manager, rotate the webhook secret in Razorpay dashboard, purge from history or treat as compromised.

### 2.3 Order creation trusts the client — no auth, no price validation 🔴
`functions/src/index.ts:45` — `createRazorpayOrder`:
- Never checks `context.auth` → callable anonymously.
- Uses client-supplied `data.amount * 100` with no server-side recalculation against product prices → **any item can be bought for ₹1**.

### 2.4 Admin protection is client-side only 🔴
`src/components/ProtectedRoute.tsx:6-11` reads role from `localStorage.getItem('user')`. Any user can open DevTools, set `{role:"admin"}`, and access `/dashboard`, `/add-product`, `/update-product`.
There are **no `firestore.rules` / `storage.rules` files in the repository**, so server-side enforcement of product/user/order writes cannot be verified and is likely open or misconfigured.

**Action:** Enforce roles via Firebase custom claims + deploy locked-down security rules to version control.

### 2.5 Payment result not verified 🔴
`src/pages/CheckoutPage.tsx:162` — the Razorpay `handler` ignores the checkout signature entirely; confirmation relies on client-side polling of the Firestore order doc. Combined with weak webhook auth (2.2), order state can be manipulated.

### 2.6 Credential reuse across environments 🟠
The same secret string exists for the test key (`functions/.runtimeconfig.json`) and the live key (`.env`) — indicates copy-paste credential hygiene problems.

---

## 3. Dependency Vulnerabilities

`npm audit --omit=dev`: **31 vulnerabilities — 4 critical, 14 high, 12 moderate, 1 low**
(includes axios SSRF/prototype-pollution chain, `websocket-driver` critical, `@grpc/grpc-js` high)

`npm audit` on `functions/`: additional **critical & high** advisories (lodash prototype pollution, node-forge ASN.1 conflict).

Stack is pinned to early-2025 majors and roughly one year behind current releases (e.g., firebase JS SDK 11.x, Vite 6, React 19.0).

---

## 4. Build & Code Health

### 4.1 The working tree does not compile ❌
`tsc -b && vite build` currently fails:

| Error | Location |
|---|---|
| TS2307: Cannot find module `@/context/AuthContext` | `useUser.ts:1`, `main.tsx:7` — alias `@/context/*` is not mapped in `tsconfig.app.json` (only `@/firebase/*`, `@/types/*` exist) |
| TS2724: no exported member `newUser` | `Signup.tsx:9` (should be `NewUser`) |
| TS6133: unused imports | `HeroIcon.tsx:2` |

There is an **unfinished AuthContext migration**: 2 untracked files (`AuthContext.tsx`, `HeroIcon.tsx`) + 10 modified files uncommitted since Sep 2025.

### 4.2 Lint errors: 19 errors / 4 warnings
Notable real bug risk: **conditional `useState` hooks** in `src/pages/ProductInfo.tsx:54-55` (violates Rules of Hooks → potential runtime crash), plus pervasive `any`.

### 4.3 Tests: none
0 test files, no test script, no coverage tooling anywhere (app or functions).

### 4.4 Dead weight & duplication
- `firebase-admin`, `firebase-functions`, `razorpay` declared in the **frontend** `package.json` (belong only in `functions/`).
- Two parallel context systems: legacy `MyState.tsx`/`myContext.ts` alongside new `AuthContext.tsx`; components mix both.
- Inconsistent path aliases (`@components/…` vs `@/…`), mixed import extensions.
- Junk file `temp.txt` at root; commented-out `.github/workflows/vercel-deploy.yml` containing a Vercel deploy-hook URL in git history.

---

## 5. Process / Management Gaps

| Area | State |
|---|---|
| Branching | Single `main`, direct commits, no PR/review flow |
| Releases | No tags, no changelog, version stuck at `0.0.0` |
| CI/CD | Dead workflow; deploys appear manual via `firebase deploy`; `.firebase/hosting.*.cache` has uncommitted drift |
| Runtime parity | `firebase.json` pins Node 20 runtime; `functions/package.json` engines declare Node 22 |
| Docs | Minimal README (store info only); no setup/architecture/security docs; no LICENSE |
| Secrets management | Plaintext secrets in `.env` + `runtimeconfig.json`; no documented rotation process |
| Error handling | Client polls Firestore up to 30s for payment status; console.log leftovers; silent catch blocks in Login |

---

## 6. Functional Gaps Noticed

- **Shipping address never saved** — Checkout validates name/address/pincode/mobile but never persists them to the order or passes them to the webhook/function. Orders have no delivery address.
- Cart sync relies on localStorage + ad-hoc Firestore user doc merge; identity read via `JSON.parse(localStorage.getItem('user'))` instead of Firebase Auth SDK state in places.

---

## 7. Prioritized Remediation Plan

### P0 — this week (security)
1. **Rotate** Razorpay live key pair + webhook secret (both are compromised).
2. Remove `VITE_RAZORPAY_KEY_SECRET` from `.env`; serve all Razorpay calls from Cloud Functions using secrets.
3. Add `context.auth` check + **server-side price recomputation** in `createRazorpayOrder`.
4. Deploy & commit Firestore/Storage **security rules**; enforce admin via custom claims; stop trusting localStorage roles.
5. Verify webhook signature against secret stored in env config (not source).

### P1 — next 2 weeks (stability)
6. Fix broken imports/casing so `npm run build` passes; finish or revert the AuthContext migration.
7. Fix rules-of-hooks violation in `ProductInfo.tsx`.
8. `npm audit fix` both workspaces; bump firebase SDK/Vite majors; remove backend libs from frontend deps.
9. Capture & store shipping info with each order.

### P2 — next month (process)
10. Re-enable CI: lint + typecheck + build + audit on PR; auto-deploy preview.
11. Add test scaffolding (at least for cart slice, pricing logic, webhook handler).
12. Align Node runtime (20 vs 22), tag a v1.0.0, document setup & secret management.

---

## 8. Quick Reference

```
App entry .......... src/main.tsx          Routes ............ src/App.tsx
Firebase init ...... src/firebase/FirebaseConfig.tsx
Payments fn ........ functions/src/index.ts (createRazorpayOrder, razorpayWebhook)
Checkout flow ...... src/pages/CheckoutPage.tsx
Admin guard ........ src/components/ProtectedRoute.tsx  ⚠ client-side only
Secrets locations .. .env (leaks to bundle), functions/.runtimeconfig.json,
                     hardcoded webhook secret in functions/src/index.ts:9
Missing ............ firestore.rules, storage.rules, tests, working CI
```

*Generated by codebase audit on 2026-08-22. All findings verified against the working tree and git history.*
