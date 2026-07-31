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
