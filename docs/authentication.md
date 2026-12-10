# Authentication rollout and verification

Supabase Auth is authoritative for credentials, email confirmation and sessions.
Prisma User rows hold application roles and customer data; a Prisma password hash
alone is not a Supabase login. Legacy Auth.js endpoints now return 410.

## Required configuration

Set these separately for each deployed environment (including Preview):

- `NEXT_PUBLIC_SUPABASE_URL`: the project's HTTPS API URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: that same project's anon JWT or publishable key.
- `SUPABASE_SERVICE_ROLE_KEY`: the same project's server-only service-role JWT or
  secret key, used for administrative provisioning and signing MFA session proof.
- `NEXT_PUBLIC_APP_URL`: the application origin for verification/recovery emails.
- `DATABASE_URL` / `DIRECT_URL`: the database holding the application's Prisma schema.

Never put a privileged key in a public variable, commit credentials, or log
password-reset links. Obtain values directly from the credential owner/provider.
Existing production values cannot be validated by a passing build. Apply changed
Vercel environment values in a new deployment. Do not switch to a new empty
Supabase database to address an API-key warning without a separate data migration.

Allow the localized callback URLs `/en/auth/callback` and `/tr/auth/callback` for
the deployed app origins in Supabase's redirect allowlist. Configure working
Supabase email delivery for confirmation and recovery. If confirmation is enabled,
registration shows the verification screen and creates/links the app user on the
verified callback. If disabled, Supabase returns a session and registration logs
in immediately. Setting Prisma's emailVerified cannot auto-confirm Supabase users.

## Existing accounts and bootstrap

- Verified legacy Prisma-only accounts migrate on their next successful sign-in:
  the existing bcrypt password must match before a confirmed Supabase identity is
  created. A conflicting Supabase account is never overwritten/reset.
- Existing Supabase accounts keep their Supabase passwords. A verified Supabase
  session can link a legacy row with the same email, but cannot rebind a row that
  already belongs to another identity.
- Seeding a new admin now provisions both stores. `ADMIN_PASSWORD` is only for the
  initial seed; it never resets an existing admin. Do not run the entire catalog
  seed on production simply to repair a login.
- Legacy users who forgot their password before migration need an administrator-
  assisted identity migration. Old application-generated reset links are retired;
  migrated users request new Supabase recovery emails.
- Admin-created users now have linked Supabase identities. Administrative password
  changes require a linked identity. Existing unlinked accounts must first migrate.

## MFA

Existing enabled TOTP factors are checked after password authentication. The
standard otplib preset replaces the v11 compatibility adapter, whose implicit
epoch conversion made default-time tokens advance incorrectly. A standard
RFC 6238 known-vector regression guards the replacement. All
application authorization (pages and APIs, including non-admin APIs checking the
ADMIN role) denies a user until the factor is verified. The HttpOnly, secure-in-
production, SameSite-strict approval cookie lasts one hour and is bound to the
Supabase session ID and current TOTP secret. Logout/re-login, changing factors,
expiry and key rotation invalidate the approval. Verification requires the
password-authenticated session, not a submitted email. Five attempts per five
minutes are enforced using database records and a row lock across instances.
An unenrolled account cannot have twoFactorEnabled switched on through admin CRUD.
This change enforces existing factors; it does not add a new TOTP enrollment UI.

## Checks

Run `node --test tests/authentication.test.mjs`, `npx tsc --noEmit`, `npm run lint`,
and `npm run build`. Regression tests execute real handlers and auth helpers with
isolated Supabase/database/cookie boundaries; they do not contact real accounts.

Before production rollout, use a preview Supabase project and test:

1. Customer signup with confirmation on, email callback, login and logout.
2. Signup with confirmation off: session established, header/account data refreshed.
3. Existing admin login (legacy migration where applicable), admin page and API access.
4. Existing TOTP admin: password-only access denied, wrong code denied, valid code
   grants access, proof cannot transfer to another session/account.
5. Recovery email and callback: new password works; old password fails.
6. Admin-created customer/admin can log in; administrative password changes work.

These checks need Preview-scoped configuration, email delivery, and test accounts
with the required roles/factors. Never copy production customer data or credentials
into a shared preview just to make a test pass.
