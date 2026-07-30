import { ReactNode, HTMLAttributes } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export function GlassCard({ children, hover, className = '', ...rest }: GlassCardProps) {
  return (
    <div
      className={`liquid-glass rounded-2xl p-6 ${hover ? 'liquid-glass-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
