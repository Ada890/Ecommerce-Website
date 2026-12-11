<p align="center">
  <img src="public/favicon.png" alt="NavBharat Khadi logo" width="72" />
</p>

<h1 align="center">NavBharat Khadi Bhandar</h1>

<p align="center">
  Authentic handwoven khadi clothing and fabrics from Mudhol, Karnataka — woven by hand, worn with pride since 1999.
</p>

<p align="center">
  <a href="https://navbharat-khadi.web.app"><strong>Live storefront</strong></a>
  ·
  <a href="./DESIGN.md">Design system</a>
  ·
  <a href="./AGENTS.md">Agent/contributor guide</a>
</p>

---

## Overview

A full e-commerce application for a family-run khadi business: a public storefront with catalogue browsing, cart, wishlist and Razorpay checkout, plus an admin console for products, orders, users and counter-sale payments.

**Live:** https://navbharat-khadi.web.app

## Features

### Storefront

- Product catalogue with category/fabric/price filters, text search, sorting and 20/50/100 pagination
- Product detail pages with image gallery, size/type selection, stock status and related metadata (tags, fabric, price)
- Cart and wishlist (wishlist is synchronized per signed-in user)
- **Recent views** rail on Home — per-user, persisted in `localStorage`, newest-first, capped at 12, with manual remove/clear and automatic pruning (with a toast) when an admin deletes a product
- Secure checkout via Razorpay; orders are created and priced server-side by Cloud Functions
- Whole-page animated theme switch (light/dark) with a logarithmic circular reveal, respecting `prefers-reduced-motion`

### Admin console

- Dashboard with paginated Products / Users / Orders tabs, order search and status filtering
- Add / Update product flows with multi-image uploads, tags, categories and size/type options (catalogue-derived category fallback)
- **Collect Payment** (`/custom-payment`): create a Razorpay payment link or an on-device checkout for walk-in customers at any amount, with copy/WhatsApp sharing and a live recent-payments list settled by webhook

### Platform quality

- SEO/AEO: per-page canonical/Open Graph/Twitter meta, Product/Breadcrumb/ItemList JSON-LD, build-time `sitemap.xml`, `robots.txt`, `llms.txt`, and a 1200×630 social share image (`public/og-image.jpg`)
- Accessibility: skip link, landmark/heading structure, visible focus, route-change focus management, contrast-checked tokens, reduced-motion and forced-colors support, labelled controls and live-region announcements
- Performance: route-level code splitting, manual vendor chunks, lazy product images with intrinsic-size analysis, skeleton loading states

## Tech stack

| Layer           | Technology                                                            |
| --------------- | --------------------------------------------------------------------- |
| Frontend        | React 19, TypeScript, Vite 8, Tailwind CSS 4                          |
| Routing / state | React Router, Redux Toolkit, React Context                            |
| Backend         | Firebase Auth, Firestore, Storage, Cloud Functions (Node 22), Hosting |
| Payments        | Razorpay (checkout + payment links + webhook)                         |
| Quality         | oxlint (type-aware), tsgo typecheck, knip, Playwright e2e             |

## Quick start

**Prerequisites:** Node.js 22, npm, and a Firebase project (web config in `.env`).

```bash
npm ci
cp .env.example .env   # fill in VITE_FIREBASE_* values and your Razorpay *key id* (public)
npm run dev            # http://localhost:5173
```

Required client env vars (see `.env.example`): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`, `VITE_RAZORPAY_KEY_ID`.  
Only the Razorpay **key id** (public) belongs in `.env`. Secrets live server-side only — never commit `.env`.

Cloud Functions locally:

```bash
cd functions
npm ci
npm run serve          # builds + starts the functions emulator
```

Server payment configuration (legacy runtime config, values from Razorpay dashboard):

```bash
firebase functions:config:set \
  razorpay.key_id="..." razorpay.key_secret="..." razorpay.webhook_secret="..."
```

## Scripts

| Command                                               | Description                                                          |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                                         | Vite dev server                                                      |
| `npm run build`                                       | Type-check + production build to `dist/` (regenerates `sitemap.xml`) |
| `npm run preview`                                     | Serve the production build locally                                   |
| `npm run verify`                                      | Lint + typecheck + knip (run before committing)                      |
| `npm run lint` / `npm run typecheck` / `npm run knip` | Individual quality gates                                             |
| `npx playwright test`                                 | E2E suite (serves `dist/` automatically on port 4173)                |
| `npm --prefix functions run lint`                     | Cloud Functions type-check                                           |
| `npm run format`                                      | Prettier (whole repo — use sparingly)                                |

## Project structure

```
src/
  components/   Navbar, Layout, Hero, product cards, RecentViews
  components/ui/  Button, Card/Badge, Input, Modal (portal <dialog>), Pagination,
                  PageState (skeletons/empty/error), ProductImage, StatusPill, Loader
  context/      Theme/products (MyState), Auth, Wishlist (single subscription)
  hooks/        usePagination, useRecentViews, useImageSize, usePageMeta, …
  pages/        Home, AllProducts, ProductInfo, Category, Cart, Checkout, Orders,
                Wishlist, Login/Signup, About, admin/* (Dashboard, Add/Update
                Product, CustomPayment)
  types/        type.ts — single source of truth for shared types
  utility/      seo, recentViews, format, imageSize, viewTransition, normalizeOrder, …
functions/      Cloud Functions: createRazorpayOrder, createCustomPayment, razorpayWebhook
e2e/            Playwright smoke + catalogue/recent-views tests
public/         favicon, og-image.jpg, robots.txt, llms.txt
```

## Deployment

Targeted Firebase deploy (see `AGENTS.md` for the rationale — notably, never
blind-deploy all functions because a `createOrder` v2 function exists in the
project but not in this codebase):

```bash
npm run build
npx firebase deploy --only hosting,functions:createCustomPayment,functions:razorpayWebhook,functions:createRazorpayOrder,firestore:rules,storage --project navbharat-khadi --non-interactive
```

## Documentation

- [`AGENTS.md`](./AGENTS.md) — agent/contributor rules, deploy notes, planned work (observability, config migration, image optimization, prerendering)
- [`DESIGN.md`](./DESIGN.md) — design tokens, typography, shape/motion and component rules
- [`SECURITY.md`](./SECURITY.md) — security findings and credential-rotation notes
- [`MODERNIZATION_PLAN.md`](./MODERNIZATION_PLAN.md) — phased modernization roadmap
- [`CURRENT_STATE.md`](./CURRENT_STATE.md) — pre-modernization audit snapshot
- [`PRIORITY_LIST.md`](./PRIORITY_LIST.md) — remediation checklist

## Store information

- **Support email:** navbharatkhadibhandar@gmail.com
- **Phone:** +91 90601 50042
- **Address:** Lakkam building, Mudhol, Karnataka 587313
