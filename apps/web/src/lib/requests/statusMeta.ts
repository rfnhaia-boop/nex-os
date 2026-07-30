import type { EvolutionQueueStatus, RequestCategory, RequestStatus } from '@prisma/client';
import type { BadgeTone } from '@/components/ui/Badge';

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  OPEN: 'Aberta',
  IN_PROGRESS: 'Em Andamento',
  RESOLVED: 'Resolvida',
  CLOSED: 'Fechada',
};

export const REQUEST_STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  OPEN: 'orange',
  IN_PROGRESS: 'blue',
  RESOLVED: 'green',
  CLOSED: 'gray',
};

export const REQUEST_STATUS_ORDER: RequestStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export const REQUEST_CATEGORY_LABEL: Record<RequestCategory, string> = {
  OPERATIONAL: 'Operacional',
  CONTENT: 'Conteúdo',
  CORRECTION: 'Correção',
  MODULE_ACTIVATION: 'Ativação de módulo',
  CORE_IMPROVEMENT: 'Melhoria do Core',
  CUSTOM_DEVELOPMENT: 'Desenvolvimento exclusivo',
  QUESTION: 'Dúvida',
  INCIDENT: 'Incidente',
};

export const REQUEST_CATEGORY_ORDER: RequestCategory[] = [
  'OPERATIONAL',
  'CONTENT',
  'CORRECTION',
  'MODULE_ACTIVATION',
  'CORE_IMPROVEMENT',
  'CUSTOM_DEVELOPMENT',
  'QUESTION',
  'INCIDENT',
];

// Categorias que representam pedido de mudança no próprio sistema (não operação do dia a dia)
// — essas ganham os campos estruturados extras e entram na Evolution Queue.
export const EVOLUTION_CATEGORIES: RequestCategory[] = [
  'CONTENT',
  'CORRECTION',
  'MODULE_ACTIVATION',
  'CORE_IMPROVEMENT',
  'CUSTOM_DEVELOPMENT',
];

export function isEvolutionCategory(category: RequestCategory) {
  return EVOLUTION_CATEGORIES.includes(category);
}

export const EVOLUTION_QUEUE_STATUS_LABEL: Record<EvolutionQueueStatus, string> = {
  ALREADY_EXISTS: 'Já existe: ativar módulo',
  ROADMAP: 'Melhoria geral: roadmap do Core',
  CUSTOM_PROPOSAL: 'Específico do cliente: proposta adicional',
  NEEDS_MEETING: 'Precisa de reunião',
  REJECTED: 'Rejeitado',
  APPROVED: 'Aprovado',
  IN_DEVELOPMENT: 'Em desenvolvimento',
  DELIVERED: 'Entregue',
};

export const EVOLUTION_QUEUE_STATUS_TONE: Record<EvolutionQueueStatus, BadgeTone> = {
  ALREADY_EXISTS: 'blue',
  ROADMAP: 'blue',
  CUSTOM_PROPOSAL: 'orange',
  NEEDS_MEETING: 'orange',
  REJECTED: 'gray',
  APPROVED: 'green',
  IN_DEVELOPMENT: 'blue',
  DELIVERED: 'green',
};

export const EVOLUTION_QUEUE_STATUS_ORDER: EvolutionQueueStatus[] = [
  'NEEDS_MEETING',
  'ALREADY_EXISTS',
  'ROADMAP',
  'CUSTOM_PROPOSAL',
  'APPROVED',
  'IN_DEVELOPMENT',
  'DELIVERED',
  'REJECTED',
];
