import 'server-only';
import * as z from 'zod';
import { getGeminiClient, GEMINI_MODEL } from '@/lib/gemini/client';
import { buildRequestSummaryPrompt } from '@/lib/gemini/requestSummaryPrompt';
import { isEvolutionCategory } from './statusMeta';
import type { RequestCategory } from '@prisma/client';

// Validação compartilhada entre a criação de Solicitação pela UI (equipe/cliente
// logados no NEX Core) e pela API do portal (Client Core, autenticado por chave).

export const REQUEST_CATEGORIES = [
  'OPERATIONAL',
  'CONTENT',
  'CORRECTION',
  'MODULE_ACTIVATION',
  'CORE_IMPROVEMENT',
  'CUSTOM_DEVELOPMENT',
  'QUESTION',
  'INCIDENT',
] as const;

export const CreateRequestSchema = z
  .object({
    title: z.string().min(1, 'Informe um título.').max(200),
    description: z.string().min(1, 'Descreve o que você precisa.').max(4000),
    category: z.enum(REQUEST_CATEGORIES),
    problemReported: z.string().max(4000).optional().or(z.literal('')),
    objective: z.string().max(4000).optional().or(z.literal('')),
    currentBehavior: z.string().max(4000).optional().or(z.literal('')),
    desiredBehavior: z.string().max(4000).optional().or(z.literal('')),
    context: z.string().max(4000).optional().or(z.literal('')),
    expectedBenefit: z.string().max(4000).optional().or(z.literal('')),
    businessImpact: z.string().max(4000).optional().or(z.literal('')),
    urgency: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().or(z.literal('')),
  })
  .refine(
    (data) =>
      !isEvolutionCategory(data.category as RequestCategory) ||
      (data.problemReported && data.objective),
    { message: 'Pra esse tipo de pedido, informe ao menos o problema e o objetivo.', path: ['problemReported'] }
  );

export async function generateRequestSummary(input: {
  title: string;
  problemReported: string;
  objective: string;
  currentBehavior?: string;
  desiredBehavior?: string;
  context?: string;
  expectedBenefit?: string;
  businessImpact?: string;
}) {
  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: buildRequestSummaryPrompt(input),
    });
    return response.text?.trim() || null;
  } catch {
    // Resumo é auxiliar, não pode bloquear a criação da solicitação se a IA falhar.
    return null;
  }
}
