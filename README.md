# GoTreno

Aplicativo ferroviário italiano em React Native/Expo, acompanhado por uma API Fastify. O MVP segue a especificação em [`GOTRENO_BUILD_SPEC.md`](./GOTRENO_BUILD_SPEC.md).

## Requisitos no macOS

- Node.js 22 (recomendado via `fnm`, `nvm` ou Homebrew)
- pnpm 11
- Xcode com um simulador iOS, para executar no iPhone Simulator
- Android Studio com um emulador, para executar no Android

Instalação do Node.js e pnpm com Homebrew:

```bash
brew install node@22 pnpm
```

Confirme o ambiente:

```bash
node --version
pnpm --version
```

## Instalação

Na raiz do repositório:

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/mobile/.env.example apps/mobile/.env
```

No simulador iOS, `localhost` acessa o Mac. No Android Emulator, altere `EXPO_PUBLIC_API_URL` para `http://10.0.2.2:3000/v1`.

## Desenvolvimento

Inicie a API:

```bash
pnpm --filter @gotreno/api dev
```

Em outro terminal, inicie o aplicativo:

```bash
pnpm --filter @gotreno/mobile dev
```

Com o Expo aberto, pressione `i` para iOS ou `a` para Android. O health check estará em [http://localhost:3000/v1/health](http://localhost:3000/v1/health).

## Validação

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build:all
```

## Deploy da API na Hostinger

Conecte o repositório pela raiz do monorepo e use:

```text
Node.js: 22
Package manager: pnpm
Build: pnpm build:api
Start: pnpm start
Output directory: apps/api/dist
Entry file: apps/api/dist/server.js
```

Cadastre inicialmente estas variáveis:

```text
NODE_ENV=production
APP_VERSION=0.1.0
HOST=0.0.0.0
LOG_LEVEL=info
```

A API usa `PORT=3000` por padrão e respeita a variável `PORT` quando a plataforma a fornecer. Depois do deploy, associe `api.gotreno.app` e valide `https://api.gotreno.app/v1/health`.

### MCP da Hostinger no Codex

O arquivo `.codex/config.toml` habilita, somente neste projeto, os MCPs oficiais de hosting, domínios, DNS, billing e Reach. Reinicie o Codex após clonar ou alterar a configuração. No primeiro uso autenticado, conclua o login OAuth da Hostinger aberto no navegador.

Não salve `HOSTINGER_API_TOKEN` no repositório. Se preferir autenticação por token em vez de OAuth, forneça a variável apenas no ambiente local do Codex.

## Estrutura

```text
apps/
├── api/                  API Node.js, TypeScript e Fastify
└── mobile/               Aplicativo React Native com Expo Router
packages/
├── contracts/            Schemas Zod e tipos compartilhados
├── eslint-config/        Regras de lint compartilhadas
└── typescript-config/    Configurações TypeScript estritas
```

## Escopo atual

Esta fundação inclui somente a Etapa 0: monorepo, contratos, health check, tela mobile mínima, testes e CI. Banco de dados e integração com provedores ferroviários ainda não foram adicionados.
