import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { UserRole } from '@prisma/client';
import { decrypt, SESSION_COOKIE } from './session';
import { prisma } from '@/lib/db';

export const verifySession = cache(async () => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await decrypt(cookie);

  if (!session?.userId) {
    redirect('/login');
  }

  return session;
});

export const getCurrentUser = cache(async () => {
  const session = await verifySession();

  const user = await prisma.user.findUnique({
    where: { id: session.userId, deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      companyId: true,
      isActive: true,
      company: { select: { id: true, name: true, currentStage: true } },
    },
  });

  if (!user || !user.isActive) {
    redirect('/login');
  }

  return user;
});

/**
 * Checagem segura de autorização — usar em toda Server Action/Route Handler
 * que toca dado sensível. proxy.ts só faz checagem otimista (cookie), essa
 * função consulta o banco de verdade.
 */
export async function requireRole(...roles: UserRole[]) {
  const user = await getCurrentUser();
  if (!roles.includes(user.role)) {
    throw new Error('Não autorizado');
  }
  return user;
}
