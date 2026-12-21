# Defenders Zone — agent guide

## Project
Online socks store. Customers browse products, add items to their cart, and place orders at checkout (saved to MongoDB via the separate backend API).

- In scope: home page, product details page, cart (`/cart`), checkout (`/checkout`), order success (`/order-success`), general WhatsApp chat/restock inquiry.
- Out of scope until asked: login, register, payment, admin panel, order tracking, Next.js API routes.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, deployed on Cloudflare Workers via OpenNext.

- Check `package.json`, `next.config.ts` and `wrangler.jsonc` before changing anything.
- `next.config.ts` does NOT set `output: "export"`; server components fetch from the backend at request time (`cache: "no-store"`), and `images.unoptimized` is `true`.
- Do not add a dependency when React or an installed package can do the job.

## API & Environment
- Backend lives in the separate `defenders-zone-server` project (Express + MongoDB Atlas).
- Client fetches products and submits orders using `lib/api.ts` and `NEXT_PUBLIC_API_URL` (fallback `https://defenders-zone-server.vercel.app`; local dev uses `.env.local` with `http://localhost:5000`).
- API contract:
  - `GET /products` → `Product[]`
  - `GET /products/slug/:slug` → `Product` or `404`
  - `POST /orders` → `{ customer, items: [{ productId, color, size, quantity }] }` (never send prices, delivery area or delivery charge; the server detects the delivery area from the address and recalculates everything). Returns `201 { ok: true, order }` or `4xx/5xx { ok: false, message }`.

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
components/checkout/     CheckoutForm, FormField, LocationCombobox, OrderSuccessView
components/footer/       footer
components/ui/           shadcn components, Price, SafeImage, ToastProvider
config/site.ts           brand name, WhatsApp number, deliveryCharges, nav and footer links
data/                    categories.ts, banners.ts, bd-locations.ts (generated BBS dataset)
lib/                     api.ts, delivery.ts, whatsapp.ts, format.ts
types/                   shared types
public/products/         product images
```

## Where to change things
| Change | File |
|---|---|
| Brand color | `app/globals.css` → `--brand` |
| WhatsApp number, links | `config/site.ts` |
| Delivery charges / area detection | `config/site.ts` (`deliveryCharges`), `lib/delivery.ts`, `data/bd-locations.ts`, and server `src/config/delivery.ts` |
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
- There is no manual delivery area selection. The checkout uses cascading searchable dropdowns (Division → District → Upazila / Thana) backed by `data/bd-locations.ts`; `lib/delivery.ts` then detects `inside-dhaka` (৳70, DNCC + DSCC) or `outside-dhaka` (৳120, every other district plus Savar, Dhamrai, Keraniganj, Nawabganj, Dohar and Ashulia). The summary updates live with a clear "Home Delivery – Inside/Outside Dhaka" label. Incomplete or unresolvable locations show no charge and block submission. The order payload keeps `division`, `city` (district) and `area` (upazila / thana) with canonical dropdown values only.
- Cart is saved in `localStorage` under `dz-cart` (loaded in `useEffect` with `isReady` guard).
- Checkout submits `POST /orders`, saves the returned order to `sessionStorage` under `dz-last-order`, clears the cart, and redirects to `/order-success`.
- `/order-success` checks `performance.getEntriesByType("navigation")[0]?.type === "reload"` (if reload, removes `dz-last-order` and redirects to `/`), otherwise reads `dz-last-order` from `sessionStorage` and redirects to `/` if missing/invalid. Clicking "Continue shopping" also removes `dz-last-order`.
- WhatsApp number: `8801837030296` (local: 01837030296). Link format: `https://wa.me/<number>?text=<encodeURIComponent(message)>` (used for general chat, support, and out-of-stock restock inquiries).

## Before saying a task is done
1. Run `npm run lint`, `npm run typecheck`, and `npm run build`.
2. Check at 360px, 390px, 768px and 1280px.
3. Test with local backend running: home and product pages load from DB, add to cart from card and product page, "Order now" opens `/checkout`, the cascading dropdowns filter correctly, the home delivery charge updates automatically to ৳70 for Mirpur (DNCC/DSCC) and ৳120 for Savar, Keraniganj and other districts (and is not shown for an incomplete location), submitting an order saves in MongoDB and shows Order ID on `/order-success`, refreshing `/order-success` redirects to `/`, and out-of-stock color shows "Ask about restock" WhatsApp link.
4. Update this file if structure or rules changed.
