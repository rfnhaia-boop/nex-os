import * as z from 'zod';
import { Type } from '@google/genai';

export const PROMPT_VERSION = 'v4';
export const SCHEMA_VERSION = 'v1';

export const ANALYSIS_CRITERIA = [
  'Posicionamento',
  'Marca',
  'Google',
  'Instagram',
  'Site',
  'Comunicação',
  'Conversão',
  'Autoridade',
  'Experiência do cliente',
  'Oportunidades',
] as const;

interface LeadInput {
  companyName: string;
  contactName: string;
  segment: string | null;
  knownInstagramUrl?: string | null;
  knownSiteUrl?: string | null;
  knownGoogleBusinessUrl?: string | null;
}

function buildKnownChannelsBlock(lead: LeadInput) {
  const known = [
    lead.knownInstagramUrl ? `- Instagram: ${lead.knownInstagramUrl}` : null,
    lead.knownSiteUrl ? `- Site: ${lead.knownSiteUrl}` : null,
    lead.knownGoogleBusinessUrl ? `- Google Business: ${lead.knownGoogleBusinessUrl}` : null,
  ].filter((line): line is string => Boolean(line));

  if (known.length === 0) return '';

  return `\nCANAIS JÁ CONHECIDOS (o time já confirmou que estas URLs pertencem à empresa certa — a IDENTIDADE delas está confirmada, mas isso NÃO substitui a REGRA ANTI-INVENÇÃO abaixo):
${known.join('\n')}
Você DEVE usar a ferramenta de busca pra tentar trazer resultados reais sobre cada um desses canais (ex: pesquisar o @usuário, o nome do site, trechos do conteúdo). Só pode reportar número de seguidores, contagem de posts, conteúdo de bio, avaliação ou qualquer outro dado específico desses canais se esse dado veio de um resultado de busca real que a ferramenta trouxe. Ter a URL confirmada NÃO é permissão pra estimar ou inferir esses números — se a busca não trouxer o dado específico, diga "canal confirmado como real, mas dados específicos (seguidores/posts/avaliação) não retornados pela busca" em vez de inventar um número plausível.\n`;
}

export function buildResearchPrompt(lead: LeadInput) {
  return `Você é um analista digital da NEX, uma empresa que faz auditorias estratégicas de presença digital (não é uma agência — analisa antes de vender qualquer solução).

Pesquise informações públicas reais sobre a presença digital da empresa "${lead.companyName}"${lead.segment ? ` (segmento: ${lead.segment})` : ''}, contato principal "${lead.contactName}".
${buildKnownChannelsBlock(lead)}
${lead.knownSiteUrl ? '' : `REGRA ESPECÍFICA SOBRE SITE, a mais violada até hoje: o time NÃO confirmou nenhum site pra essa empresa (não tem "Site" na lista de canais conhecidos acima). Isso significa que você NUNCA PODE "adivinhar" um domínio a partir do padrão do nome da empresa (ex: nunca monte "nomedaempresa.com.br" só porque parece plausível) — um domínio só existe pra você se ele aparecer literalmente como URL num resultado de busca real que a ferramenta trouxe. Se a busca não trouxer nenhuma URL de site com essa evidência, a resposta correta é "nenhum site oficial encontrado" — isso é um resultado válido e comum, não uma falha sua.\n`}
IMPORTANTE sobre o nome: o nome informado pode ser aproximado, informal ou incluir qualificadores que não fazem parte do nome fantasia real (ex: "Premium", "Alto Padrão", plural/singular). Antes de concluir que não existe presença digital, tente 2-3 variações do nome usando a ferramenta de busca de verdade — remova qualificadores, teste singular e plural. Mas isso NUNCA justifica inventar dado.

REGRA ANTI-INVENÇÃO, a mais importante deste prompt: cada fato específico que você reportar (endereço, nota/avaliação, número de seguidores, @ de usuário, URL, telefone, nome de produto) só pode vir de um resultado de busca que você realmente obteve — nunca de suposição, padrão típico do setor, ou "provavelmente é assim". Se depois de tentar variações do nome você não tiver 100% de certeza que a empresa encontrada é a mesma que está sendo pesquisada, diga isso explicitamente ("encontrei uma empresa de nome parecido, mas não confirmei que é a mesma") em vez de apresentar como fato. Prefira sempre dizer "não encontrado com confiança" a arriscar um dado errado — informação errada é pior que informação faltando.

Busque especificamente nestas fontes, além de busca aberta:
- Google (site oficial, Google Meu Negócio, avaliações)
- Instagram e Facebook
- Reclame Aqui (reputação e reclamações de clientes — muito relevante pra confiança local)
- LinkedIn (se for B2B ou tiver porte pra isso)
- Diretórios ou marketplaces do segmento, se existirem
- Registro público de CNPJ (Receita Federal, Serasa ou similar) — usa isso só como sinal de legitimidade/existência formal, não como presença digital em si

Busque e resuma o que encontrar sobre cada um destes pontos, sempre citando a fonte (URL) quando encontrar:
${ANALYSIS_CRITERIA.map((c) => `- ${c}`).join('\n')}

Se, mesmo tentando variações do nome e essas fontes, não encontrar informação pública suficiente sobre algum ponto, diga isso explicitamente em vez de inventar. Seja objetivo e factual — isso vai virar insumo para uma análise estruturada depois.`;
}

export function buildStructuringPrompt(lead: LeadInput, researchText: string, verifiedSourceUrls: string[]) {
  const sourcesList = verifiedSourceUrls.length > 0
    ? verifiedSourceUrls.map((u) => `- ${u}`).join('\n')
    : '(nenhuma — essa pesquisa não retornou nenhuma fonte real verificável)';

  return `Com base na pesquisa abaixo sobre a empresa "${lead.companyName}", monte a Análise Estratégica NEX estruturada.

PESQUISA:
"""
${researchText}
"""

FONTES REALMENTE VERIFICADAS NESTA PESQUISA (URLs que vieram de busca de verdade ou de checagem direta — os blocos "[DADOS REAIS ...]" no texto acima também contam como verificados mesmo sem aparecer aqui como URL):
${sourcesList}

REGRA DE OURO, mais importante que qualquer outra abaixo: qualquer afirmação específica sobre Site, Google (endereço/telefone/nota/avaliações) ou Autoridade que NÃO esteja apoiada por uma das fontes verificadas acima (ou por um bloco "[DADOS REAIS ...]") é uma afirmação NÃO CONFIRMADA. Nesse caso: o score desse critério não pode passar de 40, o diagnosis deve dizer explicitamente "não confirmado por fonte real" ou equivalente, e a evidence deve ser exatamente o que a pesquisa trouxe sem completar detalhes que não estavam lá (ex: se a pesquisa só diz "possível site encontrado" sem confirmar, não invente endereço/telefone pra acompanhar). Prefira sempre um score baixo e honesto a um score alto que você não pode sustentar com uma fonte real.

Para cada um dos 10 critérios (${ANALYSIS_CRITERIA.join(', ')}), avalie com base SOMENTE no que a pesquisa trouxe (se a pesquisa não tem dado sobre um critério, diagnosis deve dizer isso claramente e score deve refletir a falta de presença/informação, não uma nota inventada otimista).

Regras:
- score: 0 a 100, nota individual do critério.
- diagnosis: 1-2 frases objetivas.
- evidence: o que concretamente foi encontrado (ou "nenhuma evidência pública encontrada").
- risk: o que a empresa perde se não agir.
- opportunity: o que pode ganhar.
- recommendation: ação concreta e específica (nunca genérica tipo "melhorar o Instagram" — diga o quê).
- priority: LOW, MEDIUM ou HIGH.

Também gere um resumo executivo (summary) e uma lista de itens de blueprint (blueprintItems) — ações priorizadas que vão virar o plano de trabalho caso a empresa feche negócio. Cada item de blueprint deve ligar a um dos 10 critérios, ter problema, evidência, recomendação, prioridade, impacto estimado, e opcionalmente um moduleKey (ex: "ciclos-posicionamento", "site", "google", "seo") indicando qual módulo do catálogo NEX resolveria isso.

Não invente número de score "bonito" — seja rigoroso, muitas empresas pequenas vão ter score baixo em vários critérios, isso é esperado e correto.`;
}

export const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    criteria: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING },
          score: { type: Type.NUMBER },
          diagnosis: { type: Type.STRING },
          evidence: { type: Type.STRING },
          risk: { type: Type.STRING },
          opportunity: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'] },
        },
        required: ['criterion', 'score', 'diagnosis', 'evidence', 'risk', 'opportunity', 'recommendation', 'priority'],
      },
    },
    summary: { type: Type.STRING },
    blueprintItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING },
          problem: { type: Type.STRING },
          evidence: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          priority: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH'] },
          estimatedImpact: { type: Type.STRING },
          moduleKey: { type: Type.STRING },
        },
        required: ['criterion', 'problem', 'evidence', 'recommendation', 'priority', 'estimatedImpact'],
      },
    },
  },
  required: ['criteria', 'summary', 'blueprintItems'],
};

export const AnalysisResponseZod = z.object({
  criteria: z
    .array(
      z.object({
        criterion: z.string(),
        score: z.number().min(0).max(100),
        diagnosis: z.string(),
        evidence: z.string(),
        risk: z.string(),
        opportunity: z.string(),
        recommendation: z.string(),
        priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
      })
    )
    .min(1),
  summary: z.string(),
  blueprintItems: z.array(
    z.object({
      criterion: z.string(),
      problem: z.string(),
      evidence: z.string(),
      recommendation: z.string(),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
      estimatedImpact: z.string(),
      moduleKey: z.string().optional(),
    })
  ),
});

export type AnalysisResponse = z.infer<typeof AnalysisResponseZod>;
