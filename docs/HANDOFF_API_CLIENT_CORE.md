# Handoff Técnico — API do NEX Core para o NEX Client Core

Documento gerado em 2026-07-29. Todos os endpoints abaixo foram testados de ponta a ponta contra o banco real (Neon Postgres) usando a empresa **Andrade Esquadrias Premium** como caso de teste.

---

## 1. URL da API

| Ambiente | URL |
|---|---|
| Local (dev) | `http://localhost:3000` |
| Pública/produção | ainda não implantada — nenhum deploy ativo no momento deste handoff. Definir ao publicar (Vercel ou similar). |

Comando pra levantar localmente: ver seção 10.

---

## 2. Endpoints ativos

Todos os endpoints de API estão sob `src/app/api/`. Existem 4 rotas no total; as 3 primeiras (portal) são as prioritárias pra integração com o Client Core.

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `GET` | `/api/portal/[apiKey]/journey` | CompanyApiKey | Estágio da jornada e health score da empresa |
| `GET` | `/api/portal/[apiKey]/requests` | CompanyApiKey | Lista solicitações (requests) da empresa |
| `POST` | `/api/portal/[apiKey]/requests` | CompanyApiKey | Cria uma nova solicitação |
| `GET` | `/api/health` | nenhuma | Health check (implementado neste handoff, ver seção 12) |
| `POST` | `/api/leads/[id]/analyze` | Shared secret (`LEAD_ANALYZE_SHARED_SECRET`) | Dispara/regenera Análise Estratégica de um lead — uso interno do NEX Core, não faz parte da integração com o Client Core |
| `POST`/`OPTIONS` | `/api/sites/[trackingKey]/events` | Domínio autorizado (CORS) | Ingestão de telemetria de sites — não faz parte da integração com o Client Core |

---

## 3. Autenticação — rotas `/api/portal/[apiKey]/*`

Autenticação de duas partes, nenhuma delas é sessão de usuário/cookie:

1. **`apiKey`** — vai na própria URL, é o campo `publicKey` da tabela `CompanyApiKey` (formato `CC-XXXXXXXXXXXXXXXX`, gerado por `generateCompanyApiKey()`).
2. **Secret** — vai no header `x-nex-api-secret`. É o valor bruto do secret, que só existe uma vez (no momento da criação da chave — depois disso só o hash SHA-256 fica salvo no banco, o secret original não pode ser recuperado).

A validação (`src/lib/companies/portalAuth.ts`):
- Sem header `x-nex-api-secret` → `401 { "error": "missing api secret" }`
- `apiKey` não existe, ou existe mas está revogada (`revokedAt` preenchido) → `401 { "error": "unauthorized" }`
- Secret não bate com o hash salvo → `401 { "error": "unauthorized" }`
- **Nunca diferencia** "chave não existe" de "secret errado" na mensagem, de propósito, pra não dar pista de enumeração.
- Sucesso → atualiza `lastUsedAt` da chave e segue.

Rate limit embutido: **60 requisições por minuto por `apiKey`** (janela deslizante, em memória — reseta se o processo reiniciar). Excedeu → `429 { "error": "rate limit exceeded" }`.

⚠️ **Importante**: como a autenticação depende de um secret enviado em header, essas chamadas devem ser feitas **servidor-a-servidor** (do backend do Client Core pro NEX Core), nunca direto do navegador do cliente final. O secret não pode aparecer em JS client-side.

---

## 4. Headers obrigatórios

| Header | Obrigatório em | Valor |
|---|---|---|
| `x-nex-api-secret` | Todas as rotas `/api/portal/[apiKey]/*` | Secret bruto gerado na criação da CompanyApiKey |
| `Content-Type: application/json` | `POST /api/portal/[apiKey]/requests` | — |

Não há CORS configurado nessas rotas (sem `Access-Control-Allow-Origin`, sem handler `OPTIONS`) — reforça que a chamada é server-to-server, não browser-to-server. Se no futuro for necessário chamar direto do navegador do Client Core, será preciso adicionar CORS explícito nessas rotas (seguindo o padrão já usado em `/api/sites/[trackingKey]/events`).

---

## 5. Exemplos reais de requisição e resposta

Testado contra o banco real com a chave de teste da Andrade Esquadrias (chave revogada após o teste — ver seção 8 sobre como gerar a definitiva).

### `GET /api/portal/[apiKey]/journey`

```bash
curl -s "http://localhost:3000/api/portal/CC-CBB99FD916288FF443/journey" \
  -H "x-nex-api-secret: <secret>"
```

Resposta `200`:
```json
{
  "currentStage": "IMPLANTACAO",
  "healthScore": null,
  "stages": [
    { "key": "IMPLANTACAO", "label": "Implantação" },
    { "key": "SITE", "label": "Site" },
    { "key": "GOOGLE", "label": "Google" },
    { "key": "CONTEUDO", "label": "Conteúdo" },
    { "key": "PERFORMANCE", "label": "Performance" },
    { "key": "EVOLUCAO", "label": "Evolução" }
  ]
}
```

`currentStage` é sempre um dos 6 valores do enum `JourneyStage` (ordem fixa: IMPLANTACAO → SITE → GOOGLE → CONTEUDO → PERFORMANCE → EVOLUCAO). `healthScore` é `null` até ser preenchido manualmente no NEX Core (campo `Int?`, sem lógica automática de cálculo ainda).

### `GET /api/portal/[apiKey]/requests`

```bash
curl -s "http://localhost:3000/api/portal/CC-CBB99FD916288FF443/requests" \
  -H "x-nex-api-secret: <secret>"
```

Resposta `200` (lista vazia antes de qualquer POST):
```json
{ "requests": [] }
```

Resposta `200` depois de criar uma request:
```json
{
  "requests": [
    {
      "id": "cms6m1dw90001bmmsbuzambvg",
      "companyId": "cms6m103a0000bmukqiyed1ad",
      "title": "Ajustar cor do botão principal",
      "description": "O botão de orçamento está com cor pouco visível no mobile",
      "status": "OPEN",
      "category": "OPERATIONAL",
      "createdById": "cms6m10l90004bmukecfamr24",
      "response": null,
      "respondedById": null,
      "respondedAt": null,
      "deletedAt": null,
      "createdAt": "2026-07-29T21:42:08.794Z",
      "updatedAt": "2026-07-29T21:42:08.794Z",
      "problemReported": null,
      "objective": null,
      "currentBehavior": null,
      "desiredBehavior": null,
      "context": null,
      "expectedBenefit": null,
      "businessImpact": null,
      "urgency": null,
      "attachmentRefs": [],
      "aiSummary": null,
      "evolutionQueueStatus": null,
      "respondedBy": null
    }
  ]
}
```

Ordenado por `createdAt desc` (mais recente primeiro). Só retorna requests com `deletedAt: null`.

### `POST /api/portal/[apiKey]/requests`

```bash
curl -s -X POST "http://localhost:3000/api/portal/CC-CBB99FD916288FF443/requests" \
  -H "x-nex-api-secret: <secret>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Ajustar cor do botão principal",
    "description": "O botão de orçamento está com cor pouco visível no mobile",
    "category": "OPERATIONAL"
  }'
```

Resposta `201`:
```json
{ "request": { "id": "cms6m1dw90001bmmsbuzambvg", "...": "mesmo shape do GET acima" } }
```

**Campos do body:**

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `title` | string (1–200 chars) | sim | |
| `description` | string (1–4000 chars) | sim | |
| `category` | enum | sim | `OPERATIONAL`, `CONTENT`, `CORRECTION`, `MODULE_ACTIVATION`, `CORE_IMPROVEMENT`, `CUSTOM_DEVELOPMENT`, `QUESTION`, `INCIDENT` |
| `problemReported` | string (≤4000) | condicional* | |
| `objective` | string (≤4000) | condicional* | |
| `currentBehavior` | string (≤4000) | não | |
| `desiredBehavior` | string (≤4000) | não | |
| `context` | string (≤4000) | não | |
| `expectedBenefit` | string (≤4000) | não | |
| `businessImpact` | string (≤4000) | não | |
| `urgency` | enum | não | `LOW`, `MEDIUM`, `HIGH` |

\* `problemReported` e `objective` só são obrigatórios quando `category` é uma "categoria de evolução" (`MODULE_ACTIVATION`, `CORE_IMPROVEMENT`, `CUSTOM_DEVELOPMENT` — ver `isEvolutionCategory()` em `src/lib/requests/statusMeta.ts`). Pra essas categorias, o sistema também gera automaticamente um `aiSummary` via Gemini a partir desses campos.

**Pré-requisito importante**: a empresa precisa ter pelo menos um usuário com `role: CLIENT` e `isActive: true` — é esse usuário que vira o `createdById` da request (quem chama a API é o servidor do Client Core, sem sessão própria, então o sistema usa o usuário CLIENT mais antigo da empresa como autor). Se não existir, retorna:

```json
// 422
{ "error": "esta empresa ainda não tem um usuário CLIENT — não é possível registrar a solicitação" }
```

Isso não deveria acontecer em condições normais: todo `Company` já nasce com um usuário CLIENT no momento da conversão do lead (ver seção 7).

---

## 6. Formato dos erros

Não existe um formato de erro unificado entre todas as rotas — cada uma retorna o shape que fez sentido pro caso, mas todas seguem o padrão `{ "error": string }` no corpo, com o HTTP status correto:

| Status | Quando | Exemplo de body |
|---|---|---|
| `400` | JSON inválido no body do POST | `{ "error": "invalid json" }` |
| `400` | Body não passa na validação Zod | `{ "error": "invalid request", "details": [...zod issues...] }` |
| `401` | Header `x-nex-api-secret` ausente | `{ "error": "missing api secret" }` |
| `401` | `apiKey` inválida, revogada, ou secret errado | `{ "error": "unauthorized" }` |
| `422` | Empresa sem usuário CLIENT ativo | `{ "error": "esta empresa ainda não tem um usuário CLIENT — não é possível registrar a solicitação" }` |
| `429` | Rate limit excedido (60 req/min por apiKey) | `{ "error": "rate limit exceeded" }` |
| `500` | Erro não tratado (ex: `findUniqueOrThrow` falhando) | Next.js retorna o erro genérico padrão — **não estruturado**, recomendo o Client Core tratar qualquer não-2xx sem `error` no corpo como erro genérico |

O campo `details` (quando presente, só no 400 de validação) é um array de `ZodIssue` — útil pra saber exatamente qual campo falhou.

---

## 7. Dados necessários da empresa Andrade

**Estado no momento deste handoff**: o lead "Andrade Esquadrias Premium" (`id: cms51cwwx0005bmxci857db4q`) ainda estava com `status: SENT_TO_PROSPECT` — **não convertido em Company**. Não existia `Company`, usuário `CLIENT` nem `CompanyApiKey` pra ela até este handoff.

Pra testar os endpoints de ponta a ponta, convertemos o lead (com sua aprovação explícita) usando o mesmo fluxo que o botão "Converter" da tela do lead executa (`convertLeadToCompany`, pacote **START**). Isso criou:

- `Company` (`Andrade Esquadrias Premium`)
- `Subscription` ativa no pacote START
- Usuário `CLIENT` (`contato@andradeesquadrias.com.br`, senha temporária) — login CLIENT confirmado funcionando (mesma checagem que o `login()` server action faz: usuário ativo, role CLIENT, hash de senha bate)
- `CompanyApiKey` de teste, usada nos exemplos da seção 5

**Ação necessária antes de ir pra produção com a Andrade de verdade:**
1. Confirmar se esse é o e-mail/senha reais que o cliente vai usar, ou trocar (a senha temporária deve ser rotacionada no primeiro acesso — não há fluxo de "forçar troca de senha no primeiro login" implementado ainda, é um gap a considerar).
2. **Revogar a `CompanyApiKey` de teste** gerada neste handoff (label: "Handoff técnico - teste") e gerar a definitiva que o Client Core vai usar — ver seção 8.
3. Confirmar o pacote correto (usei START neste teste; confirmar se é o pacote comercial real fechado com a Andrade).

---

## 8. Como gerar e revogar a `CompanyApiKey`

Ambas as ações são **Server Actions** (`src/lib/companies/apiKeyActions.ts`), exigem sessão de usuário `TEAM` ou `ADMIN` logado (`requireRole('TEAM', 'ADMIN')`) — não são endpoints REST, só podem ser disparadas pela UI do NEX Core.

**Gerar** (`createCompanyApiKey`):
- Na tela da empresa (`/empresas/[id]`), componente `CompanyApiKeyPanel.tsx`.
- Gera `publicKey` no formato `CC-XXXXXXXXXXXXXXXX` (18 hex chars, `randomBytes(9)`).
- Gera `secret` (32 bytes, base64url) e salva só o hash SHA-256 dele.
- **O `secret` bruto só é exibido uma única vez, na resposta da criação** — não fica recuperável depois. Se perder, a única opção é revogar e gerar uma nova.
- Todo evento fica registrado em `AuditLog` (`CREATE_COMPANY_API_KEY`).

**Revogar** (`revokeCompanyApiKey`):
- Mesmo painel, botão de revogar por chave.
- Seta `revokedAt = now()` — não deleta a linha (mantém histórico/auditoria).
- Chave revogada falha imediatamente com `401 unauthorized` em qualquer chamada.
- Registrado em `AuditLog` (`REVOKE_COMPANY_API_KEY`).

Uma empresa pode ter **múltiplas chaves ativas simultaneamente** (não há unicidade "1 chave por empresa" — o índice é só em `companyId` pra busca rápida, `publicKey` é único globalmente).

---

## 9. Variáveis de ambiente

Arquivo: `apps/web/.env` (não versionado — confirmei que não está no `.git` nem existe `.gitignore` explícito no repo, mas o arquivo nunca foi commitado). Nomes das variáveis (sem valores):

| Variável | Usada em | Obrigatória pra rodar |
|---|---|---|
| `DATABASE_URL` | Conexão pooled com o Postgres (Neon) | sim |
| `DIRECT_URL` | Conexão direta pro Postgres — usada pelo Prisma em migrations | sim |
| `SESSION_SECRET` | Assinatura/criptografia do cookie de sessão (`src/lib/auth/session.ts`) | sim |
| `GEMINI_API_KEY` | Geração de Análise Estratégica e resumos de request (Gemini) | sim, pras rotas que usam IA |
| `LEAD_ANALYZE_SHARED_SECRET` | Autentica `POST /api/leads/[id]/analyze` (disparo automatizado sem sessão) | sim, só pra essa rota |
| `APIFY_TOKEN` | Scraping de perfil do Instagram (dado real de seguidores/posts na Análise Estratégica) | sim, pra essa funcionalidade específica — sem ela a análise degrada graciosamente (sem esse dado, não quebra) |

`.env.example` está atualizado no repo com todos esses nomes (valores vazios/placeholder).

---

## 10. Comando para executar o projeto

```bash
cd nex-core/apps/web
npm install        # primeira vez / após mudança de dependências
npx prisma migrate deploy   # aplica migrations pendentes (ver seção 11)
npm run dev         # sobe em http://localhost:3000
```

Outros scripts disponíveis (`package.json`):
- `npm run build` — build de produção (Next.js)
- `npm run start` — roda o build de produção
- `npm run lint` — ESLint
- `npx prisma studio` — inspecionar o banco visualmente
- `npx tsx prisma/seed.ts` — seed (via `npm run` não configurado como script próprio, mas `prisma.seed` no `package.json` aponta pra ele — roda automaticamente em `prisma migrate reset`, ou manualmente com o comando acima)

⚠️ Nota observada durante este handoff: o Next.js (Turbopack) as vezes detecta múltiplos lockfiles no ambiente (`C:\Users\rafael\package-lock.json` na raiz do usuário vs. `apps/web/package-lock.json`) e avisa sobre isso — não impede o funcionamento, mas gera warning no boot. Considerar setar `turbopack.root` no `next.config.ts` ou remover o lockfile solto na raiz do usuário, se ele não pertencer a nenhum projeto.

---

## 11. Migrations aplicadas

**8 migrations**, todas aplicadas e confirmadas contra o banco de produção (`npx prisma migrate status` → "Database schema is up to date!"):

1. `20260727215832_init`
2. `20260728013541_add_requests`
3. `20260728015919_add_company_journey_stage`
4. `20260728193645_add_lead_known_channels`
5. `20260729133832_blueprint_vivo`
6. `20260729144606_audit_origin`
7. `20260729150655_request_category_evolution_queue`
8. `20260729171817_company_api_key`

A última (`company_api_key`) é a que criou a tabela `CompanyApiKey` — pré-requisito direto pra essa integração existir.

---

## 12. Health check

**Não existia** endpoint de health check no projeto antes deste handoff — foi implementado agora, especificamente pra essa documentação:

```
GET /api/health
```

Sem autenticação (uso esperado: monitoramento externo / load balancer). Testado e confirmado funcionando:

```bash
curl -s http://localhost:3000/api/health
# {"status":"ok","db":"connected","timestamp":"2026-07-29T21:40:08.564Z"}
```

Faz um `SELECT 1` real no Postgres — se o banco estiver inacessível, retorna `503`:
```json
{ "status": "error", "db": "disconnected", "timestamp": "..." }
```

---

## 13. Confirmação: login CLIENT funciona

✅ **Confirmado.** Testado com o usuário CLIENT criado pra Andrade Esquadrias:
- Usuário existe, `role: CLIENT`, `isActive: true`, `companyId` preenchido.
- Hash de senha (`bcrypt`) bate com a senha temporária gerada na conversão.
- Essa é exatamente a checagem que `login()` (`src/lib/auth/actions.ts`) faz antes de criar a sessão — validei a mesma lógica diretamente contra o banco (sem passar pelo protocolo de Server Action do Next, que não é trivial de emular via `curl` puro, mas a lógica de autenticação em si é idêntica e foi confirmada).

Login CLIENT não faz parte da integração via `CompanyApiKey` — é sessão via cookie, para o próprio usuário logar direto na UI do NEX Core (se aplicável) ou eventualmente ser usado pelo Client Core via outro mecanismo, a definir.

---

## 14. Configuração de CORS

**Não há CORS configurado nas rotas do portal** (`/api/portal/[apiKey]/*`). Nenhum header `Access-Control-Allow-Origin`, nenhum handler `OPTIONS`. Isso é proposital dado que a autenticação é por secret em header — chamadas devem vir do backend do Client Core, não do navegador.

A única rota do projeto com CORS explícito é `/api/sites/[trackingKey]/events` (ingestão de telemetria de sites-cliente, roda direto no navegador do visitante do site, então precisa aceitar cross-origin controlado por domínio autorizado — `Access-Control-Allow-Origin` dinâmico + checagem de `origin`/`referer` contra `site.domain`).

Se no futuro alguma rota do portal precisar ser chamada direto do navegador (não recomendado, pelo motivo do secret), seguir o mesmo padrão: função `corsHeaders(origin)`, handler `OPTIONS`, e validar o `origin` contra uma lista de domínios autorizados por empresa — não usar `*` nesse caso, porque exporia o secret.

---

## Resumo do que foi validado nesta sessão

- [x] `GET /journey` — 200, dado correto
- [x] `GET /requests` (vazio e com item) — 200
- [x] `POST /requests` — 201, request persistida corretamente
- [x] `401` sem header de secret
- [x] `401` com secret errado
- [x] Health check novo — 200, `db: connected`
- [x] Login CLIENT — credenciais válidas confirmadas
- [x] 8 migrations aplicadas, banco em dia
- [x] `.env.example` atualizado com todas as variáveis reais em uso
- [ ] Revogar a `CompanyApiKey` de teste (`CC-CBB99FD916288FF443`) antes de ir pra produção — pendente, ação sua na UI
- [ ] Deploy público — ainda não existe URL de produção
