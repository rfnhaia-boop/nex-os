import Link from 'next/link';
import { getCompaniesList } from '@/lib/companies/queries';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { requireRoleOrRedirect } from '@/lib/auth/pageGuards';

export default async function EmpresasPage() {
  await requireRoleOrRedirect(['TEAM', 'ADMIN']);
  const companies = await getCompaniesList();

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2">Comercial / Empresas</h1>
        <p className="text-white/50">Clientes convertidos — pacote atual e saúde digital.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.length === 0 && (
          <p className="text-white/30 text-sm">Nenhuma empresa ainda — conversões de lead aparecem aqui.</p>
        )}
        {companies.map((company) => {
          const activeSub = company.subscriptions[0];
          return (
            <Link key={company.id} href={`/empresas/${company.id}`}>
              <GlassCard hover className="border-l-4 border-l-nex-orange h-full">
                <div className="font-bold text-white/90 mb-2">{company.name}</div>
                <div className="flex items-center gap-2 flex-wrap">
                  {activeSub ? (
                    <Badge tone="green">{activeSub.package.name}</Badge>
                  ) : (
                    <Badge tone="gray">Sem assinatura ativa</Badge>
                  )}
                  {company.healthScore !== null && (
                    <Badge tone="orange">Score {company.healthScore}</Badge>
                  )}
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
