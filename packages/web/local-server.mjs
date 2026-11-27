import { randomUUID, createHash } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, extname, join, resolve } from "node:path";
import { browserCase, isExport, mapCase, readJson, repo, runEngine, safeName, submittedCase, writeJson } from "./engine-bridge.mjs";

const records = new Map();
const pending = [];
const storage = resolve(process.env.PRESENTATION_LOCAL_DATA || join(repo, "runs/fase-6/app"));
const examples = [
  ["gr", "GR Academy", "PROSPERA Advanced", "runs/fase-4/gr-academy"],
  ["galvao", "Galvão & Silva", "Atuação em Tribunais Superiores", "runs/fase-5/triagem/galvao-e-silva"],
  ["fsai", "Full Sales System", "Full Sales AI", "runs/fase-5/golden/fsai"],
  ["apt", "Full Sales System", "Treinamento Comercial Enterprise", "runs/fase-5/golden/apt"],
  ["enx", "Full Sales System", "Programa de Aceleração", "runs/fase-5/golden/enx"],
  ["stack", "Full Sales System", "Full Stack Comercial", "runs/fase-5/golden/fullstack"],
  ["vx", "Full Sales System", "High Sales & Equity", "runs/fase-5/golden/vx"],
];
const active = new Set(["queued", "preparing", "rendering"]);
const mime = { ".pdf": "application/pdf", ".png": "image/png", ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".md": "text/plain; charset=utf-8" };
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
let running = false;

const workspace = (id) => join(storage, id);
const revisionPath = (item, revision = item.revision) => join(item.folder, "versions", revision);
const outputPath = (item, revision) => item.sample ? join(item.folder, "final") : join(revisionPath(item, revision), "export");
const error = (status, message) => Object.assign(new Error(message), { status });

function save(item) {
  item.updated = new Date().toISOString();
  const file = join(item.folder, "registro.json");
  writeFileSync(file + ".tmp", JSON.stringify(item, null, 2));
  renameSync(file + ".tmp", file);
}

function publicRecord(item, detail = false, version) {
  const { folder, working, ...record } = item;
  const selected = version ?? item.revision;
  if (!detail) {
    const { input, comments, versions, ...summary } = record;
    return { ...summary, ready: item.status === "ready" };
  }
  const run = item.sample ? join(folder, "revisao") : selected ? join(revisionPath(item, selected), "review") : null;
  const snapshotFile = run && join(run, "roteiro.json");
  const snapshot = snapshotFile && existsSync(snapshotFile) ? readJson(snapshotFile) : null;
  const downloadable = selected && existsSync(join(outputPath(item, selected), "apresentacao.pdf"));
  return {
    ...record, selected, ready: Boolean(downloadable),
    slides: snapshot?.deck?.slides.map(({ archetype, copy }, index) => ({ archetype, copy, ...snapshot.plan[index] })) ?? [],
    warnings: snapshot?.warnings ?? [],
    files: downloadable ? readdirSync(outputPath(item, selected)).filter(isExport) : [],
  };
}

function setStatus(item, status, progress, message) {
  Object.assign(item, { status, progress, message });
  save(item);
}

function init() {
  mkdirSync(storage, { recursive: true });
  for (const entry of readdirSync(storage, { withFileTypes: true })) {
    if (!entry.isDirectory() || !uuid.test(entry.name)) continue;
    const file = join(workspace(entry.name), "registro.json");
    if (!existsSync(file)) continue;
    const item = readJson(file);
    item.folder = workspace(entry.name);
    if (active.has(item.status)) setStatus(item, "failed", 0, "Execução interrompida. Prepare uma nova revisão para continuar.");
    records.set(item.id, item);
  }
  for (const [id, business, title, path] of examples) {
    const folder = join(repo, path);
    const pdf = join(folder, "final", "apresentacao.pdf");
    if (!existsSync(pdf)) continue;
    const deck = readJson(join(folder, "final", "deck.json"));
    records.set(id, { id, business, title, folder, sample: true, status: "ready", progress: 100, revision: "original", count: deck.slides.length,
      updated: statSync(pdf).mtime.toISOString(), versions: [{ id: "original", slides: deck.slides.length }], comments: [], files: [] });
  }
}

async function work() {
  if (running) return;
  running = true;
  try {
    while (pending.length) {
      const { item, action, input, operator } = pending.shift();
      try {
        if (action === "approve") {
          setStatus(item, "rendering", 44, "Montando os slides e conferindo a copy.");
          const path = revisionPath(item);
          await runEngine("approve", "--run", join(path, "review"), "--digest", item.digest, "--by", operator);
          await runEngine("build", "--run", join(path, "review"), "--out", join(path, "export"));
          item.versions.push({ id: item.revision, slides: item.count, date: new Date().toISOString() });
          setStatus(item, "ready", 100, "Pacote exportado.");
          continue;
        }
        const revision = randomUUID();
        const path = revisionPath(item, revision);
        const sourceDir = join(item.folder, "sources");
        const data = submittedCase(input, item.uploads, sourceDir);
        mkdirSync(path, { recursive: true });
        const caseFile = join(path, "caso.json");
        writeJson(caseFile, data);
        setStatus(item, "preparing", 35, "Lendo as fontes e conferindo o briefing.");
        item.input = browserCase(data);
        if (action === "propose") {
          const target = join(path, "proposal");
          await runEngine("propose", "--case", caseFile, "--run", target);
          item.input = browserCase(readJson(join(target, "caso.json")));
          item.proposal = readFileSync(join(target, "proposta.md"), "utf8");
          setStatus(item, "draft", 0, "Proposta gerada. Confira as fontes e complete o briefing.");
          continue;
        }
        const run = join(path, "review");
        await runEngine("prepare", "--case", caseFile, "--run", run);
        const raw = readFileSync(join(run, "roteiro.json"));
        const { missing, deck } = JSON.parse(raw);
        Object.assign(item, { revision, gaps: missing, digest: createHash("sha256").update(raw).digest("hex"), count: deck?.slides.length ?? 0 });
        setStatus(item, missing.length ? "draft" : "review", missing.length ? 0 : 65,
          missing.length ? "Complete as pendências antes de aprovar." : "Roteiro pronto para revisão.");
      } catch (failure) {
        setStatus(item, "failed", 0, failure.message);
      }
    }
  } finally {
    running = false;
  }
}

async function body(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw error(413, "Arquivo ou formulário maior que o limite.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}
async function payload(req) {
  try { return JSON.parse((await body(req, 1_000_000)).toString("utf8")); }
  catch (failure) { if (failure.status) throw failure; throw error(400, "Envie JSON válido."); }
}
function string(value, max = 150) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw error(400, "Preencha o campo com um texto válido.");
  return value.trim();
}
function respond(res, data, status = 200) {
  res.writeHead(status, { "Content-Type": mime[".json"], "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(JSON.stringify(data));
}
function stream(res, file, download = false) {
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) throw error(404, "Arquivo indisponível.");
  const headers = { "Content-Type": mime[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff", "Content-Length": statSync(file).size };
  if (download) headers["Content-Disposition"] = `attachment; filename="${basename(file)}"`;
  res.writeHead(200, headers);
  createReadStream(file).pipe(res);
}

async function handle(req, res) {
  if (!/^127\.0\.0\.1(?::\d+)?$|^localhost(?::\d+)?$/i.test(req.headers.host ?? "")) throw error(403, "Host inválido.");
  const origin = req.headers.origin;
  if (req.headers["sec-fetch-site"] === "cross-site" ||
      (origin && !/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin))) throw error(403, "Origem inválida.");
  const url = new URL(req.url, "http://localhost");
  const parts = url.pathname.split("/").slice(1).map(decodeURIComponent);
  const [, group, id, action, file] = parts;
  if (parts[0] !== "api") {
    const dist = join(repo, "packages/web/dist");
    if (req.method !== "GET") throw error(405, "Método indisponível.");
    if (/^\/assets\/[\w.-]+$/.test(url.pathname)) return stream(res, join(dist, "assets", basename(url.pathname)));
    return stream(res, join(dist, "index.html"));
  }
  if (group === "health") return respond(res, { ok: true, mode: "local" });
  if (group !== "decks") throw error(404, "Rota indisponível.");
  if (!id && req.method === "GET") return respond(res, [...records.values()].map((item) => publicRecord(item)));
  if (!id && req.method === "POST") {
    const data = await payload(req);
    const id = randomUUID();
    const item = {
      id, folder: workspace(id), business: string(data.business), title: string(data.title), status: "draft",
      revision: null, count: 0, progress: 0, uploads: [], versions: [], comments: [], input: { documents: [] }, gaps: [],
    };
    mkdirSync(join(item.folder, "sources"), { recursive: true });
    save(item);
    records.set(id, item);
    return respond(res, publicRecord(item, true), 201);
  }
  const item = records.get(id);
  if (!item) throw error(404, "Apresentação indisponível.");
  const version = url.searchParams.get("version");
  if (version && version !== item.revision && !item.versions.some((entry) => entry.id === version)) throw error(404, "Versão indisponível.");
  if (req.method === "GET") {
    if (!action) return respond(res, publicRecord(item, true, version));
    const output = outputPath(item, version ?? item.revision ?? "pending");
    if (action === "download" && isExport(file)) return stream(res, join(output, file), true);
    if (action === "slides" && /^\d{3}$/.test(file ?? "")) return stream(res, join(output, "slides", file + ".png"));
    throw error(404, "Arquivo indisponível.");
  }
  if (item.sample) throw error(409, "O histórico de calibração pode ser consultado e baixado.");
  if (active.has(item.status)) throw error(409, "Aguarde a execução atual.");
  if (req.method === "PUT" && action === "sources") {
    if (!safeName(file) || item.uploads.length >= 30) throw error(400, "Nome, formato ou quantidade de arquivos inválidos.");
    const bytes = await body(req, 25_000_000);
    if (active.has(item.status)) throw error(409, "Aguarde a execução atual.");
    if (!bytes.length) throw error(400, "O arquivo está vazio.");
    try { writeFileSync(join(item.folder, "sources", file), bytes, { flag: "wx" }); }
    catch (failure) { if (failure.code === "EEXIST") throw error(409, "Já existe um arquivo com esse nome."); throw failure; }
    item.uploads.push(file);
    save(item);
    return respond(res, publicRecord(item, true));
  }
  if (req.method !== "POST") throw error(405, "Método indisponível.");
  const data = await payload(req);
  if (active.has(item.status)) throw error(409, "Aguarde a execução atual.");
  if (action === "comments") {
    const { slide, revision } = data;
    const exportVersion = item.versions.find(version => version.id === revision);
    if (!Number.isInteger(slide) || slide < 1 || !exportVersion || slide > exportVersion.slides) throw error(400, "Selecione um slide válido.");
    item.comments.push({ slide, version: revision, text: string(data.text, 2000), date: new Date().toISOString() });
    save(item);
    return respond(res, publicRecord(item, true));
  }
  if (!["prepare", "propose", "approve"].includes(action)) throw error(404, "Ação indisponível.");
  if (action === "approve" && (item.status !== "review" || data.digest !== item.digest)) throw error(409, "O roteiro mudou. Abra a última revisão antes de aprovar.");
  const operator = action === "approve" ? string(data.operator) : null;
  if (action !== "approve") {
    try { submittedCase(data, item.uploads, join(item.folder, "sources")); }
    catch (failure) { throw error(400, failure.message.slice(0, 400)); }
  }
  setStatus(item, "queued", 10, "Execução na fila.");
  pending.push({ item, action, input: data, operator });
  void work();
  return respond(res, publicRecord(item, true), 202);
}

init();
const port = Number(process.env.PRESENTATION_PORT ?? 4315);
createServer((req, res) => {
  handle(req, res).catch((failure) => respond(res, { error: failure.status ? failure.message : "A operação falhou. Confira os insumos e o registro do servidor." }, failure.status ?? 500));
}).listen(port, "127.0.0.1", () => console.log(`Apresentações comerciais · http://127.0.0.1:${port}`));
