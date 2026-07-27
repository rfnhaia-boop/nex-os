'use client';

import { useAuthStore } from '@/store/authStore';
import { motion } from 'framer-motion';
import { Settings2 } from 'lucide-react';
import { useState } from 'react';

export function RoleSwitcher() {
  const { role, setRole } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="relative">
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute bottom-full right-0 mb-2 w-40 liquid-glass rounded-xl p-2 flex flex-col gap-1"
          >
            <div className="text-xs text-white/50 px-2 py-1 mb-1 font-medium">Visão atual:</div>
            {(['client', 'team', 'admin'] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRole(r);
                  setIsOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  role === r ? 'bg-nex-orange/20 text-nex-orange' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </motion.div>
        )}
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center w-12 h-12 rounded-full liquid-glass liquid-glass-hover text-white/80 hover:text-white glow-orange"
        >
          <Settings2 size={20} />
        </button>
      </div>
    </div>
  );
}
