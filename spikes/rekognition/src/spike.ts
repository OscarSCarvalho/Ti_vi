// Spike: valida busca por selfie, mecânica de alertas e custo do Rekognition (docs/spec.md §5, §12).
// Descartável — não é código de produção.

import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import {
  AssociateFacesCommand,
  CreateCollectionCommand,
  CreateUserCommand,
  DeleteCollectionCommand,
  DeleteFacesCommand,
  IndexFacesCommand,
  RekognitionClient,
  SearchFacesByImageCommand,
  SearchUsersByImageCommand,
  SearchUsersCommand,
} from "@aws-sdk/client-rekognition";
import type { BoundingBox } from "@aws-sdk/client-rekognition";

const REGION = process.env.AWS_REGION ?? "us-east-1";
const PROFILE = process.env.AWS_PROFILE ?? "eutivi";
const PREFIX = "eutivi-spike";
const USERS_COLLECTION = `${PREFIX}-users`;
const DATA = path.resolve(import.meta.dirname, "../data");
const OUT = path.resolve(import.meta.dirname, "../out");

/** Mantém o envio por bytes abaixo do limite de 5 MB do Rekognition. */
const MAX_SIDE_PX = 3000;
/** Rekognition rejeita imagens muito pequenas; recortes de rosto são ampliados até aqui. */
const MIN_CROP_PX = 160;
/** Guarda tudo a partir deste limiar; o corte real é escolhido no `evaluate`. */
const SEARCH_FLOOR = 70;
const THRESHOLDS = [80, 85, 90, 95, 97, 98, 99];
const CONCURRENCY = 4;

/** USD, us-east-1, primeira faixa. Conferir em https://aws.amazon.com/rekognition/pricing/ */
const PRICE = { imageCall: 0.001, faceStorageMonth: 0.00001, livenessCheck: 0.015 };

const client = new RekognitionClient({ region: REGION, profile: PROFILE, maxAttempts: 8, retryMode: "adaptive" });

// Conta chamadas lógicas por API (retentativas não entram).
const calls: Record<string, number> = {};
client.middlewareStack.add(
  (next, context) => async (args) => {
    const api = context.commandName ?? "unknown";
    calls[api] = (calls[api] ?? 0) + 1;
    return next(args);
  },
  { step: "initialize", name: "callCounter" },
);

type IndexedFace = { faceId: string; box: BoundingBox };
type IndexedPhoto = { file: string; externalId: string; faces: IndexedFace[]; unindexed: number };
type EventIndex = { eventId: string; collectionId: string; photos: IndexedPhoto[] };
type Match = { file: string; similarity: number };
type AlertMethod = "crop" | "index";

const eventCollection = (eventId: string) => `${PREFIX}-event-${toId(eventId)}`;
const indexPath = (eventId: string) => path.join(OUT, eventId, "index.json");

/** Rekognition só aceita [a-zA-Z0-9_.\-:] em IDs. */
function toId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_.\-:]/g, "_");
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "";
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2));
}

async function listImages(dir: string): Promise<string[]> {
  return (await readdir(dir)).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
}

/** Aplica a orientação EXIF e reduz; as caixas do Rekognition passam a valer para este buffer. */
async function loadImage(file: string): Promise<Buffer> {
  return sharp(file)
    .rotate()
    .resize(MAX_SIDE_PX, MAX_SIDE_PX, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toBuffer();
}

async function selfieFile(person: string): Promise<string> {
  const dir = path.join(DATA, "selfies");
  const file = (await listImages(dir)).find((f) => path.parse(f).name === person);
  if (!file) throw new Error(`Selfie não encontrada: ${dir}/${person}.jpg`);
  return path.join(dir, file);
}

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function ensureCollection(collectionId: string): Promise<void> {
  try {
    await client.send(new CreateCollectionCommand({ CollectionId: collectionId }));
  } catch (error) {
    if (errorName(error) !== "ResourceAlreadyExistsException") throw error;
  }
}

function keepBest(best: Map<string, number>, file: string, similarity: number | undefined): void {
  if (similarity !== undefined) best.set(file, Math.max(best.get(file) ?? 0, similarity));
}

function toMatches(best: Map<string, number>): Match[] {
  return [...best].map(([file, similarity]) => ({ file, similarity })).sort((a, b) => b.similarity - a.similarity);
}

// ── Comandos ────────────────────────────────────────────────────────────────

async function indexEvent(eventId: string): Promise<void> {
  if (existsSync(indexPath(eventId))) throw new Error(`Evento já indexado. Rode "cleanup ${eventId}" antes.`);
  const collectionId = eventCollection(eventId);
  const dir = path.join(DATA, eventId, "photos");
  const files = await listImages(dir);
  await ensureCollection(collectionId);

  const started = Date.now();
  const photos = await mapPool(files, CONCURRENCY, async (file): Promise<IndexedPhoto> => {
    const externalId = toId(file);
    const res = await client.send(
      new IndexFacesCommand({
        CollectionId: collectionId,
        Image: { Bytes: await loadImage(path.join(dir, file)) },
        ExternalImageId: externalId,
        MaxFaces: 100,
        QualityFilter: "AUTO",
      }),
    );
    const faces = (res.FaceRecords ?? []).flatMap(({ Face }) =>
      Face?.FaceId && Face.BoundingBox ? [{ faceId: Face.FaceId, box: Face.BoundingBox }] : [],
    );
    return { file, externalId, faces, unindexed: res.UnindexedFaces?.length ?? 0 };
  });
  await writeJson(indexPath(eventId), { eventId, collectionId, photos } satisfies EventIndex);

  const faces = photos.reduce((n, p) => n + p.faces.length, 0);
  console.log(`Fotos: ${photos.length} · rostos indexados: ${faces} (${(faces / photos.length).toFixed(1)}/foto)`);
  console.log(`Rostos descartados por qualidade: ${photos.reduce((n, p) => n + p.unindexed, 0)}`);
  console.log(`Fotos sem nenhum rosto: ${photos.filter((p) => p.faces.length === 0).length}`);
  console.log(`Tempo: ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

async function search(eventId: string, person: string): Promise<void> {
  const index = await readJson<EventIndex>(indexPath(eventId));
  const fileById = new Map(index.photos.map((p) => [p.externalId, p.file]));

  const res = await client.send(
    new SearchFacesByImageCommand({
      CollectionId: index.collectionId,
      Image: { Bytes: await loadImage(await selfieFile(person)) },
      FaceMatchThreshold: SEARCH_FLOOR,
      MaxFaces: 4096,
    }),
  );
  const best = new Map<string, number>();
  for (const m of res.FaceMatches ?? []) {
    const file = fileById.get(m.Face?.ExternalImageId ?? "");
    if (file) keepBest(best, file, m.Similarity);
  }
  const matches = toMatches(best);
  await writeJson(path.join(OUT, eventId, `search-${person}.json`), matches);

  console.log(`${person}: ${matches.length} fotos com semelhança ≥ ${SEARCH_FLOOR}`);
  for (const m of matches) console.log(`  ${m.similarity.toFixed(2).padStart(6)}  ${m.file}`);
}

async function enroll(person: string): Promise<void> {
  const userId = toId(person);
  await ensureCollection(USERS_COLLECTION);
  try {
    await client.send(new CreateUserCommand({ CollectionId: USERS_COLLECTION, UserId: userId }));
  } catch (error) {
    if (errorName(error) !== "ConflictException") throw error;
  }
  const res = await client.send(
    new IndexFacesCommand({
      CollectionId: USERS_COLLECTION,
      Image: { Bytes: await loadImage(await selfieFile(person)) },
      ExternalImageId: `user-${userId}`,
      MaxFaces: 1,
      QualityFilter: "HIGH",
    }),
  );
  const faceId = res.FaceRecords?.[0]?.Face?.FaceId;
  if (!faceId) throw new Error("Nenhum rosto com qualidade suficiente na selfie.");
  await client.send(new AssociateFacesCommand({ CollectionId: USERS_COLLECTION, UserId: userId, FaceIds: [faceId] }));
  console.log(`Cadastrado: ${userId} (rosto ${faceId})`);
}

/** Recorta o rosto com margem de 50%, garantindo tamanho mínimo para o Rekognition. */
async function cropFace(image: Buffer, box: BoundingBox): Promise<Buffer> {
  const { width = 0, height = 0 } = await sharp(image).metadata();
  const w = (box.Width ?? 0) * width;
  const h = (box.Height ?? 0) * height;
  const left = Math.max(0, Math.floor((box.Left ?? 0) * width - w * 0.5));
  const top = Math.max(0, Math.floor((box.Top ?? 0) * height - h * 0.5));
  const cropW = Math.min(width - left, Math.ceil(w * 2));
  const cropH = Math.min(height - top, Math.ceil(h * 2));
  const scale = Math.max(1, MIN_CROP_PX / Math.min(cropW, cropH));
  return sharp(image)
    .extract({ left, top, width: cropW, height: cropH })
    .resize(Math.round(cropW * scale), Math.round(cropH * scale))
    .jpeg({ quality: 90 })
    .toBuffer();
}

/**
 * Duas mecânicas candidatas para "quem dos cadastrados aparece neste evento":
 *  - crop:  recorta cada rosto já detectado e chama SearchUsersByImage (1 chamada por rosto).
 *  - index: indexa a foto na coleção de usuários, chama SearchUsers por FaceId e apaga os rostos
 *           (1 chamada por foto + 1 por rosto + limpeza).
 */
async function alerts(eventId: string, method: AlertMethod): Promise<void> {
  const index = await readJson<EventIndex>(indexPath(eventId));
  const dir = path.join(DATA, eventId, "photos");
  const byUser = new Map<string, Map<string, number>>();
  const record = (userId: string | undefined, file: string, similarity: number | undefined) => {
    if (!userId) return;
    if (!byUser.has(userId)) byUser.set(userId, new Map());
    keepBest(byUser.get(userId)!, file, similarity);
  };
  let missedFaces = 0;

  const started = Date.now();
  await mapPool(
    index.photos.filter((p) => p.faces.length > 0),
    CONCURRENCY,
    async (photo) => {
      const image = await loadImage(path.join(dir, photo.file));

      if (method === "crop") {
        for (const face of photo.faces) {
          try {
            const res = await client.send(
              new SearchUsersByImageCommand({
                CollectionId: USERS_COLLECTION,
                Image: { Bytes: await cropFace(image, face.box) },
                UserMatchThreshold: SEARCH_FLOOR,
                MaxUsers: 5,
              }),
            );
            for (const m of res.UserMatches ?? []) record(m.User?.UserId, photo.file, m.Similarity);
          } catch (error) {
            if (errorName(error) !== "InvalidParameterException") throw error;
            missedFaces++; // rosto não redetectado no recorte
          }
        }
        return;
      }

      const indexed = await client.send(
        new IndexFacesCommand({
          CollectionId: USERS_COLLECTION,
          Image: { Bytes: image },
          ExternalImageId: `evt-${toId(eventId)}-${photo.externalId}`,
          MaxFaces: 100,
          QualityFilter: "AUTO",
        }),
      );
      const faceIds = (indexed.FaceRecords ?? []).flatMap(({ Face }) => (Face?.FaceId ? [Face.FaceId] : []));
      missedFaces += Math.max(0, photo.faces.length - faceIds.length);
      try {
        for (const faceId of faceIds) {
          const res = await client.send(
            new SearchUsersCommand({
              CollectionId: USERS_COLLECTION,
              FaceId: faceId,
              UserMatchThreshold: SEARCH_FLOOR,
              MaxUsers: 5,
            }),
          );
          for (const m of res.UserMatches ?? []) record(m.User?.UserId, photo.file, m.Similarity);
        }
      } finally {
        if (faceIds.length) await client.send(new DeleteFacesCommand({ CollectionId: USERS_COLLECTION, FaceIds: faceIds }));
      }
    },
  );

  const result = Object.fromEntries([...byUser].map(([userId, best]) => [userId, toMatches(best)]));
  await writeJson(path.join(OUT, eventId, `alerts-${method}.json`), result);

  console.log(`Método ${method} · ${((Date.now() - started) / 1000).toFixed(1)}s · rostos perdidos: ${missedFaces}`);
  for (const [userId, matches] of Object.entries(result)) console.log(`  ${userId}: ${matches.length} fotos`);
}

/** Precisão e revocação por limiar, comparando com data/<evento>/labels.json. */
async function evaluate(eventId: string): Promise<void> {
  const labels = await readJson<Record<string, string[]>>(path.join(DATA, eventId, "labels.json"));
  const sources: Record<string, Record<string, Match[]>> = {};

  const searches: Record<string, Match[]> = {};
  for (const person of Object.keys(labels)) {
    const file = path.join(OUT, eventId, `search-${person}.json`);
    if (existsSync(file)) searches[toId(person)] = await readJson<Match[]>(file);
  }
  if (Object.keys(searches).length) sources["busca por selfie"] = searches;
  for (const method of ["crop", "index"] satisfies AlertMethod[]) {
    const file = path.join(OUT, eventId, `alerts-${method}.json`);
    if (existsSync(file)) sources[`alertas (${method})`] = await readJson(file);
  }

  for (const [source, predictions] of Object.entries(sources)) {
    console.log(`\n${source}`);
    console.log("limiar  precisão  revocação  falsos+  perdidas");
    for (const t of THRESHOLDS) {
      let tp = 0;
      let fp = 0;
      let fn = 0;
      for (const [person, truth] of Object.entries(labels)) {
        const predicted = new Set((predictions[toId(person)] ?? []).filter((m) => m.similarity >= t).map((m) => m.file));
        const expected = new Set(truth);
        for (const f of predicted) {
          if (expected.has(f)) tp++;
          else fp++;
        }
        for (const f of expected) if (!predicted.has(f)) fn++;
      }
      const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(1)}%` : "—");
      console.log(
        `${String(t).padStart(6)}  ${pct(tp, tp + fp).padStart(8)}  ${pct(tp, tp + fn).padStart(9)}  ${String(fp).padStart(7)}  ${String(fn).padStart(8)}`,
      );
    }
  }
}

/** Projeta o custo de um evento real a partir da densidade de rostos medida no spike. */
async function report(eventId: string, photos: number, searchers: number): Promise<void> {
  const index = await readJson<EventIndex>(indexPath(eventId));
  const facesPerPhoto = index.photos.reduce((n, p) => n + p.faces.length, 0) / index.photos.length;
  const faces = photos * facesPerPhoto;
  const usd = (n: number) => `US$ ${n.toFixed(2)}`;

  const indexing = photos * PRICE.imageCall;
  const storage = faces * PRICE.faceStorageMonth * 2; // janela de 60 dias
  const searching = searchers * (PRICE.imageCall + PRICE.livenessCheck);
  const alertsCrop = faces * PRICE.imageCall;
  const alertsIndex = (photos + faces) * PRICE.imageCall;

  console.log(`Evento projetado: ${photos} fotos · ${facesPerPhoto.toFixed(1)} rostos/foto (medido) · ${searchers} buscas`);
  console.log(`  Indexação          ${usd(indexing)}`);
  console.log(`  Armazenamento 60d  ${usd(storage)}`);
  console.log(`  Buscas + liveness  ${usd(searching)}`);
  console.log(`  Alertas (crop)     ${usd(alertsCrop)}`);
  console.log(`  Alertas (index)    ${usd(alertsIndex)}  (+ DeleteFaces, não precificado)`);
  console.log(`  Total (crop)       ${usd(indexing + storage + searching + alertsCrop)}`);
}

async function cleanup(eventId: string | undefined): Promise<void> {
  const targets = eventId ? [eventCollection(eventId)] : [USERS_COLLECTION];
  for (const collectionId of targets) {
    try {
      await client.send(new DeleteCollectionCommand({ CollectionId: collectionId }));
      console.log(`Coleção apagada: ${collectionId}`);
    } catch (error) {
      if (errorName(error) !== "ResourceNotFoundException") throw error;
    }
  }
  if (eventId) await rm(indexPath(eventId), { force: true });
}

// ── CLI ─────────────────────────────────────────────────────────────────────

const USAGE = `Uso: pnpm spike <comando>
  index-event <evento>                  indexa data/<evento>/photos
  search <evento> <pessoa>              busca data/selfies/<pessoa>.jpg no evento
  enroll <pessoa>                       cadastra a selfie na coleção de usuários (alertas)
  alerts <evento> --method crop|index   encontra cadastrados nas fotos do evento
  evaluate <evento>                     precisão/revocação contra data/<evento>/labels.json
  report <evento> --photos N --searchers N   custo projetado de um evento real
  cleanup [evento]                      apaga a coleção do evento (ou a de usuários)`;

async function main(): Promise<void> {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      method: { type: "string", default: "crop" },
      photos: { type: "string", default: "2000" },
      searchers: { type: "string", default: "500" },
    },
  });
  const [command, a, b] = positionals;
  const need = (value: string | undefined): string => {
    if (!value) throw new Error(USAGE);
    return value;
  };

  switch (command) {
    case "index-event":
      return indexEvent(need(a));
    case "search":
      return search(need(a), need(b));
    case "enroll":
      return enroll(need(a));
    case "alerts":
      if (values.method !== "crop" && values.method !== "index") throw new Error(USAGE);
      return alerts(need(a), values.method);
    case "evaluate":
      return evaluate(need(a));
    case "report":
      return report(need(a), Number(values.photos), Number(values.searchers));
    case "cleanup":
      return cleanup(a);
    default:
      console.log(USAGE);
  }
}

main()
  .then(() => {
    if (Object.keys(calls).length) console.log(`\nChamadas à API: ${JSON.stringify(calls)}`);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
