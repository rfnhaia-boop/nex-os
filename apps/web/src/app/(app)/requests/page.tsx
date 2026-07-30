import { getCurrentUser } from '@/lib/auth/dal';
import { getRequestsForCurrentUser } from '@/lib/requests/queries';
import { NewRequestForm } from '@/components/requests/NewRequestForm';
import { RequestCard } from '@/components/requests/RequestCard';
import { GlassCard } from '@/components/ui/GlassCard';

export default async function RequestsPage() {
  const [user, requests] = await Promise.all([getCurrentUser(), getRequestsForCurrentUser()]);
  const isTeamView = user.role === 'TEAM' || user.role === 'ADMIN';

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2">Solicitações</h1>
        <p className="text-white/50">
          {isTeamView
            ? 'Pedidos de alteração de todos os clientes.'
            : 'Peça uma alteração e acompanhe a resposta do time.'}
        </p>
      </div>

      {!isTeamView && (
        <GlassCard>
          <h2 className="text-sm font-bold uppercase tracking-wider text-white/70 mb-4">Nova Solicitação</h2>
          <NewRequestForm />
        </GlassCard>
      )}

      <div className="space-y-4">
        {requests.length === 0 && (
          <p className="text-white/30 text-sm">Nenhuma solicitação ainda.</p>
        )}
        {requests.map((request) => (
          <RequestCard key={request.id} request={request} isTeamView={isTeamView} />
        ))}
      </div>
    </div>
  );
}
