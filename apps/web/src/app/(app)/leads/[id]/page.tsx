import { notFound } from 'next/navigation';
import { getLeadById, getActivePackages } from '@/lib/leads/queries';
import { requireRoleOrRedirect } from '@/lib/auth/pageGuards';
import { LeadDashboard } from '@/components/leads/LeadDashboard';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRoleOrRedirect(['TEAM', 'ADMIN']);
  const { id } = await params;
  const [lead, packages] = await Promise.all([getLeadById(id), getActivePackages()]);

  if (!lead) {
    notFound();
  }

  const latestAnalysis = lead.analyses[0] ?? null;
  const latestBlueprint = lead.blueprint;

  return (
    <div className="pt-6 pb-24">
      <LeadDashboard 
        lead={lead} 
        packages={packages} 
        latestAnalysis={latestAnalysis} 
        latestBlueprint={latestBlueprint} 
      />
    </div>
  );
}
