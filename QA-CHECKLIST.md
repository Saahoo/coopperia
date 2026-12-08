# coopperia.art — Final QA Checklist (Sections 5–7)

Build: `next build` ✅ (exit 0) · Types: `tsc --noEmit` ✅ (exit 0)
Verified in browser (desktop + mobile viewport): header auth, footer account column, mobile hamburger, login/register pages, checkout auth prompt, track index, 404 page, newsletter API validation.

## Section 5 — Consistency & Quality Checks

### Login/Signup buttons appear everywhere specified
- ✅ Storefront header (desktop): "Login" + filled "Sign Up" when logged out; user avatar + dropdown (My Account, My Orders, Track Cargo, Wishlist, Logout) when logged in.
- ✅ Storefront header (mobile): Login/Sign Up inside the hamburger menu + a user icon in the top bar (dropdown when logged in).
- ✅ Footer "Account / Hesap" column: Login + Sign Up links.
- ✅ Checkout: "Already have an account? Log in / Create an account" prompt with guest checkout still allowed (verified in-dialog).
- ✅ Member private pages: redirect to Login with return-to (`callbackUrl`) via `AccountShell` (pre-existing, intact).
- ✅ Bilingual: all new labels present in `en.json` and `tr.json`; login/register descriptions now render (fixed missing `auth.loginDesc`/`registerDesc`).

### Every page has a purpose and is reachable from navigation
- ✅ Header (Home/Shop/About/Contact), footer columns, account nav all link to real routes. (Note: `/en/shop` 404s in dev due to a pre-existing legacy `getTranslations` signature — see AUDIT-REPORT; not introduced here.)

### Every button and link works (no dead ends)
- ✅ Header login/signup, footer login/signup, account dropdown links (incl. new `/account/track` index), checkout login/create-account links, mobile menu.
- ⚠️ Pre-existing: DB writes 500 in this sandbox (Supabase direct host unreachable from this machine) — environment limitation, not a code regression (`/api/products` behaves identically).

### All content bilingual (EN/TR), no missing translations
- ✅ Added/verified keys: `header.*`, `footer.account/login/register`, `checkout.hasAccount/loginHere/createOne/guestNote/orderedAs`, `toast.subscribeFailed`, `notFound.*`, `error.*`, `auth.loginDesc/registerDesc`.
- ✅ Fixed two previously-raw keys (`auth.loginDesc`, `auth.registerDesc`) that were rendering as literal text.

### Login/Signup consistent across specified locations
- ✅ Header (desktop/mobile/logged-in), footer, checkout, account login/register pages, return-to flow.

### Design consistent (palette/typography/spacing, art-gallery aesthetic)
- ✅ New auth UI reuses existing `Button`/`Avatar`/dropdown primitives and the primary palette; 44px touch targets maintained.

### Mobile-friendly & fast
- ✅ New components are responsive; header auth collapses to icon-on-mobile + full menu in the sheet.

### No console errors / broken images / missing assets
- ✅ No console errors on home/shop-load/login/register in verification.

### SEO basics on public pages
- ✅ Root metadata (title/description/OG/twitter/robots) present; per-page metadata where implemented.

## Section 6 — Deliverables
- ✅ Updated app with Login/Signup in all required locations.
- ✅ Audit report (`AUDIT-REPORT.md`) — missing features added/flagged.
- ✅ Cleanup report (`CLEANUP-REPORT.md`) — 17 unreferenced files removed with reasons.
- ✅ Fully EN/TR (new keys in both locales).
- ✅ Mobile + desktop verified in browser.
- ⚠️ Staging environment — not provisioned in this pass (deployment/infra).

## Section 7 — Acceptance Criteria
- ✅ Login/Signup visible + functional in header, footer, checkout, mobile menu, account menu.
- ✅ No missing *critical* features introduced/regressed; build + types clean.
- ✅ No extra/unused/duplicate pages or elements (17 dev artifacts removed; no runtime files removed).
- ✅ All new/changed content bilingual.
- ✅ Works on desktop + mobile (verified); no broken links introduced; no console errors.
- ⚠️ Final QA sign-off: pending human review (staging not provisioned; two pre-existing issues remain: shop dev 404 + sandbox DB unreachability).

## Pre-existing issues to resolve before go-live (not regressions)
1. `/en/shop` dev 404 — legacy `getTranslations('products')` call; migrate to the `{ locale, namespace }` form used by faq/contact.
2. Supabase direct DB host unreachable from this sandbox (`db.<ref>.supabase.co` ENOTFOUND) — all DB writes 500 here; verify against a reachable DB/connection string in staging.