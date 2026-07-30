'use client';

import { JOURNEY_STAGES, JourneyStage, useProjectStore } from '@/store/projectStore';
import { motion, AnimatePresence } from 'framer-motion';

export function TeamDashboard() {
  const { currentStage, digitalScore, siteMetrics, setCurrentStage, setDigitalScore, updateSiteMetrics } = useProjectStore();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="space-y-8 pb-20 mt-4"
    >
      <div className="flex flex-col mb-8">
        <h1 className="text-4xl font-black tracking-widest uppercase mb-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">Visão NEX / Produção</h1>
        <p className="text-[#FF6A00] tracking-widest uppercase text-xs font-bold font-mono">Controle do ecossistema do cliente (Empresa X)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-20">
        {/* Controle do Score */}
        <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 rounded-[2rem] hover:border-white/10 transition-colors duration-500 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6A00]/10 blur-3xl rounded-full group-hover:bg-[#FF6A00]/20 transition-all duration-500" />
          <h3 className="font-bold text-xl mb-6 flex items-center justify-between text-white/80 uppercase tracking-widest text-sm">
            Atualizar Score 
            <motion.span 
              key={digitalScore}
              initial={{ scale: 1.5, color: '#FFFFFF' }}
              animate={{ scale: 1, color: '#FF6A00' }}
              className="text-[#FF6A00] text-5xl font-black drop-shadow-[0_0_20px_rgba(255,106,0,0.8)]"
            >
              {digitalScore}
            </motion.span>
          </h3>
          <div className="relative pt-4">
            <input 
              type="range" 
              min="0" max="100" 
              value={digitalScore}
              onChange={(e) => setDigitalScore(Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer outline-none relative z-10 
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 
              [&::-webkit-slider-thumb]:bg-black [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#FF6A00] 
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_15px_#FF6A00]
              hover:[&::-webkit-slider-thumb]:scale-110 hover:[&::-webkit-slider-thumb]:bg-[#FF6A00] transition-all"
            />
          </div>
        </div>

        {/* Controle da Etapa */}
        <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 rounded-[2rem] hover:border-white/10 transition-colors duration-500">
          <h3 className="font-bold text-xl mb-6 text-white/80 uppercase tracking-widest text-sm">Etapa Atual da Jornada</h3>
          <div className="flex flex-wrap gap-3">
            {JOURNEY_STAGES.map(stage => {
              const isActive = currentStage === stage;
              return (
                <button
                  key={stage}
                  onClick={() => setCurrentStage(stage)}
                  className={`relative px-5 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 overflow-hidden ${
                    isActive 
                      ? 'text-black shadow-[0_0_20px_rgba(255,106,0,0.4)] scale-105' 
                      : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5'
                  }`}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="activeStage"
                      className="absolute inset-0 bg-gradient-to-r from-[#FF6A00] to-[#FF8C33] z-0"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{stage}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Controle de Métricas */}
        <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 rounded-[2rem] hover:border-white/10 transition-colors duration-500 md:col-span-2">
          <h3 className="font-bold text-xl mb-8 text-white/80 uppercase tracking-widest text-sm">Ajustar Métricas do Site</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            
            {/* Visitantes */}
            <div className="relative group">
              <input 
                id="visitors"
                type="number" 
                value={siteMetrics.visitors}
                onChange={(e) => updateSiteMetrics({ visitors: Number(e.target.value) })}
                className="peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-3xl font-light focus:ring-0 focus:border-[#FF6A00] transition-colors outline-none"
              />
              <label htmlFor="visitors" className="absolute left-0 -top-6 text-xs font-semibold tracking-widest uppercase text-white/40 transition-all peer-focus:-top-6 peer-focus:text-[#FF6A00]">
                Visitantes Mensais
              </label>
            </div>
            
            {/* Cliques */}
            <div className="relative group">
              <input 
                id="clicks"
                type="number" 
                value={siteMetrics.clicks}
                onChange={(e) => updateSiteMetrics({ clicks: Number(e.target.value) })}
                className="peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-3xl font-light focus:ring-0 focus:border-[#FF6A00] transition-colors outline-none"
              />
              <label htmlFor="clicks" className="absolute left-0 -top-6 text-xs font-semibold tracking-widest uppercase text-white/40 transition-all peer-focus:-top-6 peer-focus:text-[#FF6A00]">
                Cliques (Leads)
              </label>
            </div>
            
            {/* Velocidade */}
            <div className="relative group">
              <input 
                id="speed"
                type="number" 
                value={siteMetrics.speed}
                onChange={(e) => updateSiteMetrics({ speed: Number(e.target.value) })}
                className="peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-3xl font-light focus:ring-0 focus:border-[#FF6A00] transition-colors outline-none"
              />
              <label htmlFor="speed" className="absolute left-0 -top-6 text-xs font-semibold tracking-widest uppercase text-white/40 transition-all peer-focus:-top-6 peer-focus:text-[#FF6A00]">
                Score Velocidade
              </label>
            </div>
            
          </div>
        </div>
      </div>
    </motion.div>
  );
}
