import 'server-only';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';

export async function getLeadsForKanban() {
  await requireRole('TEAM', 'ADMIN');

  return prisma.lead.findMany({
    where: { deletedAt: null },
    include: {
      owner: { select: { id: true, name: true } },
      analyses: {
        orderBy: { version: 'desc' },
        take: 1,
        select: { id: true, status: true, version: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getLeadById(id: string) {
  await requireRole('TEAM', 'ADMIN');

  return prisma.lead.findUnique({
    where: { id, deletedAt: null },
    include: {
      owner: { select: { id: true, name: true } },
      activities: {
        orderBy: { createdAt: 'desc' },
        include: { createdBy: { select: { id: true, name: true } } },
      },
      analyses: {
        orderBy: { version: 'desc' },
        include: {
          generatedBy: { select: { id: true, name: true } },
          approvedBy: { select: { id: true, name: true } },
          sources: true,
          shares: { orderBy: { createdAt: 'desc' } },
        },
      },
      blueprint: {
        include: { items: { orderBy: { order: 'asc' } } },
      },
    },
  });
}

export async function getTeamMembers() {
  await requireRole('TEAM', 'ADMIN');

  return prisma.user.findMany({
    where: { role: { in: ['TEAM', 'ADMIN'] }, isActive: true, deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
}

export async function getActivePackages() {
  await requireRole('TEAM', 'ADMIN');

  return prisma.package.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true },
  });
}
