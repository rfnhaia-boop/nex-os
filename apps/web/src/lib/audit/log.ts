import 'server-only';
import { headers } from 'next/headers';
import { prisma } from '@/lib/db';
import type { AuditOrigin, Prisma } from '@prisma/client';

async function getRequestIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? h.get('x-real-ip') ?? null;
}

interface AuditLogInput {
  actorUserId: string;
  companyId?: string | null;
  origin?: AuditOrigin;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

export async function writeAuditLog(input: AuditLogInput) {
  const ipAddress = await getRequestIp();
  await prisma.auditLog.create({
    data: {
      actorUserId: input.actorUserId,
      companyId: input.companyId ?? null,
      origin: input.origin ?? 'TEAM',
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: (input.metadata as Prisma.InputJsonValue) ?? undefined,
      ipAddress,
    },
  });
}
