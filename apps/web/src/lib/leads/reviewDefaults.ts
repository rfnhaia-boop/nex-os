interface CriterionResult {
  criterion: string;
  score: number;
  diagnosis: string;
  recommendation: string;
}

interface StructuredContent {
  criteria: CriterionResult[];
  summary: string;
  overallScore: number;
}

// Rascunho inicial do prospectContent — o time edita antes de aprovar.
// Deliberadamente mais curto/comercial que o structuredContent interno:
// sem risk/evidence (informação de diagnóstico interno, não pro prospect).
export function buildDefaultProspectContent(structuredContent: unknown): string {
  const content = structuredContent as StructuredContent | null;
  if (!content?.criteria?.length) return '';

  const lines = [
    `Score Digital: ${content.overallScore}/100`,
    '',
    content.summary,
    '',
    ...content.criteria.map((c) => `${c.criterion} (${c.score}/100): ${c.recommendation}`),
  ];

  return lines.join('\n');
}
