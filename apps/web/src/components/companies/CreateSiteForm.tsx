'use client';

import { useActionState } from 'react';
import { createSite } from '@/lib/sites/actions';
import { Button } from '@/components/ui/Button';

const inputClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';

export function CreateSiteForm({ companyId }: { companyId: string }) {
  const [state, action, pending] = useActionState(createSite, undefined);

  if (state?.trackingSecret) {
    return (
      <div className="liquid-glass rounded-xl p-4 space-y-2 text-sm">
        <p className="text-white/50 text-xs">
          Guarda essas duas informações agora — o secret não fica salvo em lugar nenhum, só o hash.
        </p>
        <div>
          <span className="text-white/40">Chave pública: </span>
          <code className="text-nex-orange">{state.publicTrackingKey}</code>
        </div>
        <div>
          <span className="text-white/40">Secret: </span>
          <code className="text-nex-orange break-all">{state.trackingSecret}</code>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3 max-w-md">
      <input type="hidden" name="companyId" value={companyId} />
      <div>
        <label className="block text-xs text-white/50 mb-1">Nome do site</label>
        <input name="name" required className={inputClass} />
      </div>
      <div>
        <label className="block text-xs text-white/50 mb-1">Domínio (ex: clinica.com.br)</label>
        <input name="domain" required className={inputClass} />
      </div>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Criando...' : 'Cadastrar Site'}
      </Button>
    </form>
  );
}
