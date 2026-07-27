'use client';

import { JourneyMap } from './JourneyMap';
import { Sidebar } from './Sidebar';
import { RoleSwitcher } from '../RoleSwitcher';

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-nex-deep relative">
      {/* Luz de fundo atmosférica */}
      <div className="absolute top-0 left-1/4 w-[800px] h-[500px] bg-nex-orange/10 blur-[150px] rounded-full pointer-events-none -z-10" />

      <Sidebar />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <JourneyMap />
        
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      <RoleSwitcher />
    </div>
  );
}
