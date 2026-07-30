'use client';

import { Activity, LayoutDashboard, Settings, LayoutList, Folder, MessageSquare, LogOut, Briefcase, Building2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { UserRole } from '@prisma/client';
import { logout } from '@/lib/auth/actions';

interface NavbarProps {
  role: UserRole;
  userName: string;
  companyName?: string;
}

export function Navbar({ role, userName, companyName }: NavbarProps) {
  const pathname = usePathname();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Visão Geral', roles: ['CLIENT', 'TEAM', 'ADMIN'], path: '/' },
    { icon: LayoutList, label: 'Produção', roles: ['TEAM', 'ADMIN'], path: '/production' },
    { icon: Activity, label: 'Métricas', roles: ['TEAM', 'ADMIN', 'CLIENT'], path: '/metrics' },
    { icon: Folder, label: 'Arquivos', roles: ['TEAM', 'ADMIN', 'CLIENT'], path: '/files' },
    { icon: MessageSquare, label: 'Solicitações', roles: ['TEAM', 'ADMIN', 'CLIENT'], path: '/requests' },
    { icon: Briefcase, label: 'Leads', roles: ['TEAM', 'ADMIN'], path: '/leads' }, // Comercial agrupado na nav principal
    { icon: Building2, label: 'Empresas', roles: ['TEAM', 'ADMIN'], path: '/empresas' },
    { icon: Settings, label: 'Configurações', roles: ['ADMIN'], path: '/settings' },
  ];

  const visibleItems = menuItems.filter((item) => item.roles.includes(role));

  return (
    <nav className="w-full h-20 bg-[#050505]/80 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-6 lg:px-8 sticky top-0 z-50">
      
      {/* Esquerda: Logo Illuminado */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="relative w-10 h-10 flex items-center justify-center">
          <div className="absolute inset-0 bg-[#FF6A00]/20 blur-xl rounded-full mix-blend-screen" />
          <span className="text-2xl font-black text-white relative z-10 select-none drop-shadow-[0_0_10px_rgba(255,106,0,0.8)]">X</span>
        </div>
        <span className="text-xl font-black tracking-widest uppercase text-white hidden md:block">
          NEX
        </span>
      </div>

      {/* Centro: Links de Navegação — rola horizontalmente em vez de empurrar
          o usuário/logout pra fora da tela quando não cabe tudo. */}
      <div className="hidden lg:flex items-center gap-1 overflow-x-auto px-2 min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {visibleItems.map((item) => {
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.label}
              href={item.path}
              className={`relative px-3 py-2 flex items-center gap-1.5 rounded-xl text-xs xl:text-sm font-semibold tracking-wider uppercase transition-all duration-300 group overflow-hidden whitespace-nowrap shrink-0 ${
                isActive ? 'text-white' : 'text-white/40 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={18} className={`transition-colors ${isActive ? 'text-[#FF6A00]' : 'group-hover:text-[#FF6A00]'}`} />
              {item.label}

              {/* Linha indicadora inferior para o item ativo */}
              {isActive && (
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#FF6A00] shadow-[0_0_10px_#FF6A00]" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Direita: Info Usuário e Logout — nunca encolhe/some */}
      <div className="flex items-center gap-6 shrink-0">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-white/80 font-mono text-sm tracking-wide">{companyName ?? userName}</span>
          <span className="text-[#FF6A00] text-xs font-bold tracking-widest uppercase">{role}</span>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 text-white/40 hover:text-white hover:border-[#FF6A00] hover:bg-[#FF6A00]/10 transition-all duration-300"
            title="Sair"
          >
            <LogOut size={16} />
          </button>
        </form>
      </div>
    </nav>
  );
}
