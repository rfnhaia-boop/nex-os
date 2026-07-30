'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { generateShareToken } from './shareToken';

const SHARE_LINK_TTL_DAYS = 30;

export async function createShareLink(analysisId: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const analysis = await prisma.strategicAnalysis.findUniqueOrThrow({ where: { id: analysisId } });

  if (analysis.status !== 'APPROVED' && analysis.status !== 'SHARED') {
    throw new Error('Só é possível compartilhar uma análise aprovada.');
  }

  const { token, tokenHash } = generateShareToken();
  const expiresAt = new Date(Date.now() + SHARE_LINK_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.reportShare.create({
    data: { analysisId, tokenHash, expiresAt },
  });

  if (analysis.status === 'APPROVED') {
    await prisma.strategicAnalysis.update({ where: { id: analysisId }, data: { status: 'SHARED', sharedAt: new Date() } });
  }

  await writeAuditLog({
    actorUserId: user.id,
    action: 'CREATE_SHARE_LINK',
    entityType: 'StrategicAnalysis',
    entityId: analysisId,
  });

  revalidatePath(`/leads/${analysis.leadId}`);

  // O token bruto só existe agora — não é recuperável depois (só o hash fica salvo).
  return { token };
}

export async function revokeShareLink(shareId: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const share = await prisma.reportShare.update({
    where: { id: shareId },
    data: { revokedAt: new Date() },
    include: { analysis: { select: { leadId: true, id: true } } },
  });

  await writeAuditLog({
    actorUserId: user.id,
    action: 'REVOKE_SHARE_LINK',
    entityType: 'ReportShare',
    entityId: shareId,
  });

  revalidatePath(`/leads/${share.analysis.leadId}`);
}
