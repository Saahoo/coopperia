import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/supabase/auth';

export async function POST() {
  const context = await getAuthContext();
  if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ required: context.row.twoFactorEnabled });
}
