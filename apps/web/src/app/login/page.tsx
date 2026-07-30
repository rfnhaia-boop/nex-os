import { LoginForm } from '@/components/auth/LoginForm';
import { AnimatedBackground } from '@/components/ui/AnimatedBackground';

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-black relative overflow-hidden">
      <AnimatedBackground />
      <div className="absolute top-0 left-1/4 w-[800px] h-[500px] bg-[#FF6A00]/5 blur-[150px] rounded-full pointer-events-none z-0" />

      <div className="bg-[#050505]/80 backdrop-blur-3xl border border-white/5 rounded-[2rem] shadow-2xl p-10 md:p-14 w-full max-w-md flex flex-col items-center relative z-10 transition-all duration-500 hover:border-white/10">
        <div className="relative w-16 h-16 flex items-center justify-center mb-6">
          <div className="absolute inset-0 bg-[#FF6A00]/20 blur-xl rounded-full mix-blend-screen animate-pulse" />
          <span className="text-5xl font-black text-white relative z-10 select-none tracking-widest drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">X</span>
        </div>
        <h1 className="text-3xl font-black tracking-[0.2em] uppercase text-white mb-2">NEX Core</h1>
        <p className="text-white/40 text-sm font-semibold tracking-wider uppercase mb-8">Acesso Restrito</p>

        <LoginForm />
      </div>
    </div>
  );
}
