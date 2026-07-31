# GoTreno — Especificação de Produto e Implementação

> Documento operacional para construir o MVP do GoTreno com Codex, React Native/Expo e backend Node.js publicado na Hostinger.

**Versão:** 1.0
**Status:** pronto para implementação
**Produto:** GoTreno
**Mercado inicial:** Itália
**Idioma inicial:** italiano
**Plataformas:** iOS e Android
**Modelo inicial:** pesquisa e acompanhamento de trens; compra por redirecionamento externo
**Prioridade:** colocar um beta funcional no ar rapidamente, evitando arquitetura desnecessária

---

## 1. Objetivo

Construir um aplicativo ferroviário italiano visualmente moderno, rápido e simples, capaz de:

1. pesquisar estações;
2. pesquisar viagens entre origem e destino;
3. apresentar horários, duração, trocas e operadora;
4. mostrar detalhes e paradas do itinerário;
5. consultar partidas e chegadas de uma estação;
6. acompanhar o status de um trem;
7. salvar viagens e estações;
8. manter pesquisas recentes;
9. redirecionar o usuário para a operadora responsável pela compra.

O primeiro beta deve provar o fluxo principal:

```text
Abrir app
→ escolher origem
→ escolher destino
→ selecionar data e horário
→ visualizar resultados
→ abrir detalhes
→ acompanhar trem ou seguir para compra
```

---

## 2. Princípios do projeto

- Entregar primeiro o fluxo principal.
- Não criar microsserviços no MVP.
- Não instalar infraestrutura que a Hostinger não ofereça.
- Não consultar provedores ferroviários diretamente pelo aplicativo.
- Centralizar integrações externas no backend.
- Normalizar todas as respostas externas para um contrato interno.
- Usar mocks somente enquanto a integração real não estiver disponível.
- Não inventar endpoints, tarifas ou disponibilidade.
- Não bloquear o desenvolvimento visual por falta temporária de uma fonte de dados.
- Preservar a possibilidade de trocar o provedor ferroviário sem alterar o app.

---

## 3. Escopo do MVP

### 3.1 Incluído

- Splash screen.
- Onboarding curto e opcional.
- Home.
- Autocomplete de estações.
- Origem e destino.
- Inversão de origem/destino.
- Data e horário.
- Busca de itinerários.
- Lista de resultados.
- Ordenação por partida, chegada e duração.
- Filtro por viagem direta.
- Detalhes da viagem.
- Lista de segmentos e paradas.
- Partidas e chegadas por estação.
- Busca por número do trem.
- Status do trem.
- Pesquisas recentes.
- Estações favoritas.
- Viagens salvas.
- Tema escuro como padrão.
- Interface em italiano.
- Analytics básico.
- Tratamento de loading, vazio, erro e indisponibilidade.
- Links externos para compra quando disponíveis.

### 3.2 Fora do MVP

- Venda de passagens dentro do app.
- Pagamento.
- Reembolso.
- Alteração de bilhetes.
- Seleção de assento.
- Carteira digital de bilhetes.
- Planejamento com ônibus, avião ou ferry.
- Chatbot de IA.
- Apple Watch.
- Dynamic Island.
- Live Activities.
- Mapa em tempo real.
- Painel administrativo complexo.
- Arquitetura distribuída.
- Kafka, Kubernetes ou OpenSearch.

---

## 4. Stack

## 4.1 Aplicativo

- React Native.
- Expo.
- TypeScript.
- Expo Router.
- TanStack Query.
- Zustand.
- React Hook Form.
- Zod.
- React Native Reanimated.
- Expo Secure Store.
- AsyncStorage para dados não sensíveis.
- Expo Notifications apenas na segunda etapa do beta.
- Sentry.
- PostHog ou Expo Analytics, conforme disponibilidade.

## 4.2 Backend

Usar uma única aplicação Node.js compatível com o ambiente gerenciado da Hostinger.

- Node.js 22.
- TypeScript.
- Fastify.
- Zod.
- Prisma ORM.
- MySQL da Hostinger.
- Swagger/OpenAPI.
- Pino para logs.
- Rate limiting.
- Cache em memória com TTL no MVP.
- Cron apenas se o plano da Hostinger suportar execução programada.

Não usar Docker no plano compartilhado/Agency/Cloud gerenciado. Docker será considerado somente em VPS.

## 4.3 Repositório

Usar `pnpm` e monorepo simples:

```text
gotreno/
├── apps/
│   ├── mobile/
│   └── api/
├── packages/
│   ├── contracts/
│   ├── eslint-config/
│   └── typescript-config/
├── docs/
├── .github/
│   └── workflows/
├── AGENTS.md
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

Caso a Hostinger não consiga fazer deploy corretamente a partir de um subdiretório do monorepo, criar um repositório separado para `apps/api` ou usar uma branch de deploy contendo apenas a API.

---

## 5. Arquitetura

```text
Expo Mobile App
      │
      │ HTTPS / JSON
      ▼
api.gotreno.app
      │
      ▼
Fastify API
├── Station Service
├── Journey Service
├── Train Status Service
├── Favorites Service
├── Recent Searches Service
└── Provider Adapter
      │
      ├── ViaggiaTreno adapter
      ├── Mock adapter
      └── Future licensed provider
```

O aplicativo nunca deve chamar diretamente endpoints da Trenitalia, ViaggiaTreno ou repositórios não oficiais.

---

## 6. Estratégia de dados ferroviários

### 6.1 Primeira integração

Criar um adapter para uma fonte não oficial de ViaggiaTreno apenas para prototipação e beta controlado.

Referência técnica inicial:

```text
https://github.com/dltmtt/viaggiatreno-api-wrapper
```

A integração deve ficar isolada em:

```text
apps/api/src/providers/viaggiatreno/
├── viaggiatreno.client.ts
├── viaggiatreno.mapper.ts
├── viaggiatreno.provider.ts
├── viaggiatreno.schemas.ts
└── viaggiatreno.types.ts
```

### 6.2 Regras obrigatórias

- Não acoplar controllers ao formato externo.
- Validar todas as respostas externas.
- Aplicar timeout.
- Aplicar retry limitado.
- Aplicar cache.
- Registrar falhas sem expor dados sensíveis.
- Manter um mock provider para desenvolvimento.
- Não prometer preço quando a fonte não fornecer preço confiável.
- Não apresentar “tempo real” quando o dado não tiver timestamp válido.
- Exibir a origem da informação no detalhe da viagem.
- Tratar o provedor não oficial como instável.
- Antes de lançamento comercial, revisar termos de uso, licenciamento e autorização de uso dos dados.

### 6.3 Interface interna do provider

```ts
export interface RailProvider {
  searchStations(query: string): Promise<Station[]>;
  searchJourneys(input: JourneySearchInput): Promise<Journey[]>;
  getDepartures(input: StationBoardInput): Promise<StationBoardItem[]>;
  getArrivals(input: StationBoardInput): Promise<StationBoardItem[]>;
  getTrainStatus(input: TrainStatusInput): Promise<TrainStatus | null>;
}
```

Caso a fonte inicial não ofereça busca completa de itinerários entre duas estações, implementar o MVP em duas camadas:

1. status, partidas, chegadas e acompanhamento via ViaggiaTreno;
2. itinerários planejados por uma segunda fonte ou dados mockados claramente identificados em ambiente de desenvolvimento.

Nunca montar conexões ferroviárias arbitrárias sem dados válidos.

---

## 7. Contratos internos

## 7.1 Station

```ts
export const StationSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  providerCodes: z.record(z.string(), z.string()).default({}),
});
```

## 7.2 Journey search

```ts
export const JourneySearchInputSchema = z.object({
  originStationId: z.string(),
  destinationStationId: z.string(),
  departureAt: z.string().datetime(),
  directOnly: z.boolean().default(false),
});
```

## 7.3 Journey

```ts
export const JourneySchema = z.object({
  id: z.string(),
  origin: StationSchema,
  destination: StationSchema,
  scheduledDepartureAt: z.string().datetime(),
  estimatedDepartureAt: z.string().datetime().nullable(),
  scheduledArrivalAt: z.string().datetime(),
  estimatedArrivalAt: z.string().datetime().nullable(),
  durationMinutes: z.number().int().nonnegative(),
  changes: z.number().int().nonnegative(),
  status: z.enum([
    "scheduled",
    "on_time",
    "delayed",
    "cancelled",
    "partially_cancelled",
    "unknown",
  ]),
  delayMinutes: z.number().int().nullable(),
  platform: z.string().nullable(),
  priceFrom: z.number().nonnegative().nullable(),
  currency: z.literal("EUR").nullable(),
  purchaseUrl: z.string().url().nullable(),
  segments: z.array(z.lazy(() => JourneySegmentSchema)),
  dataSource: z.string(),
  updatedAt: z.string().datetime(),
});
```

## 7.4 Segment

```ts
export const JourneySegmentSchema = z.object({
  id: z.string(),
  operator: z.string(),
  trainNumber: z.string().nullable(),
  serviceName: z.string().nullable(),
  origin: StationSchema,
  destination: StationSchema,
  scheduledDepartureAt: z.string().datetime(),
  estimatedDepartureAt: z.string().datetime().nullable(),
  scheduledArrivalAt: z.string().datetime(),
  estimatedArrivalAt: z.string().datetime().nullable(),
  platform: z.string().nullable(),
  status: z.string(),
  stops: z.array(
    z.object({
      station: StationSchema,
      scheduledArrivalAt: z.string().datetime().nullable(),
      estimatedArrivalAt: z.string().datetime().nullable(),
      scheduledDepartureAt: z.string().datetime().nullable(),
      estimatedDepartureAt: z.string().datetime().nullable(),
      platform: z.string().nullable(),
    }),
  ),
});
```

---

## 8. API do GoTreno

Base URL:

```text
https://api.gotreno.app/v1
```

### Health check

```http
GET /health
```

Resposta:

```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2026-07-31T15:00:00.000Z"
}
```

### Estações

```http
GET /stations?query=milano&limit=10
```

### Itinerários

```http
GET /journeys?originStationId=S01700&destinationStationId=S08409&departureAt=2026-08-05T08:00:00%2B02:00&directOnly=false
```

### Partidas

```http
GET /stations/:stationId/departures?from=2026-08-05T08:00:00%2B02:00
```

### Chegadas

```http
GET /stations/:stationId/arrivals?from=2026-08-05T08:00:00%2B02:00
```

### Trem

```http
GET /trains/:trainNumber/status?departureDate=2026-08-05
```

### Favoritos

```http
GET    /me/favorite-stations
POST   /me/favorite-stations
DELETE /me/favorite-stations/:stationId
```

No primeiro beta, favoritos podem ser armazenados localmente no app. A API de usuário pode ser implementada posteriormente.

---

## 9. Banco de dados

Usar MySQL da Hostinger no MVP.

### Tabelas

```text
users
stations
provider_station_codes
favorite_stations
saved_journeys
recent_searches
tracked_trains
provider_request_logs
```

### Prisma inicial

```prisma
model Station {
  id            String   @id @default(cuid())
  name          String
  normalizedName String
  city          String?
  region        String?
  latitude      Decimal?
  longitude     Decimal?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  providerCodes ProviderStationCode[]

  @@index([normalizedName])
}

model ProviderStationCode {
  id         String  @id @default(cuid())
  provider   String
  code       String
  stationId  String
  station    Station @relation(fields: [stationId], references: [id], onDelete: Cascade)

  @@unique([provider, code])
  @@index([stationId])
}

model ProviderRequestLog {
  id             String   @id @default(cuid())
  provider       String
  operation      String
  statusCode     Int?
  durationMs     Int
  cacheHit       Boolean  @default(false)
  success        Boolean
  errorCode      String?
  createdAt      DateTime @default(now())

  @@index([provider, operation, createdAt])
}
```

Não persistir cada resposta completa da API externa. Salvar apenas o necessário para operação, diagnóstico e cache controlado.

---

## 10. Cache e proteção da integração

Criar um serviço de cache abstrato:

```ts
export interface CacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  delete(key: string): Promise<void>;
}
```

No MVP, implementar `MemoryCacheService`.

TTL inicial:

| Dado                           |         TTL |
| ------------------------------ | ----------: |
| Lista/autocomplete de estações |    24 horas |
| Partidas e chegadas            | 30 segundos |
| Status de trem                 | 20 segundos |
| Itinerários planejados         |   2 minutos |
| Detalhes estáticos de estação  |      7 dias |

Aplicar rate limit:

```text
60 requisições/minuto por IP
10 buscas de itinerário/minuto por IP
30 consultas de trem/minuto por IP
```

Os limites devem ser configuráveis por variável de ambiente.

---

## 11. Design do aplicativo

## 11.1 Direção visual

- Visual premium.
- Dark mode principal.
- Fundo azul-marinho profundo.
- Superfícies com leve transparência.
- Bottom navigation com glassmorphism.
- Alto contraste nos ícones.
- Verde-limão como cor de ação e status positivo.
- Vermelho somente para cancelamento e erro crítico.
- Amarelo/âmbar para atraso e atenção.
- Cantos entre 16 e 24 px.
- Sombras discretas.
- Tipografia sem serifa, altamente legível.
- Evitar excesso de gradientes.
- Evitar aparência genérica de interface produzida por IA.

## 11.2 Tokens iniciais

```ts
export const colors = {
  background: "#07111F",
  surface: "#101C2C",
  surfaceElevated: "#162438",
  glass: "rgba(20, 34, 52, 0.72)",
  border: "rgba(255, 255, 255, 0.10)",
  textPrimary: "#F7FAFC",
  textSecondary: "#AAB7C8",
  accent: "#C8FF4D",
  success: "#64E572",
  warning: "#FFC857",
  danger: "#FF647C",
};
```

Estes valores são iniciais e devem ser ajustados visualmente durante a implementação.

## 11.3 Navegação inferior

Itens:

```text
Home
Viaggi
Stazioni
Preferiti
Profilo
```

Regras:

- Ícone ativo com contraste máximo.
- Item ativo pode usar cápsula translúcida.
- Fundo com blur.
- Borda superior translúcida.
- Rótulos sempre visíveis.
- Área de toque mínima de 44 × 44 pontos.

---

## 12. Telas

### 12.1 Home

Componentes:

- Saudação curta.
- Campo de origem.
- Campo de destino.
- Botão de inversão.
- Seletor de data/hora.
- CTA “Cerca treni”.
- Rotas recentes.
- Estações favoritas.
- Próximas viagens, quando existirem.

### 12.2 Busca de estação

- Campo com foco automático.
- Resultado por proximidade textual.
- Destaque do trecho correspondente.
- Cidade e região em texto secundário.
- Histórico.
- Favoritos.
- Estado sem resultado.

### 12.3 Resultados

Cada card deve mostrar:

- partida;
- chegada;
- duração;
- quantidade de trocas;
- operadora;
- nome/número do serviço;
- atraso;
- plataforma, quando disponível;
- preço, somente quando confiável;
- badge de melhor opção, quando calculável.

Não classificar uma opção como “melhor” apenas pelo preço. O cálculo inicial pode considerar:

```text
duração + número de trocas + atraso conhecido
```

### 12.4 Detalhe

- Timeline vertical.
- Todos os segmentos.
- Paradas intermediárias.
- Horários previstos e estimados.
- Plataforma.
- Status.
- Última atualização.
- Fonte dos dados.
- CTA para acompanhar.
- CTA externo para compra, quando houver URL válida.

### 12.5 Estação

- Partidas.
- Chegadas.
- Alternância entre abas.
- Atualização manual.
- Último horário de atualização.
- Favoritar estação.

### 12.6 Status do trem

- Número e nome.
- Origem e destino.
- Situação atual.
- Atraso.
- Última estação.
- Próxima estação.
- Plataforma.
- Timeline de paradas.
- Última atualização.

---

## 13. Estados obrigatórios

Cada tela que consulta dados deve possuir:

- loading com skeleton;
- erro de rede;
- provedor indisponível;
- nenhum resultado;
- dados desatualizados;
- offline;
- retry manual.

Não apresentar tela vazia sem explicação.

Exemplo em italiano:

```text
Non siamo riusciti ad aggiornare i dati del treno.
Riprova tra qualche secondo.
```

---

## 14. Segurança e privacidade

- Somente HTTPS.
- Variáveis secretas apenas no backend.
- Nunca incluir credenciais de provedores no bundle mobile.
- Validar entrada no app e no backend.
- Sanitizar logs.
- Não registrar localização precisa sem consentimento.
- Não exigir conta no primeiro beta.
- Não coletar dados pessoais desnecessários.
- Criar Política de Privacidade e Termos de Uso antes da publicação pública.
- Informar quando os dados vêm de fontes externas e podem sofrer atraso.
- Adicionar CORS restrito.
- Adicionar headers de segurança.
- Proteger Swagger em produção ou desabilitá-lo publicamente.

---

## 15. Variáveis de ambiente

### API

```env
NODE_ENV=production
PORT=3000
APP_VERSION=1.0.0
PUBLIC_API_URL=https://api.gotreno.app

DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE

RAIL_PROVIDER=viaggiatreno
RAIL_PROVIDER_BASE_URL=
RAIL_PROVIDER_TIMEOUT_MS=8000
RAIL_PROVIDER_MAX_RETRIES=1

CACHE_DEFAULT_TTL_SECONDS=60
RATE_LIMIT_MAX=60
RATE_LIMIT_WINDOW_MS=60000

CORS_ORIGINS=https://gotreno.app
LOG_LEVEL=info
SENTRY_DSN=
```

### Mobile

```env
EXPO_PUBLIC_API_URL=https://api.gotreno.app/v1
EXPO_PUBLIC_SENTRY_DSN=
EXPO_PUBLIC_POSTHOG_KEY=
```

Criar `.env.example`. Nunca versionar `.env`.

---

## 16. Deploy na Hostinger

## 16.1 Pré-requisito

No hPanel, confirmar:

```text
Websites
→ Add website
→ Deploy Web App / Node.js Web App
```

Se essa opção não existir no plano de revenda, o backend não poderá ser publicado dessa forma. Nesse caso:

- manter landing page na Hostinger;
- publicar a API no Lightsail gratuito;
- conservar o mesmo domínio `api.gotreno.app`.

## 16.2 Deploy via GitHub

1. Criar repositório privado `gotreno`.
2. Enviar o projeto para GitHub.
3. No hPanel, adicionar uma aplicação Node.js.
4. Conectar a conta GitHub.
5. Selecionar o repositório e a branch `main`.
6. Configurar o diretório da API, se suportado:

```text
apps/api
```

7. Configurar build:

```bash
pnpm install --frozen-lockfile
pnpm prisma generate
pnpm build
```

8. Configurar start:

```bash
pnpm start
```

9. Selecionar Node.js 22.
10. Adicionar variáveis de ambiente.
11. Associar `api.gotreno.app`.
12. Testar:

```text
https://api.gotreno.app/v1/health
```

A Hostinger pode disparar redeploy quando houver push na branch conectada. Confirmar essa opção no painel.

## 16.3 Banco MySQL

1. Criar banco MySQL no hPanel.
2. Criar usuário dedicado.
3. Restringir permissões ao banco do GoTreno.
4. Montar `DATABASE_URL`.
5. Executar migrações no processo de deploy:

```bash
pnpm prisma migrate deploy
```

Não usar `prisma migrate dev` em produção.

---

## 17. Build e distribuição mobile

O aplicativo não será hospedado na Hostinger.

Usar:

- Expo EAS Build.
- TestFlight para iOS.
- Internal/Closed Testing no Google Play.
- Expo development build para testes com módulos nativos.

Comandos iniciais:

```bash
cd apps/mobile
pnpm install
npx expo start
```

Configuração EAS:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

Não publicar nas lojas antes de:

- política de privacidade;
- termos;
- ícones;
- screenshots;
- descrição;
- suporte;
- declaração de uso de dados;
- revisão jurídica da fonte ferroviária.

---

## 18. Qualidade

## 18.1 Testes mínimos

Backend:

- unitários dos mappers;
- unitários dos schemas;
- integração dos endpoints;
- teste de timeout;
- teste de resposta inválida;
- teste de cache;
- teste de rate limit.

Mobile:

- teste dos stores;
- teste dos formatters;
- teste dos componentes críticos;
- fluxo E2E de busca;
- fluxo E2E de detalhe;
- erro e retry.

## 18.2 Comandos obrigatórios

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Nenhuma tarefa é considerada concluída se esses comandos falharem.

---

## 19. Observabilidade

MVP:

- Pino no backend.
- Sentry no backend e mobile.
- Endpoint `/health`.
- Logs de duração das chamadas externas.
- Contador de cache hit/miss.
- Identificador de correlação por requisição.

Nunca registrar:

- senhas;
- tokens;
- cookies;
- connection strings;
- conteúdo integral de headers;
- dados pessoais desnecessários.

---

## 20. Etapas de implementação

## Etapa 0 — Fundação

- Criar monorepo.
- Configurar pnpm.
- Configurar TypeScript.
- Configurar ESLint e Prettier.
- Criar `AGENTS.md`.
- Criar CI.
- Criar API `/health`.
- Criar aplicativo Expo.
- Criar pacote `contracts`.

Critério de aceite:

```text
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

devem funcionar na raiz.

## Etapa 1 — UI navegável com mocks

- Home.
- Busca de estação.
- Resultados.
- Detalhe.
- Bottom navigation glass.
- Tema escuro.
- Dados mockados tipados pelos contratos reais.

Critério de aceite:

- Fluxo completo navegável em iOS e Android.
- Nenhuma tela quebrada em larguras comuns.
- Estados de loading, erro e vazio.

## Etapa 2 — Estações reais

- Provider interface.
- Mock provider.
- ViaggiaTreno client.
- Busca de estação.
- Mapper.
- Cache.
- Endpoint `/stations`.

Critério de aceite:

- Buscar “Milano” retorna estações válidas.
- Resposta externa inválida não derruba a API.
- Cache reduz chamadas repetidas.

## Etapa 3 — Partidas, chegadas e status

- Departures.
- Arrivals.
- Train status.
- Tela de estação.
- Tela de acompanhamento.

Critério de aceite:

- Usuário abre uma estação e visualiza quadro.
- Usuário pesquisa um trem e visualiza seu status.
- Última atualização fica explícita.

## Etapa 4 — Itinerários

- Implementar provider real, caso a fonte seja suficiente.
- Caso contrário, integrar segunda fonte.
- Normalizar resultados.
- Filtros e ordenação.
- Detalhe de segmentos.

Critério de aceite:

- Milano Centrale → Roma Termini retorna itinerários reais para uma data válida.
- Nenhum preço é inventado.
- Conexões mostram todos os segmentos.

## Etapa 5 — Persistência local

- Favoritos.
- Pesquisas recentes.
- Viagens salvas.
- Preferências.

Critério de aceite:

- Dados permanecem após fechar e reabrir o app.

## Etapa 6 — Beta

- Sentry.
- Analytics.
- Polimento.
- TestFlight.
- Android closed testing.
- Landing page.
- Política de privacidade.
- Feedback interno.

---

## 21. Backlog posterior

- Push de atraso e mudança de plataforma.
- Conta opcional.
- Sincronização entre dispositivos.
- Live Activities.
- Widgets.
- Mapa.
- Histórico de pontualidade.
- Alternativa automática em conexão perdida.
- Compra integrada via parceiro licenciado.
- Outros países.
- Outros modais.

---

## 22. Instruções para o Codex

Crie também um `AGENTS.md` na raiz com estas regras:

```md
# AGENTS.md

## Missão

Construir o GoTreno conforme `GOTRENO_BUILD_SPEC.md`.

## Regras

- Leia a especificação antes de alterar código.
- Trabalhe em tarefas pequenas e verificáveis.
- Não invente endpoints externos.
- Não faça chamadas ferroviárias diretamente do mobile.
- Toda integração externa deve implementar `RailProvider`.
- Use TypeScript estrito.
- Valide I/O com Zod.
- Não use `any` sem justificativa documentada.
- Não exponha secrets no frontend.
- Não substitua MySQL por outro banco sem autorização.
- Não introduza Docker, Redis, Kafka ou Kubernetes no MVP.
- Execute lint, typecheck, testes e build antes de concluir.
- Informe arquivos alterados, comandos executados e riscos restantes.
- Não faça mudanças fora do escopo da tarefa atual.
```

---

## 23. Prompt inicial para o Codex

Copiar o conteúdo abaixo no Codex:

```text
Leia integralmente GOTRENO_BUILD_SPEC.md.

Sua primeira tarefa é implementar somente a Etapa 0 — Fundação.

Crie um monorepo pnpm chamado gotreno com:

- apps/mobile: React Native com Expo e Expo Router;
- apps/api: Node.js 22, TypeScript e Fastify;
- packages/contracts: schemas Zod e tipos compartilhados;
- packages/eslint-config;
- packages/typescript-config;
- AGENTS.md;
- GitHub Actions para lint, typecheck, test e build.

Requisitos:

1. TypeScript strict.
2. Endpoint GET /v1/health.
3. Tela inicial mínima no mobile consumindo o health check quando a URL estiver configurada.
4. `.env.example` para API e mobile.
5. Sem Docker.
6. Sem banco de dados nesta primeira tarefa.
7. Sem integração ferroviária nesta primeira tarefa.
8. Não invente código que não possa ser executado.
9. Adicione README com comandos exatos para macOS.
10. Execute todos os comandos de validação e corrija os erros antes de encerrar.

Ao concluir, apresente:
- resumo;
- estrutura criada;
- comandos executados;
- testes realizados;
- pendências;
- próximo prompt recomendado.
```

---

## 24. Prompt para a interface

Depois da Etapa 0:

```text
Leia GOTRENO_BUILD_SPEC.md e implemente somente a Etapa 1 — UI navegável com mocks.

Use as imagens de referência anexadas como direção visual, sem copiar layouts de terceiros.

Implemente:

- tema dark premium;
- bottom navigation com glassmorphism e alto contraste;
- Home;
- seleção de origem;
- seleção de destino;
- data e horário;
- tela de resultados;
- detalhe da viagem;
- telas de loading, erro, vazio e offline;
- mocks validados pelos schemas de packages/contracts.

Não implemente API ferroviária nesta tarefa.
Não implemente autenticação.
Não implemente pagamentos.
Não adicione dependências sem necessidade.

Verifique iOS e Android e execute lint, typecheck, testes e build.
```

---

## 25. Prompt para a integração ferroviária

```text
Leia GOTRENO_BUILD_SPEC.md e implemente somente a Etapa 2.

Pesquise a estrutura do repositório de referência:
https://github.com/dltmtt/viaggiatreno-api-wrapper

Não copie código incompatível com a licença e não presuma endpoints que não estejam documentados.

Crie:

- RailProvider;
- MockRailProvider;
- ViaggiaTrenoProvider;
- client HTTP com timeout;
- schemas Zod para respostas externas;
- mapper para contratos internos;
- cache em memória;
- endpoint GET /v1/stations;
- testes de sucesso, timeout, resposta inválida e cache.

Mantenha o provedor selecionável pela variável RAIL_PROVIDER.
Não altere o aplicativo além do necessário para consumir /stations.
Execute lint, typecheck, testes e build.
```

---

## 26. Critério de sucesso do primeiro beta

O beta está pronto quando uma pessoa consegue:

1. instalar o aplicativo;
2. pesquisar uma estação italiana;
3. escolher origem e destino;
4. consultar uma viagem real;
5. abrir o detalhe;
6. verificar status e atraso quando disponíveis;
7. salvar a pesquisa;
8. entender quando o dado está indisponível ou desatualizado;
9. usar o fluxo sem criar uma conta.

---

## 27. Decisões registradas

| Tema               | Decisão                                           |
| ------------------ | ------------------------------------------------- |
| Nome               | GoTreno                                           |
| Mercado            | Itália                                            |
| App                | React Native + Expo                               |
| Backend            | Fastify + TypeScript                              |
| Hospedagem inicial | Hostinger Node.js, quando disponível              |
| Banco              | MySQL Hostinger                                   |
| Cache inicial      | memória                                           |
| Dados              | adapter isolado; primeira referência ViaggiaTreno |
| Compra             | redirecionamento externo                          |
| Tema               | dark premium                                      |
| Navegação          | bottom menu com glassmorphism                     |
| Arquitetura        | monólito modular                                  |
| Deploy             | GitHub → Hostinger                                |
| Mobile build       | Expo EAS                                          |

---

## 28. Riscos conhecidos

1. **Fonte ferroviária não oficial:** pode mudar, limitar acesso ou não autorizar uso comercial.
2. **Busca completa de itinerários:** ViaggiaTreno pode não cobrir sozinho todo o planejamento necessário.
3. **Plano Hostinger:** alguns planos de revenda podem não disponibilizar Node.js Web Apps.
4. **Processos em background:** hospedagem gerenciada pode limitar workers persistentes.
5. **Dados de preço:** podem exigir fornecedor comercial.
6. **Tempo real:** qualidade e frequência variam conforme a fonte.
7. **App Store:** será necessária documentação de privacidade e clareza sobre links externos.

Mitigação: manter adapters substituíveis, cache, mocks, logs, contrato interno e possibilidade de mover apenas a API para Lightsail sem alterar o aplicativo.

---

## 29. Referências

- Codex: documentação oficial da OpenAI.
- Hostinger: documentação oficial de deploy Node.js e deploy de aplicações criadas com Codex.
- ViaggiaTreno API Wrapper: documentação comunitária não oficial.
- Node.js: usar uma versão suportada pela Hostinger e mantida pelo projeto Node.js.

---

## 30. Próxima ação

Executar o prompt da **Etapa 0** no Codex. Não iniciar integração ferroviária antes de confirmar que:

```text
- o monorepo compila;
- o app Expo abre;
- o health check funciona;
- o GitHub Actions passa;
- a Hostinger reconhece e publica a aplicação Node.js.
```
