import 'server-only';
import { prisma } from '@/lib/db';
import { getGeminiClient, GEMINI_MODEL } from '@/lib/gemini/client';
import {
  buildResearchPrompt,
  buildStructuringPrompt,
  analysisResponseSchema,
  AnalysisResponseZod,
  PROMPT_VERSION,
  SCHEMA_VERSION,
} from '@/lib/gemini/strategicAnalysisPrompt';
import { writeAuditLog } from '@/lib/audit/log';
import { fetchInstagramProfile, formatInstagramProfileForPrompt } from './instagramScraper';
import { checkSiteExists, formatSiteCheckForPrompt } from './siteChecker';
import type { AnalysisSourceType, Prisma } from '@prisma/client';

interface GroundingSource {
  sourceUrl: string;
  sourceType: AnalysisSourceType;
}

function guessSourceType(url: string): AnalysisSourceType {
  if (url.includes('instagram.com')) return 'INSTAGRAM';
  if (url.includes('google.com') || url.includes('g.co')) return 'GOOGLE';
  return 'SITE';
}

interface AnalysisLeadInput {
  companyName: string;
  contactName: string;
  segment: string | null;
  knownInstagramUrl?: string | null;
  knownSiteUrl?: string | null;
  knownGoogleBusinessUrl?: string | null;
}

async function researchProspect(lead: AnalysisLeadInput) {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: buildResearchPrompt(lead),
    config: { tools: [{ googleSearch: {} }] },
  });

  const rawText = response.text ?? '';
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources: GroundingSource[] = chunks
    .map((chunk) => chunk.web?.uri)
    .filter((uri): uri is string => Boolean(uri))
    .map((uri) => ({ sourceUrl: uri, sourceType: guessSourceType(uri) }));

  // Defesa contra alucinação: se a busca não trouxe nenhuma fonte real
  // anexada, qualquer fato específico no texto (endereço, nota, @usuário)
  // não tem garantia de vir de busca de verdade — avisamos explicitamente
  // a etapa de estruturação pra ela não repassar isso como fato confirmado.
  const isGrounded = sources.length > 0;
  let text = isGrounded
    ? rawText
    : `${rawText}\n\n[AVISO DO SISTEMA: esta pesquisa não retornou nenhuma fonte de busca verificável (grounding). Qualquer dado específico acima — endereço, nota, @usuário, telefone, URL — pode não ter vindo de um resultado de busca real. Trate com desconfiança na etapa de estruturação.]`;

  // A busca do Google (acima) não consegue trazer seguidores/posts/bio do Instagram —
  // esse dado não aparece em snippet de busca. Complementamos com scraping direto do
  // perfil, que é o único jeito confiável de ter esse número real.
  if (lead.knownInstagramUrl) {
    const profile = await fetchInstagramProfile(lead.knownInstagramUrl);
    if (profile) {
      text = `${text}\n\n${formatInstagramProfileForPrompt(profile)}`;
      sources.push({ sourceUrl: lead.knownInstagramUrl, sourceType: 'INSTAGRAM' });
    }
  }

  // Mesma lógica pro site: a IA não pode confirmar sozinha que um domínio existe —
  // checagem HTTP direta é o único jeito confiável (evita o domínio "adivinhado"
  // a partir do nome da empresa, que já causou alucinação real em produção).
  if (lead.knownSiteUrl) {
    const siteCheck = await checkSiteExists(lead.knownSiteUrl);
    text = `${text}\n\n${formatSiteCheckForPrompt(siteCheck)}`;
    if (siteCheck.reachable) {
      sources.push({ sourceUrl: siteCheck.url, sourceType: 'SITE' });
    }
  }

  return { text, sources, isGrounded };
}

async function structureAnalysis(
  lead: AnalysisLeadInput,
  researchText: string,
  verifiedSourceUrls: string[]
) {
  const ai = getGeminiClient();
  const prompt = buildStructuringPrompt(lead, researchText, verifiedSourceUrls);

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: analysisResponseSchema,
    },
  });

  const rawText = response.text ?? '';
  const parsed = AnalysisResponseZod.parse(JSON.parse(rawText));

  return { prompt, rawText, parsed };
}

export async function generateStrategicAnalysis(leadId: string, generatedById: string | null) {
  const lead = await prisma.lead.findUniqueOrThrow({ where: { id: leadId } });

  const lastVersion = await prisma.strategicAnalysis.findFirst({
    where: { leadId },
    orderBy: { version: 'desc' },
    select: { version: true },
  });
  const version = (lastVersion?.version ?? 0) + 1;

  const job = await prisma.analysisJob.create({
    data: { leadId, status: 'PENDING' },
  });

  const leadInput: AnalysisLeadInput = {
    companyName: lead.companyName,
    contactName: lead.contactName,
    segment: lead.segment,
    knownInstagramUrl: lead.knownInstagramUrl,
    knownSiteUrl: lead.knownSiteUrl,
    knownGoogleBusinessUrl: lead.knownGoogleBusinessUrl,
  };

  const analysis = await prisma.strategicAnalysis.create({
    data: {
      leadId,
      jobId: job.id,
      version,
      status: 'GENERATING',
      inputData: leadInput as unknown as Prisma.InputJsonValue,
      promptSnapshot: '',
      promptVersion: PROMPT_VERSION,
      schemaVersion: SCHEMA_VERSION,
      modelName: GEMINI_MODEL,
      generatedById,
      generatedAt: new Date(),
    },
  });

  await prisma.analysisJob.update({
    where: { id: job.id },
    data: { status: 'PROCESSING', startedAt: new Date(), attempts: { increment: 1 } },
  });

  try {
    const research = await researchProspect(leadInput);
    const { prompt, rawText, parsed } = await structureAnalysis(
      leadInput,
      research.text,
      research.sources.map((s) => s.sourceUrl)
    );

    const overallScore = Math.round(
      parsed.criteria.reduce((sum, c) => sum + c.score, 0) / parsed.criteria.length
    );

    const { previousBlueprintVersion, blueprintId } = await prisma.$transaction(async (tx) => {
      await tx.strategicAnalysis.update({
        where: { id: analysis.id },
        data: {
          status: 'READY_FOR_REVIEW',
          promptSnapshot: prompt,
          rawResponse: rawText,
          structuredContent: { ...parsed, overallScore } as object,
          internalContent: research.isGrounded
            ? undefined
            : '⚠️ A pesquisa não retornou nenhuma fonte de busca verificável. Confira manualmente os dados específicos (endereço, avaliações, @usuário, telefone) antes de aprovar — podem não ser reais.',
        },
      });

      if (research.sources.length > 0) {
        await tx.analysisSource.createMany({
          data: research.sources.map((s) => ({
            analysisId: analysis.id,
            sourceUrl: s.sourceUrl,
            sourceType: s.sourceType,
          })),
        });
      }

      const previousBlueprint = await tx.blueprint.findUnique({
        where: { leadId },
        select: { id: true, version: true },
      });

      const blueprint = await tx.blueprint.upsert({
        where: { leadId },
        create: { leadId, analysisId: analysis.id, version, status: 'DRAFT' },
        update: { analysisId: analysis.id, version, status: 'DRAFT' },
      });

      if (previousBlueprint) {
        await tx.blueprintItem.deleteMany({ where: { blueprintId: blueprint.id } });
      }

      await tx.blueprintItem.createMany({
        data: parsed.blueprintItems.map((item, index) => ({
          blueprintId: blueprint.id,
          criterion: item.criterion,
          problem: item.problem,
          evidence: item.evidence,
          recommendation: item.recommendation,
          priority: item.priority,
          estimatedImpact: item.estimatedImpact,
          moduleKey: item.moduleKey ?? null,
          order: index,
        })),
      });

      await tx.analysisJob.update({
        where: { id: job.id },
        data: { status: 'SUCCEEDED', finishedAt: new Date() },
      });

      if (lead.status === 'NEW') {
        await tx.lead.update({ where: { id: leadId }, data: { status: 'ANALYSIS_GENERATED' } });
        await tx.leadActivity.create({
          data: {
            leadId,
            type: 'STATUS_CHANGE',
            previousStatus: 'NEW',
            newStatus: 'ANALYSIS_GENERATED',
            note: `Análise gerada (v${version}).`,
            createdById: generatedById ?? lead.ownerId ?? (await tx.user.findFirstOrThrow({ where: { role: 'ADMIN' } })).id,
          },
        });
      }

      return { previousBlueprintVersion: previousBlueprint?.version ?? null, blueprintId: blueprint.id };
    });

    if (generatedById) {
      await writeAuditLog({
        actorUserId: generatedById,
        origin: 'TEAM',
        action: 'GENERATE_ANALYSIS',
        entityType: 'StrategicAnalysis',
        entityId: analysis.id,
        metadata: { leadId, version },
      });

      if (previousBlueprintVersion !== null) {
        await writeAuditLog({
          actorUserId: generatedById,
          origin: 'TEAM',
          action: 'REGENERATE_BLUEPRINT',
          entityType: 'Blueprint',
          entityId: blueprintId,
          metadata: { leadId, fromVersion: previousBlueprintVersion, toVersion: version },
        });
      }
    }

    return { success: true as const, analysisId: analysis.id };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';

    await prisma.strategicAnalysis.update({
      where: { id: analysis.id },
      data: { status: 'FAILED', errorMessage },
    });
    await prisma.analysisJob.update({
      where: { id: job.id },
      data: { status: 'FAILED', errorMessage, finishedAt: new Date() },
    });

    return { success: false as const, error: errorMessage };
  }
}
