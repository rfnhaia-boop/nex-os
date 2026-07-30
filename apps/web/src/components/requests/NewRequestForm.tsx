'use client';

import { useActionState, useState } from 'react';
import { createRequest } from '@/lib/requests/actions';
import { REQUEST_CATEGORY_LABEL, REQUEST_CATEGORY_ORDER, isEvolutionCategory } from '@/lib/requests/statusMeta';
import { Button } from '@/components/ui/Button';
import type { RequestCategory } from '@prisma/client';

const inputClass =
  'w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-nex-orange transition-colors';
const selectClass = inputClass + ' [&>option]:bg-black';
const labelClass = 'block text-xs text-white/50 mb-1';

export function NewRequestForm() {
  const [state, action, pending] = useActionState(createRequest, undefined);
  const [category, setCategory] = useState<RequestCategory>('OPERATIONAL');
  const showEvolutionFields = isEvolutionCategory(category);

  return (
    <form action={action} className="space-y-3">
      <div>
        <label htmlFor="category" className={labelClass}>Tipo de solicitação</label>
        <select
          id="category"
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as RequestCategory)}
          className={selectClass}
        >
          {REQUEST_CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {REQUEST_CATEGORY_LABEL[c]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className={labelClass}>Título</label>
        <input id="title" name="title" required className={inputClass} placeholder="Ex: Trocar foto da página inicial" />
      </div>
      <div>
        <label htmlFor="description" className={labelClass}>Descrição</label>
        <textarea id="description" name="description" required rows={4} className={inputClass} placeholder="Descreve com detalhe o que você precisa" />
      </div>

      {showEvolutionFields && (
        <div className="space-y-3 border-t border-white/10 pt-4 mt-2">
          <p className="text-xs text-white/40">
            Esse tipo de pedido vira uma análise da NEX antes de qualquer mudança — quanto mais contexto, mais rápida a resposta.
          </p>
          <div>
            <label htmlFor="problemReported" className={labelClass}>Qual o problema? *</label>
            <textarea id="problemReported" name="problemReported" rows={2} className={inputClass} placeholder="O que não está funcionando ou faltando" />
          </div>
          <div>
            <label htmlFor="objective" className={labelClass}>Qual o objetivo? *</label>
            <textarea id="objective" name="objective" rows={2} className={inputClass} placeholder="O que você quer alcançar com isso" />
          </div>
          <div>
            <label htmlFor="currentBehavior" className={labelClass}>Como funciona hoje</label>
            <textarea id="currentBehavior" name="currentBehavior" rows={2} className={inputClass} />
          </div>
          <div>
            <label htmlFor="desiredBehavior" className={labelClass}>Como deveria funcionar</label>
            <textarea id="desiredBehavior" name="desiredBehavior" rows={2} className={inputClass} />
          </div>
          <div>
            <label htmlFor="context" className={labelClass}>Contexto adicional</label>
            <textarea id="context" name="context" rows={2} className={inputClass} />
          </div>
          <div>
            <label htmlFor="expectedBenefit" className={labelClass}>Benefício esperado</label>
            <textarea id="expectedBenefit" name="expectedBenefit" rows={2} className={inputClass} />
          </div>
          <div>
            <label htmlFor="businessImpact" className={labelClass}>Impacto no negócio</label>
            <textarea id="businessImpact" name="businessImpact" rows={2} className={inputClass} />
          </div>
          <div>
            <label htmlFor="urgency" className={labelClass}>Urgência</label>
            <select id="urgency" name="urgency" defaultValue="MEDIUM" className={selectClass}>
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Média</option>
              <option value="HIGH">Alta</option>
            </select>
          </div>
        </div>
      )}

      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Enviando...' : 'Enviar Solicitação'}
      </Button>
    </form>
  );
}
