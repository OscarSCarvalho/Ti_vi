# eu_tivi — Especificação do produto

> Status: aprovada para o piloto · Última revisão: 2026-12-27 (cadastro de fotógrafos, pacote do evento, remoção automática, repasses)

## 1. Visão

Em shows, eventos e workshops, fotógrafos credenciados fotografam o público. O **eu_tivi** permite que cada participante encontre, pelo próprio rosto, as fotos em que aparece — e compre as que quiser.

O rosto do usuário é a **chave de busca**, não o produto: a foto é encontrada porque o rosto do usuário foi detectado nela, e o usuário vê e compra **a foto inteira**, como o fotógrafo a tirou (incluindo outras pessoas e o cenário). O app nunca recorta nem entrega só o rosto.

## 2. Glossário

| Termo | Significado |
|---|---|
| **Participante** | Pessoa que frequenta o evento e usa o app para encontrar suas fotos. |
| **Fotógrafo** | Profissional que se cadastra, é aprovado pelo admin e, convidado para um evento, aceita e fica credenciado para enviar fotos dele. |
| **Admin** | Operador do eu_tivi (no MVP, o fundador). Cria eventos, aprova cadastros de fotógrafos e os convida para eventos. |
| **Convite** | Chamado do admin (em nome do organizador) para um fotógrafo aprovado trabalhar num evento. Aceito, vira credenciamento. |
| **Pacote do evento** | Compra de "todas as minhas fotos do evento", com fotos de qualquer fotógrafo do evento, por preço único. |
| **Evento** | Show, workshop etc. com data, local, fotógrafos e uma janela de busca. |
| **Foto** | Imagem original enviada pelo fotógrafo. Gera uma **prévia** pública com marca d'água. |
| **Índice do evento** | Vetores faciais de todos os rostos detectados nas fotos de um evento. Temporário. |
| **Selfie ao vivo** | Captura feita pela câmera no momento, validada por prova de vida (liveness). |
| **Cadastro facial** | Vetor facial do participante guardado, com consentimento específico, para alertas. Opcional. |
| **Alerta** | Aviso "encontramos N fotos suas no evento X". |
| **Janela de busca** | Período em que o índice do evento existe: 60 dias (configurável, máx. 90). |

## 3. Modelo de negócio

- **Prévia grátis, foto em alta paga.** Participante vê prévias com marca d'água; paga para baixar o original.
- **Venda por foto ou pacote** "todas as minhas fotos do evento".
- **Preço da foto avulsa:** cada fotógrafo define o seu, dentro da faixa fixada pelo admin para o evento (ex.: R$ 10–30).
- **Preço do pacote do evento:** definido pelo eu_tivi (admin) para o evento inteiro, não pelo fotógrafo, porque o pacote mistura fotos de vários fotógrafos (ex.: R$ 59).
- **Divisão do pacote:** o valor líquido do pacote é dividido entre os fotógrafos na proporção do número de fotos de cada um naquele pacote.
- **Comissão:** fixa do eu_tivi (ex.: 20%), com **split automático** no gateway. O dinheiro do fotógrafo vai direto para a conta dele; o eu_tivi nunca o retém.
- **Prazos de repasse:** dependem do gateway escolhido. Os protótipos usam como exemplo Pix no dia seguinte e cartão em 30 dias, a confirmar na escolha do gateway.

## 4. Fluxos principais

### 4.1 Participante — busca avulsa (sem cadastro facial)

1. Escaneia o QR code / abre o link do evento (único meio de chegar a um evento; não há lista pública).
2. Faz login sem senha (código por e-mail ou SMS). Confirma ter 18+ e aceita os termos.
3. Tira uma **selfie ao vivo** com prova de vida. Upload de galeria não existe.
4. O sistema busca o rosto no índice do evento e mostra as **fotos inteiras** em que ele aparece, como prévias com marca d'água, ordenadas por semelhança.
5. Em cada resultado: "sou eu / não sou eu" e "remover esta foto minha".
6. A selfie é **descartada** ao fim da busca.

Limite: poucas buscas por evento por conta (ex.: 5/dia).

### 4.2 Participante — cadastro facial e alertas (opcional)

1. Ativa "me avise quando aparecer fotos minhas", com **consentimento biométrico separado**.
2. Faz selfie ao vivo com prova de vida (garante que só se cadastra o próprio rosto).
3. O sistema guarda **apenas o vetor facial** (nunca a imagem).
4. Sempre que um evento é indexado — **qualquer evento da plataforma**, não só os vinculados por QR —, o sistema verifica se o participante aparece e envia **um alerta por evento** (ver §6).
5. O participante pode desativar a qualquer momento → vetor apagado. Sem uso por 12 meses → vetor apagado.

### 4.3 Compra e entrega

1. Participante escolhe fotos avulsas ou o pacote do evento.
2. Paga via Pix ou cartão; o gateway faz o split app/fotógrafo.
3. A foto comprada fica na conta do participante por **1 ano**; download por URL assinada de curta duração, regerável pela conta.
4. A foto entregue é o **original inteiro**, sem marca d'água.

### 4.4 Fotógrafo

1. **Cadastro self-service** em 4 etapas: dados (pessoa física ou empresa), trabalho (Instagram/site, especialidades, experiência, **mínimo 3 fotos de amostra**), recebimento (chave Pix em nome próprio ou da empresa) e termos do fotógrafo.
2. **Análise pelo admin** em até 2 dias úteis: aprova ou recusa. Só fotógrafo aprovado recebe convites.
3. Recebe **convites** para eventos e aceita ou recusa. Aceito, fica credenciado naquele evento.
4. Envia fotos **em lote pela web**, durante ou após o evento. Aceita JPG e PNG; RAW e HEIC são recusados com a orientação de exportar em JPG. Fotos sem nenhum rosto detectado não aparecem na busca por selfie.
5. Define o preço da foto avulsa dentro da faixa do evento. O preço do pacote não é dele (§3).
6. Marca o envio como **concluído** (dispara os alertas).
7. Revisa pedidos de remoção das suas fotos (§4.6).

Termos do fotógrafo: ele continua dono das fotos e dos originais; licencia ao eu_tivi a exibição de prévias e a venda só nos eventos em que foi credenciado; recebe 80% de cada venda; responde pelos direitos de imagem e por fotografar conforme as regras do evento; aceita que as fotos fiquem à venda por 60 dias e que pedidos de remoção ocultem a foto na hora.

### 4.5 Admin

- Cria eventos (nome, data, local, janela de busca, faixa de preço da foto avulsa, preço do pacote, QR/link).
- Aprova ou recusa cadastros de fotógrafos.
- Convida fotógrafos aprovados para eventos.
- Modera pedidos de remoção.
- No MVP, tudo manual pelo painel de admin. Painel do organizador fica para a fase 2.

### 4.6 Remoção

- "Remover esta foto minha" **oculta a foto de todas as buscas imediatamente**.
- Fotógrafo/admin revisa depois: confirma a remoção ou restaura a foto (por exemplo, quando quem pediu não aparece nela).
- **Sem revisão em 7 dias, a remoção é confirmada automaticamente.** Na dúvida, a privacidade de quem pediu prevalece.

### 4.7 Exclusão de conta

Self-service. Apaga imediatamente: vetor facial, histórico de buscas, dados de login e fotos compradas (o app avisa para baixar antes). Mantém apenas registros de pagamento exigidos por lei.

## 5. Reconhecimento facial

- **Motor:** AWS Rekognition (`us-east-1`).
- **Prova de vida:** Rekognition Face Liveness. Web: componente React do Amplify UI. Nativo (fase 2): módulo Expo próprio sobre os componentes oficiais Swift/Android.
- **Indexação:** cada evento tem sua coleção de rostos. No upload, todos os rostos de cada foto são indexados, ligados ao ID da foto. A coleção é **apagada ao fim da janela de busca**.
- **Busca:** a imagem de referência da sessão de liveness é comparada à coleção do evento; o resultado é a lista de fotos (distintas) que contêm o rosto.
- **Alertas:** rostos cadastrados ficam numa coleção de usuários. Ao indexar um evento, cada rosto detectado é comparado com essa coleção. *Mecânica exata (recorte de rostos vs. API de usuários do Rekognition) a validar num spike técnico antes da implementação.*
- **Limiar de semelhança alto**: preferir não mostrar uma foto verdadeira a mostrar a foto de um sósia. Calibrar com os dados de "sou eu / não sou eu" do piloto.

## 6. Alertas

- **Um alerta por participante por evento** ("encontramos 7 fotos suas no Show X"), disparado quando o fotógrafo marca o envio como concluído **ou** após 1 h sem novos envios. Novo alerta só se entrarem fotos novas depois.
- **Canais no piloto:** e-mail (todos) + notificação web (onde suportado; no iOS exige PWA instalado).
- **Fase 2:** push nativo e WhatsApp (API oficial da Meta).

## 7. Segurança contra abuso

| Ameaça | Mitigação |
|---|---|
| Procurar o rosto de outra pessoa | Só selfie ao vivo com prova de vida; sem upload de galeria. |
| Descobrir eventos de alguém por varredura | Busca avulsa só via QR/link do evento; sem lista pública; limite de buscas. |
| Sósia vê foto de outra pessoa | Limiar alto; "não sou eu"; prévia com marca d'água. |
| Invasão de conta revela histórico | Login por código; aviso de novo acesso. |
| Foto constrangedora | "Remover esta foto minha" oculta na hora. |
| Fotos de origem duvidosa | Só fotógrafos aprovados pelo admin e credenciados no evento, com termos aceitos. |

## 8. Privacidade e LGPD

- **Base legal no evento:** aviso e consentimento no ingresso, com opção de recusa no local (ex.: pulseira). Organizador comunica.
- **Biometria é dado sensível (art. 11):** consentimento específico para cadastro facial; separado do consentimento de uso do app.
- **Retenção:**
  - Índice do evento: 60 dias (máx. 90), depois apagado.
  - Fotos não vendidas: apagadas do app junto com o índice.
  - Fotos compradas: 1 ano na conta do comprador.
  - Selfie de busca avulsa: descartada após a busca.
  - Vetor do cadastro facial: até desativação ou 12 meses sem uso.
- **Menores (art. 14):** contas só 18+; piloto em evento 18+. Eventos com público menor exigem decisão específica antes de serem aceitos.
- **Transferência internacional (art. 33):** processamento e armazenamento em `us-east-1` (Face Liveness não está disponível em São Paulo). Amparado por cláusulas contratuais e declarado na política de privacidade.
- **Direitos do titular (art. 18):** exclusão de conta self-service; oposição via remoção de foto.
- **Revisão jurídica obrigatória antes do lançamento.**

## 9. Arquitetura

```
apps/
  web/        Next.js (App Router) na Vercel — PWA do participante, painel do fotógrafo, painel admin
  mobile/     Expo (fase 2) — app nativo iOS/Android
packages/
  shared/     tipos, regras de negócio, cliente da API
```

- **Monorepo:** Turborepo desde o primeiro commit.
- **Banco e login:** Supabase (Postgres + login por código), região `us-east-1`.
- **Fotos:** Amazon S3 `us-east-1`. Originais privados; prévias (~1200 px, marca d'água diagonal) geradas no upload.
- **Reconhecimento:** Rekognition + Face Liveness, `us-east-1`.
- **Pagamentos:** gateway brasileiro com Pix, cartão e split por subconta (candidato: Asaas; decidir pelas taxas).
- **Tarefas agendadas:** apagamento de índices/fotos ao fim da janela, de vetores inativos, e disparo de alertas agrupados.

### Entidades (esboço)

- `users` — participante (e-mail/telefone, 18+ confirmado, consentimentos).
- `photographers` — perfil (PF/PJ), portfólio, especialidades, chave Pix/subconta, termos aceitos, status do cadastro (em análise/aprovado/recusado).
- `events` — dados, janela de busca, faixa de preço da foto avulsa, preço do pacote, código do QR, status.
- `event_photographers` — convite e credenciamento (convidado/aceito/recusado), preço da foto avulsa do fotógrafo no evento, envio concluído em.
- `photos` — evento, fotógrafo, chaves S3 (original, prévia), preço, status (visível/oculta/removida).
- `searches` — usuário, evento, data (sem imagem).
- `matches` — busca/alerta × foto, semelhança, feedback "sou eu / não sou eu".
- `face_enrollments` — usuário, ID do rosto no Rekognition, consentimento, último uso.
- `alerts` — usuário, evento, nº de fotos, canal, enviado em.
- `orders` / `order_items` — compra, pacote ou fotos, valores, split por fotógrafo, status.
- `removal_requests` — foto, solicitante, status da revisão (pendente/confirmada/restaurada), prazo da confirmação automática.

## 10. Escopo

### Piloto (fase 1)

- PWA do participante: QR → login → selfie ao vivo → resultados → compra → download.
- Cadastro facial opcional e alertas por e-mail + notificação web.
- Área do fotógrafo: cadastro com aprovação, convites, upload em lote, preço da foto avulsa, concluir envio, vendas, revisar remoções, recebimentos.
- Painel admin: eventos, aprovação de fotógrafos, convites, moderação.
- Remoção de foto e exclusão de conta.
- Somente português.

### Fase 2

- App nativo (Expo) com push.
- Alertas por WhatsApp.
- Painel do organizador.

### Fora de escopo (por ora)

- Envio em tempo real a partir da câmera.
- Upload de fotos por participantes.
- Lista pública de eventos.
- Outros idiomas.

## 11. Piloto e métricas

- **Formato:** um evento 18+, 300–2.000 pessoas, um fotógrafo parceiro.
- **Adesão:** % de participantes que fazem busca.
- **Acerto:** % de buscas em que o participante encontrou fotos suas ("sou eu").
- **Conversão:** % de quem buscou que comprou.
- Dados de "sou eu / não sou eu" calibram o limiar de semelhança.

## 12. Pendências fora do código

1. Advogado de LGPD: termos do participante e do fotógrafo, política de privacidade, cláusulas de transferência internacional, texto do consentimento no ingresso.
2. Fechar evento piloto e fotógrafo parceiro.
3. Criar contas: AWS, Supabase, Vercel, gateway de pagamento.
4. Spike técnico: mecânica de alertas no Rekognition (§5) e custo por evento. Script pronto em `spikes/rekognition`; aguarda fotos de teste e o ajuste da política IAM.
5. Escolher o gateway de pagamento: define taxas, split por subconta e os prazos reais de repasse (§3).

## 13. Protótipos

Navegáveis, com dados fictícios, publicados como links privados do claude.ai:

- **Participante** (visual "palco neon", variante C "pacote primeiro" escolhida): https://claude.ai/artifact/2GVy9w3uDQ2UcVkxXEgcLz
- **Fotógrafo** (modo estúdio, computador primeiro): https://claude.ai/artifact/Btr9GLAzjKwQhwkHcjSdk7
