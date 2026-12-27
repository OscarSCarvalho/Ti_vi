# eu_tivi

Participantes de eventos encontram, pelo próprio rosto, as fotos em que aparecem. Especificação completa em [`docs/spec.md`](docs/spec.md).

## Estrutura

```
apps/web         Next.js — PWA do participante, painéis do fotógrafo e admin
packages/shared  Regras de negócio e tipos do domínio
```

`apps/mobile` (Expo) entra na fase 2.

## Comandos

Requer Node 24 e pnpm 11.

```sh
pnpm install
pnpm dev         # servidor de desenvolvimento
pnpm build
pnpm lint
pnpm typecheck
```
