'use server';

import * as z from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { generatePublicTrackingKey, generateTrackingSecret } from './tracking';

const CreateSiteSchema = z.object({
  companyId: z.string().min(1),
  name: z.string().min(1, 'Informe um nome pro site.'),
  domain: z
    .string()
    .min(1, 'Informe o domínio.')
    .transform((d) => d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')),
});

export interface CreateSiteState {
  error?: string;
  trackingSecret?: string;
  publicTrackingKey?: string;
}

export async function createSite(
  _prevState: CreateSiteState | undefined,
  formData: FormData
): Promise<CreateSiteState> {
  const user = await requireRole('TEAM', 'ADMIN');

  const validated = CreateSiteSchema.safeParse({
    companyId: formData.get('companyId'),
    name: formData.get('name'),
    domain: formData.get('domain'),
  });

  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  const { companyId, name, domain } = validated.data;

  const publicTrackingKey = generatePublicTrackingKey();
  const { secret, secretHash } = generateTrackingSecret();

  const site = await prisma.site.create({
    data: { companyId, name, domain, publicTrackingKey, trackingSecretHash: secretHash },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId,
    action: 'CREATE_SITE',
    entityType: 'Site',
    entityId: site.id,
  });

  revalidatePath(`/empresas/${companyId}`);

  // O secret bruto só existe agora — só o hash fica salvo no banco.
  return { publicTrackingKey, trackingSecret: secret };
}
