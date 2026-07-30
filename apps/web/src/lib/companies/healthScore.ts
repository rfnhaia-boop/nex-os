import 'server-only';
import { prisma } from '@/lib/db';

// O Score de saúde da empresa (pós-venda) ainda não tem um cálculo próprio
// contínuo (isso é a "Fase 6 — Resultados", schema de métrica de canal ainda
// não existe). Enquanto isso, o número mais real e não-inventado que existe
// é o overallScore da Análise Estratégica que originou o Blueprint dessa
// empresa — resolvido via Lead (não via Blueprint.companyId, que pode estar
// desatualizado se a empresa foi criada fora do fluxo normal de conversão).
export async function computeCompanyHealthScore(companyId: string): Promise<number | null> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { sourceLead: { select: { id: true } } },
  });

  if (!company?.sourceLead) return null;

  const blueprint = await prisma.blueprint.findUnique({
    where: { leadId: company.sourceLead.id },
    select: { analysisId: true },
  });

  if (!blueprint) return null;

  const analysis = await prisma.strategicAnalysis.findUnique({
    where: { id: blueprint.analysisId },
    select: { structuredContent: true },
  });

  const overallScore = (analysis?.structuredContent as { overallScore?: unknown } | null)?.overallScore;

  if (typeof overallScore !== 'number' || !Number.isFinite(overallScore)) return null;

  return Math.max(0, Math.min(100, Math.round(overallScore)));
}

// Recalcula e persiste — mantém Company.healthScore sempre alinhado com a
// análise mais recente, mesmo pra empresas cuja conversão não passou pelo
// fluxo padrão (companyId do Blueprint desatualizado, por exemplo).
export async function syncCompanyHealthScore(companyId: string): Promise<number | null> {
  const healthScore = await computeCompanyHealthScore(companyId);

  await prisma.company.update({
    where: { id: companyId },
    data: { healthScore },
  });

  return healthScore;
}
