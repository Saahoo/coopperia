import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import type { Role } from '@prisma/client';

// Simple failed-login throttle per email (max 10 failures / 15 min).
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const failBuckets = new Map<string, { count: number; resetAt: number }>();

function loginThrottled(key: string) {
  const now = Date.now();
  const b = failBuckets.get(key);
  if (!b || now > b.resetAt) return false;
  return b.count >= MAX_FAILURES;
}
function recordLoginFailure(key: string) {
  const now = Date.now();
  const b = failBuckets.get(key);
  if (!b || now > b.resetAt) {
    failBuckets.set(key, { count: 1, resetAt: now + FAIL_WINDOW_MS });
  } else {
    b.count += 1;
  }
}

class EmailNotVerified extends CredentialsSignin {
  code = 'EMAIL_NOT_VERIFIED';
}

export const authOptions = {
  adapter: PrismaAdapter(db),
  trustHost: true,
  session: { strategy: 'jwt' as const },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
              if (!credentials?.email || !credentials?.password) {
                throw new Error('Invalid credentials');
              }

              const emailKey = String(credentials.email).toLowerCase();
              if (loginThrottled(emailKey)) {
                throw new Error('Too many attempts. Please try again later.');
              }

              const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.passwordHash) {
          throw new Error('Invalid credentials');
        }

        const isValid = await bcrypt.compare(
                  credentials.password as string,
                  user.passwordHash
                );

                if (!isValid) {
                  recordLoginFailure(`login:${String(credentials.email).toLowerCase()}`);
                  throw new Error('Invalid credentials');
                }

                // Unverified accounts cannot sign in.
                if (!user.emailVerified) {
                  throw new EmailNotVerified();
                }

                return {
                  id: user.id,
                  email: user.email,
                  name: user.name,
                  role: user.role,
                  image: user.image,
                };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
};

export const { handlers } = NextAuth(authOptions);
export { auth, getCurrentUser, requireUser, requireAdmin } from './supabase/auth';
export type { AppUser } from './supabase/auth';
export type { Role } from '@prisma/client';