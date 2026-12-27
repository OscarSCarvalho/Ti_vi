// Ferramenta local para montar data/<evento>/labels.json: uma foto por vez, um botão por pessoa.
// Servida só em 127.0.0.1; as fotos não saem da máquina.

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import { parseArgs } from "node:util";
import { DATA, labelsPath, listImages, listPeople, photosDir, readJson, writeJson } from "./data.ts";
import type { Labels } from "./data.ts";

const HOST = "127.0.0.1";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { port: { type: "string", default: "5178" } },
});
const eventId = positionals[0];
if (!eventId) {
  console.error("Uso: pnpm spike:label <evento> [--port 5178]");
  process.exit(1);
}
const port = Number(values.port);
const progressPath = path.join(DATA, eventId, ".labels-progress.json");

const photos = await listImages(photosDir(eventId));
const people = await listPeople();
if (!photos.length || !people.length) {
  console.error(`Precisa de fotos em data/${eventId}/photos e selfies em data/selfies (achei ${photos.length} e ${people.length}).`);
  process.exit(1);
}

const labels: Labels = existsSync(labelsPath(eventId)) ? await readJson<Labels>(labelsPath(eventId)) : {};
for (const person of people) labels[person] ??= [];
const reviewed = new Set<string>(
  existsSync(progressPath) ? (await readJson<{ reviewed: string[] }>(progressPath)).reviewed : [],
);

// Grava em fila para que cliques rápidos não se atropelem.
let saving = Promise.resolve();
function save(): Promise<void> {
  const order = new Map(photos.map((p, i) => [p, i]));
  for (const list of Object.values(labels)) list.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
  saving = saving
    .then(() => writeJson(labelsPath(eventId), labels))
    .then(() => writeJson(progressPath, { reviewed: [...reviewed] }));
  return saving;
}
await save();

async function readBody(req: IncomingMessage): Promise<Record<string, string>> {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw || "{}");
}

function sendJson(res: ServerResponse, status: number, value: unknown): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}

const state = () => ({ eventId, photos, people, labels, reviewed: [...reviewed] });

const server = createServer(async (req, res) => {
  // Recusa requisições de outros "hosts" (proteção contra DNS rebinding).
  if (req.headers.host !== `${HOST}:${port}` && req.headers.host !== `localhost:${port}`) {
    res.writeHead(403).end();
    return;
  }
  const url = new URL(req.url ?? "/", `http://${HOST}`);
  try {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(PAGE);
    } else if (req.method === "GET" && url.pathname === "/api/state") {
      sendJson(res, 200, state());
    } else if (req.method === "GET" && url.pathname.startsWith("/photos/")) {
      const name = decodeURIComponent(url.pathname.slice("/photos/".length));
      if (!photos.includes(name)) return sendJson(res, 404, { error: "foto desconhecida" });
      const type = /\.png$/i.test(name) ? "image/png" : "image/jpeg";
      res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
      res.end(await readFile(path.join(photosDir(eventId), name)));
    } else if (req.method === "POST" && url.pathname === "/api/toggle") {
      const { photo, person } = await readBody(req);
      if (!photos.includes(photo) || !people.includes(person)) return sendJson(res, 400, { error: "foto ou pessoa inválida" });
      const list = labels[person];
      const i = list.indexOf(photo);
      if (i >= 0) list.splice(i, 1);
      else list.push(photo);
      await save();
      sendJson(res, 200, state());
    } else if (req.method === "POST" && url.pathname === "/api/reviewed") {
      const { photo } = await readBody(req);
      if (!photos.includes(photo)) return sendJson(res, 400, { error: "foto inválida" });
      reviewed.add(photo);
      await save();
      sendJson(res, 200, state());
    } else {
      sendJson(res, 404, { error: "não encontrado" });
    }
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) });
  }
});

server.listen(port, HOST, () => {
  console.log(`Gabarito de "${eventId}": ${photos.length} fotos, ${people.length} pessoas, ${reviewed.size} já revisadas.`);
  console.log(`Abra http://${HOST}:${port} — Ctrl+C para sair (tudo já fica salvo).`);
});

const PAGE = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gabarito</title>
<style>
  :root { color-scheme: light dark; --bg: #f6f6f4; --fg: #1b1b1b; --muted: #6b6b6b; --on: #1f6feb; --card: #fff; }
  @media (prefers-color-scheme: dark) { :root { --bg: #151515; --fg: #ececec; --muted: #9a9a9a; --on: #4c8dff; --card: #222; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.4 system-ui, sans-serif; display: flex; flex-direction: column; height: 100vh; }
  header { display: flex; gap: 12px; align-items: center; padding: 10px 16px; flex-wrap: wrap; }
  header .file { font-weight: 600; }
  header .muted { color: var(--muted); }
  main { flex: 1; min-height: 0; display: flex; justify-content: center; padding: 0 16px; }
  img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; }
  footer { padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 10px; }
  .people { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font: inherit; padding: 8px 14px; border-radius: 999px; border: 1px solid var(--muted); background: var(--card); color: var(--fg); cursor: pointer; }
  button[aria-pressed="true"] { background: var(--on); border-color: var(--on); color: #fff; }
  .nav { display: flex; gap: 8px; align-items: center; }
  .hint { color: var(--muted); font-size: 13px; }
  .saved { color: var(--muted); font-size: 13px; margin-left: auto; }
</style>
</head>
<body>
<header><span class="file" id="file"></span><span class="muted" id="count"></span></header>
<main><img id="photo" alt=""></main>
<footer>
  <div class="people" id="people"></div>
  <div class="nav">
    <button id="prev">← Anterior</button>
    <button id="next">Próxima →</button>
    <span class="hint">Teclas 1–9 marcam pessoas · ←/→ navegam · "Próxima" conta a foto como revisada</span>
    <span class="saved" id="saved"></span>
  </div>
</footer>
<script>
let s, i = 0;
const $ = (id) => document.getElementById(id);

async function api(path, body) {
  const res = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  if (!res.ok) throw new Error((await res.json()).error);
  s = await res.json();
  $("saved").textContent = body ? "salvo " + new Date().toLocaleTimeString() : "";
}

function render() {
  const photo = s.photos[i];
  $("photo").src = "/photos/" + encodeURIComponent(photo);
  $("photo").alt = photo;
  $("file").textContent = photo;
  $("count").textContent = "Foto " + (i + 1) + " de " + s.photos.length + " · " + s.reviewed.length + " revisadas" + (s.reviewed.includes(photo) ? " · esta já foi revisada" : "");
  $("people").replaceChildren(...s.people.map((person, n) => {
    const b = document.createElement("button");
    b.textContent = (n < 9 ? n + 1 + " · " : "") + person;
    b.setAttribute("aria-pressed", s.labels[person].includes(photo));
    b.onclick = () => toggle(person);
    return b;
  }));
  $("prev").disabled = i === 0;
}

async function toggle(person) { await api("/api/toggle", { photo: s.photos[i], person }); render(); }
async function next() {
  await api("/api/reviewed", { photo: s.photos[i] });
  if (i < s.photos.length - 1) i++;
  render();
}
function prev() { if (i > 0) { i--; render(); } }

$("next").onclick = next;
$("prev").onclick = prev;
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") next();
  else if (e.key === "ArrowLeft") prev();
  else if (/^[1-9]$/.test(e.key) && s.people[e.key - 1]) toggle(s.people[e.key - 1]);
});

api("/api/state").then(() => {
  const first = s.photos.findIndex((p) => !s.reviewed.includes(p));
  i = first === -1 ? 0 : first;
  render();
}).catch((e) => { document.body.textContent = "Erro: " + e.message; });
</script>
</body>
</html>`;
