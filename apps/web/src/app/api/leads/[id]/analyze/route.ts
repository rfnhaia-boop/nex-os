import { NextRequest, NextResponse } from 'next/server';
import { generateStrategicAnalysis } from '@/lib/leads/generateAnalysis';

// Disparo automatizado (não passa por sessão de navegador) — protegido por
// chave compartilhada, não pelo cookie de auth.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const secret = request.headers.get('x-nex-shared-secret');
  const expected = process.env.LEAD_ANALYZE_SHARED_SECRET;

  if (!expected || secret !== expected) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const result = await generateStrategicAnalysis(id, null);

  return NextResponse.json(result, { status: result.success ? 200 : 500 });
}
