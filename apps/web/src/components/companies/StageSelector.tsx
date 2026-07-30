'use client';

import { useTransition } from 'react';
import type { JourneyStage } from '@prisma/client';
import { updateCompanyStage } from '@/lib/companies/actions';
import { JOURNEY_STAGE_ORDER, JOURNEY_STAGE_LABEL } from '@/lib/journey/stages';

const selectClass =
  'bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';

export function StageSelector({ companyId, currentStage }: { companyId: string; currentStage: JourneyStage }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-white/40">Etapa da jornada:</span>
      <select
        value={currentStage}
        disabled={isPending}
        onChange={(e) => startTransition(() => updateCompanyStage(companyId, e.target.value as JourneyStage))}
        className={selectClass}
      >
        {JOURNEY_STAGE_ORDER.map((stage) => (
          <option key={stage} value={stage}>
            {JOURNEY_STAGE_LABEL[stage]}
          </option>
        ))}
      </select>
    </div>
  );
}
