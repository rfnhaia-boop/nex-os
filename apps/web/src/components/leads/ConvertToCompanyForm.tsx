'use client';

import { useState, useTransition } from 'react';
import { convertLeadToCompany } from '@/lib/leads/conversionActions';
import { Button } from '@/components/ui/Button';

const selectClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';
const inputClass = selectClass;

interface PackageOption {
  id: string;
  name: string;
}

interface ConvertToCompanyFormProps {
  leadId: string;
  packages: PackageOption[];
  defaultClientEmail: string | null;
  onConverted: (credentials: { email: string; password: string }) => void;
}

export function ConvertToCompanyForm({ leadId, packages, defaultClientEmail, onConverted }: ConvertToCompanyFormProps) {
  const [open, setOpen] = useState(false);
  const [packageId, setPackageId] = useState(packages[0]?.id ?? '');
  const [clientEmail, setClientEmail] = useState(defaultClientEmail ?? '');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} disabled={packages.length === 0}>
        Marcar como Comprou
      </Button>
    );
  }

  function handleConfirm() {
    if (!packageId || !clientEmail.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await convertLeadToCompany(leadId, packageId, clientEmail.trim());
        onConverted({ email: res.clientEmail, password: res.tempPassword });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao converter.');
      }
    });
  }

  return (
    <div className="liquid-glass rounded-xl p-4 space-y-3 max-w-sm">
      <div>
        <label htmlFor="convert-package" className="block text-xs text-white/50 mb-1">Pacote contratado</label>
        <select id="convert-package" value={packageId} onChange={(e) => setPackageId(e.target.value)} className={selectClass}>
          {packages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="convert-email" className="block text-xs text-white/50 mb-1">E-mail do cliente (login dele no Client Core)</label>
        <input
          id="convert-email"
          type="email"
          required
          value={clientEmail}
          onChange={(e) => setClientEmail(e.target.value)}
          placeholder="cliente@empresa.com"
          className={inputClass}
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-2">
        <Button disabled={isPending || !clientEmail.trim()} onClick={handleConfirm}>
          {isPending ? 'Convertendo...' : 'Confirmar Conversão'}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)} disabled={isPending}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
