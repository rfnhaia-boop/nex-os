import 'server-only';
import { prisma } from '@/lib/db';
import { requireRole } from '@/lib/auth/dal';

export async function getCompaniesList() {
  await requireRole('TEAM', 'ADMIN');

  return prisma.company.findMany({
    where: { deletedAt: null },
    include: {
      subscriptions: {
        where: { status: 'ACTIVE' },
        orderBy: { startedAt: 'desc' },
        take: 1,
        include: { package: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getCompanyById(id: string) {
  await requireRole('TEAM', 'ADMIN');

  return prisma.company.findUnique({
    where: { id, deletedAt: null },
    include: {
      subscriptions: {
        orderBy: { startedAt: 'desc' },
        include: { package: { select: { name: true } } },
      },
      sites: { orderBy: { createdAt: 'desc' } },
      apiKeys: { orderBy: { createdAt: 'desc' } },
      sourceLead: { select: { id: true, companyName: true } },
    },
  });
}
