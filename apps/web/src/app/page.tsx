'use client';

import { useAuthStore } from '@/store/authStore';
import { ClientDashboard } from '@/components/dashboards/ClientDashboard';
import { TeamDashboard } from '@/components/dashboards/TeamDashboard';

export default function Home() {
  const role = useAuthStore(state => state.role);

  // No MVP, Admin e Team enxergam a mesma tela de produção
  if (role === 'team' || role === 'admin') {
    return <TeamDashboard />;
  }

  // O cliente enxerga a evolução
  return <ClientDashboard />;
}
