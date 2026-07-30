'use client';

import { useActionState } from 'react';
import { login } from '@/lib/auth/actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="w-full space-y-8 mt-6">
      <div className="relative group">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder=" "
          defaultValue="admin@nex.local"
          className="peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-2xl md:text-3xl font-medium focus:ring-0 focus:border-nex-orange transition-colors placeholder-transparent outline-none"
        />
        <label 
          htmlFor="email" 
          className="absolute left-0 -top-6 text-sm font-semibold tracking-widest uppercase text-white/40 transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:top-2 peer-placeholder-shown:text-white/20 peer-focus:-top-6 peer-focus:text-sm peer-focus:text-nex-orange cursor-text"
        >
          E-mail
        </label>
      </div>

      <div className="relative group pt-4">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder=" "
          defaultValue="123456789012"
          className="peer w-full bg-transparent border-0 border-b-2 border-white/10 px-0 py-2 text-white text-2xl md:text-3xl font-medium focus:ring-0 focus:border-nex-orange transition-colors placeholder-transparent outline-none"
        />
        <label 
          htmlFor="password" 
          className="absolute left-0 -top-2 text-sm font-semibold tracking-widest uppercase text-white/40 transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:top-6 peer-placeholder-shown:text-white/20 peer-focus:-top-2 peer-focus:text-sm peer-focus:text-nex-orange cursor-text"
        >
          Senha
        </label>
      </div>

      {state?.error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 animate-pulse">
          {state.error}
        </p>
      )}

      <div className="pt-8">
        <button
          type="submit"
          disabled={pending}
          className="w-full relative overflow-hidden group flex items-center justify-center gap-3 bg-gradient-to-r from-[#FF6A00] to-[#FF8C33] disabled:opacity-50 disabled:cursor-not-allowed text-black font-black tracking-widest uppercase text-lg px-8 py-4 rounded-full shadow-[0_0_40px_rgba(255,106,0,0.4)] hover:shadow-[0_0_60px_rgba(255,106,0,0.8)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
        >
          {/* Brilho interno animado no hover */}
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-in-out" />
          <span className="relative z-10">{pending ? 'Conectando...' : 'Entrar no Sistema'}</span>
        </button>
      </div>
    </form>
  );
}
