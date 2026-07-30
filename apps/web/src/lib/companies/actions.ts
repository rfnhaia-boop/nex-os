'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import type { JourneyStage } from '@prisma/client';

export async function updateCompanyStage(companyId: string, stage: JourneyStage) {
  const user = await requireRole('TEAM', 'ADMIN');

  await prisma.company.update({ where: { id: companyId }, data: { currentStage: stage } });

  await writeAuditLog({
    actorUserId: user.id,
    companyId,
    origin: 'TEAM',
    action: 'UPDATE_STAGE',
    entityType: 'Company',
    entityId: companyId,
    metadata: { stage },
  });

  revalidatePath(`/empresas/${companyId}`);
}
