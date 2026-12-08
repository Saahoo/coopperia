import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';

async function logAudit(action: AuditAction, entity: string, entityId: string | null, details: unknown, session: any, ip: string) {
  try {
    await db.auditLog.create({
      data: { action, entity, entityId: entityId || undefined, details: details as any,
        userId: session?.user?.id, adminName: session?.user?.name || session?.user?.email, ipAddress: ip },
    });
  } catch (e) { console.error('Audit log failed:', e); }
}

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const settings = await db.siteSettings.findUnique({ where: { id: 'singleton' } });
    if (!settings) {
      const created = await db.siteSettings.create({
        data: {
          id: 'singleton',
          siteName: 'coopperia.art',
          siteDescription: 'Where Art Meets Utility',
          contactEmail: 'hello@coopperia.art',
          contactPhone: '+90 (212) 555 0199',
          address: 'Istanbul, Turkey',
        },
      });
      return NextResponse.json({ settings: created });
    }
    return NextResponse.json({ settings });
  } catch (error) {
    return handleError(error, 'Settings Get');
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.siteSettings.findUnique({ where: { id: 'singleton' } });
    if (!existing) return jsonError('Settings not found', 404);

    const settings = await db.siteSettings.update({
      where: { id: 'singleton' },
      data: {
        ...(body.siteName !== undefined && { siteName: body.siteName }),
        ...(body.siteDescription !== undefined && { siteDescription: body.siteDescription }),
        ...(body.contactEmail !== undefined && { contactEmail: body.contactEmail }),
        ...(body.contactPhone !== undefined && { contactPhone: body.contactPhone }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.freeShippingThreshold !== undefined && { freeShippingThreshold: body.freeShippingThreshold }),
        ...(body.discountThreshold !== undefined && { discountThreshold: body.discountThreshold }),
        ...(body.discountRate !== undefined && { discountRate: body.discountRate }),
        ...(body.currency !== undefined && { currency: body.currency }),
        ...(body.maintenanceMode !== undefined && { maintenanceMode: body.maintenanceMode }),
        ...(body.defaultLanguage !== undefined && { defaultLanguage: body.defaultLanguage }),
      },
    });

    await logAudit('UPDATE', 'Settings', 'singleton', { changes: Object.keys(body) }, session, ip);
    return NextResponse.json({ settings });
  } catch (error) {
    return handleError(error, 'Settings Update');
  }
}