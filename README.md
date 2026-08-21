<p align="center">
  <img src="public/favicon.png" alt="NavBharat Khadi Logo" width="50" style="vertical-align: middle; border-radius: 50%;" />
  <span style="vertical-align: middle; font-size: 1.5em; font-weight: bold; margin-left: 10px;">NavBharat Khadi</span>
</p>

&emsp; Welcome to the **NavBharat Khadi** ecommerce store repository.
Built with React 19, TypeScript, Vite 8 and Tailwind CSS 4.

## Docs

- [`MODERNIZATION_PLAN.md`](./MODERNIZATION_PLAN.md) — phased modernization roadmap with progress
- [`SECURITY.md`](./SECURITY.md) — security audit findings & required credential rotation
- [`CURRENT_STATE.md`](./CURRENT_STATE.md) — pre-modernization audit snapshot
- [`PRIORITY_LIST.md`](./PRIORITY_LIST.md) — remediation checklist

## Development

```bash
npm ci
cp .env.example .env   # fill in Firebase web config
npm run dev
```

## Quality gates

```bash
npm run lint        # oxlint + eslint (type-checked)
npm run typecheck   # tsc -b
npm run build       # production build
npx playwright test # E2E smoke suite (serves dist automatically)
```

## Store Information

- **Support Email:** [navbharatkhadibhandar@gmail.com](mailto:navbharatkhadibhandar@gmail.com)
- **Support Phone:** +91 90601 50042
- **Address:** Lakkam building, Mudhol, Karnataka 587313

## Payment configuration (server-side only)

Razorpay secrets live exclusively in Cloud Functions config — **never** in `VITE_` env vars:

```bash
firebase functions:config:set \
  razorpay.key_id="..." razorpay.key_secret="..." razorpay.webhook_secret="..."
```
