# NEX Core

**O NEX Core é a plataforma unificada utilizada pela NEX para implantar, acompanhar e evoluir a presença digital de seus clientes. Uma única fonte de verdade conecta produção, desempenho e experiência do cliente.**

> **Nada será construído sem ajudar a vender, entregar ou manter o próximo cliente.**

## Estrutura do Monolito

O projeto segue uma organização inspirada em monorepos para manter o código limpo e preparado para o crescimento:

```text
nex-core/
├── apps/
│   └── web/ (Next.js App Router - Aplicação principal)
├── packages/
│   ├── ui/ (Componentes compartilhados e tokens da NEX)
│   ├── database/ (Schemas e definições de dados)
│   └── config/ (Configurações do repositório)
└── docs/ (Documentação adicional)
```

## Arquitetura de Permissões

O NEX Core é um único sistema onde todos interagem com as mesmas entidades, mas com visões diferentes (Role-Based Access Control):

*   **admin:** Acesso total à plataforma, financeiro e configurações globais.
*   **team:** Visão de produção (Kanban, métricas de clientes, aprovação de solicitações).
*   **client:** Visão de evolução (Score Digital, Roadmap da Jornada, Solicitações).

---
*Construído com Next.js, Tailwind CSS e Framer Motion.*
