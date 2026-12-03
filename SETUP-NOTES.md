# E-Commerce Route — scaffold setup notes (verified 2026-12-02)

Scaffold created + verified by Jinx so the build can start instantly once Mr. Magic picks the build mode. Nothing pushed anywhere; local only at `~/workspace/predeploy/ecommerce-route-scaffold`.

## Exact versions installed (npm latest on 2026-12-02)
- next 16.5.0, react 19.3.1, tailwindcss 4.3.3, typescript ^5
- shadcn 4.23.1 (components.json written, globals.css updated)
- axios ^1.21.1, react-hook-form ^7.92.0, zod ^4.6.7, @hookform/resolvers ^7.0.10, next-themes ^0.4.6, lucide-react ^1.86.0
- Gotcha avoided: do NOT pin @hookform/resolvers@5.9.1 here (that pin was for the old social project with zod 3). This project has zod 4 → resolvers v7 is correct. `npm run build` passed with these versions (see below).

## Commands that were run (copy-paste to reproduce on Windows)
```
npx create-next-app@latest ecommerce-route --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --turbopack
cd ecommerce-route
npx shadcn@latest init -d -y
npm install axios react-hook-form zod @hookform/resolvers next-themes
npx shadcn@latest add card input label badge skeleton separator dialog sheet dropdown-menu avatar tabs accordion carousel pagination select slider checkbox radio-group textarea alert-dialog sonner breadcrumb navigation-menu scroll-area progress -y
```

## What's already in place
- `src/lib/types.ts` — Product/Category/Brand/Cart/Order/Review/Address types from live API shapes.
- `src/lib/api.ts` — one typed function per user-facing endpoint (47 Postman endpoints minus admin-only), token interceptor (`token` header, localStorage key `token`), JWT user-id decoder.
- `next.config.ts` — `images.remotePatterns` allows ecommerce.routemisr.com (product/category/brand images).
- `.env.example` — NEXT_PUBLIC_API_BASE.
- 27 ShadCN components in `src/components/ui/`.

## Known API quirks (verified live — see API-MAP-AND-BUILD-PLAN.md)
- Server `keyword` search unreliable → client-side title filter backup.
- `/categories/:id/subcategories` returns ALL subcategories → filter by `category` field.
- `PUT /addresses/:id` works though undocumented.
- Cart/Orders v1 chosen (v2 duplicates).
- Coupon test code from docs: `route2025`. Coupons list endpoint is admin-only.

## Next step
Mr. Magic picks: (A) autonomous build → Jinx builds all pages in this scaffold, tests, deploys on his word; or (B) guided → Jinx sends file-by-file code for him to paste into his own copy of this scaffold. Also confirm: light/dark + Arabic scope.
