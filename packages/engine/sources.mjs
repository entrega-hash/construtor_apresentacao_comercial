import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

export function localFile(base, path) {
  if (typeof path !== "string" || !path.trim() || /^(https?:|data:|file:|\/\/|\\\\)/i.test(path)) {
    throw new TypeError("Informe um caminho local para o insumo.");
  }
  const file = resolve(base, path);
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) throw new Error(`Arquivo local ausente: ${path}`);
  return file;
}

export function ingest(specs, base) {
  if (!Array.isArray(specs) || !specs.length) throw new TypeError("Informe ao menos um documento em documents.");
  const seen = new Set();
  const paths = specs.map(({ id, path }) => {
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(id) || seen.has(id)) {
      throw new TypeError(`Identificador de documento inválido ou repetido: ${id}`);
    }
    seen.add(id);
    return localFile(base, path);
  });
  const worker = fileURLToPath(new URL("read_sources.py", import.meta.url));
  const result = spawnSync(process.env.ENGINE_PYTHON ?? "python", [worker, ...paths], {
    encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" },
    windowsHide: true, timeout: 60_000, maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    throw new Error("Ingestão falhou: " + (result.error?.message ?? result.stderr.trim()));
  }
  return JSON.parse(result.stdout).map((record, i) => ({ id: specs[i].id, ...record }));
}
