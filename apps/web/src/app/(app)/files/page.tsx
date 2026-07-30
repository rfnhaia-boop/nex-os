import { Folder } from 'lucide-react';
import { ComingSoon } from '@/components/ui/ComingSoon';

export default function FilesPage() {
  return (
    <ComingSoon
      icon={Folder}
      title="Arquivos"
      description="Repositório de entregáveis (artes, relatórios, contratos) por empresa. Ainda não tem modelo de dado nem armazenamento definido — entra como módulo separado."
    />
  );
}
