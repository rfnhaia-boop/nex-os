import type { JourneyStage } from '@prisma/client';

export const JOURNEY_STAGE_ORDER: JourneyStage[] = [
  'IMPLANTACAO', 'SITE', 'GOOGLE', 'CONTEUDO', 'PERFORMANCE', 'EVOLUCAO',
];

export const JOURNEY_STAGE_LABEL: Record<JourneyStage, string> = {
  IMPLANTACAO: 'Implantação',
  SITE: 'Site',
  GOOGLE: 'Google',
  CONTEUDO: 'Conteúdo',
  PERFORMANCE: 'Performance',
  EVOLUCAO: 'Evolução',
};
