import { ReactNode } from 'react';

export type BadgeTone = 'gray' | 'orange' | 'green' | 'red' | 'blue';

const TONE_CLASSES: Record<BadgeTone, string> = {
  gray: 'bg-white/5 text-white/60 border-white/10',
  orange: 'bg-nex-orange/10 text-nex-orange border-nex-orange/20',
  green: 'bg-green-500/10 text-green-400 border-green-500/20',
  red: 'bg-red-500/10 text-red-400 border-red-500/20',
  blue: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

export function Badge({ children, tone = 'gray' }: BadgeProps) {
  return (
    <span
      className={`text-xs px-2 py-1 rounded-md font-mono border inline-flex items-center gap-1 ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
