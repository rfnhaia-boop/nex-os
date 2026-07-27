import { create } from 'zustand';

// Etapas da jornada
export type JourneyStage = 'Implantação' | 'Site' | 'Google' | 'Conteúdo' | 'Performance' | 'Evolução';

export const JOURNEY_STAGES: JourneyStage[] = [
  'Implantação', 'Site', 'Google', 'Conteúdo', 'Performance', 'Evolução'
];

interface ProjectState {
  currentStage: JourneyStage;
  digitalScore: number;
  // Métricas do site
  siteMetrics: {
    visitors: number;
    clicks: number;
    speed: number; // 0-100
  };
  // Actions for the team to update the client's view
  setCurrentStage: (stage: JourneyStage) => void;
  setDigitalScore: (score: number) => void;
  updateSiteMetrics: (metrics: Partial<ProjectState['siteMetrics']>) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  currentStage: 'Site', // Começa na segunda etapa como exemplo
  digitalScore: 68,
  siteMetrics: {
    visitors: 1240,
    clicks: 312,
    speed: 92,
  },
  setCurrentStage: (stage) => set({ currentStage: stage }),
  setDigitalScore: (score) => set({ digitalScore: score }),
  updateSiteMetrics: (metrics) => set((state) => ({ 
    siteMetrics: { ...state.siteMetrics, ...metrics } 
  })),
}));
