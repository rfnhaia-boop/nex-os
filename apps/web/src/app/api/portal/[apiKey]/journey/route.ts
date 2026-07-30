import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { authenticatePortalRequest } from '@/lib/companies/portalAuth';
import { syncCompanyHealthScore } from '@/lib/companies/healthScore';
import { JOURNEY_STAGE_ORDER, JOURNEY_STAGE_LABEL } from '@/lib/journey/stages';

export async function GET(request: NextRequest, { params }: { params: Promise<{ apiKey: string }> }) {
  const { apiKey } = await params;
  const auth = await authenticatePortalRequest(apiKey, request.headers.get('x-nex-api-secret'));

  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const companyId = auth.companyId!;

  const company = await prisma.company.findUniqueOrThrow({
    where: { id: companyId },
    select: {
      id: true,
      name: true,
      currentStage: true,
      subscriptions: {
        where: { status: 'ACTIVE' },
        orderBy: { startedAt: 'desc' },
        take: 1,
        select: { package: { select: { name: true } } },
      },
    },
  });

  // Recalcula a cada leitura — mantém o Score alinhado com a análise mais
  // recente mesmo pra empresas cuja conversão não passou pelo fluxo padrão
  // (nunca inventa valor: fica null se não houver análise vinculada).
  const healthScore = await syncCompanyHealthScore(companyId);

  return NextResponse.json({
    companyId: company.id,
    companyName: company.name,
    packageName: company.subscriptions[0]?.package.name ?? null,
    currentStage: company.currentStage,
    healthScore,
    stages: JOURNEY_STAGE_ORDER.map((stage) => ({ key: stage, label: JOURNEY_STAGE_LABEL[stage] })),
  });
}
