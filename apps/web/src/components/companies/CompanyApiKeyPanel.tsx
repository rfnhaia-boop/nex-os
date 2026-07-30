'use client';

import { useActionState, useTransition } from 'react';
import { createCompanyApiKey, revokeCompanyApiKey } from '@/lib/companies/apiKeyActions';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const inputClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';

export interface CompanyApiKeyData {
  id: string;
  publicKey: string;
  label: string | null;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}

function RevokeButton({ keyId }: { keyId: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button variant="ghost" disabled={isPending} onClick={() => startTransition(() => revokeCompanyApiKey(keyId))}>
      {isPending ? 'Revogando...' : 'Revogar'}
    </Button>
  );
}

export function CompanyApiKeyPanel({ companyId, apiKeys }: { companyId: string; apiKeys: CompanyApiKeyData[] }) {
  const createWithCompany = createCompanyApiKey.bind(null, companyId);
  const [state, action, pending] = useActionState(createWithCompany, undefined);

  return (
    <div className="space-y-4">
      {apiKeys.length > 0 && (
        <div className="space-y-2 mb-4">
          {apiKeys.map((key) => (
            <div key={key.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0">
              <div>
                <span className="text-white/80">{key.label || 'Sem rótulo'}</span>
                <code className="text-white/40 ml-2 text-xs">{key.publicKey}</code>
                {key.lastUsedAt && (
                  <span className="text-white/30 text-xs ml-2">último uso {key.lastUsedAt.toLocaleString('pt-BR')}</span>
                )}
              </div>
              {key.revokedAt ? (
                <Badge tone="gray">Revogada</Badge>
              ) : (
                <div className="flex items-center gap-2">
                  <Badge tone="green">Ativa</Badge>
                  <RevokeButton keyId={key.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {state?.secret ? (
        <div className="liquid-glass rounded-xl p-4 space-y-2 text-sm">
          <p className="text-white/50 text-xs">
            Guarda essas duas informações agora — o secret não fica salvo em lugar nenhum, só o hash. É isso que a instância do Client Core desse cliente vai usar pra chamar a API.
          </p>
          <div>
            <span className="text-white/40">Chave pública: </span>
            <code className="text-nex-orange">{state.publicKey}</code>
          </div>
          <div>
            <span className="text-white/40">Secret: </span>
            <code className="text-nex-orange break-all">{state.secret}</code>
          </div>
        </div>
      ) : (
        <form action={action} className="space-y-3 max-w-md">
          <div>
            <label className="block text-xs text-white/50 mb-1">Rótulo (opcional)</label>
            <input name="label" placeholder="Ex: Client Core produção" className={inputClass} />
          </div>
          {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
          <Button type="submit" disabled={pending}>
            {pending ? 'Gerando...' : 'Gerar Chave'}
          </Button>
        </form>
      )}
    </div>
  );
}
