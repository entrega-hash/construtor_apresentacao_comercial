import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { createClient } from "@supabase/supabase-js";
import { browserCase, isExport, readJson, repo, runEngine, safeName, submittedCase, writeJson } from "./engine-bridge.mjs";

const url = process.env.SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !secret) throw new Error("Configure a URL do Supabase e a chave privada no worker.");
const client = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const root = resolve(process.env.PRESENTATION_WORKER_DATA || join(repo, "runs/fase-6/worker"));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const inputBucket = client.storage.from("presentation-inputs");
const outputBucket = client.storage.from("presentation-exports");
let stopping = false;
process.on("SIGINT", () => { stopping = true; });
process.on("SIGTERM", () => { stopping = true; });

function resultOf({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

async function update(job, status) {
  resultOf(await client.from("presentations").update({ status, updated_at: new Date().toISOString() })
    .eq("id", job.presentation_id).eq("workspace_id", job.workspace_id));
}

async function uploadExport(folder, prefix) {
  const types = { ".pdf": "application/pdf", ".png": "image/png", ".json": "application/json", ".md": "text/plain" };
  const files = readdirSync(folder).filter(isExport);
  const images = readdirSync(join(folder, "slides")).filter((file) => /^\d{3}\.png$/.test(file));
  for (const file of [...files, ...images.map((name) => `slides/${name}`)]) {
    const ext = file.slice(file.lastIndexOf("."));
    const response = await outputBucket.upload(`${prefix}/${file}`, readFileSync(join(folder, file)),
      { contentType: types[ext], upsert: true });
    resultOf(response);
  }
  return files;
}

function publicReview(snapshot) {
  return {
    count: snapshot.deck?.slides.length ?? 0, gaps: snapshot.missing, warnings: snapshot.warnings,
    slides: snapshot.deck?.slides.map(({ archetype, copy }, index) => ({ archetype, copy, ...snapshot.plan[index] })) ?? [],
  };
}

async function processJob(job, previous, status) {
  const prefix = `${job.workspace_id}/${job.presentation_id}`;
  const area = join(root, job.workspace_id, job.presentation_id);
  if (job.kind === "approve") {
    if (!["review", "rendering"].includes(status) || job.payload.digest !== previous.digest || !previous.revision) {
      throw new Error("O roteiro mudou antes da aprovação. Confira a última revisão.");
    }
    const path = join(area, previous.revision);
    const review = join(path, "review");
    if (!existsSync(join(review, "roteiro.json"))) throw new Error("A revisão local está indisponível. Prepare uma nova versão.");
    await update(job, "rendering");
    await runEngine("approve", "--run", review, "--digest", previous.digest, "--by", job.requested_by);
    const output = join(path, "export");
    if (!existsSync(join(output, "qa.json"))) await runEngine("build", "--run", review, "--out", output);
    const files = await uploadExport(output, `${prefix}/${previous.revision}`);
    return ["ready", { ...previous, ready: true, progress: 100, files, message: "Pacote exportado." }];
  }

  const path = join(area, job.id);
  const sourceDir = join(path, "sources");
  mkdirSync(sourceDir, { recursive: true });
  const all = resultOf(await client.from("presentation_sources").select("name")
    .eq("workspace_id", job.workspace_id).eq("presentation_id", job.presentation_id).order("name").limit(30));
  const files = all.map(({ name }) => name).filter(safeName);
  const data = submittedCase(job.payload, files, sourceDir);
  await update(job, "preparing");
  for (const file of files) {
    const destination = join(sourceDir, file);
    if (existsSync(destination)) continue;
    const source = resultOf(await inputBucket.download(`${prefix}/${hash(file)}`));
    writeFileSync(destination, Buffer.from(await source.arrayBuffer()), { flag: "wx" });
  }
  const caseFile = join(path, "caso.json");
  if (!existsSync(caseFile)) writeJson(caseFile, data);
  if (job.kind === "propose") {
    const output = join(path, "proposal");
    if (!existsSync(join(output, "caso.json"))) await runEngine("propose", "--case", caseFile, "--run", output);
    return ["draft", { ...previous, input: browserCase(readJson(join(output, "caso.json"))),
      proposal: readFileSync(join(output, "proposta.md"), "utf8"), progress: 0, message: "Proposta disponível para revisão." }];
  }
  const review = join(path, "review");
  const snapshotFile = join(review, "roteiro.json");
  if (!existsSync(snapshotFile)) await runEngine("prepare", "--case", caseFile, "--run", review);
  const raw = readFileSync(snapshotFile);
  const reviewData = publicReview(JSON.parse(raw));
  const pending = reviewData.gaps.length > 0;
  return [pending ? "draft" : "review", { ...reviewData, revision: job.id, ready: false, progress: pending ? 0 : 65,
    input: browserCase(data), digest: hash(raw), message: pending ? "Complete as pendências." : "Roteiro pronto para revisão." }];
}

async function work(job, claim) {
  const record = resultOf(await client.from("presentations").select("result,status")
    .eq("id", job.presentation_id).eq("workspace_id", job.workspace_id).single());
  const before = record.result ?? {};
  let next;
  try {
    if (job.attempts > 3) throw new Error("Limite de tentativas atingido. Prepare uma nova revisão.");
    const membership = resultOf(await client.from("workspace_members").select("role")
      .eq("workspace_id", job.workspace_id).eq("user_id", job.requested_by).maybeSingle());
    if (!["owner", "editor"].includes(membership?.role)) throw new Error("O operador não tem permissão para essa execução.");
    next = await processJob(job, before, record.status);
  } catch (failure) {
    console.error(`Job ${job.id} interrompido.`);
    next = ["failed", { ...before, progress: 0, message: failure.message.slice(0, 400) }];
  }
  const [status, result] = next;
  resultOf(await client.rpc("finish_presentation_job", { job_id: job.id, worker_claim: claim, next_status: status, next_result: result }));
}

console.log("Worker de apresentações aguardando jobs.");
while (!stopping) {
  try {
    const claim = randomUUID();
    const [job] = resultOf(await client.rpc("claim_presentation_job", { worker_claim: claim }));
    if (job) await work(job, claim);
    else await sleep(1500);
  } catch {
    console.error("A fila está indisponível. Nova tentativa em 5 segundos.");
    await sleep(5000);
  }
}
