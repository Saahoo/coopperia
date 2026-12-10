import { createHmac, timingSafeEqual } from 'node:crypto';

export const MFA_COOKIE = 'coopperia-admin-mfa';
export const MFA_MAX_AGE = 60 * 60;

function signature(payload: string, secret: string) {
  return createHmac('sha256', secret).update(`admin-mfa:${payload}`).digest('base64url');
}

// Bind approval to a Supabase login session and the current TOTP secret.
// Changing accounts, signing in again, or rotating TOTP invalidates the proof.
export function createMfaProof(userId: string, sessionId: string, totpSecret: string, secret: string, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ userId, sessionId, factor: signature(totpSecret, secret), expires: now + MFA_MAX_AGE * 1000 })).toString('base64url');
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyMfaProof(proof: string | undefined, userId: string, sessionId: string, totpSecret: string, secret: string, now = Date.now()) {
  if (!proof || !secret || !sessionId) return false;
  try {
    const [payload, mac, extra] = proof.split('.');
    if (!payload || !mac || extra) return false;
    const expected = Buffer.from(signature(payload, secret));
    const actual = Buffer.from(mac);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.userId === userId && data.sessionId === sessionId && data.factor === signature(totpSecret, secret) && Number.isFinite(data.expires) && data.expires > now;
  } catch { return false; }
}
