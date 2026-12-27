# eu_tivi

Participantes de shows, eventos e workshops encontram, por uma selfie, as fotos em que aparecem e compram as que quiserem. Fotógrafos aprovados fotografam os eventos e recebem por venda.

## Como trabalhar aqui

- Fale sempre em português do Brasil.
- **Ao começar uma sessão, leia `MEMORY.md`**: diz onde paramos e qual é o próximo passo. Ao fechar um bloco de trabalho (entrega, decisão, fim de sessão), atualize a seção "Onde paramos" e acrescente uma linha datada no diário.
- Commit e push só quando o usuário pedir.
- Regra de negócio mudou? Atualize no mesmo passo: `docs/spec.md` (fonte completa, com o porquê), a seção abaixo e, se for número, `packages/shared/src/rules.ts`.
- Antes de mexer em `apps/web`, leia `apps/web/AGENTS.md` (Next.js 16 tem APIs diferentes das que você conhece).
- Comandos do monorepo: `README.md`.

### Segurança

- AWS: use só o perfil `eutivi` (conta 901720458847, `us-east-1`). O perfil `athos-prowler` é de outro projeto.
- Chaves e segredos ficam fora do seu alcance: não abra `~/.aws/credentials` nem arquivos `*accessKeys*`, e não peça chaves ao usuário.
- Fotos de pessoas, selfies, `labels.json` e `spikes/rekognition/out/` ficam fora do git. Testes usam só fotos de quem consentiu, ou imagens geradas sem rostos reais.
- O repositório no GitHub é público. `docs/` e qualquer arquivo de dados (imagens, planilhas, bancos, `data/`, `out/`) ficam só na máquina local, pelo `.gitignore`. Antes de commitar, confira que nada disso entrou.

## Regras de negócio

Fonte completa: `docs/spec.md` (só local, fora do git). Números em `packages/shared/src/rules.ts`.

### Produto

- O rosto é a **chave de busca**. O participante vê e compra a **foto inteira**, como o fotógrafo tirou; o app nunca recorta nem entrega só o rosto.

### Participante

- Chega a um evento só por QR code ou link do evento. Não existe lista pública de eventos.
- Login sem senha, por código (e-mail ou SMS). Contas só para maiores de 18 anos.
- Busca só com **selfie ao vivo com prova de vida**. Foto da galeria não é aceita. A selfie é apagada ao fim da busca.
- Limite de 5 buscas por evento por dia.
- Resultados: prévias com marca d'água, ordenadas por semelhança. Limiar de semelhança alto: melhor perder uma foto verdadeira do que mostrar a de um sósia.
- Em cada foto: "sou eu / não sou eu" (calibra o limiar) e "remover esta foto minha".

### Alertas (opcional)

- Exigem consentimento biométrico separado. Guarda-se só o vetor do rosto, nunca a imagem.
- Valem para qualquer evento da plataforma. Um alerta por pessoa por evento, quando o fotógrafo conclui o envio ou após 1 h sem envios. Novo alerta só se entrarem fotos novas.
- O vetor é apagado quando o participante desativa ou após 12 meses sem uso.
- Canais no piloto: e-mail e notificação web. Fase 2: push nativo e WhatsApp.

### Venda e pagamento

- Prévia grátis; foto em alta resolução paga.
- **Foto avulsa:** preço de cada fotógrafo, dentro da faixa do evento (ex.: R$ 10–30).
- **Pacote do evento** ("todas as minhas fotos do evento"): preço definido pelo eu_tivi para o evento (ex.: R$ 59), porque mistura fotos de vários fotógrafos. O valor é dividido entre os fotógrafos na proporção das fotos de cada um no pacote.
- Comissão do eu_tivi: 20%. Split automático no gateway: o fotógrafo recebe direto e o eu_tivi nunca retém o dinheiro dele.
- Pix e cartão. Prazos de repasse dependem do gateway; Pix no dia seguinte e cartão em 30 dias são só exemplos.
- Foto comprada: original inteiro sem marca d'água, na conta do comprador por 1 ano, baixado por link assinado de curta duração.

### Fotógrafo

- Cadastro self-service em 4 etapas: dados (pessoa física ou empresa), trabalho (mínimo 3 fotos de amostra), recebimento (chave Pix em nome próprio ou da empresa) e termos.
- O admin aprova ou recusa em até 2 dias úteis. Só aprovado recebe convites; convite aceito vira credenciamento no evento.
- Envio em lote pela web, durante ou depois do evento. Aceita JPG e PNG; RAW e HEIC são recusados com orientação para exportar em JPG. Fotos sem rosto detectado não aparecem na busca.
- "Concluir envio" dispara os alertas.
- Termos: o fotógrafo continua dono das fotos; licencia exibição e venda só nos eventos em que foi credenciado; recebe 80%; responde pelos direitos de imagem e pelas regras do evento.

### Remoção de foto

- O pedido oculta a foto de todas as buscas na hora.
- Fotógrafo ou admin confirma a remoção ou restaura a foto. Sem revisão em 7 dias, a remoção é confirmada.

### Admin

- Cria eventos (janela de busca, faixa da foto avulsa, preço do pacote, QR code), aprova fotógrafos, convida para eventos e modera remoções. No MVP é o fundador, pelo painel de admin. Painel do organizador só na fase 2.

### Privacidade e LGPD

- Consentimento no ingresso do evento, com opção de recusa no local.
- Biometria é dado sensível: consentimento específico para o cadastro facial.
- Retenção: índice facial do evento e fotos não vendidas por 60 dias (máximo 90); fotos compradas por 1 ano; selfie de busca apagada na hora; vetor de alertas até desativar ou 12 meses sem uso.
- Menores: contas só 18+. Evento com público menor de idade exige decisão específica antes de ser aceito.
- Exclusão de conta self-service apaga tudo, menos os registros de pagamento exigidos por lei.
- Dados e processamento em `us-east-1` (Face Liveness não existe em São Paulo), com cláusulas contratuais de transferência internacional.
- Revisão jurídica obrigatória antes do lançamento.

### Escopo

- **Piloto:** PWA do participante, alertas, área do fotógrafo, painel admin, só em português. Um evento 18+ de 300 a 2.000 pessoas.
- **Fase 2:** app nativo (Expo), WhatsApp, painel do organizador.
- **Fora:** envio em tempo real da câmera, fotos enviadas por participantes, lista pública de eventos, outros idiomas.

## Stack decidida

Turborepo com pnpm · Next.js 16 na Vercel (`apps/web`) · Supabase (Postgres e login) · Amazon S3, Rekognition e Face Liveness · gateway brasileiro com split por subconta (candidato: Asaas). Tudo em `us-east-1`.
