'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';

export async function saveAnalysisReview(analysisId: string, prospectContent: string, internalContent: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const analysis = await prisma.strategicAnalysis.findUniqueOrThrow({
    where: { id: analysisId },
    select: { leadId: true, status: true },
  });

  if (analysis.status === 'ARCHIVED' || analysis.status === 'FAILED') {
    throw new Error('Não é possível editar uma análise arquivada ou que falhou.');
  }

  await prisma.strategicAnalysis.update({
    where: { id: analysisId },
    data: { prospectContent, internalContent },
  });

  await writeAuditLog({
    actorUserId: user.id,
    origin: 'TEAM',
    action: 'SAVE_REVIEW',
    entityType: 'StrategicAnalysis',
    entityId: analysisId,
  });

  revalidatePath(`/leads/${analysis.leadId}`);
}

export async function approveAnalysis(analysisId: string, confirmedUngrounded = false) {
  const user = await requireRole('TEAM', 'ADMIN');

  const analysis = await prisma.strategicAnalysis.findUniqueOrThrow({
    where: { id: analysisId },
    include: { sources: { select: { id: true } } },
  });

  if (analysis.status !== 'READY_FOR_REVIEW') {
    throw new Error('Só é possível aprovar uma análise que está "Pronta pra revisão".');
  }

  if (!analysis.prospectContent) {
    throw new Error('Preencha e salve o conteúdo pro prospect antes de aprovar.');
  }

  if (analysis.sources.length === 0 && !confirmedUngrounded) {
    throw new Error(
      'Esta análise não tem nenhuma fonte de busca real por trás — marque a confirmação de que os dados foram checados manualmente antes de aprovar.'
    );
  }

  await prisma.strategicAnalysis.update({
    where: { id: analysisId },
    data: { status: 'APPROVED', approvedById: user.id, approvedAt: new Date() },
  });

  await writeAuditLog({
    actorUserId: user.id,
    origin: 'TEAM',
    action: 'APPROVE_ANALYSIS',
    entityType: 'StrategicAnalysis',
    entityId: analysisId,
  });

  revalidatePath(`/leads/${analysis.leadId}`);
}
