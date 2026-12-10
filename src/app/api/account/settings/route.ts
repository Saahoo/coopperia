import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import bcrypt from 'bcryptjs';

// Get account settings/profile
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const user = await db.user.findUnique({
      where: { id: session!.user.id },
      select: {
        id: true, email: true, name: true, image: true, role: true,
        createdAt: true, twoFactorEnabled: true,
      },
    });
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 });
  }
}

// Update profile / preferences
export async function PATCH(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    const data: any = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.email !== undefined && body.email !== session!.user.email) {
      const exists = await db.user.findUnique({ where: { email: body.email } });
      if (exists) return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.updateUser({ email: body.email });
      if (error) return NextResponse.json({ error: 'Unable to request email change' }, { status: 400 });
      // Keep the app email until Supabase confirms ownership of the new address.
    }
    if (body.image !== undefined) data.image = body.image;

    // Change password — Supabase Auth is authoritative (session-authenticated).
    if (body.newPassword) {
      if (body.newPassword.length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
      }
      const supabase = await createSupabaseServerClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const { error } = await supabase.auth.updateUser({ password: body.newPassword });
      if (error) return NextResponse.json({ error: 'Failed to update password' }, { status: 400 });
      // Keep the custom Prisma hash in sync (legacy/read paths).
      data.passwordHash = await bcrypt.hash(body.newPassword, 12);
    }

    const updated = await db.user.update({ where: { id: session!.user.id }, data, select: { id: true, email: true, name: true, image: true } });
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}

// Delete the account (GDPR/KVKK right to erasure)
export async function DELETE() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;

    const userId = session!.user.id;
    // Cascade deletes related records via Prisma onDelete where defined; clean up the rest explicitly.
    await db.$transaction([
      db.loginSession.deleteMany({ where: { userId } }),
      db.paymentMethod.deleteMany({ where: { userId } }),
      db.return.deleteMany({ where: { userId } }),
      db.review.deleteMany({ where: { userId } }),
      db.wishlistItem.deleteMany({ where: { userId } }),
      db.notification.deleteMany({ where: { userId } }),
      db.address.deleteMany({ where: { userId } }),
      db.subscription.deleteMany({ where: { userId } }),
      db.user.delete({ where: { id: userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 });
  }
}