# SECURITY.md

## Status: Remediated in code — credential rotation REQUIRED by owner

### What was found (audit 2026-08)

| # | Severity | Issue | Code status |
|---|---|---|---|
| 1 | CRITICAL | Razorpay **live** key secret shipped to browser via `VITE_` env var | ✅ Secret removed from `.env`; only the public key id remains |
| 2 | CRITICAL | Webhook secret hardcoded & committed (`functions/src/index.ts`) | ✅ Reads `functions.config().razorpay.webhook_secret`; fails closed if unset; timing-safe compare added |
| 3 | CRITICAL | Order creation callable had no auth check and trusted client amount | ✅ Requires `context.auth`; amount recomputed from Firestore product prices server-side; qty bounds enforced |
| 4 | HIGH | Admin routes guarded only client-side via localStorage role | ✅ `firestore.rules` committed — role writes blocked, orders read-only for owner, admin-only product writes. Custom-claims path included |
| 5 | MEDIUM | Shipping info collected but never persisted | ✅ Callable accepts + stores shipping on order doc |
| 6 | LOW | Test-mode secret plaintext in `functions/.runtimeconfig.json` | ✅ File deleted |

### ⚠️ REQUIRED manual actions (cannot be done from code)

1. **Rotate the Razorpay LIVE key pair** — Dashboard → Settings → API Keys → Regenerate.
   The old secret was embedded in a public JS bundle; treat it as compromised forever.
2. **Rotate the webhook secret** in Razorpay Dashboard → Webhooks, then:
   ```bash
   firebase functions:config:set \
     razorpay.key_id="NEW_KEY_ID" \
     razorpay.key_secret="NEW_SECRET" \
     razorpay.webhook_secret="NEW_WEBHOOK_SECRET"
   firebase deploy --only functions
   ```
3. Deploy security rules:
   ```bash
   firebase deploy --only firestore:rules,storage
   ```
4. Grant your admin account custom claims (recommended next step):
   ```js
   admin.auth().setCustomUserClaims(uid, { role: 'admin' })
   ```

### Ongoing practices

- Never prefix secrets with `VITE_` — everything under that prefix is bundled into public JS.
- `.env` is gitignored; keep it that way. `.env.example` documents required vars.
- CI runs `npm audit` on every push; review Dependabot alerts weekly.
