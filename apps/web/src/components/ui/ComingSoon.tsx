import type { LucideIcon } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <GlassCard className="max-w-md text-center py-12">
        <div className="relative w-16 h-16 mx-auto mb-6 flex items-center justify-center">
          <div className="absolute inset-0 bg-nex-orange/20 blur-xl rounded-full mix-blend-screen" />
          <Icon size={32} className="text-nex-orange relative z-10" />
        </div>
        <h1 className="text-xl font-black tracking-widest uppercase text-white/90 mb-3">{title}</h1>
        <p className="text-white/40 text-sm">{description}</p>
      </GlassCard>
    </div>
  );
}
