'use client';

import { useState, useTransition } from 'react';
import { markNotPurchased } from '@/lib/leads/actions';
import { Button } from '@/components/ui/Button';

const inputClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';

export function NotPurchasedForm({ leadId }: { leadId: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Marcar Não Comprou
      </Button>
    );
  }

  return (
    <form
      className="space-y-3 max-w-md liquid-glass rounded-xl p-4"
      action={(formData: FormData) => {
        startTransition(async () => {
          await markNotPurchased(
            leadId,
            String(formData.get('lostReason') ?? ''),
            (formData.get('nextFollowUpAt') as string) || undefined
          );
          setOpen(false);
        });
      }}
    >
      <div>
        <label className="block text-xs text-white/50 mb-1">Motivo</label>
        <input name="lostReason" required className={inputClass} />
      </div>
      <div>
        <label className="block text-xs text-white/50 mb-1">Próximo follow-up</label>
        <input name="nextFollowUpAt" type="date" className={inputClass} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending} className="text-sm">
          Confirmar
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="text-sm">
          Cancelar
        </Button>
      </div>
    </form>
  );
}
