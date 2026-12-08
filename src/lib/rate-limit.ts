import { randomBytes } from 'crypto';

// ---------------------------------------------------------------------------
// Simple in-memory rate limiter for verification emails (per email address).
// Max 3 sends per hour with a 60s cooldown between sends.
// NOTE: in-memory (per process). Good for single-instance / demo; for a
// multi-instance deployment move this to Redis or the DB.
// ---------------------------------------------------------------------------
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 1000; // 1 minute
const MAX_PER_WINDOW = 3;

type Bucket = { count: number; resetAt: number; lastSent: number };
const buckets = new Map<string, Bucket>();

export function checkRateLimit(key: string): { allowed: boolean; retryAfterMs: number; remaining: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    return { allowed: true, retryAfterMs: 0, remaining: MAX_PER_WINDOW };
  }
  if (now - b.lastSent < COOLDOWN_MS) {
    return { allowed: false, retryAfterMs: COOLDOWN_MS - (now - b.lastSent), remaining: b.count };
  }
  if (b.count >= MAX_PER_WINDOW) {
    return { allowed: false, retryAfterMs: Math.max(0, b.resetAt - now), remaining: 0 };
  }
  return { allowed: true, retryAfterMs: 0, remaining: MAX_PER_WINDOW - b.count - 1 };
}

export function recordSend(key: string) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS, lastSent: now });
  } else {
    b.count += 1;
    b.lastSent = now;
  }
}

/** Cryptographically secure single-use token (256 bits). */
export function generateToken(): string {
  return randomBytes(32).toString('base64url');
}

/** Verification link expires in 24 hours (within the 24-48h requirement). */
export function tokenExpiry(): Date {
  return new Date(Date.now() + 24 * 60 * 60 * 1000);
}