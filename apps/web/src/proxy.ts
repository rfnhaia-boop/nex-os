import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt, SESSION_COOKIE } from '@/lib/auth/session';

// Rotas de convidado — redirecionam pra "/" se já estiver logado.
const guestOnlyRoutes = ['/login'];
// Sempre públicas, independente de sessão — nunca redirecionam.
// /api/* nunca deve redirecionar pra /login: são rotas machine-to-machine
// (chave de tracking, segredo compartilhado) que respondem JSON, não HTML.
// Cada rota sob /api/ é responsável pela própria autenticação.
const alwaysPublicPrefixes = ['/share/', '/api/'];

export default async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAlwaysPublic = alwaysPublicPrefixes.some((prefix) => path.startsWith(prefix));
  const isGuestOnly = guestOnlyRoutes.includes(path);

  if (isAlwaysPublic) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await decrypt(cookie);
  const isAuthenticated = Boolean(session?.userId);

  if (!isGuestOnly && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  if (isGuestOnly && isAuthenticated) {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
