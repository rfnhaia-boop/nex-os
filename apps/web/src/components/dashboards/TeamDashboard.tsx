'use client';

import { JOURNEY_STAGES, JourneyStage, useProjectStore } from '@/store/projectStore';
import { motion } from 'framer-motion';

export function TeamDashboard() {
  const { currentStage, digitalScore, siteMetrics, setCurrentStage, setDigitalScore, updateSiteMetrics } = useProjectStore();

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
      className="space-y-8 pb-20"
    >
      <div>
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2">Visão NEX / Produção</h1>
        <p className="text-white/50">Controle do ecossistema do cliente (Empresa X)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Controle do Score */}
        <div className="liquid-glass p-6 rounded-2xl border-l-4 border-l-nex-orange">
          <h3 className="font-bold text-xl mb-6 flex items-center justify-between">
            Atualizar Score 
            <span className="text-nex-orange text-4xl font-black drop-shadow-[0_0_15px_rgba(255,106,0,0.5)]">{digitalScore}</span>
          </h3>
          <input 
            type="range" 
            min="0" max="100" 
            value={digitalScore}
            onChange={(e) => setDigitalScore(Number(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-nex-orange"
          />
        </div>

        {/* Controle da Etapa */}
        <div className="liquid-glass p-6 rounded-2xl border-l-4 border-l-white/20">
          <h3 className="font-bold text-xl mb-6">Etapa Atual da Jornada</h3>
          <div className="flex flex-wrap gap-2">
            {JOURNEY_STAGES.map(stage => (
              <button
                key={stage}
                onClick={() => setCurrentStage(stage)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  currentStage === stage 
                    ? 'bg-nex-orange text-black shadow-[0_0_20px_rgba(255,106,0,0.4)] scale-105' 
                    : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        {/* Controle de Métricas */}
        <div className="liquid-glass p-6 rounded-2xl md:col-span-2">
          <h3 className="font-bold text-xl mb-6">Ajustar Métricas do Site</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm text-white/50 mb-2">Visitantes</label>
              <input 
                type="number" 
                value={siteMetrics.visitors}
                onChange={(e) => updateSiteMetrics({ visitors: Number(e.target.value) })}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-xl focus:outline-none focus:border-nex-orange transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-white/50 mb-2">Cliques</label>
              <input 
                type="number" 
                value={siteMetrics.clicks}
                onChange={(e) => updateSiteMetrics({ clicks: Number(e.target.value) })}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-xl focus:outline-none focus:border-nex-orange transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-white/50 mb-2">Velocidade</label>
              <input 
                type="number" 
                value={siteMetrics.speed}
                onChange={(e) => updateSiteMetrics({ speed: Number(e.target.value) })}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-xl focus:outline-none focus:border-nex-orange transition-colors"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
