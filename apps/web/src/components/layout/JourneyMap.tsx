'use client';

import { motion } from 'framer-motion';
import type { JourneyStage } from '@prisma/client';
import { JOURNEY_STAGE_ORDER, JOURNEY_STAGE_LABEL } from '@/lib/journey/stages';

export function JourneyMap({ currentStage }: { currentStage: JourneyStage }) {
  const currentIndex = JOURNEY_STAGE_ORDER.indexOf(currentStage);

  return (
    <div className="w-full px-8 py-8 relative z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between relative">
        {/* Linha de fundo */}
        <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white/10 -translate-y-1/2 z-0" />

        {/* Linha de progresso animada */}
        <motion.div
          className="absolute left-0 top-1/2 h-[2px] bg-[#FF6A00] -translate-y-1/2 z-0 drop-shadow-[0_0_10px_#FF6A00]"
          initial={{ width: '0%' }}
          animate={{ width: `${(currentIndex / (JOURNEY_STAGE_ORDER.length - 1)) * 100}%` }}
          transition={{ duration: 1, ease: 'easeInOut' }}
        />

        {JOURNEY_STAGE_ORDER.map((stage, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={stage} className="relative z-10 flex flex-col items-center gap-4">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: isCompleted || isCurrent ? '#FF6A00' : '#000000',
                  borderColor: isCurrent ? '#FFFFFF' : (isCompleted ? '#FF6A00' : 'rgba(255,255,255,0.2)'),
                  scale: isCurrent ? 1.4 : 1,
                  boxShadow: isCurrent ? '0 0 20px rgba(255,106,0,0.8)' : (isCompleted ? '0 0 10px rgba(255,106,0,0.3)' : 'none'),
                }}
                className="w-4 h-4 rounded-full border-2 transition-all duration-500"
              />
              <span className={`text-[11px] font-black tracking-[0.2em] uppercase transition-colors duration-500 ${
                isCurrent ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]' : (isCompleted ? 'text-white/60' : 'text-white/20')
              }`}>
                {JOURNEY_STAGE_LABEL[stage]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
