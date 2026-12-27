# MEMORY — onde paramos

Registro vivo do projeto. Atualize "Onde paramos" ao fechar cada bloco de trabalho e acrescente uma linha no diário.

## Onde paramos

_Atualizado em 2026-12-27, fim da sessão. Oscar pausou: "voltemos outro dia"._

**Fase:** desenho e validação. O código de produção ainda não começou; o app web tem só a página inicial.

**Pronto:**
- Spec do produto em `docs/spec.md` (só local, fora do git), com as decisões do fotógrafo e os links dos protótipos (§13).
- Monorepo: `apps/web` (Next.js 16), `packages/shared` (regras e tipos), `spikes/rekognition`.
- Spike do Rekognition: script do roteiro, ferramenta de gabarito (`pnpm spike:label`) e checagem (`pnpm spike:check`). Ainda não rodou contra a AWS.
- Três protótipos publicados (participante, fotógrafo, admin), com o código em `prototypes/`.
- `CLAUDE.md` com as regras de negócio e de trabalho.

**Esperando o Oscar:**
1. **Spike:** colocar fotos e selfies em `spikes/rekognition/data/`, marcar o gabarito (`pnpm spike:label teste`) e ajustar a política IAM no console (regra separada para `CreateCollection`, ver README do spike). Depois dizer "pode rodar".
2. **Regras do admin:** confirmar as 4 regras propostas no protótipo do admin (diário abaixo) para entrarem na spec e no `CLAUDE.md`.
3. **Repositório:** decidir se o GitHub fica público ou privado. Se ficar público, avaliar apagar a spec do histórico (ela existe nos commits até 8ec415e).

**Ainda sem commit:** nada.

**Fora do git (só local):** `docs/` (spec e arquivo de chaves) e arquivos de dados (imagens, planilhas, bancos, `data/`, `out/`).

**Repositório:** https://github.com/OscarSCarvalho/Ti_vi (público por enquanto), branch `main`.

## Próximos passos

1. Ao voltar: perguntar ao Oscar sobre os 3 itens de "Esperando o Oscar".
2. Rodar o spike quando ele disser "pode rodar": `spike:check` → informar chamadas e custo → esperar ok → roteiro do README → tabela de resultados → ok → cleanup → registrar na spec (§5 e §12 item 4).
3. Remover o protótipo antigo `/prototype/participante` do Next (os válidos são os links publicados). Aguarda ok.
4. Depois do spike: começar o código real do piloto pelo fluxo do participante, seguindo o protótipo publicado.
5. Pendências fora do código: `docs/spec.md` §12 (advogado de LGPD, evento piloto, contas, gateway).

## Protótipos

Links privados do claude.ai (para mostrar a alguém, compartilhar pelo menu Share da página). Para alterar um protótipo, editar o arquivo em `prototypes/` e publicar de novo no mesmo link (passar o link como `url` ao publicar).

| Protótipo | Link | Código |
|---|---|---|
| Participante (palco neon, variante C "pacote primeiro") | https://claude.ai/artifact/2GVy9w3uDQ2UcVkxXEgcLz | `prototypes/participante.html` |
| Fotógrafo (modo estúdio, computador primeiro) | https://claude.ai/artifact/Btr9GLAzjKwQhwkHcjSdk7 | `prototypes/fotografo.html` |
| Admin (console de operação) | https://claude.ai/artifact/P5i1mpP9NoZ5fSsLmEKzkR | `prototypes/admin.html` |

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
- **2026-12-27** — Protótipo do painel do admin publicado: pendências, métricas do piloto, eventos (criar, QR, convites), aprovação de fotógrafos, remoções, limiar de semelhança, financeiro e privacidade. Regras novas propostas, aguardando confirmação: evento só abre para busca com o aviso no ingresso confirmado pelo organizador; pacote do evento custa pelo menos o preço máximo da avulsa; recusa de fotógrafo com motivo enviado por e-mail; limiar inicial de 98%.
- **2026-12-27** — `docs/` e arquivos de dados (imagens, planilhas, bancos, `data/`, `out/`) passaram para o `.gitignore`; a spec saiu do rastreamento do git e ficou só local.
- **2026-12-27** — Fim da sessão. Código dos três protótipos copiado para `prototypes/`. Tudo commitado e enviado ao GitHub.
