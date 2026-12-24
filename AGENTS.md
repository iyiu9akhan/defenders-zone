# Defenders Zone — agent guide

## Project
Online socks store. Customers browse products, add items to their cart, and place orders at checkout (saved to MongoDB via the separate backend API).

- In scope: home page, product details page, cart (`/cart`), checkout (`/checkout`), order success (`/order-success`), general WhatsApp chat/restock inquiry.
- Out of scope until asked: login, register, payment, admin panel, order tracking, Next.js API routes.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, statically exported and deployed to Cloudflare Workers static assets (`wrangler.jsonc` serves `out/`).

- Check `package.json`, `next.config.ts` and `wrangler.jsonc` before changing anything.
- `next.config.ts` sets `output: "export"` and `trailingSlash: true`, matching `wrangler.jsonc` (`assets.directory: "out"`). Server components fetch from the backend at build time and client components refresh after mount. `images.unoptimized` is `true`. Cloudflare runtime env vars do not reach the bundle: `NEXT_PUBLIC_*` values are inlined at build time, so a rebuild is required to change the API URL.
- `worker/index.ts` is a small Cloudflare Worker that proxies `/api/orders` and `/api/telemetry/checkout-error` to the API. `wrangler.jsonc` sets `main` plus `assets.run_worker_first: ["/api/*"]`, so only API paths hit the Worker and everything else is served from `out/`.
- Do not add a dependency when React or an installed package can do the job.

## API & Environment
- Backend lives in the separate `defenders-zone-server` project (Express + MongoDB Atlas).
- Client fetches products and submits orders using `lib/api.ts` and `NEXT_PUBLIC_API_URL` (trailing slashes stripped; fallback `https://defenders-zone-server.vercel.app`). Local dev uses `.env.development` with `http://localhost:5000`; production builds use `.env.production` with the live API URL. Do not create a `.env.local` — it overrides `.env.production` during builds. `lib/api.ts` throws if a production build resolves to `localhost` or `127.0.0.1`. See `.env.example`.
- Checkout and telemetry prefer the same-origin `/api/*` proxy in production (avoids the CORS preflight that in-app WebViews drop) and call the API directly in local dev. `NEXT_PUBLIC_API_PROXY=off` forces direct calls. The Worker's upstream is `SERVER_URL` in `wrangler.jsonc`; keep it in sync with `NEXT_PUBLIC_API_URL`.
- Checkout error telemetry is sent to `POST /telemetry/checkout-error` on the API (privacy-safe allowlisted fields only, fire-and-forget). It is on by default; set `NEXT_PUBLIC_CHECKOUT_TELEMETRY=off` to disable it or `NEXT_PUBLIC_CHECKOUT_TELEMETRY_URL` to point elsewhere.
- API contract:
  - `GET /products` → `Product[]`
  - `GET /products/slug/:slug` → `Product` or `404`
  - `POST /orders` → `{ customer, items: [{ productId, color, size, quantity }] }` with canonical customer fields `name, phone, houseNo, roadNo, division, district, upazila, note` (never send prices, delivery area or delivery charge; the server detects the delivery area from the address and recalculates everything). Returns `201 { ok: true, order }` or `4xx/5xx { ok: false, message, field? }` (`field` identifies a location field on 400).
  - `POST /telemetry/checkout-error` → `{ stage, status?, errorName?, errorMessage?, isFbWebView?, isIgWebView?, userAgentSnippet?, pathname?, deliveryArea? }`; returns `202` and never stores customer data.

## Structure
```
app/                     layout.tsx, page.tsx, error.tsx, globals.css,
                         products/[slug]/page.tsx, cart/page.tsx,
                         checkout/page.tsx, order-success/page.tsx
components/header/       navbar, brand logo, mobile menu, cart link, WhatsApp chat button
components/carousel/     hero carousel
components/category/     category list
components/product/      card, grid, gallery, stock info, info tabs/accordion, related
components/cart/         CartProvider (useCart), CartView
components/checkout/     CheckoutForm, FormField, LocationCombobox, OrderRecoveryCard, OrderSuccessView
components/footer/       footer
components/ui/           shadcn components, Price, SafeImage, ToastProvider
config/site.ts           brand name, WhatsApp number, deliveryCharges, nav and footer links
data/                    categories.ts, banners.ts, bd-locations.ts (generated BBS dataset),
                         server-location-aliases.ts (BBS → server name map)
lib/                     api.ts, delivery.ts, whatsapp.ts, format.ts, in-app-browser.ts, telemetry.ts
types/                   shared types
worker/index.ts          same-origin /api proxy (Cloudflare Worker)
public/products/         product images
```

## Where to change things
| Change | File |
|---|---|
| Brand color | `app/globals.css` → `--brand` |
| WhatsApp number, links | `config/site.ts` |
| Delivery charges / area detection | `config/site.ts` (`deliveryCharges`), `lib/delivery.ts`, `data/bd-locations.ts`, and server `src/config/delivery.ts` |
| Server location name aliases | `data/server-location-aliases.ts` |
| Checkout telemetry | `lib/telemetry.ts`, `.env.example` |
| Same-origin API proxy | `worker/index.ts`, `wrangler.jsonc` (`SERVER_URL`) |
| Products, prices, colors, sizes | Server `src/data/products.ts` (then run `npm run seed` there) or MongoDB Atlas |
| Categories | `data/categories.ts` |
| Carousel images | `data/banners.ts` |
| WhatsApp message text | `lib/whatsapp.ts` |

## Design rules
- Brand red is defined once:
```css
:root { --brand: #C8102E; --ink: #17171A; --primary: var(--brand); }
@theme inline {
  --color-brand: var(--brand);
  --color-brand-dark: color-mix(in oklab, var(--brand) 80%, black);
  --color-brand-soft: color-mix(in oklab, var(--brand) 8%, white);
  --color-ink: var(--ink);
}
```
- Never hardcode the brand color in a component. Use `bg-brand`, `text-brand`, `border-brand`.
- White background, light grey image panels, dark text. Red is only for main buttons, selected states and badges.
- Light theme only. Keep the existing font from `layout.tsx`.
- Mobile first. Must work at 360px with no horizontal scroll. Tap targets at least 44px.
- No made-up ratings, review counts or stock warnings.

## Code rules
- One component per file, PascalCase names, typed props.
- Server components by default. Add `"use client"` only where there is state or browser APIs.
- Content comes from `data/`, `config/`, and the backend API, not from inside JSX.
- Product code format: `DZ-<ABBR>-<NUMBER>`, abbreviated sock name, shown in the two-part `CODE` chip.
- Price display: always use the shared `<Price />` component; the whole price (`৳` sign + English digits) is rendered in one Bangla-capable font with the `bengali` subset loaded, color `var(--brand)`, and the `৳` sign is scaled slightly (em-based) so its height matches the digits; never write `"BDT"`.
- Do not show a `"Pack of 3"` badge.

## Navigation & URL state
- Section links must work from any page (including product pages): use `/#products` and `/#how-to-order`, while `#contact` can stay `#contact` because the footer is on every page.
- Footer category links open `/?category=<slug>#products` (e.g., `/?category=Short#products`). The home page filter reads `category` from the URL via `useSearchParams` wrapped in `<Suspense>` (with the full product grid as fallback).
- Route changes always load at the top (`ScrollToTop` component in the root layout; skip when the URL has a hash or only query params change); clicking the logo on the home page scrolls smoothly to the top (header and footer logo).
- Top bar right side: "Need support?" + WhatsApp icon + number (opens WhatsApp support), and "Follow us" + Facebook icon linking to `https://www.facebook.com/profile.php?id=61572081826873`.

## Ordering & Cart
- Color and size are selected by the customer and sent with the order.
- There is no manual delivery area selection. The checkout uses cascading searchable dropdowns (Division → District → Upazila / Thana) backed by `data/bd-locations.ts`; changing a parent clears the child selections (district/upazila) and their errors, and the child comboboxes remount so no stale search text survives. `lib/delivery.ts` then detects `inside-dhaka` (৳70, DNCC + DSCC) or `outside-dhaka` (৳120, every other district plus Savar, Dhamrai, Keraniganj, Nawabganj, Dohar and Ashulia). The summary updates live with a clear "Home Delivery – Inside/Outside Dhaka" label. Incomplete or unresolvable locations show no charge and block submission. The order payload sends `division`, `district` and `upazila`; `data/server-location-aliases.ts` translates BBS/DMP spellings to the names `defenders-zone-server` validates (for example `Bhairab` → `Vairab`), so every dropdown option is accepted by the server.
- Cart is saved in `localStorage` under `dz-cart` (loaded in `useEffect` with `isReady` guard).
- Checkout submits `POST /orders` with an `AbortController` timeout and at most one automatic retry, and only while no server `orderId` has been confirmed. If the network/WebView still fails, a recovery card offers "Retry order", an "Open in Chrome / Safari" hand-off when available, and a one-tap WhatsApp fallback pre-filled with items, totals and delivery details; the cart is kept. 400 responses put the server message (and `field`, when present) under the matching form field.
- Checkout submits `POST /orders`, saves the returned order to `sessionStorage` under `dz-last-order`, clears the cart, and redirects to `/order-success`. Failed submissions also send a privacy-safe, non-blocking telemetry report to `/telemetry/checkout-error`.
- `/order-success` checks `performance.getEntriesByType("navigation")[0]?.type === "reload"` (if reload, removes `dz-last-order` and redirects to `/`), otherwise reads `dz-last-order` from `sessionStorage` and redirects to `/` if missing/invalid. Clicking "Continue shopping" also removes `dz-last-order`.
- WhatsApp number: `8801837030296` (local: 01837030296). Link format: `https://wa.me/<number>?text=<encodeURIComponent(message)>` (used for general chat, support, and out-of-stock restock inquiries).

## Before saying a task is done
1. Run `npm run lint`, `npm run typecheck`, and `npm run build`.
2. Check at 360px, 390px, 768px and 1280px.
3. Test with local backend running: home and product pages load from DB, add to cart from card and product page, "Order now" opens `/checkout`, the cascading dropdowns filter correctly, the home delivery charge updates automatically to ৳70 for Mirpur (DNCC/DSCC) and ৳120 for Savar, Keraniganj and other districts (and is not shown for an incomplete location), submitting an order saves in MongoDB and shows Order ID on `/order-success`, refreshing `/order-success` redirects to `/`, and out-of-stock color shows "Ask about restock" WhatsApp link.
4. Update this file if structure or rules changed.
