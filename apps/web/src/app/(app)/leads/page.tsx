import Link from 'next/link';
import { getLeadsForKanban } from '@/lib/leads/queries';
import { KanbanBoard } from '@/components/leads/KanbanBoard';
import { Button } from '@/components/ui/Button';
import { requireRoleOrRedirect } from '@/lib/auth/pageGuards';

export default async function LeadsPage() {
  await requireRoleOrRedirect(['TEAM', 'ADMIN']);
  const leads = await getLeadsForKanban();

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-widest uppercase mb-2">Comercial / Leads</h1>
          <p className="text-white/50">Pipeline de prospects — da análise estratégica até a conversão.</p>
        </div>
        <Link href="/leads/new">
          <Button>Novo Lead</Button>
        </Link>
      </div>

      <KanbanBoard leads={leads} />
    </div>
  );
}
