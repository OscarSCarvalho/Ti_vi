// Caminhos e leitura/escrita dos dados locais do spike (data/ e out/ ficam fora do git).

import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const DATA = path.resolve(import.meta.dirname, "../data");
export const OUT = path.resolve(import.meta.dirname, "../out");

/** Formatos aceitos para fotos e selfies. */
export const IMAGE_PATTERN = /\.(jpe?g|png)$/i;

export type Labels = Record<string, string[]>;

export const photosDir = (eventId: string) => path.join(DATA, eventId, "photos");
export const selfiesDir = () => path.join(DATA, "selfies");
export const labelsPath = (eventId: string) => path.join(DATA, eventId, "labels.json");

export async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

/** Grava via arquivo temporário para não corromper o JSON se o processo cair no meio. */
export async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2));
  await rename(tmp, file);
}

export async function listFiles(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  return entries.filter((e) => e.isFile()).map((e) => e.name).sort();
}

export async function listImages(dir: string): Promise<string[]> {
  return (await listFiles(dir)).filter((f) => IMAGE_PATTERN.test(f));
}

/** Pessoas = nomes dos arquivos de selfie, sem extensão. */
export async function listPeople(): Promise<string[]> {
  return (await listImages(selfiesDir())).map((f) => path.parse(f).name);
}
