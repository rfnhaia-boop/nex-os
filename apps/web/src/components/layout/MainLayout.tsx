import { Navbar } from './Navbar';
import { AnimatedBackground } from '@/components/ui/AnimatedBackground';
import type { UserRole } from '@prisma/client';

interface MainLayoutProps {
  children: React.ReactNode;
  role: UserRole;
  userName: string;
  companyName?: string;
}

export function MainLayout({ children, role, userName, companyName }: MainLayoutProps) {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-black relative">
      <AnimatedBackground />
      {/* Luz de fundo atmosférica centralizada na tela */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[#FF6A00]/5 blur-[150px] rounded-full pointer-events-none z-0" />

      {/* Navegação Fixa no Topo */}
      <Navbar role={role} userName={userName} companyName={companyName} />

      <main className="flex-1 flex flex-col w-full h-full overflow-hidden relative z-10">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
