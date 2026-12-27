# Spike — Rekognition

Teste descartável para fechar a pendência 4 da spec (§12): validar a busca por selfie, escolher a mecânica dos alertas e medir o custo por evento. Não é código de produção.

## Perguntas que o spike responde

1. **Acerto da busca:** com selfie, o participante encontra as fotos em que aparece? Que limiar de semelhança dá zero falsos positivos sem perder fotos demais? (§5 — "limiar alto")
2. **Mecânica dos alertas:** qual das duas formas de achar participantes cadastrados nas fotos de um evento novo funciona melhor?
   - `crop` — recorta cada rosto detectado e busca na coleção de usuários (`SearchUsersByImage`).
   - `index` — indexa a foto na coleção de usuários, busca por `FaceId` (`SearchUsers`) e apaga os rostos.
3. **Custo:** quanto custa um evento real, com a densidade de rostos medida em fotos de verdade?

Fora do escopo: prova de vida (Face Liveness). O spike usa selfies comuns; a selfie do liveness tende a ser de qualidade parecida ou melhor.

## Pré-requisitos

- **Conta AWS do eu_tivi** (não reutilize contas de outros projetos), com um perfil local chamado `eutivi`:
  ```sh
  aws configure --profile eutivi   # região: us-east-1
  ```
  Outro nome de perfil: defina `AWS_PROFILE`.
- Permissão IAM mínima para o usuário do spike:
  ```json
  {
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Action": [
          "rekognition:DeleteCollection",
          "rekognition:IndexFaces", "rekognition:DeleteFaces",
          "rekognition:SearchFacesByImage", "rekognition:SearchUsers", "rekognition:SearchUsersByImage",
          "rekognition:CreateUser", "rekognition:AssociateFaces"
        ],
        "Resource": "arn:aws:rekognition:us-east-1:*:collection/eutivi-spike-*"
      },
      {
        "Effect": "Allow",
        "Action": "rekognition:CreateCollection",
        "Resource": "*",
        "Condition": { "StringEquals": { "aws:RequestedRegion": "us-east-1" } }
      }
    ]
  }
  ```
  `CreateCollection` fica numa regra própria porque não aceita restrição por ARN de coleção; a condição de região limita o alcance.

## Dados

**Use apenas fotos de pessoas que consentiram** (você, amigos, a equipe). `data/` e `out/` estão no `.gitignore` e nunca vão para o repositório.

```
data/
  <evento>/
    photos/*.jpg        fotos do "evento" — idealmente 50–200, com público, como um fotógrafo tiraria
    labels.json         gabarito: em quais fotos cada pessoa aparece
  selfies/
    <pessoa>.jpg        uma selfie por pessoa, tirada à parte (não recortada das fotos do evento)
```

`labels.json`:
```json
{ "oscar": ["IMG_0012.jpg", "IMG_0040.jpg"], "ana": [] }
```

### Montar o gabarito

```sh
pnpm spike:label teste      # abre em http://127.0.0.1:5178 (--port para trocar)
```

Mostra uma foto por vez com um botão por pessoa de `data/selfies` (teclas 1–9 marcam, ←/→ navegam). Cada marcação grava `labels.json` na hora; "Próxima" conta a foto como revisada em `data/teste/.labels-progress.json`, e ao reabrir a ferramenta continua da primeira foto não revisada. O servidor só escuta em 127.0.0.1: nenhuma foto sai da máquina.

### Conferir os dados (não chama a AWS)

```sh
pnpm spike:check teste
```

Mostra o total de fotos e aponta arquivo em formato não aceito, pessoa no gabarito sem selfie, selfie sem gabarito e foto citada que não existe. Sai com erro se houver problema.

## Roteiro

```sh
cd spikes/rekognition
pnpm spike:check teste                      # precisa terminar em "Tudo certo."
pnpm spike index-event teste                # indexa as fotos
pnpm spike search teste oscar               # repita para cada pessoa do labels.json
pnpm spike enroll oscar                     # cadastra cada pessoa para alertas
pnpm spike alerts teste --method crop
pnpm spike alerts teste --method index
pnpm spike evaluate teste                   # precisão/revocação por limiar, das três fontes
pnpm spike report teste --photos 2000 --searchers 500
pnpm spike cleanup teste && pnpm spike cleanup   # apaga as coleções no fim
```

Cada comando mostra quantas chamadas fez à API. Os preços usados no `report` estão no topo de `src/spike.ts` — confira em https://aws.amazon.com/rekognition/pricing/.

## O que decidir com os resultados

- **Limiar de produção:** o menor limiar com 0 falsos positivos na busca por selfie.
- **Mecânica dos alertas:** a que tiver melhor revocação no limiar escolhido; empate → a mais barata (`crop`).
- **Viabilidade de custo:** o total por evento cabe na comissão esperada?

Registre as conclusões na spec (§5) e apague a pendência 4.
