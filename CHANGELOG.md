# Changelog — coopperia.art

## 2026-12-05 — Auth fixes (Issues 1–3) + Product Detail fix

### Issue 1 — Signup no longer logs the user in; email verification added
- **Before:** signup created the user already verified (`emailVerified=new Date()`), logged them in immediately, sent no email.
- **After:** signup creates a **pending** account (`emailVerified=null`), generates a single-use 24h token, sends a branded EN/TR verification email (HTML + plain-text), and shows a "verification sent" screen (no auto-login). Unverified login is blocked with the verification message + a rate-limited resend.
- New: `sendVerificationEmail` (branded, copper, 24h, single-use, text fallback), `/api/account/verify-email`, `/api/account/resend-verification` (3/hour + cooldown, anti-enumeration), `/verify-email` page, in-memory rate limiter, login throttle (10/15min), `trustHost` fix for Auth.js.
- Admin: users list flags **Pending verification** and offers **Resend** + **Activate**.

### Issue 2 — Signin returns to homepage by default (with return-to)
- **Before:** signin always landed on `/account` (profile).
- **After:** default lands on the **homepage**; returns to the original page via `return_to`/`callbackUrl` for protected pages and checkout (checkout dialog already passes `callbackUrl`). Shows a "Welcome back!" toast; header updates via session; no forced profile/modal.

### Issue 3 — Header + footer added to Signin & Signup
- **Before:** `/account/login` and `/account/register` showed only the centered form (no main menu/footer).
- **After:** both pages render the full `<Header/>` (logo, nav, language, cart) + `<Footer/>` around the form; the header hides Login/Signup buttons on auth pages. Mobile hamburger works as elsewhere.

### Product detail page (blocking bug)
- **Before:** `/en/product/<slug>` returned **404** (and a 500 variant) — the page passed a Prisma `Decimal` price and the server `t` function into the client component.
- **After:** converts `price`/`originalPrice` to `Number` and removes the unused server `t` prop; detail pages return **200** in EN and TR.

### i18n
- Added 18 `auth.*` keys to `en.json` and `tr.json` (verification sent, verified, invalid/expired, resend, please-verify-first, welcome-back, etc.).

### Verification
- Automated suite `qa_auth_test.mjs`: **14/14 pass** (register pending, unverified blocked with `EMAIL_NOT_VERIFIED`, verify + single-use, verified login → `/`, resend + 429 rate limit). Build passes (`next build`, 0 errors).