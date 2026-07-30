'use client';

import { useState, useTransition } from 'react';
import { generateAnalysisAction } from '@/lib/leads/analysisActions';
import { Button } from '@/components/ui/Button';

export function GenerateAnalysisButton({ leadId, hasAnalysis }: { leadId: string; hasAnalysis: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const result = await generateAnalysisAction(leadId);
            if (!result.success) {
              setError(result.error ?? 'Falha ao gerar análise.');
            }
          })
        }
      >
        {isPending ? 'Gerando análise (pesquisando + estruturando)...' : hasAnalysis ? 'Gerar Nova Versão' : 'Gerar Análise'}
      </Button>
      {error && <p className="text-xs text-red-400 max-w-xs text-right">{error}</p>}
    </div>
  );
}
