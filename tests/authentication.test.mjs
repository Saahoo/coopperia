import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

// Focused reproduction harness: execute the real TS route handlers with isolated
// network/database/cookie boundaries. No credentials or live accounts are used.
const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
function load(entry, mocks = {}) {
  const cache = new Map();
  function read(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const loaded = { exports: {} }; cache.set(file, loaded);
    const source = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
    const localRequire = (id) => {
      if (id in mocks) return mocks[id];
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/') ? resolve(root, 'src', id.slice(2)) : resolve(dirname(file), id);
        const target = [base, `${base}.ts`, `${base}/index.ts`].find(existsSync);
        return read(target);
      }
      return require(id);
    };
    new Function('require', 'module', 'exports', source)(localRequire, loaded, loaded.exports);
    return loaded.exports;
  }
  return read(resolve(root, entry));
}
function fixture() {
  const writes = []; const cookieJar = new Map();
  const user = { id: 'auth-user', email: 'member@example.com', email_confirmed_at: '2026-01-01' };
  const row = { id: 'app-user', email: user.email, supabaseId: user.id, name: 'Member', role: 'USER', image: null, twoFactorEnabled: false };
  const auth = {
    signUp: async () => ({ data: { user, session: null }, error: null }),
    signInWithPassword: async () => ({ data: { user, session: { access_token: 'session' } }, error: null }),
    getUser: async () => ({ data: { user }, error: null }),
    getSession: async () => ({ data: { session: { access_token: `x.${Buffer.from(JSON.stringify({ sub: user.id, session_id: 'session-1' })).toString('base64url')}.x` } } }),
    updateUser: async (input) => { writes.push(['auth-password', input]); return { error: null }; },
    resetPasswordForEmail: async (...args) => { writes.push(['reset-email', ...args]); return { error: null }; },
    signOut: async () => { writes.push(['signout']); },
  };
  const db = { user: {
    findUnique: async () => null,
    upsert: async (input) => { writes.push(['upsert', input]); return row; },
    create: async (input) => { writes.push(['create', input]); return row; },
    update: async (input) => { writes.push(['update', input]); return row; },
    updateMany: async (input) => { writes.push(['updateMany', input]); return { count: 1 }; },
  } };
  const admin = { createUser: async () => ({ data: { user }, error: null }), updateUserById: async (...args) => { writes.push(['admin-password', ...args]); return { error: null }; }, deleteUser: async () => { writes.push(['rollback']); } };
  const mocks = {
    '@/lib/db': { db },
    '@/lib/supabase/server': { createSupabaseServerClient: async () => ({ auth }) },
    '@/lib/supabase/admin': { createSupabaseAdminClient: () => ({ auth: { admin } }) },
    'next/headers': { cookies: async () => ({ get: (key) => cookieJar.has(key) ? { value: cookieJar.get(key) } : undefined, set: (key, value) => cookieJar.set(key, value), delete: (key) => cookieJar.delete(key) }) },
    '@/lib/rate-limit': { checkRateLimit: () => ({ allowed: true }), recordSend: () => {} },
    '@/lib/supabase/mfa-attempts': { allowMfaAttempt: async () => true },
  };
  return { writes, cookieJar, user, row, auth, db, admin, mocks };
}
function request(body) {
  const req = new Request('https://shop.example.com/api/account/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  req.nextUrl = new URL(req.url); return req;
}
const signup = { email: 'member@example.com', name: 'Member', password: 'test-only-password', confirmPassword: 'test-only-password' };

test('confirmation-required signup never marks Prisma verified or claims login', async () => {
  const f = fixture(); const route = load('src/app/api/account/register/route.ts', f.mocks);
  const response = await route.POST(request(signup));
  assert.equal(response.status, 201); assert.equal((await response.json()).message, 'verification_sent');
  assert.equal(f.writes.length, 0);
});
test('auto-confirmed signup links the user and returns registered only with a session', async () => {
  const f = fixture(); f.auth.signUp = f.auth.signInWithPassword;
  const response = await load('src/app/api/account/register/route.ts', f.mocks).POST(request(signup));
  assert.equal((await response.json()).message, 'registered');
  assert.equal(f.writes[0][1].create.supabaseId, f.user.id);
});
test('upstream signup failures are not reported as duplicate emails or success', async () => {
  const f = fixture(); f.auth.signUp = async () => ({ data: {}, error: { status: 500, code: 'unexpected_failure' } });
  assert.equal((await load('src/app/api/account/register/route.ts', f.mocks).POST(request(signup))).status, 503);
  assert.equal(f.writes.length, 0);
});
test('password reset updates Supabase before the legacy hash, then ends the session', async () => {
  const f = fixture(); const response = await load('src/app/api/account/reset-password/route.ts', f.mocks).POST(request({ password: signup.password }));
  assert.equal(response.status, 200); assert.deepEqual(f.writes.map(x => x[0]), ['auth-password', 'updateMany', 'signout']);
});
test('password reset rejects missing sessions and upstream errors without touching Prisma', async () => {
  const f = fixture(); f.auth.getUser = async () => ({ data: { user: null }, error: null });
  assert.equal((await load('src/app/api/account/reset-password/route.ts', f.mocks).POST(request({ password: signup.password }))).status, 401);
  assert.equal(f.writes.length, 0);
  const g = fixture(); g.auth.updateUser = async () => ({ error: new Error('rejected') });
  assert.equal((await load('src/app/api/account/reset-password/route.ts', g.mocks).POST(request({ password: signup.password }))).status, 400);
  assert.equal(g.writes.length, 0);
});
test('forgot-password sends a Supabase recovery email to the localized callback', async () => {
  const f = fixture(); const response = await load('src/app/api/account/forgot-password/route.ts', f.mocks).POST(request({ email: signup.email, locale: 'tr' }));
  assert.equal(response.status, 200); assert.equal(f.writes[0][0], 'reset-email');
  assert.match(f.writes[0][2].redirectTo, /\/tr\/auth\/callback\?next=%2Ftr%2Faccount%2Freset-password/);
});
test('MFA proof rejects missing, forged, expired, different-user/session/factor approvals', () => {
  const { createMfaProof, verifyMfaProof } = load('src/lib/supabase/mfa-proof.ts');
  const proof = createMfaProof('u', 's', 'totp', 'test-only-signing-key', 1000);
  assert.equal(verifyMfaProof(proof, 'u', 's', 'totp', 'test-only-signing-key', 2000), true);
  for (const [p, u, s, t, k, now] of [[undefined,'u','s','totp','test-only-signing-key',2000], [proof+'x','u','s','totp','test-only-signing-key',2000], [proof,'v','s','totp','test-only-signing-key',2000], [proof,'u','new-session','totp','test-only-signing-key',2000], [proof,'u','s','new-factor','test-only-signing-key',2000], [proof,'u','s','totp','wrong-key',2000], [proof,'u','s','totp','test-only-signing-key',3601000]]) {
    assert.equal(verifyMfaProof(p, u, s, t, k, now), false);
  }
});
test('server-side admin authorization denies password-only sessions with MFA enabled', async () => {
  const f = fixture(); f.row.role = 'ADMIN'; f.row.twoFactorEnabled = true; f.row.totpSecret = 'test-factor'; f.db.user.findUnique = async () => f.row;
  const loaded = load('src/lib/supabase/auth.ts', { ...f.mocks, './server': f.mocks['@/lib/supabase/server'] });
  assert.equal(await loaded.getCurrentUser(), null);
  assert.equal(await loaded.requireAdmin(), null);
});
test('admin provisioning creates the Supabase identity and rolls it back if Prisma fails', async () => {
  const f = fixture(); const loaded = load('src/lib/supabase/provision.ts', { ...f.mocks, './admin': f.mocks['@/lib/supabase/admin'] });
  await loaded.createAppUser({ ...signup, role: 'ADMIN' });
  assert.equal(f.writes[0][1].data.supabaseId, f.user.id);
  f.db.user.create = async () => { throw new Error('DB failed'); };
  await assert.rejects(loaded.createAppUser({ ...signup, role: 'ADMIN' }));
  assert.equal(f.writes.at(-1)[0], 'rollback');
});
test('configuration errors never echo credentials', () => {
  const { validateSupabaseConfig } = load('src/lib/supabase/config.ts');
  assert.throws(() => validateSupabaseConfig('invalid-url', 'private-test-value'), { message: 'Authentication is not configured. Contact the site administrator.' });
  assert.deepEqual(validateSupabaseConfig('https://example.supabase.co', 'sb_publishable_test'), { url: 'https://example.supabase.co', key: 'sb_publishable_test' });
});
test('legacy admins migrate only after proving their current password', async () => {
  const f = fixture(); const bcrypt = require('bcryptjs');
  f.row.supabaseId = null; f.row.role = 'ADMIN'; f.row.emailVerified = new Date(); f.row.passwordHash = await bcrypt.hash(signup.password, 4);
  f.db.user.findUnique = async () => f.row;
  let signedIn = 0, created = 0;
  f.auth.signInWithPassword = async () => ++signedIn === 1 ? { data: {}, error: { code: 'invalid_credentials' } } : { data: { user: f.user, session: {} }, error: null };
  f.admin.createUser = async () => { created++; return { data: { user: f.user }, error: null }; };
  assert.equal((await load('src/app/api/account/signin/route.ts', f.mocks).POST(request(signup))).status, 200);
  assert.equal(created, 1); assert.equal(f.writes[0][1].data.supabaseId, f.user.id);
  const g = fixture(); g.row = { ...f.row }; g.db.user.findUnique = async () => g.row;
  g.auth.signInWithPassword = async () => ({ data: {}, error: { code: 'invalid_credentials' } });
  let createdWrong = false; g.admin.createUser = async () => { createdWrong = true; return {}; };
  assert.equal((await load('src/app/api/account/signin/route.ts', g.mocks).POST(request({ ...signup, password: 'wrong-test-password' }))).status, 401);
  assert.equal(createdWrong, false);
});
test('legacy migration never overwrites an existing Supabase account on conflict', async () => {
  const f = fixture(); f.row.supabaseId = null; f.row.emailVerified = new Date(); f.row.passwordHash = await require('bcryptjs').hash(signup.password, 4);
  f.db.user.findUnique = async () => f.row;
  f.auth.signInWithPassword = async () => ({ data: {}, error: { code: 'invalid_credentials' } });
  f.admin.createUser = async () => ({ data: {}, error: { code: 'email_exists' } });
  assert.equal((await load('src/app/api/account/signin/route.ts', f.mocks).POST(request(signup))).status, 401);
  assert.equal(f.writes.length, 0);
});
test('server-side authorization accepts only the correct MFA session proof', async () => {
  const f = fixture(); f.row.role = 'ADMIN'; f.row.twoFactorEnabled = true; f.row.totpSecret = 'test-factor'; f.db.user.findUnique = async () => f.row;
  const old = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only-signing-key';
  try {
    const { createMfaProof } = load('src/lib/supabase/mfa-proof.ts');
    const loaded = load('src/lib/supabase/auth.ts', { ...f.mocks, './server': f.mocks['@/lib/supabase/server'] });
    f.cookieJar.set('coopperia-admin-mfa', createMfaProof(f.row.id, 'other-session', f.row.totpSecret, process.env.SUPABASE_SERVICE_ROLE_KEY));
    assert.equal(await loaded.requireAdmin(), null);
    f.cookieJar.set('coopperia-admin-mfa', createMfaProof(f.row.id, 'session-1', f.row.totpSecret, process.env.SUPABASE_SERVICE_ROLE_KEY));
    assert.equal((await loaded.requireAdmin()).user.role, 'ADMIN');
  } finally {
    if (old === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = old;
  }
});
test('MFA verification requires a password-authenticated context rather than an email in the body', async () => {
  const f = fixture(); f.mocks['@/lib/supabase/auth'] = { getAuthContext: async () => null };
  assert.equal((await load('src/app/api/admin/2fa-verify/route.ts', f.mocks).POST(request({ email: signup.email, code: '123456' }))).status, 401);
  assert.equal(f.cookieJar.size, 0);
});
test('confirmation callback creates the app user only after verified email ownership', async () => {
  const f = fixture(); f.auth.exchangeCodeForSession = async () => ({ error: null });
  const route = load('src/app/[locale]/auth/callback/route.ts', f.mocks);
  const req = { url: 'https://shop.example.com/en/auth/callback?code=test-code', nextUrl: new URL('https://shop.example.com/en/auth/callback?code=test-code') };
  assert.equal((await route.GET(req)).status, 307);
  assert.equal(f.writes[0][0], 'create'); assert.equal(f.writes[0][1].data.role, 'USER');
  const g = fixture(); g.user.email_confirmed_at = null; g.auth.exchangeCodeForSession = async () => ({ error: null });
  const res = await load('src/app/[locale]/auth/callback/route.ts', g.mocks).GET(req);
  assert.match(res.headers.get('location'), /verify-email\?error=invalid/);
  assert.deepEqual(g.writes.map(x => x[0]), ['signout']);
});
test('email-change callbacks update the linked account instead of creating a second user', async () => {
  const f = fixture(); f.row.role = 'ADMIN'; f.row.email = 'previous@example.com'; f.auth.exchangeCodeForSession = async () => ({ error: null });
  f.db.user.findUnique = async (query) => query.where.supabaseId ? f.row : null;
  const req = { url: 'https://shop.example.com/en/auth/callback?code=test-code', nextUrl: new URL('https://shop.example.com/en/auth/callback?code=test-code') };
  await load('src/app/[locale]/auth/callback/route.ts', f.mocks).GET(req);
  assert.equal(f.writes[0][0], 'update'); assert.equal(f.writes[0][1].where.id, f.row.id);
});
test('MFA guessing budget persists in the database and locks the user row', async () => {
  let attempts = 0, locks = 0;
  const tx = {
    $queryRaw: async () => { locks++; },
    verificationToken: { deleteMany: async () => {}, count: async () => attempts, create: async () => { attempts++; } },
  };
  const { allowMfaAttempt } = load('src/lib/supabase/mfa-attempts.ts', { '@/lib/db': { db: { $transaction: async (fn) => fn(tx) } } });
  for (let i = 0; i < 5; i++) assert.equal(await allowMfaAttempt('user'), true);
  assert.equal(await allowMfaAttempt('user'), false); assert.equal(locks, 6); assert.equal(attempts, 5);
});
test('MFA verification issues an approval for the authenticated session only', async () => {
  const f = fixture(); f.row.role = 'ADMIN'; f.row.twoFactorEnabled = true; f.row.totpSecret = 'JBSWY3DPEHPK3PXP';
  f.mocks['@/lib/supabase/auth'] = { getAuthContext: async () => ({ row: f.row, sessionId: 'session-1' }) };
  const old = process.env.SUPABASE_SERVICE_ROLE_KEY; process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only-signing-key';
  const now = Date.now; Date.now = () => 1796876700000;
  try {
    const code = require('@otplib/preset-default').authenticator.generate(f.row.totpSecret);
    assert.equal(require('@otplib/preset-default').authenticator.check(code, f.row.totpSecret), true);
    const response = await load('src/app/api/admin/2fa-verify/route.ts', f.mocks).POST(request({ email: 'someone-else@example.com', code }));
    assert.equal(response.status, 200, JSON.stringify(await response.clone().json()));
    const { verifyMfaProof } = load('src/lib/supabase/mfa-proof.ts');
    assert.equal(verifyMfaProof(f.cookieJar.get('coopperia-admin-mfa'), f.row.id, 'session-1', f.row.totpSecret, process.env.SUPABASE_SERVICE_ROLE_KEY), true);
    assert.equal(verifyMfaProof(f.cookieJar.get('coopperia-admin-mfa'), f.row.id, 'other-session', f.row.totpSecret, process.env.SUPABASE_SERVICE_ROLE_KEY), false);
  } finally {
    Date.now = now;
    if (old === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = old;
  }
});
test('sign-in rejects cross-origin requests and ordinary members requesting admin access', async () => {
  const f = fixture(); f.db.user.findUnique = async () => f.row;
  const route = load('src/app/api/account/signin/route.ts', f.mocks);
  const req = request(signup); req.headers.set('origin', 'https://other.example.com');
  assert.equal((await route.POST(req)).status, 403);
  assert.equal((await route.POST(request({ ...signup, admin: true }))).status, 403);
});
test('the TOTP adapter matches the RFC 6238 SHA-1 vector at 59 seconds', () => {
  const authenticator = require('@otplib/preset-default').authenticator.clone({ epoch: 59000, digits: 8 });
  assert.equal(authenticator.generate('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'), '94287082');
});
test('unconfigured authentication fails closed without crashing signed-out pages', async () => {
  const f = fixture();
  const { AuthConfigurationError } = load('src/lib/supabase/config.ts');
  const mocks = { ...f.mocks, './server': { createSupabaseServerClient: async () => { throw new AuthConfigurationError(); } }, './config': { AuthConfigurationError } };
  const auth = load('src/lib/supabase/auth.ts', mocks);
  assert.equal(await auth.getCurrentUser(), null); assert.equal(await auth.requireAdmin(), null);
  mocks['./server'].createSupabaseServerClient = async () => { throw new Error('Unexpected infrastructure failure'); };
  await assert.rejects(auth.getCurrentUser(), /Unexpected infrastructure failure/);
});
