import { Badge } from '@/components/ui/Badge';

interface BlueprintItemData {
  id: string;
  criterion: string;
  problem: string;
  evidence: string | null;
  recommendation: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  estimatedImpact: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE';
  moduleKey: string | null;
}

const PRIORITY_TONE = { LOW: 'gray', MEDIUM: 'orange', HIGH: 'red' } as const;
const STATUS_TONE = { PENDING: 'gray', IN_PROGRESS: 'blue', DONE: 'green' } as const;

export function BlueprintView({ items }: { items: BlueprintItemData[] }) {
  if (items.length === 0) {
    return <p className="text-white/40 text-sm">Nenhum item ainda.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={item.id} className="border-b border-white/5 pb-3 last:border-0">
          <div className="flex justify-between items-start gap-4">
            <div>
              <div className="text-xs text-white/40 uppercase tracking-wide mb-1">
                {i + 1}. {item.criterion} {item.moduleKey && `· ${item.moduleKey}`}
              </div>
              <div className="text-white/90 font-medium text-sm">{item.problem}</div>
              <div className="text-white/60 text-sm mt-1">→ {item.recommendation}</div>
              {item.estimatedImpact && (
                <div className="text-white/40 text-xs mt-1">Impacto: {item.estimatedImpact}</div>
              )}
            </div>
            <div className="flex flex-col gap-1 items-end shrink-0">
              <Badge tone={PRIORITY_TONE[item.priority]}>{item.priority}</Badge>
              <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
