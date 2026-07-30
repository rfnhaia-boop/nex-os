'use client';

import { useState, useTransition } from 'react';
import { createShareLink, revokeShareLink } from '@/lib/leads/shareActions';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface ShareRow {
  id: string;
  createdAt: Date;
  expiresAt: Date | null;
  revokedAt: Date | null;
  viewCount: number;
}

export function ShareLinkPanel({ analysisId, shares }: { analysisId: string; shares: ShareRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [newUrl, setNewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleCreate() {
    setError(null);
    startTransition(async () => {
      try {
        const { token } = await createShareLink(analysisId);
        setNewUrl(`${window.location.origin}/share/${token}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro ao gerar link.');
      }
    });
  }

  function handleRevoke(shareId: string) {
    startTransition(async () => {
      await revokeShareLink(shareId);
      if (newUrl) setNewUrl(null);
    });
  }

  return (
    <div className="space-y-3 pt-4 border-t border-white/10">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">Link compartilhável</h3>
        <Button variant="ghost" disabled={isPending} onClick={handleCreate}>
          Gerar link
        </Button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {newUrl && (
        <div className="bg-black/50 border border-nex-orange/30 rounded-xl p-3 text-sm">
          <p className="text-white/50 text-xs mb-1">
            Copia agora — esse link não fica salvo em lugar nenhum, só pode ser gerado de novo (revogando este).
          </p>
          <code className="text-nex-orange break-all">{newUrl}</code>
        </div>
      )}

      {shares.length > 0 && (
        <div className="space-y-2">
          {shares.map((share) => {
            const isRevoked = Boolean(share.revokedAt);
            const isExpired = share.expiresAt ? share.expiresAt < new Date() : false;
            const isActive = !isRevoked && !isExpired;
            return (
              <div key={share.id} className="flex items-center justify-between text-xs bg-white/5 rounded-lg px-3 py-2">
                <div className="text-white/50">
                  Criado {share.createdAt.toLocaleDateString('pt-BR')} · {share.viewCount} visualizações
                  {share.expiresAt && ` · expira ${share.expiresAt.toLocaleDateString('pt-BR')}`}
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={isActive ? 'green' : 'gray'}>
                    {isRevoked ? 'Revogado' : isExpired ? 'Expirado' : 'Ativo'}
                  </Badge>
                  {isActive && (
                    <Button variant="ghost" disabled={isPending} onClick={() => handleRevoke(share.id)} className="text-xs px-2 py-1">
                      Revogar
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
