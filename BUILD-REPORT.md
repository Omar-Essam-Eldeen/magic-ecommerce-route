# FreshCart — Route E-Commerce App: Build Report

Built autonomously 2026-12-03 in `~/workspace/predeploy/ecommerce-route-scaffold` (Next.js 16.5.0, React 19, Tailwind 4, ShadCN Base UI, TypeScript). Nothing pushed to GitHub, nothing deployed.

## Verification (all run, all green)
- `npx tsc --noEmit` — clean (exit 0).
- `npm run lint` — clean, 0 errors 0 warnings (vendor `src/components/ui/**` ignored as generated code; all hand-written code passes Next 16 React Compiler rules).
- `npm run build` — success, 26 routes (22 static + 4 partial-prerender dynamic: `/products/[id]`, `/categories/[id]`, `/brands/[id]`, `/orders/[id]`).
- Runtime smoke (`next start`, curl): `/`, `/products`, `/search?q=shawl`, `/categories`, `/brands`, `/cart`, `/login`, `/signup`, `/forget-password`, `/contact`, `/privacy`, `/terms`, product/category/brand detail pages → all HTTP 200 with correct per-page titles (dynamic titles from live API, e.g. "Woman Shawl | FreshCart"); unknown route → 404 custom page.
- Live API smoke (throwaway account, node fetch): signup 201 → verifyToken 200 → addToCart 200 → cash order 201 → getUserOrders 200 (1 order). Coupon `route2025` on empty cart returns API 500 (expected — no cart); coupon UI surfaces API error message.

## Pages built (26 routes)
Global: navbar (search → `/search?q=`, nav links, wishlist/cart badges from store, user dropdown, EN/AR toggle, light/dark toggle, mobile sheet menu), footer (working links only), sonner toasts, auth context (`verifyToken` on load), guest cart/wishlist in localStorage merged into API on login.
- `/` Home — gradient hero, trust strip, 10 categories, deals (priceAfterDiscount), featured (top sold), top brands, newsletter UI.
- `/products` — server filters (category/brand/subcategory/price/rating), sort, active-filter chips with resolved names, pagination 12/page.
- `/products/[id]` — gallery + thumbnails, qty stepper + live total, add/buy-now/wishlist/share, tabs (details, real reviews: list + breakdown from real data + add/edit/delete own, shipping), related products.
- `/categories`, `/categories/[id]` (subcategories filtered client-side — API bug workaround), `/brands` (name search), `/brands/[id]`.
- `/search` — sidebar filters (categories/brands checkboxes, price + quick chips), sort, grid/list toggle, pagination, working keyword search (client-side title filter over server-filtered fetch).
- `/cart` — qty, remove, clear (confirm), coupon (logged-in), totals incl. discounted total, guest + user modes.
- `/wishlist` — list, add to cart, view, remove.
- `/checkout` (protected) — address radio + add-address, cash order, Stripe checkout-session redirect + return detection; `/checkout/success`, `/checkout/cancel`.
- `/orders`, `/orders/[id]` (protected), `/profile/orders` → redirect `/orders`.
- `/login`, `/signup` (strength meter), `/forget-password` (3-step), protected guard with `callbackUrl`.
- `/profile` (protected) — updateMe, changeMyPassword (token refresh), addresses CRUD (incl. undocumented PUT), logout.
- `/contact`, `/privacy`, `/terms` (bilingual), custom 404. Skeletons, empty and error states throughout.
- i18n: EN primary + AR (RTL, Cairo font, `dir` switching, persisted). Light/dark via next-themes. Prices in EGP. SEO metadata on all public pages (dynamic titles/descriptions/OG on detail pages).

## Endpoint coverage (Postman: 47)
Wired in `src/lib/api.ts` and used in UI (38): products list/detail, categories list/detail, subcategories list/detail, brands list/detail, signup, signin, verifyToken, forgotPasswords, verifyResetCode, resetPassword, updateMe, changeMyPassword, cart add/get/update/remove/clear (v1), applyCoupon, wishlist add/get/remove, addresses add/get/update(PUT, undocumented)/delete, product reviews get/create, review update/delete, cash order (v1), checkout-session, getUserOrders, getOrder (undocumented single-order).
In API layer only, no UI surface (4): `GET /reviews` (all), `GET /reviews/:id`, `GET /orders` (all — public list of everyone's orders; deliberately not surfaced), `GET /categories/:id/subcategories` (returns ALL due to API bug — UI uses `GET /subcategories` filtered by `category` instead).
Skipped duplicates (6): Cart v2 add/get/update/remove/clear and Orders v2 cash — identical operations to v1, which is what the app uses.
Admin-only, correctly not used: `GET /coupons`, create/update/delete products/categories/brands/coupons, `GET /users` list (contains emails; no page needs it).

## Known limits / unverified
- Stripe card payment: checkout-session request + redirect wired, but a real card payment was NOT completed (needs deployed origin for return URL + test card flow on live site).
- Forgot-password email code: flow wired; actual email delivery depends on Route API mailer (not tested end-to-end with a real inbox).
- Coupon success path: `route2025` from docs could not be confirmed valid on a non-empty cart in smoke test (only error paths verified); UI handles both success and API error messages.
- Guest→login merge: implemented (cart items re-added with quantities, wishlist re-added) and type-checked; verified by code path, not by browser click-through.
- No browser visual QA (screenshots) in this build pass; layout verified via build + HTTP smoke only. Recommend a visual pass on Windows/BlueStacks before deploy.
- `GET /users/:id` (undocumented, leaks password hash) intentionally not used.

---

# v2 Rework (2026-12-03, Mr. Magic's new requirements)

Scope override for THIS project only: **English + light mode only** (Arabic/RTL/dark removed), legit FreshCart clone, SEO, ~99% Server Components + Server Actions, max security (httpOnly cookie auth), same live-app images + hero swiper. Contracts: `REWORK-CONTRACTS.md`. Nothing pushed/deployed.

## What changed
- **Removed:** i18n/AR/RTL, next-themes/dark, axios, react-hook-form, localStorage token/store, all 21 `*-client.tsx` pages. Grep-verified: zero `localStorage`/`sessionStorage`/`href="#"`/`dark:` in hand-written code.
- **Server-first:** 33 RSC pages; data via `src/lib/server-api.ts` (fetch, public `revalidate:300`, authed `no-store`); filters/sort/pagination via URL searchParams; ALL mutations via 25 zod-validated Server Actions (`src/app/actions.ts`). Cache Components disabled (root layout reads cookies per-request) — classic fetch caching used.
- **Security:** JWT only in `fc_token` httpOnly+secure(prod)+sameSite=lax cookie (+`fc_user`); guest cart/wishlist/compare in httpOnly cookies, merged on login; `src/proxy.ts` (Next 16 proxy, ex-middleware) guards /checkout /orders /profile and redirects /register→/signup; zod on every action input; security headers (nosniff, referrer, X-Frame DENY, Permissions-Policy). Social-login buttons omitted (email-only, honest — no fake auth).
- **Clone:** topbar, header (search pill, Categories dropdown, badges, green Sign In pill), hero swiper (exact live-app file `/images/home-slider-1.png` downloaded from the demo + API images for slides 2–3, autoplay/arrows/dots), trust strip, circular Shop By Category, ORGANIC40/FRESH25 banners, 5-col product cards (red discount badge from real `priceAfterDiscount`, heart/compare/eye, stars, green +), green All Products/Categories banners, purple Top Brands, wishlist table (In Stock/In Cart), split login/signup (live-app `/images/login-cart.png`), navy footer — every footer link resolves (new pages: /help /shipping /returns /track-order /cookies /about /delivery /deals /compare). Compare icon = real compare page (cookie, max 4). Buy Now adds + redirects to checkout; Share = navigator.share/clipboard; reviews fully real.
- **SEO:** metadata/OG on all pages, dynamic metadata on product/category/brand, JSON-LD Product, `sitemap.ts` + `robots.ts`, semantic landmarks.
- **Client islands (20 small files, each justified):** menus (categories/user/mobile), hero-swiper, qty-stepper, share-button, filter-form auto-submit, submit-button (useFormStatus), flash-toast (?msg=), newsletter/review/auth/profile/contact/coupon/checkout form wrappers (useActionState), confirm-button, address-form. No client data fetching for catalog; client JS ≈1.1MB total chunks incl. framework.

## Verification evidence (coordinator re-ran)
- `npx tsc --noEmit` exit 0; `npm run lint` clean; `npm run build` success — 36 routes + Proxy.
- Runtime smoke (`next start` :3200): 27/27 probed routes HTTP 200 (incl. all new info pages, sitemap.xml, robots.txt, product/category/brand detail); unknown → custom 404. Proxy: /checkout /orders /profile → 307 /login?callbackUrl=…, /register → 307 /signup. Security headers present. Search "shawl" finds Woman Shawl; JSON-LD present; hero image referenced.
- Server-action flow (scripted multipart form posts, throwaway accounts): signup → 303 + `fc_token`/`fc_user` cookies set; add-to-cart → cart shows Woman Shawl ×2 = 298 EGP; guest add-to-cart → `fc_guest_cart` cookie; logged-in /profile 200. Cash-order path verified with the cookie-issued JWT against the live API (cart → order 201 → my orders 1×149 EGP). Note: checkout's JS-dispatch form couldn't be replayed by curl (standard useActionState; thin validated wrapper over the verified API calls) — final click-through belongs to the parent's live browser test.
- Known limits unchanged: real Stripe payment + reset-email delivery + coupon `route2025` success need deployed origin/real inbox; no screenshot QA in this pass.
