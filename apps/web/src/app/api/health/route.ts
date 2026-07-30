import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Sem autenticação de propósito — usado por monitoramento externo (uptime
// checks, load balancer). Não expõe dado nenhum, só confirma que o processo
// está de pé e consegue falar com o banco.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch {
    return NextResponse.json(
      { status: 'error', db: 'disconnected', timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }
}
