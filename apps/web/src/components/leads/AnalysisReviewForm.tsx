'use client';

import { useState, useTransition } from 'react';
import { saveAnalysisReview, approveAnalysis } from '@/lib/leads/reviewActions';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const textareaClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors min-h-[160px]';

interface AnalysisReviewFormProps {
  analysisId: string;
  status: string;
  initialProspectContent: string;
  initialInternalContent: string;
  sourceCount: number;
}

export function AnalysisReviewForm({
  analysisId,
  status,
  initialProspectContent,
  initialInternalContent,
  sourceCount,
}: AnalysisReviewFormProps) {
  const [prospectContent, setProspectContent] = useState(initialProspectContent);
  const [internalContent, setInternalContent] = useState(initialInternalContent);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [confirmedUngrounded, setConfirmedUngrounded] = useState(false);

  const canEdit = status === 'READY_FOR_REVIEW' || status === 'APPROVED';
  const isUngrounded = sourceCount === 0;

  if (!canEdit) return null;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await saveAnalysisReview(analysisId, prospectContent, internalContent);
        setSavedAt(new Date());
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao salvar.');
      }
    });
  }

  function handleApprove() {
    setError(null);
    startTransition(async () => {
      try {
        await saveAnalysisReview(analysisId, prospectContent, internalContent);
        await approveAnalysis(analysisId, confirmedUngrounded);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao aprovar.');
      }
    });
  }

  return (
    <div className="space-y-4 pt-4 border-t border-white/10">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Revisão do time</h3>
        {status === 'APPROVED' && <Badge tone="green">Aprovada</Badge>}
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">
          Conteúdo pro prospect (o único que pode ser compartilhado externamente)
        </label>
        <textarea
          value={prospectContent}
          onChange={(e) => setProspectContent(e.target.value)}
          className={textareaClass}
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-2">Notas internas (só o time vê)</label>
        <textarea
          value={internalContent}
          onChange={(e) => setInternalContent(e.target.value)}
          className={textareaClass}
        />
      </div>

      {isUngrounded && status === 'READY_FOR_REVIEW' && (
        <label className="flex items-start gap-3 text-sm text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3">
          <input
            type="checkbox"
            checked={confirmedUngrounded}
            onChange={(e) => setConfirmedUngrounded(e.target.checked)}
            className="mt-0.5 accent-nex-orange"
          />
          <span>
            Esta análise não retornou nenhuma fonte de busca real — os dados específicos (seguidores, avaliações,
            endereço etc.) podem ter sido inventados pela IA. Confirmo que checei manualmente os dados antes de
            aprovar.
          </span>
        </label>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}
      {savedAt && !error && <p className="text-xs text-white/30">Salvo às {savedAt.toLocaleTimeString('pt-BR')}</p>}

      <div className="flex gap-2">
        <Button variant="ghost" disabled={isPending} onClick={handleSave}>
          Salvar rascunho
        </Button>
        {status === 'READY_FOR_REVIEW' && (
          <Button disabled={isPending || (isUngrounded && !confirmedUngrounded)} onClick={handleApprove}>
            Aprovar
          </Button>
        )}
      </div>
    </div>
  );
}
