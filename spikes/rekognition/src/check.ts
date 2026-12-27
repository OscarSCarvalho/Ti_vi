// Confere os dados de um evento antes de gastar chamadas na AWS. Não chama a AWS.

import { existsSync } from "node:fs";
import path from "node:path";
import { IMAGE_PATTERN, labelsPath, listFiles, photosDir, readJson, selfiesDir } from "./data.ts";
import type { Labels } from "./data.ts";

const eventId = process.argv[2];
if (!eventId) {
  console.error("Uso: pnpm spike:check <evento>");
  process.exit(1);
}

const problems: string[] = [];
const report = (title: string, items: string[]) => {
  if (items.length) problems.push(`${title} (${items.length}):\n${items.map((i) => `  - ${i}`).join("\n")}`);
};

const photoFiles = await listFiles(photosDir(eventId));
const selfieFiles = await listFiles(selfiesDir());
const photos = photoFiles.filter((f) => IMAGE_PATTERN.test(f));
const people = selfieFiles.filter((f) => IMAGE_PATTERN.test(f)).map((f) => path.parse(f).name);

console.log(`Evento "${eventId}": ${photos.length} fotos, ${people.length} selfies.`);

report(
  "Arquivo em formato não aceito (use .jpg, .jpeg ou .png)",
  [
    ...photoFiles.filter((f) => !IMAGE_PATTERN.test(f)).map((f) => `${eventId}/photos/${f}`),
    ...selfieFiles.filter((f) => !IMAGE_PATTERN.test(f)).map((f) => `selfies/${f}`),
  ],
);
if (!photos.length) problems.push(`Nenhuma foto em data/${eventId}/photos.`);

if (!existsSync(labelsPath(eventId))) {
  problems.push(`Gabarito ausente: data/${eventId}/labels.json (gere com "pnpm spike:label ${eventId}").`);
} else {
  const labels = await readJson<Labels>(labelsPath(eventId));
  const labeled = Object.keys(labels);
  const photoSet = new Set(photos);

  report("Pessoa no gabarito sem selfie", labeled.filter((p) => !people.includes(p)));
  report("Selfie sem gabarito", people.filter((p) => !labeled.includes(p)));
  report(
    "Foto citada no gabarito que não existe",
    Object.entries(labels).flatMap(([person, files]) => files.filter((f) => !photoSet.has(f)).map((f) => `${person}: ${f}`)),
  );
  for (const [person, files] of Object.entries(labels)) {
    console.log(`  ${person}: aparece em ${files.length} foto${files.length === 1 ? "" : "s"}`);
  }
}

if (problems.length) {
  console.log(`\n${problems.join("\n\n")}`);
  process.exitCode = 1;
} else {
  console.log("\nTudo certo.");
}
