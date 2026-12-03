# Rework contracts (v2) — all workers MUST follow exactly

Project: ~/workspace/predeploy/ecommerce-route-scaffold — Next.js 16.5, React 19, TS, Tailwind 4, ShadCN (Base UI). READ scaffold AGENTS.md + node_modules/next/dist/docs guides for: server-actions, proxy, cookies, fetch/caching, generate-metadata, sitemap/robots. Next 16: middleware renamed to `proxy.ts` (src/proxy.ts, export `proxy` + `config.matcher`). `cookies()`/`headers()`/`params`/`searchParams` are Promises — await them. Cache Components enabled in next.config: pages using cookies/headers/searchParams must be wrapped appropriately (Suspense / connection()) — follow docs; do NOT break the build. If cacheComponents causes friction, you may remove `cacheComponents`+`partialPrefetching` from next.config and use classic fetch caching (`next: { revalidate }`) — simpler and allowed.

## Hard rules (Mr. Magic 2026-12-03)
- English + LIGHT MODE ONLY. No i18n, no RTL, no dark classes, no next-themes. Delete src/lib/i18n.tsx, src/lib/store.tsx, src/components/providers.tsx, src/lib/api.ts (axios/localStorage version), all *-client.tsx files (rewrite pages as RSC).
- Token ONLY in httpOnly cookie. NO localStorage anywhere (grep must be clean). NO axios client calls.
- ~99% Server Components. Mutations = Server Actions with zod validation server-side. Client islands only where listed.
- Clone FreshCart screenshots (green #16a34a-ish primary, topbar, header, green banners, purple brands banner, navy footer). All buttons work. No 404 links.
- SEO metadata every page; sitemap.ts + robots.ts; JSON-LD on product page.

## Cookies (set only in Server Actions / Route Handlers)
- `fc_token` — JWT, httpOnly, secure (in prod), sameSite=lax, path=/, maxAge 90d.
- `fc_user` — JSON {id,name,email,role} (NOT httpOnly needed? keep httpOnly too; server reads it), same flags. Set at login/signup from API user + decoded JWT id.
- `fc_guest_cart` — JSON array [{productId,count}], httpOnly, maxAge 30d.
- `fc_guest_wishlist` — JSON array [productId], httpOnly, maxAge 30d.
- `fc_compare` — JSON array [productId] max 4, httpOnly, maxAge 30d.

## Files & ownership
### Worker A — foundation (create/rewrite these ONLY):
- `src/lib/types.ts` (keep, extend if needed: Product, Category, SubCategory, Brand, Cart, CartItem, Order, Review, Address, User, Paginated<T>)
- `src/lib/server-api.ts` — server-only fetch wrappers (import "server-only" NOT available? just never import from client). Base from env NEXT_PUBLIC_API_BASE ?? "https://ecommerce.routemisr.com/api/v1". Functions:
  getProducts(params: {page?,limit?,sort?,category?,brand?,subcategory?,priceGte?,priceLte?,ratingGte?,keyword?}): Promise<Paginated<Product>> — builds query incl category[in]; keyword: fetch then server-side title filter (API keyword unreliable: if keyword given, fetch limit=100 filtered by other params then filter title includes, paginate in memory).
  getProduct(id), getCategories(), getCategory(id), getSubCategories(), getSubCategoriesByCategory(categoryId) (fetch all, filter by .category), getBrands(), getBrand(id),
  getProductReviews(productId), getReview(id)?, 
  authed(token): getCart, addToCart, updateCartCount, removeCartItem, clearCart, applyCoupon, getWishlist, addWishlist, removeWishlist, getAddresses, getAddress, addAddress, updateAddress, deleteAddress, createReview, updateReview, deleteReview, createCashOrder(cartId,address), createCheckoutSession(cartId,address,origin), getUserOrders(userId), getOrder(id), updateMe, changeMyPassword,
  auth: signup, signin, verifyToken(token), forgotPasswords, verifyResetCode, resetPassword.
  All return parsed JSON, throw Error with API message on !ok. Public GETs use next:{revalidate:300}; authed use cache:"no-store".
- `src/lib/session.ts` — getSession(): reads fc_token+fc_user cookies → {token,user} | null. getGuestCart(), getGuestWishlist(), getCompareIds() cookie readers (parse safely).
- `src/lib/schemas.ts` — zod schemas: loginSchema, signupSchema, forgotSchema, resetCodeSchema, resetPasswordSchema, addressSchema, reviewSchema, checkoutSchema, profileSchema, changePasswordSchema, couponSchema, qtySchema.
- `src/app/actions.ts` ("use server") — ALL server actions:
  loginAction(prev,formData), signupAction, logoutAction, forgotAction, verifyCodeAction, resetPasswordAction,
  addToCartAction(formData: productId, count?), updateCartAction(productId,count), removeCartItemAction(productId), clearCartAction, applyCouponAction(prev,formData),
  toggleWishlistAction(productId), removeWishlistAction(productId),
  addAddressAction(prev,formData), updateAddressAction(prev,formData), deleteAddressAction(id),
  createReviewAction(prev,formData), updateReviewAction(prev,formData), deleteReviewAction(id),
  checkoutCashAction(prev,formData) → redirect /orders or success, checkoutCardAction(prev,formData) → redirect Stripe URL,
  updateProfileAction(prev,formData), changePasswordAction(prev,formData),
  toggleCompareAction(productId), clearCompareAction, contactAction(prev,formData) (validates + returns success state; no API — store nothing, just success message), newsletterAction(prev,formData) (same pattern).
  Guest handling inside cart/wishlist actions: if no token, mutate guest cookies; on login/signup merge guest cart+wishlist into API then clear guest cookies. After mutations: revalidatePath for affected routes. Return {error?:string, success?:string} states for useActionState forms where needed; simple actions return void.
- `src/proxy.ts` — protect /checkout,/orders,/profile (+subpaths): no fc_token → redirect /login?callbackUrl=<path>. Also redirect /register → /signup. matcher config.
- `src/app/layout.tsx` — light only, lang="en", font: Inter (next/font/google) or system; metadataBase + default metadata; renders <TopBar/><SiteHeader/> (from Worker B components) + <main>{children}</main> + <SiteFooter/> + <Toaster/>. Header needs session+counts: layout is async RSC reading session + cart/wishlist counts server-side (API if logged in, guest cookies if not) and passes props to header. Wrap dynamic header in Suspense if cacheComponents requires.
- `src/app/sitemap.ts`, `src/app/robots.ts` (base URL from env NEXT_PUBLIC_SITE_URL ?? "https://magic-ecommerce-route.vercel.app").
- `next.config.ts` — images remotePatterns: ecommerce.routemisr.com + storage.googleapis.com; security headers (X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, X-Frame-Options DENY, Permissions-Policy minimal); keep turbopack css rule.
- Delete: src/lib/i18n.tsx, src/lib/store.tsx, src/components/providers.tsx, src/lib/api.ts, src/components/navbar.tsx, src/components/footer.tsx, src/components/shared.tsx (Worker B recreates chrome), ALL src/app/**/*-client.tsx, src/app/home-client.tsx. Remove next-themes + axios from package.json deps (edit package.json; do NOT run npm uninstall if offline — just remove lines; keep react-hook-form? Forms now server actions + useActionState; react-hook-form/@hookform/resolvers can stay unused OR remove — remove to keep bundle clean, but check no imports remain).
- `src/app/globals.css` — light theme only (remove .dark block if present), FreshCart green primary tokens.
- `.env.example` — NEXT_PUBLIC_API_BASE, NEXT_PUBLIC_SITE_URL.
- `src/lib/format.ts` — keep/extend: formatEGP(n), discountPercent(price, priceAfterDiscount), rating helpers. Pure functions, server-safe.

### Worker B — chrome + catalog (create ONLY these; import from A's modules):
- `src/components/site-header.tsx` (Server Component; props: user, cartCount, wishlistCount, categories for dropdown) — topbar + header per screenshots. Categories dropdown: use <details> or small client island `src/components/categories-menu.tsx` ("use client", Base UI dropdown) — ONLY client part. Search = <form action="/search" method="get">. Cart/wishlist badges from props. Sign In pill / user menu (user menu = client island `src/components/user-menu.tsx` with logout form action). Mobile menu island `src/components/mobile-menu.tsx` if needed.
- `src/components/site-footer.tsx` (Server) — navy footer, all links real: /products /categories /brands /products?category=…(correct ids fetched server-side? footer is server — pass categories via props from layout OR hardcode category links to /categories), /profile /orders /wishlist /cart /login /signup /contact /help /shipping /returns /track-order /privacy /terms /cookies. Social icons (lucide) href="#" → use real https://facebook.com etc or aria-label links to "#" is DEAD — link to https://www.facebook.com/ etc. Payment badges as text chips (Visa/Mastercard/PayPal).
- `src/components/product-card.tsx` (Server) — per screenshot: discount badge (computed), wishlist heart (form → toggleWishlistAction), compare toggle (form → toggleCompareAction), eye → /products/[id], category, title, stars (lucide Star fill), rating (count), price green + strikethrough original, green + button (form → addToCartAction). Props: product, inWishlist, inCompare.
- `src/components/hero-swiper.tsx` ("use client" island, embla carousel already installed via ui/carousel) — 3 slides, autoplay, arrows+dots, images: /images/home-slider-1.png (slide 1, exact live-app file) + API category/product cover images for slides 2-3, demo copy: "Fresh Products Delivered to your Door / Get 20% off your first order", "Premium Quality Guaranteed / Fresh from farm to your table", "Fast & Free Delivery / Same day delivery available". CTAs → /products, /deals, /delivery.
- `src/components/qty-stepper.tsx` ("use client" island) — for product page + cart (forms posting to actions; keep tiny).
- `src/components/share-button.tsx` ("use client") — navigator.share/copy.
- `src/components/stars.tsx` (Server, pure render).
- `src/components/pagination-links.tsx` (Server) — Link-based pagination preserving searchParams.
- `src/components/filter-form.tsx` ("use client" island ONLY for auto-submit on change; otherwise plain GET form) — for /search + /products filters. Prefer plain <form method="get"> with submit button (server-only) + tiny client auto-submit wrapper.
- Pages (all async RSC, searchParams awaited, metadata exported):
  `src/app/page.tsx` Home: hero swiper, trust strip, Shop By Category (circular images from API), 2 promo banners (ORGANIC40/FRESH25 → /products? deals), Featured Products (limit 40 like demo? use 20 + View all; demo shows 40 — fetch limit=40), newsletter form (newsletterAction), app promo section (buttons → /about? make them real links to /contact? Use buttons linking to https://www.apple.com/app-store/ and https://play.google.com — external real).
  `src/app/products/page.tsx` — green "All Products" banner + breadcrumb, filters via searchParams (category/brand/subcategory/price/sort/page), grid 5-col, pagination. Also handle ?category= banner name.
  `src/app/products/[id]/page.tsx` — gallery (server-rendered main image + thumbnails as links ?img=), qty island, Add to Cart form, Buy Now form (action adds then redirects /checkout — implement buyNowAction in B? NO — use addToCartAction with hidden redirect field; Worker A: addToCartAction must honor formData "redirect" if present → redirect()), wishlist toggle, share island, tabs (details/reviews/shipping — use ?tab= links server-side OR ui/tabs client island `product-tabs.tsx`; prefer searchParams tabs to stay server), reviews list + breakdown computed, review form (createReviewAction, rating select), edit/delete own reviews (compare review.user._id with session user id), related products, JSON-LD Product script, generateMetadata.
  `src/app/categories/page.tsx` + `[id]/page.tsx` (subcategories filtered, green banner).
  `src/app/brands/page.tsx` (purple banner, logo cards, name search via ?q=) + `[id]/page.tsx`.
  `src/app/search/page.tsx` — sidebar GET form (categories/brands checkboxes, price min/max + chips as links), sort select, grid/list via ?view=, pagination, keyword via server-api keyword handling.
  `src/app/compare/page.tsx` — compare table from fc_compare cookie (price, discount, rating, brand, category, stock) + clear + per-item remove (actions).
  `src/app/deals/page.tsx` — products with priceAfterDiscount, sorted by discount desc (fetch 100, filter+sort server-side).
  `src/app/not-found.tsx` — server, links to real pages.

### Worker C — commerce + account + info (create ONLY these):
- `src/app/cart/page.tsx` (RSC: API cart if logged in else guest cookie cart resolved via getProduct per item) — qty forms (updateCartAction / guest handled inside action), remove, clear (confirm via <details> or client island `confirm-button.tsx` — small), coupon form (applyCouponAction, logged-in only; guests see "Login to apply coupon"), totals incl discount, Login-to-Checkout vs Checkout CTA.
- `src/app/wishlist/page.tsx` — table per screenshot (Product/Price/Status In Stock|In Cart/Actions Add to Cart|View Cart + remove).
- `src/app/checkout/page.tsx` (protected by proxy; RSC loads addresses + cart) — address radio + add-address form, payment method radio (cash/card), forms → checkoutCashAction/checkoutCardAction. `success/page.tsx`, `cancel/page.tsx`.
- `src/app/orders/page.tsx` + `[id]/page.tsx` + `src/app/profile/orders/page.tsx` (redirect to /orders).
- `src/app/login/page.tsx` — split layout per screenshot (left /images/login-cart.png + benefits; right form → loginAction via useActionState client island `auth-form.tsx`? Forms with useActionState need client: create `src/components/action-form.tsx` generic client wrapper? Simpler: each auth page has a small client form component in same folder: `login-form.tsx`, `signup-form.tsx`, `forget-form.tsx` ("use client", useActionState). Google/Facebook buttons: NO fake auth — render as disabled-with-tooltip? Dead buttons forbidden: make them links to /signup? Best: omit social buttons entirely OR implement as <a href="/login?social=google"> showing "Social login not available — use email" notice. Choose: omit social buttons, keep email form only (honest). Note in report.
- `src/app/signup/page.tsx` — split layout, strength meter (client island in signup-form), terms checkbox → /terms /privacy links.
- `src/app/forget-password/page.tsx` — 3-step via searchParams ?step= + forms (forgot/verify/reset actions), email carried via hidden field.
- `src/app/profile/page.tsx` — updateMe form, change password form, addresses CRUD (add/edit via ?edit=id, delete forms), logout button.
- `src/app/contact/page.tsx` — info cards + contactAction form.
- Info pages (RSC, real content, metadata): `help`, `shipping`, `returns`, `track-order` (form: order id → redirect /orders/[id] if logged in else login; implement as GET form to /track-order?orderId= showing status via getOrder when logged in), `cookies`, `about`, `delivery`, `privacy`, `terms` (rewrite existing privacy/terms as server pages, English only).
- `src/app/register/page.tsx` — redirect("/signup") (proxy also handles; belt & braces).

## Shared conventions
- Prices EGP via formatEGP. Discount % = round((1 - priceAfterDiscount/price)*100) when priceAfterDiscount present.
- Every page: export const metadata or generateMetadata. Semantic: header/nav/main/footer/section/article, h1 once.
- Forms: <form action={serverAction}>; pending states via small client SubmitButton island (`src/components/submit-button.tsx`, useFormStatus) — Worker A creates it.
- Toasts: server actions can't toast directly; use searchParams ?msg= + `src/components/flash-toast.tsx` client island reading it (Worker A creates, layout renders). Keep simple: actions redirect with ?msg=added etc. where UX needs feedback; cart badge updates via revalidate.
- NEVER import server-api/session/schemas-server-only code into client components. Client islands receive plain props.
- TypeScript strict; no `any` leaks (use types.ts). No console.log of tokens.
- After your part: run `npx tsc --noEmit` scoped? Full tsc will fail until all parts land — still run it and fix YOUR files' errors; report remaining cross-file errors to coordinator. Do NOT run build (coordinator does). Do NOT edit other workers' files; if contract mismatch, report it.
