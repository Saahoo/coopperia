import { NextResponse } from 'next/server';

// Legacy Auth.js sessions are no longer accepted: Supabase is authoritative.
function retired() {
  return NextResponse.json({ error: 'Use /api/account/signin' }, { status: 410 });
}
export { retired as GET, retired as POST };
