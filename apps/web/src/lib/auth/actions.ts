'use server';

import * as z from 'zod';
import bcrypt from 'bcrypt';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { createSession, deleteSession } from './session';
import { verifySession } from './dal';
import { writeAuditLog } from '@/lib/audit/log';

const LoginSchema = z.object({
  email: z.string().email({ message: 'Informe um e-mail válido.' }),
  password: z.string().min(1, { message: 'Informe a senha.' }),
});

export interface LoginFormState {
  error?: string;
}

export async function login(
  _prevState: LoginFormState | undefined,
  formData: FormData
): Promise<LoginFormState> {
  const validated = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validated.success) {
    return { error: 'E-mail ou senha inválidos.' };
  }

  const { email, password } = validated.data;

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase(), deletedAt: null },
  });

  // Mesma mensagem genérica em ambos os casos — não revela se o e-mail existe.
  if (!user || !user.isActive) {
    return { error: 'Credenciais inválidas.' };
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return { error: 'Credenciais inválidas.' };
  }

  await createSession({
    userId: user.id,
    role: user.role,
    companyId: user.companyId,
  });

  await writeAuditLog({
    actorUserId: user.id,
    companyId: user.companyId,
    origin: user.role === 'CLIENT' ? 'CLIENT' : 'TEAM',
    action: 'LOGIN',
    entityType: 'User',
    entityId: user.id,
  });

  redirect('/');
}

export async function logout() {
  const session = await verifySession();

  await writeAuditLog({
    actorUserId: session.userId,
    companyId: session.companyId,
    origin: session.role === 'CLIENT' ? 'CLIENT' : 'TEAM',
    action: 'LOGOUT',
    entityType: 'User',
    entityId: session.userId,
  });

  await deleteSession();
  redirect('/login');
}
