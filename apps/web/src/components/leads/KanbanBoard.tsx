'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import type { LeadStatus } from '@prisma/client';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { updateLeadStatus } from '@/lib/leads/actions';
import { LEAD_STATUS_ORDER, LEAD_STATUS_LABEL, LEAD_STATUS_TONE, LEAD_SOURCE_LABEL, STATUS_TRANSITIONS, quickTransitions } from '@/lib/leads/statusMeta';

export interface KanbanLead {
  id: string;
  companyName: string;
  contactName: string;
  source: string;
  status: LeadStatus;
  owner: { id: string; name: string } | null;
  analyses: { status: string }[];
}

export function KanbanBoard({ leads }: { leads: KanbanLead[] }) {
  const [isPending, startTransition] = useTransition();

  const byStatus = LEAD_STATUS_ORDER.map((status) => ({
    status,
    leads: leads.filter((lead) => lead.status === status),
  }));

  function handleAdvance(leadId: string, nextStatus: LeadStatus) {
    startTransition(async () => {
      await updateLeadStatus(leadId, nextStatus);
    });
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {byStatus.map(({ status, leads: columnLeads }) => (
        <div key={status} className="liquid-glass rounded-2xl p-4 flex flex-col gap-3 min-h-[200px]">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">
              {LEAD_STATUS_LABEL[status]}
            </h3>
            <span className="text-xs text-white/30 font-mono">{columnLeads.length}</span>
          </div>

          <div className="flex flex-col gap-3">
            {columnLeads.map((lead) => {
              const nextOptions = quickTransitions(STATUS_TRANSITIONS[lead.status]);
              return (
                <GlassCard key={lead.id} hover className="border-l-4 border-l-nex-orange">
                  <Link href={`/leads/${lead.id}`} className="block">
                    <div className="font-bold text-white/90">{lead.companyName}</div>
                    <div className="text-sm text-white/50">{lead.contactName}</div>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <Badge tone="gray">{LEAD_SOURCE_LABEL[lead.source] ?? lead.source}</Badge>
                      {lead.owner && <Badge tone="gray">{lead.owner.name}</Badge>}
                      {lead.analyses[0] && (
                        <Badge tone={LEAD_STATUS_TONE[status]}>análise {lead.analyses[0].status.toLowerCase()}</Badge>
                      )}
                    </div>
                  </Link>

                  {nextOptions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {nextOptions.map((next) => (
                        <Button
                          key={next}
                          variant="ghost"
                          disabled={isPending}
                          onClick={() => handleAdvance(lead.id, next)}
                          className="text-xs px-3 py-1.5"
                        >
                          → {LEAD_STATUS_LABEL[next]}
                        </Button>
                      ))}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
