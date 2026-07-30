'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LeadQuickActions } from '@/components/leads/LeadQuickActions';
import { ConvertToCompanyForm } from '@/components/leads/ConvertToCompanyForm';
import { NotPurchasedForm } from '@/components/leads/NotPurchasedForm';
import { GenerateAnalysisButton } from '@/components/leads/GenerateAnalysisButton';
import { BlueprintView } from '@/components/leads/BlueprintView';
import { AnalysisReviewForm } from '@/components/leads/AnalysisReviewForm';
import { ShareLinkPanel } from '@/components/leads/ShareLinkPanel';
import { buildDefaultProspectContent } from '@/lib/leads/reviewDefaults';
import { LEAD_STATUS_LABEL, LEAD_SOURCE_LABEL } from '@/lib/leads/statusMeta';
import { X } from 'lucide-react';

const ANALYSIS_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Rascunho',
  GENERATING: 'Gerando...',
  READY_FOR_REVIEW: 'Pronta pra revisão',
  APPROVED: 'Aprovada',
  SHARED: 'Compartilhada',
  FAILED: 'Falhou',
  ARCHIVED: 'Arquivada',
};

const PRIORITY_TONE = { LOW: 'text-white/40 border-white/20', MEDIUM: 'text-[#FF8C33] border-[#FF8C33]/50 shadow-[0_0_10px_rgba(255,140,51,0.2)]', HIGH: 'text-red-500 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]' } as const;

type TabType = 'ANALYSIS' | 'BLUEPRINT' | 'REVIEW' | 'TIMELINE';

export function LeadDashboard({ lead, packages, latestAnalysis, latestBlueprint }: any) {
  const [activeTab, setActiveTab] = useState<TabType>('ANALYSIS');
  const [selectedCriterion, setSelectedCriterion] = useState<any | null>(null);
  const [clientCredentials, setClientCredentials] = useState<{ email: string; password: string } | null>(null);

  // Score Styling
  const overallScore = latestAnalysis?.structuredContent?.overallScore ?? 0;
  const isHigh = overallScore >= 70;
  const isMedium = overallScore >= 40 && overallScore < 70;
  const scoreColor = isHigh ? 'text-green-400 drop-shadow-[0_0_30px_rgba(74,222,128,0.8)]' : isMedium ? 'text-[#FF6A00] drop-shadow-[0_0_30px_rgba(255,106,0,0.8)]' : 'text-red-500 drop-shadow-[0_0_30px_rgba(239,68,68,0.8)]';

  const criteria = latestAnalysis?.structuredContent?.criteria || [];

  return (
    <div className="relative min-h-[80vh]">
      
      {/* Header Compacto com Score Gigante no topo direito */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-8 relative z-20 mb-8">
        <div className="space-y-4 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border border-[#FF6A00]/30 text-[#FF6A00] bg-[#FF6A00]/10 shadow-[0_0_10px_rgba(255,106,0,0.2)]">
              {LEAD_STATUS_LABEL[lead.status as keyof typeof LEAD_STATUS_LABEL]}
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border border-white/10 text-white/50 bg-white/5">
              {LEAD_SOURCE_LABEL[lead.source] ?? lead.source}
            </span>
            {lead.owner && (
              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border border-white/10 text-white/50 bg-white/5">
                Resp: {lead.owner.name}
              </span>
            )}
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.15)] leading-none">
            {lead.companyName}
          </h1>
          
          <p className="text-white/40 text-sm md:text-base font-light tracking-wide flex items-center gap-2">
            <span className="text-white/80">{lead.contactName}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{lead.contactEmail ?? 'sem e-mail'}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{lead.contactPhone ?? 'sem telefone'}</span>
          </p>
        </div>

        {/* Grupo da Direita (Ações Rápidas + Score) */}
        <div className="flex items-center gap-8">
          <div className="flex flex-col items-end gap-3 min-w-[200px]">
            <LeadQuickActions leadId={lead.id} status={lead.status} />
            {clientCredentials ? (
              <div className="liquid-glass rounded-xl p-4 space-y-3 max-w-sm border border-green-500/30">
                <p className="text-sm font-bold text-green-400">Empresa criada com acesso do cliente</p>
                <p className="text-xs text-white/50">
                  Anote agora — essa senha só aparece uma vez. Repasse pro cliente por um canal seguro.
                </p>
                <div className="bg-black/50 rounded-lg p-3 text-sm space-y-1">
                  <p className="text-white/80">
                    <span className="text-white/40">E-mail:</span> {clientCredentials.email}
                  </p>
                  <p className="text-white/80">
                    <span className="text-white/40">Senha temporária:</span>{' '}
                    <span className="font-mono text-[#FF6A00]">{clientCredentials.password}</span>
                  </p>
                </div>
              </div>
            ) : (
              lead.status === 'CONTACTED' && (
                <ConvertToCompanyForm
                  leadId={lead.id}
                  packages={packages}
                  defaultClientEmail={lead.contactEmail}
                  onConverted={setClientCredentials}
                />
              )
            )}
            {lead.status !== 'PURCHASED' && lead.status !== 'NOT_PURCHASED' && (
              <NotPurchasedForm leadId={lead.id} />
            )}
          </div>

          {/* O Score Hero - Agora faz parte do Header Global */}
          {latestAnalysis && ['READY_FOR_REVIEW', 'APPROVED', 'SHARED'].includes(latestAnalysis.status) && (
            <div className="hidden md:flex relative flex-shrink-0 items-center justify-center pl-8 border-l border-white/10">
              <div className="absolute inset-0 bg-[#FF6A00]/5 blur-[60px] rounded-full" />
              <div className="relative z-10 flex items-baseline">
                <span className={`text-6xl lg:text-7xl font-black tracking-tighter ${scoreColor}`}>
                  {overallScore}
                </span>
                <span className="text-xl text-white/20 font-light ml-1">/100</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu Stealth */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 mb-8 border-b border-white/5 pb-4">
        {[
          { id: 'ANALYSIS', label: 'ANÁLISE (IA)' },
          { id: 'BLUEPRINT', label: 'PLANO DE AÇÃO' },
          { id: 'REVIEW', label: 'REVISÃO EQUIPE' },
          { id: 'TIMELINE', label: 'HISTÓRICO' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`relative px-5 py-2 rounded-full text-[10px] font-black tracking-widest uppercase transition-all duration-300 whitespace-nowrap overflow-hidden ${
              activeTab === tab.id 
                ? 'text-black shadow-[0_0_20px_rgba(255,106,0,0.4)] scale-105' 
                : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/5'
            }`}
          >
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeLeadTab"
                className="absolute inset-0 bg-gradient-to-r from-[#FF6A00] to-[#FF8C33] z-0"
                initial={false}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ÁREA CENTRAL DINÂMICA (Baseada na Tab) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="relative z-10"
        >
          {/* TAB: ANALYSIS */}
          {activeTab === 'ANALYSIS' && (
            <div className="space-y-8">
              {!latestAnalysis && (
                <div className="bg-white/5 border border-white/10 rounded-[2rem] p-12 text-center flex flex-col items-center gap-4">
                  <p className="text-white/30 font-light tracking-wide">Nenhuma análise estrutural foi gerada.</p>
                  <GenerateAnalysisButton leadId={lead.id} hasAnalysis={false} />
                </div>
              )}
              {latestAnalysis?.status === 'FAILED' && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-[2rem] p-8 text-red-400 font-mono">
                  FALHA NO PROCESSAMENTO: {latestAnalysis.errorMessage}
                  <div className="mt-4"><GenerateAnalysisButton leadId={lead.id} hasAnalysis={true} /></div>
                </div>
              )}
              
              {latestAnalysis && ['READY_FOR_REVIEW', 'APPROVED', 'SHARED'].includes(latestAnalysis.status) && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-white/70 text-lg font-light max-w-3xl">
                      {latestAnalysis.structuredContent.summary}
                    </p>
                    <div className="hidden lg:block"><GenerateAnalysisButton leadId={lead.id} hasAnalysis={true} /></div>
                  </div>

                  {/* Grade de Mini-cards (Botões expansíveis) */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-8">
                    {criteria.map((c: any, index: number) => (
                      <motion.button
                        key={c.criterion}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05, type: 'spring' }}
                        onClick={() => setSelectedCriterion(c)}
                        className="group relative bg-[#050505]/60 backdrop-blur-3xl border border-white/5 rounded-2xl p-5 hover:border-[#FF6A00]/50 hover:bg-white/5 transition-all duration-300 text-left flex flex-col justify-between h-[120px]"
                      >
                        <h4 className="text-sm font-bold tracking-wide text-white/80 group-hover:text-white transition-colors">{c.criterion}</h4>
                        <div className="flex justify-between items-end w-full">
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase border ${PRIORITY_TONE[c.priority as keyof typeof PRIORITY_TONE]}`}>
                            {c.priority}
                          </span>
                          <span className="text-2xl font-black text-[#FF6A00] drop-shadow-[0_0_10px_rgba(255,106,0,0.5)] group-hover:scale-110 transition-transform">
                            {c.score}
                          </span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: BLUEPRINT */}
          {activeTab === 'BLUEPRINT' && (
            <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 rounded-[2rem]">
              {latestBlueprint ? (
                <BlueprintView items={latestBlueprint.items} />
              ) : (
                <p className="text-white/30 text-center py-10 font-light">Nenhum plano de ação gerado.</p>
              )}
            </div>
          )}

          {/* TAB: REVIEW */}
          {activeTab === 'REVIEW' && (
            <div className="bg-[#050505]/60 backdrop-blur-2xl border border-white/5 shadow-2xl p-8 rounded-[2rem] space-y-8">
              {latestAnalysis && ['READY_FOR_REVIEW', 'APPROVED', 'SHARED'].includes(latestAnalysis.status) ? (
                <>
                  <AnalysisReviewForm
                    analysisId={latestAnalysis.id}
                    status={latestAnalysis.status}
                    initialProspectContent={
                      (latestAnalysis.prospectContent as string | null) ??
                      buildDefaultProspectContent(latestAnalysis.structuredContent)
                    }
                    initialInternalContent={(latestAnalysis.internalContent as string | null) ?? ''}
                    sourceCount={latestAnalysis.sources.length}
                  />
                  {(latestAnalysis.status === 'APPROVED' || latestAnalysis.status === 'SHARED') && (
                    <ShareLinkPanel analysisId={latestAnalysis.id} shares={latestAnalysis.shares} />
                  )}
                </>
              ) : (
                <p className="text-white/30 text-center py-10 font-light">Análise ainda não está pronta para revisão.</p>
              )}
            </div>
          )}

          {/* TAB: TIMELINE */}
          {activeTab === 'TIMELINE' && (
            <div className="bg-[#050505]/40 backdrop-blur-xl border border-white/5 rounded-3xl p-6 md:p-8">
              <div className="space-y-6">
                {lead.activities.length === 0 && (
                  <p className="text-white/30 font-light text-center py-10">Nenhuma atividade registrada.</p>
                )}
                {lead.activities.map((activity: any) => (
                  <div key={activity.id} className="relative pl-6 border-l-2 border-white/5 pb-6 last:pb-0">
                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-[#FF6A00] shadow-[0_0_10px_#FF6A00]" />
                    <div className="flex flex-wrap gap-2 justify-between items-center text-[10px] font-black tracking-widest uppercase text-white/40 mb-2">
                      <span className="text-[#FF6A00]">{activity.createdBy.name}</span>
                      <span className="font-mono">{activity.createdAt.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="text-white/80 text-sm font-light">
                      {activity.type === 'STATUS_CHANGE' && activity.previousStatus && activity.newStatus
                        ? <span className="font-semibold text-white">Status alterado: {LEAD_STATUS_LABEL[activity.previousStatus as keyof typeof LEAD_STATUS_LABEL]} → {LEAD_STATUS_LABEL[activity.newStatus as keyof typeof LEAD_STATUS_LABEL]}</span>
                        : null}
                      {activity.note && <div className="text-white/60 mt-1">{activity.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* MODAL DE CRITÉRIO (POP-UP) */}
      <AnimatePresence>
        {selectedCriterion && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
              onClick={() => setSelectedCriterion(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              {/* Efeito de luz superior no modal */}
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#FF6A00] to-transparent opacity-50" />
              
              <div className="p-8 md:p-12">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h3 className="text-3xl font-black text-white mb-2">{selectedCriterion.criterion}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase border ${PRIORITY_TONE[selectedCriterion.priority as keyof typeof PRIORITY_TONE]}`}>
                      Prioridade: {selectedCriterion.priority}
                    </span>
                  </div>
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-white/5 border border-white/10 shadow-inner">
                    <span className="text-3xl font-black text-[#FF6A00] drop-shadow-[0_0_15px_rgba(255,106,0,0.5)]">{selectedCriterion.score}</span>
                  </div>
                </div>

                <p className="text-lg text-white/90 font-light mb-10 leading-relaxed border-l-2 border-[#FF6A00] pl-4">{selectedCriterion.diagnosis}</p>

                <div className="space-y-6">
                  <div>
                    <div className="text-[10px] font-black tracking-[0.2em] text-[#FF6A00]/70 uppercase mb-2">Evidência Identificada</div>
                    <div className="text-sm text-white/50 leading-relaxed">{selectedCriterion.evidence}</div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 p-5 rounded-2xl">
                    <div>
                      <div className="text-[10px] font-black tracking-[0.2em] text-red-500/70 uppercase mb-2">Riscos Atuais</div>
                      <div className="text-sm text-white/60 leading-relaxed">{selectedCriterion.risk}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black tracking-[0.2em] text-green-500/70 uppercase mb-2">Oportunidades Inexploradas</div>
                      <div className="text-sm text-white/60 leading-relaxed">{selectedCriterion.opportunity}</div>
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <div className="text-[10px] font-black tracking-[0.2em] text-white/70 uppercase mb-2">Recomendação Estratégica NEX</div>
                    <div className="text-base text-white font-medium leading-relaxed">{selectedCriterion.recommendation}</div>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedCriterion(null)}
                  className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
