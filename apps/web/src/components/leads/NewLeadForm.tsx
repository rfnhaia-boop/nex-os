'use client';

import { useActionState } from 'react';
import { createLead } from '@/lib/leads/actions';
import { LEAD_SOURCE_LABEL } from '@/lib/leads/statusMeta';
import { motion } from 'framer-motion';

const inputWrapperClass = "relative group";
const inputClass = "peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-xl md:text-2xl font-light focus:ring-0 focus:border-[#FF6A00] transition-colors placeholder-transparent outline-none";
const labelClass = "absolute left-0 -top-5 text-[10px] md:text-xs font-semibold tracking-widest uppercase text-white/40 transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:top-2 peer-placeholder-shown:text-white/20 peer-focus:-top-5 peer-focus:text-[10px] md:peer-focus:text-xs peer-focus:text-[#FF6A00] cursor-text pointer-events-none";

const selectClass = "peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white/80 text-xl md:text-2xl font-light focus:ring-0 focus:border-[#FF6A00] transition-colors outline-none appearance-none [&>option]:bg-black [&>option]:text-white";

interface NewLeadFormProps {
  teamMembers: { id: string; name: string }[];
}

export function NewLeadForm({ teamMembers }: NewLeadFormProps) {
  const [state, action, pending] = useActionState(createLead, undefined);

  return (
    <motion.form 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      action={action} 
      className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 md:p-12 rounded-[2rem] hover:border-white/10 transition-colors duration-500 max-w-4xl space-y-12 mt-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        
        <div className={inputWrapperClass}>
          <input id="companyName" name="companyName" required placeholder=" " className={inputClass} />
          <label htmlFor="companyName" className={labelClass}>Nome da empresa</label>
        </div>
        
        <div className={inputWrapperClass}>
          <input id="contactName" name="contactName" required placeholder=" " className={inputClass} />
          <label htmlFor="contactName" className={labelClass}>Nome do contato</label>
        </div>
        
        <div className={inputWrapperClass}>
          <input id="contactEmail" name="contactEmail" type="email" placeholder=" " className={inputClass} />
          <label htmlFor="contactEmail" className={labelClass}>E-mail do contato</label>
        </div>
        
        <div className={inputWrapperClass}>
          <input id="contactPhone" name="contactPhone" placeholder=" " className={inputClass} />
          <label htmlFor="contactPhone" className={labelClass}>Telefone/WhatsApp</label>
        </div>
        
        <div className={inputWrapperClass}>
          <input id="segment" name="segment" placeholder=" " className={inputClass} />
          <label htmlFor="segment" className={labelClass}>Segmento</label>
        </div>
        
        <div className="relative group">
          <select id="source" name="source" defaultValue="MANUAL" className={selectClass}>
            {Object.entries(LEAD_SOURCE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor="source" className="absolute left-0 -top-5 text-[10px] md:text-xs font-semibold tracking-widest uppercase text-white/40">Origem</label>
        </div>
        
        <div className="relative group md:col-span-2">
          <select id="ownerId" name="ownerId" defaultValue="" className={selectClass}>
            <option value="">Eu mesmo</option>
            {teamMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <label htmlFor="ownerId" className="absolute left-0 -top-5 text-[10px] md:text-xs font-semibold tracking-widest uppercase text-white/40">Responsável</label>
        </div>
      </div>

      <div className="space-y-6 pt-4 border-t border-white/5">
        <p className="text-[10px] md:text-xs font-semibold tracking-widest uppercase text-white/30">
          Canais já conhecidos (opcional) — se o time já sabe os links certos, a análise verifica direto neles
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          <div className={inputWrapperClass}>
            <input id="knownInstagramUrl" name="knownInstagramUrl" type="url" placeholder=" " className={inputClass} />
            <label htmlFor="knownInstagramUrl" className={labelClass}>URL do Instagram</label>
          </div>

          <div className={inputWrapperClass}>
            <input id="knownSiteUrl" name="knownSiteUrl" type="url" placeholder=" " className={inputClass} />
            <label htmlFor="knownSiteUrl" className={labelClass}>URL do site</label>
          </div>

          <div className={inputWrapperClass}>
            <input id="knownGoogleBusinessUrl" name="knownGoogleBusinessUrl" type="url" placeholder=" " className={inputClass} />
            <label htmlFor="knownGoogleBusinessUrl" className={labelClass}>URL do Google Business</label>
          </div>
        </div>
      </div>

      {state?.error && (
        <p className="text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-pulse">
          {state.error}
        </p>
      )}

      <div className="pt-6">
        <button
          type="submit"
          disabled={pending}
          className="w-full md:w-auto min-w-[280px] relative overflow-hidden group flex items-center justify-center gap-3 bg-gradient-to-r from-[#FF6A00] to-[#FF8C33] disabled:opacity-50 disabled:cursor-not-allowed text-black font-black tracking-widest uppercase text-lg px-10 py-5 rounded-full shadow-[0_0_40px_rgba(255,106,0,0.4)] hover:shadow-[0_0_60px_rgba(255,106,0,0.8)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
          <span className="relative z-10">{pending ? 'Criando...' : 'Criar Lead'}</span>
        </button>
      </div>
    </motion.form>
  );
}
