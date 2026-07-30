interface EvolutionRequestInput {
  title: string;
  problemReported: string;
  objective: string;
  currentBehavior?: string | null;
  desiredBehavior?: string | null;
  context?: string | null;
  expectedBenefit?: string | null;
  businessImpact?: string | null;
}

export function buildRequestSummaryPrompt(input: EvolutionRequestInput) {
  return `Resuma o pedido de evolução abaixo em no máximo 4 frases objetivas, pra um time interno decidir rapidamente se é algo que já existe (só ativar módulo), uma melhoria geral (vira roadmap do Core), ou algo específico daquele cliente (precisa de proposta). Não invente informação que não está no texto — se algum campo estiver vazio, ignore-o, não presuma o que não foi dito.

Título: ${input.title}
Problema relatado: ${input.problemReported}
Objetivo: ${input.objective}
${input.currentBehavior ? `Funcionamento atual: ${input.currentBehavior}\n` : ''}${input.desiredBehavior ? `Funcionamento desejado: ${input.desiredBehavior}\n` : ''}${input.context ? `Contexto: ${input.context}\n` : ''}${input.expectedBenefit ? `Benefício esperado: ${input.expectedBenefit}\n` : ''}${input.businessImpact ? `Impacto no negócio: ${input.businessImpact}\n` : ''}
Responda só com o resumo, sem introdução nem título.`;
}
