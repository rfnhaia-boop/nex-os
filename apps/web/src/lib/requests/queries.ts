import 'server-only';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/dal';

export async function getRequestsForCurrentUser() {
  const user = await getCurrentUser();

  if (user.role === 'CLIENT') {
    if (!user.companyId) return [];
    return prisma.request.findMany({
      where: { companyId: user.companyId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        respondedBy: { select: { name: true } },
      },
    });
  }

  // TEAM/ADMIN veem as solicitações de todas as empresas.
  return prisma.request.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    include: {
      company: { select: { name: true } },
      createdBy: { select: { name: true } },
      respondedBy: { select: { name: true } },
    },
  });
}

// Mesmo shape da visão CLIENT acima, mas pra chamada autenticada por
// CompanyApiKey (API do portal) em vez de sessão de usuário.
export async function getRequestsByCompanyId(companyId: string) {
  return prisma.request.findMany({
    where: { companyId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    include: {
      respondedBy: { select: { name: true } },
    },
  });
}
