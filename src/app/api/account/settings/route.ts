import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';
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
      data.email = body.email;
    }
    if (body.image !== undefined) data.image = body.image;

    // Change password (with current-password confirmation)
    if (body.currentPassword && body.newPassword) {
      const user = await db.user.findUnique({ where: { id: session!.user.id }, select: { passwordHash: true } });
      if (!user?.passwordHash) return NextResponse.json({ error: 'No password set' }, { status: 400 });
      const valid = await bcrypt.compare(body.currentPassword, user.passwordHash);
      if (!valid) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      if (body.newPassword.length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
      }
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