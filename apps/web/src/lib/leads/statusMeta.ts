import type { LeadStatus } from '@prisma/client';
import type { BadgeTone } from '@/components/ui/Badge';

export const LEAD_STATUS_ORDER: LeadStatus[] = [
  'NEW',
  'ANALYSIS_GENERATED',
  'SENT_TO_PROSPECT',
  'CONTACTED',
  'PURCHASED',
  'NOT_PURCHASED',
];

export const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  NEW: 'Novo',
  ANALYSIS_GENERATED: 'Análise Gerada',
  SENT_TO_PROSPECT: 'Enviado ao Prospect',
  CONTACTED: 'Contatado',
  PURCHASED: 'Comprou',
  NOT_PURCHASED: 'Não Comprou',
};

export const LEAD_STATUS_TONE: Record<LeadStatus, BadgeTone> = {
  NEW: 'gray',
  ANALYSIS_GENERATED: 'blue',
  SENT_TO_PROSPECT: 'orange',
  CONTACTED: 'orange',
  PURCHASED: 'green',
  NOT_PURCHASED: 'red',
};

export const STATUS_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  NEW: ['ANALYSIS_GENERATED', 'CONTACTED', 'NOT_PURCHASED'],
  ANALYSIS_GENERATED: ['SENT_TO_PROSPECT', 'NOT_PURCHASED'],
  SENT_TO_PROSPECT: ['CONTACTED', 'NOT_PURCHASED'],
  CONTACTED: ['PURCHASED', 'NOT_PURCHASED'],
  PURCHASED: [],
  NOT_PURCHASED: ['NEW'],
};

// Transições de 1 clique — não incluem PURCHASED (precisa da conversão
// transacional) nem NOT_PURCHASED (precisa capturar o motivo num form).
export function quickTransitions(options: LeadStatus[]): LeadStatus[] {
  return options.filter((s) => s !== 'PURCHASED' && s !== 'NOT_PURCHASED');
}

export const LEAD_SOURCE_LABEL: Record<string, string> = {
  MANUAL: 'Manual',
  INSTAGRAM: 'Instagram',
  GOOGLE: 'Google',
  LINKEDIN: 'LinkedIn',
  REFERRAL: 'Indicação',
  WEBSITE: 'Site',
  EVENT: 'Evento',
  OTHER: 'Outro',
};
