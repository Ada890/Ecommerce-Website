# Remediation Priority List — NavBharat Khadi

> Companion to [CURRENT_STATE.md](./CURRENT_STATE.md) · Audit date: 22 Aug 2026
> Check items off as completed. **Do not ship new features until P0 is done.**

---

## 🔴 P0 — CRITICAL SECURITY (this week)

### 1. Rotate compromised Razorpay credentials
- [ ] Regenerate **live** key pair: Razorpay Dashboard → Settings → API Keys → Regenerate
- [ ] Regenerate **webhook secret**: Razorpay Dashboard → Settings → Webhooks → edit/rotate secret
- [ ] Treat every existing key/secret as public (they were exposed in bundle + git history)

### 2. Move all Razorpay secrets out of client & source
- [ ] Remove `VITE_RAZORPAY_KEY_SECRET` from `.env` (never prefix secrets with `VITE_`)
- [ ] Store via Firebase CLI (v1 functions use `functions.config()`):
  ```bash
  firebase functions:config:set \
    razorpay.key_id="rzp_live_NEW_KEY" \
    razorpay.key_secret="NEW_SECRET" \
    razorpay.webhook_secret="NEW_WEBHOOK_SECRET"
  ```
  Then redeploy:
  ```bash
  firebase deploy --only functions
  ```
- [ ] Replace hardcoded secret in `functions/src/index.ts:9`:
  ```ts
  const RAZORPAY_WEBHOOK_SECRET = functions.config().razorpay.webhook_secret;
  ```
- [ ] Delete stale test-mode credential file `functions/.runtimeconfig.json`

### 3. Lock down order creation (`createRazorpayOrder`)
- [ ] Reject unauthenticated calls:
  ```ts
  if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Login required');
  }
  ```
- [ ] Recompute amount server-side from Firestore product prices + quantities — ignore client-sent `amount`
- [ ] Validate size/type variants against the product document

### 4. Enforce server-side authorization
- [ ] Create & commit `firestore.rules` and `storage.rules` to the repo
- [ ] Rules requirements:
  - `products`: public read, admin-only write
  - `orders`: read only where `request.auth.uid == resource.data.userId`, no client writes (webhook/function only)
  - `users/{uid}`: readable/writable only by owner; `role` field NOT writable by clients
- [ ] Deploy rules: `firebase deploy --only firestore:rules,storage`
- [ ] Switch admin check from localStorage role to **Firebase custom claims**:
  ```bash
  # set claim via Admin SDK (one-off script or Cloud Function)
  admin.auth().setCustomUserClaims(uid, { role: 'admin' });
  ```

### 5. Verify payment results properly
- [ ] Verify Razorpay checkout signature in webhook/handler flow (`razorpay_signature` HMAC check)
- [ ] Keep webhook as source of truth; remove reliance on client-side polling alone

---

## 🟠 P1 — STABILITY & CORRECTNESS (next 2 weeks)

### 6. Fix broken build
- [ ] Map missing alias in `tsconfig.app.json`: `"@/*": ["src/*"]` (fixes `@/context/AuthContext` TS2307)
- [ ] Fix export casing in `Signup.tsx:9` (`newUser` → `NewUser`)
- [ ] Remove unused imports in `HeroIcon.tsx:2`
- [ ] Finish or revert half-migrated AuthContext refactor (2 untracked files, 10 modified files uncommitted)
- [ ] Gate CI on `npm run build` passing

### 7. Fix lint errors / runtime bug risks
- [ ] Fix conditional `useState` hooks in `src/pages/ProductInfo.tsx:54-55` (Rules of Hooks crash risk)
- [ ] Eliminate `any` types (19 errors), fix exhaustive-deps warnings
- [ ] Remove leftover `console.log` statements

### 8. Dependency hygiene
```bash
npm audit fix          # root workspace
npm audit --prefix functions   # review breaking changes before --force
```
- [ ] Bump outdated majors: firebase JS SDK 11→12, Vite 6→7, review React 19.x patches
- [ ] Remove backend-only libs from frontend `package.json`: `firebase-admin`, `firebase-functions`, `razorpay`

### 9. Functional gaps
- [ ] Persist shipping info (name/address/pincode/mobile) with each order via the callable function
- [ ] Replace `JSON.parse(localStorage.getItem('user'))` identity reads with Firebase Auth SDK state

---

## 🟡 P2 — PROCESS & TOOLING (next month)

### 10. CI/CD pipeline
- [ ] Re-enable GitHub Actions: lint + typecheck + build + audit on every PR
- [ ] Add auto-deploy on merge to main (replace dead commented workflow in `.github/workflows/vercel-deploy.yml`)
- [ ] Purge Vercel deploy-hook URL from workflow file/history

### 11. Testing
- [ ] Add Vitest scaffolding + first tests: cart slice pricing, server-side price recompute logic, webhook signature verification
- [ ] Add test scripts to both root and `functions/package.json`

### 12. Repo management
- [ ] Align Node version: `firebase.json` says runtime `nodejs20`, `functions/package.json` engines say 22 → pick one
- [ ] Tag release `v1.0.0`; bump version from `0.0.0`; add changelog
- [ ] Delete junk `temp.txt`; commit or discard `.firebase/hosting.*.cache` drift
- [ ] Expand README (setup, env vars, deploy steps); add SECURITY.md; add LICENSE
- [ ] Adopt branch protection + PR reviews on `main`

---

## Verification Checklist (after P0)

| Test | Expected |
|---|---|
| View deployed JS bundle | No Razorpay secret present |
| Call `createRazorpayOrder` unauthenticated | Rejected with `unauthenticated` |
| Send forged webhook without valid secret | HTTP 400 |
| Set `localStorage.user.role = "admin"` then open `/dashboard` | Denied by Firestore rules |
| Modify cart total client-side | Server charges real price |
