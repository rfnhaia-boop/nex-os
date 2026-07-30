'use client';

import { useTransition } from 'react';
import type { LeadStatus } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { updateLeadStatus } from '@/lib/leads/actions';
import { LEAD_STATUS_LABEL, STATUS_TRANSITIONS, quickTransitions } from '@/lib/leads/statusMeta';

export function LeadQuickActions({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const [isPending, startTransition] = useTransition();
  const nextOptions = quickTransitions(STATUS_TRANSITIONS[status]);

  if (nextOptions.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap justify-end">
      {nextOptions.map((next) => (
        <Button
          key={next}
          variant="ghost"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await updateLeadStatus(leadId, next);
            })
          }
        >
          → {LEAD_STATUS_LABEL[next]}
        </Button>
      ))}
    </div>
  );
}
