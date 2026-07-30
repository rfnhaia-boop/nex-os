'use server';

import { revalidatePath } from 'next/cache';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { syncCompanyHealthScore } from '@/lib/companies/healthScore';

function generateTempPassword() {
  // Legível o suficiente pra digitar/ditar por telefone, mas com entropia real.
  const words = ['nex', 'orbit', 'vela', 'trilha', 'norte', 'brisa', 'zenite', 'porto'];
  const word = words[Math.floor(Math.random() * words.length)];
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}@${digits}`;
}

export async function convertLeadToCompany(leadId: string, packageId: string, clientEmail: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const normalizedEmail = clientEmail.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error('Informe o e-mail do cliente pra criar o acesso dele.');
  }

  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new Error('Já existe um usuário com esse e-mail — use outro ou verifique se esse cliente já tem acesso.');
  }

  const tempPassword = generateTempPassword();
  const passwordHash = await bcrypt.hash(tempPassword, 12);

  const result = await prisma.$transaction(async (tx) => {
    // Guarda idempotente: flip atômico de status. Se outro request já
    // converteu esse lead entre o momento em que o botão foi clicado e
    // agora, count === 0 e abortamos — nunca duas Company pro mesmo Lead.
    const guard = await tx.lead.updateMany({
      where: { id: leadId, status: { not: 'PURCHASED' }, convertedCompanyId: null },
      data: { status: 'PURCHASED' },
    });

    if (guard.count === 0) {
      throw new Error('Esse lead já foi convertido (ou está sendo convertido agora).');
    }

    const lead = await tx.lead.findUniqueOrThrow({ where: { id: leadId } });

    const company = await tx.company.create({
      data: { name: lead.companyName },
    });

    await tx.subscription.create({
      data: { companyId: company.id, packageId, status: 'ACTIVE' },
    });

    await tx.blueprint.updateMany({
      where: { leadId },
      data: { companyId: company.id, status: 'ACTIVE' },
    });

    const clientUser = await tx.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: lead.contactName,
        role: 'CLIENT',
        companyId: company.id,
      },
    });

    await tx.lead.update({
      where: { id: leadId },
      data: { convertedCompanyId: company.id, convertedAt: new Date() },
    });

    await tx.leadActivity.create({
      data: {
        leadId,
        type: 'STATUS_CHANGE',
        previousStatus: lead.status === 'PURCHASED' ? 'CONTACTED' : lead.status,
        newStatus: 'PURCHASED',
        note: 'Lead convertido em Company.',
        createdById: user.id,
      },
    });

    return { companyId: company.id, clientUserId: clientUser.id };
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: result.companyId,
    origin: 'TEAM',
    action: 'CONVERT_LEAD',
    entityType: 'Company',
    entityId: result.companyId,
    metadata: { leadId, packageId },
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: result.companyId,
    origin: 'TEAM',
    action: 'CREATE_CLIENT_USER',
    entityType: 'User',
    entityId: result.clientUserId,
    metadata: { leadId, email: normalizedEmail },
  });

  // Não bloqueia a conversão se o cálculo falhar por algum motivo — o
  // healthScore fica null e é resolvido de novo na próxima leitura.
  await syncCompanyHealthScore(result.companyId).catch(() => null);

  revalidatePath(`/leads/${leadId}`);
  revalidatePath('/leads');

  return { companyId: result.companyId, clientEmail: normalizedEmail, tempPassword };
}
