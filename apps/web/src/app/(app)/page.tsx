import { getCurrentUser } from '@/lib/auth/dal';
import { ClientDashboard } from '@/components/dashboards/ClientDashboard';
import { TeamDashboard } from '@/components/dashboards/TeamDashboard';

export default async function Home() {
  const user = await getCurrentUser();

  if (user.role === 'TEAM' || user.role === 'ADMIN') {
    return <TeamDashboard />;
  }

  return (
    <ClientDashboard
      user={{ name: user.name, companyName: user.company?.name }}
      currentStage={user.company?.currentStage ?? 'IMPLANTACAO'}
    />
  );
}
