'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { getCurrentUser, requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { isEvolutionCategory } from './statusMeta';
import { CreateRequestSchema, generateRequestSummary } from './shared';
import type { EvolutionQueueStatus, RequestCategory, RequestStatus } from '@prisma/client';

export interface RequestFormState {
  error?: string;
}

export async function createRequest(
  _prevState: RequestFormState | undefined,
  formData: FormData
): Promise<RequestFormState> {
  const user = await getCurrentUser();

  if (user.role !== 'CLIENT' || !user.companyId) {
    return { error: 'Só clientes vinculados a uma empresa podem abrir solicitação.' };
  }

  const validated = CreateRequestSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    problemReported: formData.get('problemReported'),
    objective: formData.get('objective'),
    currentBehavior: formData.get('currentBehavior'),
    desiredBehavior: formData.get('desiredBehavior'),
    context: formData.get('context'),
    expectedBenefit: formData.get('expectedBenefit'),
    businessImpact: formData.get('businessImpact'),
    urgency: formData.get('urgency'),
  });

  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  const data = validated.data;
  const isEvolution = isEvolutionCategory(data.category as RequestCategory);

  let aiSummary: string | null = null;
  if (isEvolution && data.problemReported && data.objective) {
    aiSummary = await generateRequestSummary({
      title: data.title,
      problemReported: data.problemReported,
      objective: data.objective,
      currentBehavior: data.currentBehavior || undefined,
      desiredBehavior: data.desiredBehavior || undefined,
      context: data.context || undefined,
      expectedBenefit: data.expectedBenefit || undefined,
      businessImpact: data.businessImpact || undefined,
    });
  }

  const request = await prisma.request.create({
    data: {
      companyId: user.companyId,
      createdById: user.id,
      title: data.title,
      description: data.description,
      category: data.category as RequestCategory,
      problemReported: isEvolution ? data.problemReported || null : null,
      objective: isEvolution ? data.objective || null : null,
      currentBehavior: isEvolution ? data.currentBehavior || null : null,
      desiredBehavior: isEvolution ? data.desiredBehavior || null : null,
      context: isEvolution ? data.context || null : null,
      expectedBenefit: isEvolution ? data.expectedBenefit || null : null,
      businessImpact: isEvolution ? data.businessImpact || null : null,
      urgency: isEvolution && data.urgency ? data.urgency : null,
      aiSummary,
      // evolutionQueueStatus fica null até o time triar — não presumimos classificação na criação.
      evolutionQueueStatus: null,
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: user.companyId,
    origin: 'CLIENT',
    action: 'CREATE_REQUEST',
    entityType: 'Request',
    entityId: request.id,
    metadata: { category: data.category },
  });

  revalidatePath('/requests');
  return {};
}

export async function respondToRequest(requestId: string, response: string, status: RequestStatus) {
  const user = await requireRole('TEAM', 'ADMIN');

  const request = await prisma.request.update({
    where: { id: requestId },
    data: {
      response,
      status,
      respondedById: user.id,
      respondedAt: new Date(),
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: request.companyId,
    origin: 'TEAM',
    action: 'RESPOND_REQUEST',
    entityType: 'Request',
    entityId: requestId,
    metadata: { status },
  });

  revalidatePath('/requests');
}

export async function updateEvolutionQueueStatus(requestId: string, evolutionQueueStatus: EvolutionQueueStatus) {
  const user = await requireRole('TEAM', 'ADMIN');

  const request = await prisma.request.findUniqueOrThrow({ where: { id: requestId } });
  const previousStatus = request.evolutionQueueStatus;

  await prisma.request.update({
    where: { id: requestId },
    data: { evolutionQueueStatus },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: request.companyId,
    origin: 'TEAM',
    action: 'UPDATE_EVOLUTION_QUEUE_STATUS',
    entityType: 'Request',
    entityId: requestId,
    metadata: { from: previousStatus, to: evolutionQueueStatus },
  });

  revalidatePath('/requests');
}
