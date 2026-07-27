'use client';

import { JOURNEY_STAGES, useProjectStore } from '@/store/projectStore';
import { motion } from 'framer-motion';

export function JourneyMap() {
  const currentStage = useProjectStore((state) => state.currentStage);
  const currentIndex = JOURNEY_STAGES.indexOf(currentStage);

  return (
    <div className="w-full liquid-glass border-b border-white/10 px-8 py-6 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex items-center justify-between relative">
        {/* Linha de fundo */}
        <div className="absolute left-0 right-0 top-1/2 h-[2px] bg-white/5 -translate-y-1/2 z-0" />
        
        {/* Linha de progresso animada */}
        <motion.div 
          className="absolute left-0 top-1/2 h-[2px] bg-nex-orange -translate-y-1/2 z-0 glow-orange"
          initial={{ width: '0%' }}
          animate={{ width: `${(currentIndex / (JOURNEY_STAGES.length - 1)) * 100}%` }}
          transition={{ duration: 1, ease: 'easeInOut' }}
        />

        {JOURNEY_STAGES.map((stage, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          
          return (
            <div key={stage} className="relative z-10 flex flex-col items-center gap-3">
              <motion.div 
                initial={false}
                animate={{
                  backgroundColor: isCompleted || isCurrent ? '#FF6A00' : '#1A1A1A',
                  borderColor: isCurrent ? '#FFFFFF' : 'transparent',
                  scale: isCurrent ? 1.2 : 1,
                }}
                className={`w-4 h-4 rounded-full border-2 transition-colors duration-500 ${
                  isCurrent ? 'glow-orange' : ''
                }`}
              />
              <span className={`text-sm font-semibold tracking-wider uppercase transition-colors duration-500 ${
                isCurrent ? 'text-white' : (isCompleted ? 'text-white/60' : 'text-white/30')
              }`}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
