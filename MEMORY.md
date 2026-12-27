# MEMORY — onde paramos

Registro vivo do projeto. Atualize "Onde paramos" ao fechar cada bloco de trabalho e acrescente uma linha no diário.

## Onde paramos

_Atualizado em 2026-12-27._

**Fase:** desenho e validação. O código de produção ainda não começou; o app web tem só a página inicial.

**Pronto:**
- Spec do produto (`docs/spec.md`) com as decisões do fotógrafo.
- Monorepo: `apps/web` (Next.js 16), `packages/shared` (regras e tipos), `spikes/rekognition`.
- Spike do Rekognition: script do roteiro, ferramenta de gabarito (`pnpm spike:label`) e checagem (`pnpm spike:check`).
- Protótipos publicados do participante e do fotógrafo (links abaixo).
- `CLAUDE.md` com as regras de negócio.

**Bloqueado / esperando o Oscar:**
- Spike: colocar fotos e selfies em `spikes/rekognition/data/`, marcar o gabarito e ajustar a política IAM no console (regra separada para `CreateCollection`, ver README do spike). Depois dizer "pode rodar".

**Ainda sem commit:** nada (tudo commitado em 2026-12-27).

**Repositório:** https://github.com/OscarSCarvalho/Ti_vi (público), branch `main`.

## Próximos passos

1. Rodar o spike quando o Oscar disser "pode rodar": `spike:check` → informar chamadas e custo → esperar ok → roteiro do README → tabela de resultados → ok → cleanup → registrar na spec (§5 e §12 item 4).
2. Remover o protótipo antigo `/prototype/participante` do Next (os protótipos válidos agora são os links publicados). Aguarda ok.
3. Possível próximo protótipo: painel do admin (aprovar fotógrafos, criar eventos, convites, moderação).
4. Pendências fora do código: `docs/spec.md` §12.

## Protótipos

- Participante (palco neon, variante C "pacote primeiro"): https://claude.ai/artifact/2GVy9w3uDQ2UcVkxXEgcLz
- Fotógrafo (modo estúdio, computador primeiro): https://claude.ai/artifact/Btr9GLAzjKwQhwkHcjSdk7
- Os dois são privados: para mostrar a alguém, compartilhar pelo menu Share da página.

## Avisos

- `docs/eutivi-spike_accessKeys.csv` (chaves da AWS) está dentro do projeto. Está no `.gitignore`, mas o ideal é apagar ou guardar fora do repositório.

## Diário

- **2026-12-27** — Sessão de definição do produto (grill): modelo híbrido com comissão, só fotógrafos credenciados, selfie ao vivo com prova de vida, LGPD com retenção curta, PWA no piloto, alertas opcionais, app nativo na fase 2, Rekognition em `us-east-1`, Next.js + Supabase + S3, monorepo Turborepo.
- **2026-12-27** — Spec escrita e commitada. Monorepo montado e commitado. Spike do Rekognition commitado.
- **2026-12-27** — Conta AWS do eu_tivi criada (901720458847), usuário IAM `eutivi-spike`, perfil local `eutivi`. Descoberto que `CreateCollection` não aceita restrição por recurso.
- **2026-12-27** — Protótipo do participante: 3 variantes da tela de resultados; Oscar escolheu a C (pacote primeiro). Refeito com visual "palco neon" e publicado como link.
- **2026-12-27** — Protótipo da área do fotógrafo publicado. Decisões: cadastro self-service com aprovação do admin; pacote do evento com preço do eu_tivi, dividido na proporção das fotos de cada fotógrafo; remoção confirmada após 7 dias sem revisão; prazos de repasse dependem do gateway. Spec atualizada; `CLAUDE.md` e `MEMORY.md` criados.
- **2026-12-27** — Tudo commitado em três commits: ferramentas do spike, protótipo de variantes no Next, documentação e regras.
- **2026-12-27** — Repositório publicado no GitHub (OscarSCarvalho/Ti_vi, público). Branch local renomeada de `master` para `main`.
