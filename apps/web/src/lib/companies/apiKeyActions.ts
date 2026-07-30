'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { generateCompanyApiKey, generateApiSecret } from './apiKeyTokens';

export interface CreateApiKeyState {
  error?: string;
  publicKey?: string;
  secret?: string;
}

export async function createCompanyApiKey(
  companyId: string,
  _prevState: CreateApiKeyState | undefined,
  formData: FormData
): Promise<CreateApiKeyState> {
  const user = await requireRole('TEAM', 'ADMIN');

  const label = (formData.get('label') as string | null)?.trim() || null;

  const publicKey = generateCompanyApiKey();
  const { secret, secretHash } = generateApiSecret();

  const apiKey = await prisma.companyApiKey.create({
    data: { companyId, publicKey, secretHash, label, createdById: user.id },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId,
    origin: 'TEAM',
    action: 'CREATE_COMPANY_API_KEY',
    entityType: 'CompanyApiKey',
    entityId: apiKey.id,
    metadata: { label },
  });

  revalidatePath(`/empresas/${companyId}`);

  // O secret bruto só existe agora — só o hash fica salvo no banco.
  return { publicKey, secret };
}

export async function revokeCompanyApiKey(keyId: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const apiKey = await prisma.companyApiKey.update({
    where: { id: keyId },
    data: { revokedAt: new Date() },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: apiKey.companyId,
    origin: 'TEAM',
    action: 'REVOKE_COMPANY_API_KEY',
    entityType: 'CompanyApiKey',
    entityId: apiKey.id,
  });

  revalidatePath(`/empresas/${apiKey.companyId}`);
}
