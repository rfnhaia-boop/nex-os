'use client';

import { useState, useTransition } from 'react';
import type { EvolutionQueueStatus, RequestCategory, RequestStatus } from '@prisma/client';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { respondToRequest, updateEvolutionQueueStatus } from '@/lib/requests/actions';
import {
  REQUEST_STATUS_LABEL,
  REQUEST_STATUS_TONE,
  REQUEST_STATUS_ORDER,
  REQUEST_CATEGORY_LABEL,
  EVOLUTION_QUEUE_STATUS_LABEL,
  EVOLUTION_QUEUE_STATUS_TONE,
  EVOLUTION_QUEUE_STATUS_ORDER,
  isEvolutionCategory,
} from '@/lib/requests/statusMeta';

const textareaClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors min-h-[100px]';
const selectClass =
  'bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';

export interface RequestCardData {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  category: RequestCategory;
  problemReported: string | null;
  objective: string | null;
  currentBehavior: string | null;
  desiredBehavior: string | null;
  context: string | null;
  expectedBenefit: string | null;
  businessImpact: string | null;
  aiSummary: string | null;
  evolutionQueueStatus: EvolutionQueueStatus | null;
  response: string | null;
  createdAt: Date;
  respondedBy: { name: string } | null;
  company?: { name: string };
  createdBy?: { name: string };
}

function EvolutionDetails({ request }: { request: RequestCardData }) {
  const fields: [string, string | null][] = [
    ['Problema', request.problemReported],
    ['Objetivo', request.objective],
    ['Funcionamento atual', request.currentBehavior],
    ['Funcionamento desejado', request.desiredBehavior],
    ['Contexto', request.context],
    ['Benefício esperado', request.expectedBenefit],
    ['Impacto no negócio', request.businessImpact],
  ].filter(([, value]) => Boolean(value)) as [string, string][];

  if (fields.length === 0 && !request.aiSummary) return null;

  return (
    <div className="bg-white/5 rounded-xl p-3 mb-3 space-y-2">
      {request.aiSummary && (
        <div>
          <p className="text-xs text-white/40 mb-1">Resumo (IA)</p>
          <p className="text-white/80 text-sm">{request.aiSummary}</p>
        </div>
      )}
      {fields.map(([label, value]) => (
        <div key={label}>
          <p className="text-xs text-white/40">{label}</p>
          <p className="text-white/70 text-sm">{value}</p>
        </div>
      ))}
    </div>
  );
}

export function RequestCard({ request, isTeamView }: { request: RequestCardData; isTeamView: boolean }) {
  const [showRespond, setShowRespond] = useState(false);
  const [response, setResponse] = useState(request.response ?? '');
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [isPending, startTransition] = useTransition();
  const [queueStatus, setQueueStatus] = useState<EvolutionQueueStatus | ''>(request.evolutionQueueStatus ?? '');
  const [queuePending, startQueueTransition] = useTransition();
  const isEvolution = isEvolutionCategory(request.category);

  function handleSubmitResponse() {
    startTransition(async () => {
      await respondToRequest(request.id, response, status);
      setShowRespond(false);
    });
  }

  function handleQueueStatusChange(value: EvolutionQueueStatus) {
    setQueueStatus(value);
    startQueueTransition(async () => {
      await updateEvolutionQueueStatus(request.id, value);
    });
  }

  return (
    <GlassCard className="border-l-4 border-l-nex-orange">
      <div className="flex justify-between items-start gap-4 mb-2">
        <div>
          <h3 className="font-bold text-white/90">{request.title}</h3>
          {isTeamView && request.company && (
            <p className="text-xs text-white/40 mt-0.5">
              {request.company.name} · {request.createdBy?.name}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Badge tone={REQUEST_STATUS_TONE[request.status]}>{REQUEST_STATUS_LABEL[request.status]}</Badge>
          <Badge tone="gray">{REQUEST_CATEGORY_LABEL[request.category]}</Badge>
        </div>
      </div>

      <p className="text-white/60 text-sm mb-3">{request.description}</p>
      <p className="text-white/30 text-xs mb-3">{request.createdAt.toLocaleString('pt-BR')}</p>

      {isEvolution && <EvolutionDetails request={request} />}

      {isTeamView && isEvolution && (
        <div className="flex items-center gap-3 mb-3">
          <label htmlFor={`queue-status-${request.id}`} className="text-xs text-white/40 uppercase tracking-wider">
            Evolution Queue
          </label>
          <select
            id={`queue-status-${request.id}`}
            value={queueStatus}
            disabled={queuePending}
            onChange={(e) => handleQueueStatusChange(e.target.value as EvolutionQueueStatus)}
            className={selectClass}
          >
            <option value="" disabled>
              Ainda não triado
            </option>
            {EVOLUTION_QUEUE_STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {EVOLUTION_QUEUE_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          {request.evolutionQueueStatus && (
            <Badge tone={EVOLUTION_QUEUE_STATUS_TONE[request.evolutionQueueStatus]}>
              {EVOLUTION_QUEUE_STATUS_LABEL[request.evolutionQueueStatus]}
            </Badge>
          )}
        </div>
      )}

      {request.response && (
        <div className="bg-white/5 rounded-xl p-3 text-sm mb-3">
          <p className="text-xs text-white/40 mb-1">Resposta do time{request.respondedBy && ` · ${request.respondedBy.name}`}</p>
          <p className="text-white/80">{request.response}</p>
        </div>
      )}

      {isTeamView && !showRespond && (
        <Button variant="ghost" onClick={() => setShowRespond(true)}>
          {request.response ? 'Editar resposta' : 'Responder'}
        </Button>
      )}

      {isTeamView && showRespond && (
        <div className="space-y-3">
          <textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            className={textareaClass}
            placeholder="Escreve a resposta pro cliente"
          />
          <div className="flex items-center gap-3">
            <select value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)} className={selectClass}>
              {REQUEST_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {REQUEST_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            <Button disabled={isPending} onClick={handleSubmitResponse}>
              Salvar
            </Button>
            <Button variant="ghost" disabled={isPending} onClick={() => setShowRespond(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
