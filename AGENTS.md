# Defenders Zone — agent guide

## Project
Online socks store. Customers browse and order directly on WhatsApp.

- In scope: home page, product details page, WhatsApp order.
- Out of scope until asked: cart, login, register, payment, database, admin panel, API routes.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui.

- Check `package.json`, `next.config.ts` and `wrangler.jsonc` before changing anything.
- If `output: "export"` is set, keep the site static: use `generateStaticParams`, no server actions, no server-only features, images `unoptimized`.
- Do not add a dependency when React or an installed package can do the job.

## Structure
```
app/                     layout.tsx, page.tsx, globals.css, products/[slug]/page.tsx
components/header/       navbar, brand logo, mobile menu, WhatsApp chat button
components/carousel/     hero carousel
components/category/     category list
components/product/      card, grid, gallery, stock info, info tabs/accordion, related
components/footer/       footer
components/ui/           shadcn components
config/site.ts           brand name, WhatsApp number, nav and footer links
data/                    products.ts, categories.ts, banners.ts, size-guide.ts
lib/                     whatsapp.ts, format.ts
types/                   shared types
public/demo/             placeholder images
```

## Where to change things
| Change | File |
|---|---|
| Brand color | `app/globals.css` → `--brand` |
| WhatsApp number, links | `config/site.ts` |
| Products, prices, colors, sizes | `data/products.ts` |
| Size guide table | `data/size-guide.ts` |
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
- Sock swatch colors are product data and live in `data/products.ts`.
- White background, light grey image panels, dark text. Red is only for main buttons, selected states and badges.
- Light theme only. Keep the existing font from `layout.tsx`.
- Mobile first. Must work at 360px with no horizontal scroll. Tap targets at least 44px.
- No made-up ratings, review counts or stock warnings.

## Code rules
- One component per file, PascalCase names, typed props.
- Server components by default. Add `"use client"` only where there is state or browser APIs.
- Content comes from `data/` and `config/`, not from inside JSX.
- Product code format: `DZ-<ABBR>-<NUMBER>`, abbreviated sock name, shown in the two-part `CODE` chip.
- Price display: always use the shared `<Price />` component; the whole price (`৳` sign + English digits) is rendered in one Bangla-capable font with the `bengali` subset loaded, color `var(--brand)`, and the `৳` sign is scaled slightly (em-based) so its height matches the digits; never write `"BDT"`.
- Do not show a `"Pack of 3"` badge.

## Navigation & URL state
- Section links must work from any page (including product pages): use `/#products` and `/#how-to-order`, while `#contact` can stay `#contact` because the footer is on every page.
- Footer category links open `/?category=<slug>#products` (e.g., `/?category=ankle#products`). The home page filter reads `category` from the URL via `useSearchParams` wrapped in `<Suspense>` (with the full product grid as fallback) so static export builds cleanly.
- Route changes always load at the top (`ScrollToTop` component in the root layout; skip when the URL has a hash or only query params change); clicking the logo on the home page scrolls smoothly to the top (header and footer logo).
- Top bar right side: "Need support?" + WhatsApp icon + number (opens WhatsApp support), and "Follow us" + Facebook icon linking to `https://www.facebook.com/profile.php?id=61572081826873`.

## Ordering
- No cart. Buying happens on WhatsApp. Color and size are display-only stock info.
- WhatsApp number: `8801837030296` (local: 01837030296). Link format: `https://wa.me/<number>?text=<encodeURIComponent(message)>`.

## Before saying a task is done
1. Run lint, type check and `npm run build`.
2. Check at 360px, 390px, 768px and 1280px.
3. Test: header WhatsApp chat button, product gallery, stock info display, and "Order on WhatsApp" / "Ask about restock" links.
4. Update this file if structure or rules changed.
