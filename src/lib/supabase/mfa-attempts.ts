import { db } from '@/lib/db';
import { randomUUID } from 'node:crypto';

/** Shared across serverless instances. Serialize attempts on the existing user
 * row, so concurrent workers cannot each obtain their own guessing budget. */
export async function allowMfaAttempt(userId: string) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    const identifier = `mfa-attempt:${userId}`;
    const now = new Date();
    await tx.verificationToken.deleteMany({ where: { identifier, expires: { lte: now } } });
    if (await tx.verificationToken.count({ where: { identifier } }) >= 5) return false;
    await tx.verificationToken.create({ data: { identifier, token: randomUUID(), expires: new Date(now.getTime() + 5 * 60_000) } });
    return true;
  });
}
