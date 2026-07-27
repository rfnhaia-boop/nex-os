'use client';

import { useAuthStore } from '@/store/authStore';
import { motion } from 'framer-motion';
import { Activity, LayoutDashboard, Settings, LayoutList, Folder, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export function Sidebar() {
  const role = useAuthStore((state) => state.role);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Visão Geral', roles: ['client', 'team', 'admin'], path: '/' },
    { icon: LayoutList, label: 'Produção', roles: ['team', 'admin'], path: '/production' },
    { icon: Activity, label: 'Métricas', roles: ['team', 'admin', 'client'], path: '/metrics' },
    { icon: Folder, label: 'Arquivos', roles: ['team', 'admin', 'client'], path: '/files' },
    { icon: MessageSquare, label: 'Solicitações', roles: ['team', 'admin', 'client'], path: '/requests' },
    { icon: Settings, label: 'Configurações', roles: ['admin'], path: '/settings' },
  ];

  const visibleItems = menuItems.filter(item => item.roles.includes(role));

  return (
    <div className="w-20 lg:w-64 liquid-glass border-r-white/10 h-screen flex flex-col pt-6 pb-6 transition-all duration-500 relative z-50">
      {/* Símbolo X no topo, iluminado */}
      <div className="flex justify-center lg:justify-start lg:px-8 mb-12">
        <div className="relative w-10 h-10 flex items-center justify-center">
          <div className="absolute inset-0 bg-nex-orange/20 blur-xl rounded-full mix-blend-screen" />
          <span className="text-2xl font-black text-white relative z-10 select-none">X</span>
        </div>
        <span className="hidden lg:block ml-3 text-xl font-black tracking-widest self-center uppercase text-white/90">
          NEX
        </span>
      </div>

      <nav className="flex-1 flex flex-col gap-2 px-3 lg:px-4">
        {visibleItems.map((item) => (
          <Link 
            key={item.label} 
            href={item.path}
            className="flex items-center p-3 lg:px-4 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-colors group relative"
          >
            <item.icon size={22} className="group-hover:text-nex-orange transition-colors" />
            <span className="hidden lg:block ml-4 font-medium tracking-wide text-sm uppercase">
              {item.label}
            </span>
          </Link>
        ))}
      </nav>

      {/* Indicador de Role no rodapé */}
      <div className="px-4 mt-auto hidden lg:block">
        <div className="p-4 rounded-xl bg-black/50 border border-white/5 text-xs text-white/40 font-mono">
          NEX Core // {role.toUpperCase()}
        </div>
      </div>
    </div>
  );
}
