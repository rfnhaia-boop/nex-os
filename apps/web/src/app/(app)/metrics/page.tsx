import { Activity } from 'lucide-react';
import { ComingSoon } from '@/components/ui/ComingSoon';

export default function MetricsPage() {
  return (
    <ComingSoon
      icon={Activity}
      title="Métricas"
      description="Aqui vai entrar a Inteligência do Site — monitoramento contínuo, saúde técnica e revisão trimestral. A fundação de coleta já está no ar, o painel vem na próxima leva."
    />
  );
}
