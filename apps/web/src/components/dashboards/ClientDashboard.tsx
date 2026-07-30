'use client';

import { useProjectStore } from '@/store/projectStore';
import { motion } from 'framer-motion';
import { TrendingUp, MousePointerClick, Zap, Globe, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import type { JourneyStage } from '@prisma/client';
import { JourneyMap } from '@/components/layout/JourneyMap';

interface ClientDashboardProps {
  user: { name: string; companyName?: string };
  currentStage: JourneyStage;
}

export function ClientDashboard({ user, currentStage }: ClientDashboardProps) {
  const { digitalScore, siteMetrics } = useProjectStore();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 20 } }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-20">

      {/* Jornada do projeto — só existe aqui, na visão do cliente */}
      <motion.div variants={item}>
        <JourneyMap currentStage={currentStage} />
      </motion.div>

      {/* Cabeçalho */}
      <motion.div variants={item} className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">
            Olá, {user.companyName || user.name}
          </h1>
          <p className="text-white/50 text-lg">Acompanhe a evolução da sua infraestrutura digital.</p>
        </div>
      </motion.div>

      {/* Score Digital */}
      <motion.div variants={item} className="liquid-glass rounded-3xl p-8 md:p-12 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-80 bg-nex-orange/20 blur-[120px] rounded-full pointer-events-none group-hover:bg-nex-orange/30 group-hover:scale-110 transition-all duration-700 ease-out" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center md:items-start gap-8">
          <div>
            <h2 className="text-xl font-semibold text-white/60 uppercase tracking-widest mb-4">Score Digital</h2>
            <div className="flex items-baseline gap-4">
              <span className="text-7xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/40 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                {digitalScore}
              </span>
              <span className="text-2xl text-white/30 font-light">/100</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-full border border-white/10 shadow-[0_0_20px_rgba(255,106,0,0.1)]">
            <TrendingUp className="text-nex-orange animate-pulse" />
            <span className="text-white font-medium text-lg">+12 este mês</span>
          </div>
        </div>
      </motion.div>

      {/* Grid de Módulos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Módulo Site */}
        <motion.div variants={item} className="liquid-glass rounded-2xl p-6 liquid-glass-hover group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2 text-white/90">
              <Globe className="text-nex-orange group-hover:scale-110 transition-transform duration-300" size={20} /> Site
            </h3>
            <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-1 rounded-md font-mono flex items-center gap-2 shadow-[0_0_10px_rgba(74,222,128,0.2)]">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              ATIVO
            </span>
          </div>
          <div className="space-y-4 relative z-10">
            <div className="flex justify-between items-end border-b border-white/5 pb-2 group/item">
              <span className="text-white/40 text-sm group-hover/item:text-white/60 transition-colors">Visitantes</span>
              <span className="text-xl font-bold">{siteMetrics.visitors.toLocaleString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-end border-b border-white/5 pb-2 group/item">
              <span className="text-white/40 text-sm flex items-center gap-1 group-hover/item:text-white/60 transition-colors"><MousePointerClick size={14}/> Cliques</span>
              <span className="text-xl font-bold">{siteMetrics.clicks}</span>
            </div>
            <div className="flex justify-between items-end group/item">
              <span className="text-white/40 text-sm flex items-center gap-1 group-hover/item:text-white/60 transition-colors"><Zap size={14}/> Velocidade</span>
              <span className="text-xl font-bold text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.3)]">{siteMetrics.speed}%</span>
            </div>
          </div>
        </motion.div>

        {/* Outros módulos simulados */}
        <motion.div variants={item} className="liquid-glass rounded-2xl p-6 liquid-glass-hover">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2">
              Google
            </h3>
            <span className="text-xs bg-nex-orange/20 text-nex-orange px-2 py-1 rounded-md font-mono">OTIMIZANDO</span>
          </div>
          <div className="h-24 flex items-center justify-center text-white/30 text-sm text-center">
            Métricas sendo processadas para o próximo ciclo de crescimento.
          </div>
        </motion.div>
      </div>

      {/* Solicitar Alteração */}
      <motion.div variants={item} className="mt-12 flex justify-center">
        <Link
          href="/requests"
          className="flex items-center gap-3 bg-gradient-to-r from-nex-orange to-amber-600 hover:from-amber-500 hover:to-amber-500 text-black font-bold text-lg px-8 py-4 rounded-full shadow-[0_0_40px_rgba(255,106,0,0.4)] hover:shadow-[0_0_60px_rgba(255,106,0,0.6)] transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <MessageCircle />
          Solicitar Alteração
        </Link>
      </motion.div>

    </motion.div>
  );
}
