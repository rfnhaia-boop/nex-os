import { getTeamMembers } from '@/lib/leads/queries';
import { NewLeadForm } from '@/components/leads/NewLeadForm';
import { requireRoleOrRedirect } from '@/lib/auth/pageGuards';

export default async function NewLeadPage() {
  await requireRoleOrRedirect(['TEAM', 'ADMIN']);
  const teamMembers = await getTeamMembers();

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2">Novo Lead</h1>
        <p className="text-white/50">Cadastro manual — a porta de entrada comercial.</p>
      </div>

      <NewLeadForm teamMembers={teamMembers} />
    </div>
  );
}
