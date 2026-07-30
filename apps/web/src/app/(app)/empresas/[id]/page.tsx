import { notFound } from 'next/navigation';
import { getCompanyById } from '@/lib/companies/queries';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { CreateSiteForm } from '@/components/companies/CreateSiteForm';
import { StageSelector } from '@/components/companies/StageSelector';
import { CompanyApiKeyPanel } from '@/components/companies/CompanyApiKeyPanel';
import { requireRoleOrRedirect } from '@/lib/auth/pageGuards';

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRoleOrRedirect(['TEAM', 'ADMIN']);
  const { id } = await params;
  const company = await getCompanyById(id);

  if (!company) {
    notFound();
  }

  const activeSub = company.subscriptions.find((s) => s.status === 'ACTIVE');

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-tight mb-1">{company.name}</h1>
        {company.sourceLead && (
          <p className="text-white/40 text-sm">Convertida do lead: {company.sourceLead.companyName}</p>
        )}
        <div className="flex items-center gap-2 mt-3">
          {activeSub ? (
            <Badge tone="green">{activeSub.package.name}</Badge>
          ) : (
            <Badge tone="gray">Sem assinatura ativa</Badge>
          )}
          {company.healthScore !== null && <Badge tone="orange">Score {company.healthScore}</Badge>}
        </div>
        <div className="mt-4">
          <StageSelector companyId={company.id} currentStage={company.currentStage} />
        </div>
      </div>

      <GlassCard>
        <h2 className="text-lg font-bold uppercase tracking-wider text-white/90 mb-4">Histórico de Pacote</h2>
        <div className="space-y-2">
          {company.subscriptions.map((sub) => (
            <div key={sub.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0">
              <span className="text-white/80">{sub.package.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-white/40 text-xs">{sub.startedAt.toLocaleDateString('pt-BR')}</span>
                <Badge tone={sub.status === 'ACTIVE' ? 'green' : 'gray'}>{sub.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="text-lg font-bold uppercase tracking-wider text-white/90 mb-4">
          Sites — Inteligência do Site (fundação)
        </h2>

        {company.sites.length > 0 && (
          <div className="space-y-2 mb-6">
            {company.sites.map((site) => (
              <div key={site.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0">
                <div>
                  <span className="text-white/80">{site.name}</span>
                  <span className="text-white/40 ml-2">{site.domain}</span>
                </div>
                <Badge tone={site.status === 'ACTIVE' ? 'green' : 'gray'}>{site.status}</Badge>
              </div>
            ))}
          </div>
        )}

        <CreateSiteForm companyId={company.id} />
      </GlassCard>

      <GlassCard>
        <h2 className="text-lg font-bold uppercase tracking-wider text-white/90 mb-1">Chave do Client Core</h2>
        <p className="text-white/40 text-xs mb-4">
          A instância do Client Core dessa empresa usa essa chave pra puxar dado do NEX Core (jornada, solicitações).
        </p>
        <CompanyApiKeyPanel companyId={company.id} apiKeys={company.apiKeys} />
      </GlassCard>
    </div>
  );
}
