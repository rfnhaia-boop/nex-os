'use server';

import * as z from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';
import { writeAuditLog } from '@/lib/audit/log';
import { STATUS_TRANSITIONS } from './statusMeta';
import type { LeadSource, LeadStatus } from '@prisma/client';

const CreateLeadSchema = z.object({
  companyName: z.string().min(1, 'Informe o nome da empresa.'),
  contactName: z.string().min(1, 'Informe o nome do contato.'),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional().or(z.literal('')),
  segment: z.string().optional().or(z.literal('')),
  knownInstagramUrl: z.string().url().optional().or(z.literal('')),
  knownSiteUrl: z.string().url().optional().or(z.literal('')),
  knownGoogleBusinessUrl: z.string().url().optional().or(z.literal('')),
  source: z.enum([
    'MANUAL',
    'INSTAGRAM',
    'GOOGLE',
    'LINKEDIN',
    'REFERRAL',
    'WEBSITE',
    'EVENT',
    'OTHER',
  ]),
  ownerId: z.string().optional().or(z.literal('')),
});

export interface LeadFormState {
  error?: string;
}

export async function createLead(
  _prevState: LeadFormState | undefined,
  formData: FormData
): Promise<LeadFormState> {
  const user = await requireRole('TEAM', 'ADMIN');

  const validated = CreateLeadSchema.safeParse({
    companyName: formData.get('companyName'),
    contactName: formData.get('contactName'),
    contactEmail: formData.get('contactEmail'),
    contactPhone: formData.get('contactPhone'),
    segment: formData.get('segment'),
    knownInstagramUrl: formData.get('knownInstagramUrl'),
    knownSiteUrl: formData.get('knownSiteUrl'),
    knownGoogleBusinessUrl: formData.get('knownGoogleBusinessUrl'),
    source: formData.get('source'),
    ownerId: formData.get('ownerId'),
  });

  if (!validated.success) {
    return { error: validated.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  const data = validated.data;

  const lead = await prisma.lead.create({
    data: {
      companyName: data.companyName,
      contactName: data.contactName,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      segment: data.segment || null,
      knownInstagramUrl: data.knownInstagramUrl || null,
      knownSiteUrl: data.knownSiteUrl || null,
      knownGoogleBusinessUrl: data.knownGoogleBusinessUrl || null,
      source: data.source as LeadSource,
      ownerId: data.ownerId || user.id,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead.id,
      type: 'NOTE',
      note: 'Lead criado.',
      newStatus: lead.status,
      createdById: user.id,
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    action: 'CREATE',
    entityType: 'Lead',
    entityId: lead.id,
  });

  revalidatePath('/leads');
  redirect(`/leads/${lead.id}`);
}

export async function updateLeadStatus(leadId: string, newStatus: LeadStatus, note?: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const lead = await prisma.lead.findUniqueOrThrow({ where: { id: leadId } });

  if (!STATUS_TRANSITIONS[lead.status].includes(newStatus)) {
    throw new Error(`Transição de ${lead.status} para ${newStatus} não é permitida.`);
  }

  if (newStatus === 'PURCHASED') {
    throw new Error('Use convertLeadToCompany para marcar como comprado — precisa criar Company/Subscription junto.');
  }

  if (newStatus === 'NOT_PURCHASED') {
    throw new Error('Use markNotPurchased — precisa capturar o motivo.');
  }

  await prisma.$transaction([
    prisma.lead.update({ where: { id: leadId }, data: { status: newStatus } }),
    prisma.leadActivity.create({
      data: {
        leadId,
        type: 'STATUS_CHANGE',
        previousStatus: lead.status,
        newStatus,
        note,
        createdById: user.id,
      },
    }),
  ]);

  await writeAuditLog({
    actorUserId: user.id,
    action: 'STATUS_CHANGE',
    entityType: 'Lead',
    entityId: leadId,
    metadata: { from: lead.status, to: newStatus },
  });

  revalidatePath('/leads');
  revalidatePath(`/leads/${leadId}`);
}

export async function markNotPurchased(leadId: string, lostReason: string, nextFollowUpAt?: string) {
  const user = await requireRole('TEAM', 'ADMIN');
  const lead = await prisma.lead.findUniqueOrThrow({ where: { id: leadId } });

  await prisma.$transaction([
    prisma.lead.update({
      where: { id: leadId },
      data: {
        status: 'NOT_PURCHASED',
        lostReason,
        nextFollowUpAt: nextFollowUpAt ? new Date(nextFollowUpAt) : null,
      },
    }),
    prisma.leadActivity.create({
      data: {
        leadId,
        type: 'STATUS_CHANGE',
        previousStatus: lead.status,
        newStatus: 'NOT_PURCHASED',
        note: lostReason,
        createdById: user.id,
      },
    }),
  ]);

  await writeAuditLog({
    actorUserId: user.id,
    action: 'MARK_NOT_PURCHASED',
    entityType: 'Lead',
    entityId: leadId,
    metadata: { lostReason, nextFollowUpAt },
  });

  revalidatePath('/leads');
  revalidatePath(`/leads/${leadId}`);
}
