import { getCurrentUser } from '@/lib/auth/dal';
import { MainLayout } from '@/components/layout/MainLayout';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <MainLayout
      role={user.role}
      userName={user.name}
      companyName={user.company?.name}
    >
      {children}
    </MainLayout>
  );
}
