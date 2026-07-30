import 'server-only';
import { redirect } from 'next/navigation';
import type { UserRole } from '@prisma/client';
import { getCurrentUser } from './dal';

/**
 * Guarda pra usar no topo de Server Components de página (não em Server
 * Actions/queries — lá o requireRole() de dal.ts, que lança erro, continua
 * certo). Aqui um acesso indevido deve redirecionar de volta pra "/" com
 * elegância, não estourar a tela de erro do Next.js.
 */
export async function requireRoleOrRedirect(roles: UserRole[], redirectTo = '/') {
  const user = await getCurrentUser();
  if (!roles.includes(user.role)) {
    redirect(redirectTo);
  }
  return user;
}
