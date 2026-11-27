import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

export const repo = fileURLToPath(new URL("../../", import.meta.url));
const engine = fileURLToPath(new URL("../engine/cli.mjs", import.meta.url));
const inputTypes = new Set([".pdf", ".docx", ".html", ".htm", ".txt", ".md", ".csv", ".tsv", ".json", ".vtt", ".srt"]);
const outputTypes = new Set(["apresentacao.pdf", "apresentacao-leve.pdf", "roteiro-do-closer.pdf", "roteiro-do-closer.md", "pendencias.md", "deck.json", "qa.json", "brand-board.pdf"]);
const assetTypes = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg", ".otf", ".ttf", ".woff", ".woff2"]);
const badName = /[<>:"/\\|?*\u0000-\u001f]|[ .]$/u;
export const isSource = (file) => inputTypes.has(extname(file).toLowerCase());
export const isExport = (file) => outputTypes.has(file);
export const safeName = (file) => typeof file === "string" && file.length <= 180 && file === basename(file) &&
  !badName.test(file) && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(file) &&
  (inputTypes.has(extname(file).toLowerCase()) || assetTypes.has(extname(file).toLowerCase()));

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
export const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });

const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const family = z.string().max(150).regex(/^[\p{L}\p{N} ,'"_-]+$/u);
const numeric = z.number().finite();
const themeSchema = z.object({
  brandName: z.string().max(180),
  colors: z.record(z.string(), hex),
  typography: z.object({ headingFamily: family, bodyFamily: family, headingWeight: numeric,
    headingSize: numeric.optional(), headingTracking: numeric.optional() }),
  logo: z.object({ background: z.union([hex, z.literal("transparent")]).optional(), width: numeric.optional(),
    blend: z.enum(["normal", "screen"]).optional() }).optional(),
  portrait: z.object({ radius: numeric.optional(), focusY: numeric.optional(),
    border: z.enum(["accent-edge", "outline", "none"]).optional() }).optional(),
  detailRadius: numeric.optional(),
  credentialMarker: z.enum(["square", "diamond"]).optional(),
});

export function sourcesFor(files) {
  return files.filter(isSource).map((path, index) => ({ id: `fonte-${index + 1}`, path }));
}

export function mapCase(input, mapPath, files) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Informe um objeto JSON de caso.");
  const documents = input.documents?.length ? input.documents : sourcesFor(files);
  if (!Array.isArray(documents) || !documents.length || documents.length > 30) throw new Error("Selecione de 1 a 30 arquivos de texto ou PDF.");
  const data = { documents: documents.map(({ id, path }) => ({ id, path: mapPath(path) })) };
  if (input.briefing == null) return data;
  if (typeof input.briefing !== "object" || Array.isArray(input.briefing)) throw new Error("O briefing deve ser um objeto JSON.");
  const briefing = structuredClone(input.briefing);
  const mapAsset = (asset) => { asset.src = mapPath(asset.src); };
  if (briefing.autoridade?.retrato) mapAsset(briefing.autoridade.retrato);
  if (briefing.marca?.logo) mapAsset(briefing.marca.logo);
  if (briefing.marca?.brandBoard) briefing.marca.brandBoard = mapPath(briefing.marca.brandBoard);
  if (briefing.marca?.fontes) briefing.marca.fontes.forEach(mapAsset);
  if (Array.isArray(briefing.produto?.entregaveis)) {
    briefing.produto.entregaveis.forEach(({ material }) => { if (material) mapAsset(material); });
  }
  return {
    ...data, briefing, ...(input.edicoes == null ? {} : { edicoes: input.edicoes }),
    ...(input.ordem == null ? {} : { ordem: input.ordem }),
  };
}

export function submittedCase(input, files, folder) {
  const data = mapCase(input, (path) => {
    if (!safeName(path) || !files.includes(path)) throw new Error("Use apenas os nomes dos arquivos enviados neste caso.");
    return join(folder, path);
  }, files);
  if (data.briefing?.marca?.theme) data.briefing.marca.theme = themeSchema.parse(data.briefing.marca.theme);
  for (const font of data.briefing?.marca?.fontes ?? []) {
    z.object({ family, weight: z.union([numeric, z.tuple([numeric, numeric])]), src: z.string() }).parse(font);
  }
  return data;
}

export function browserCase(input) {
  return mapCase(input, basename, []);
}

export function runEngine(...args) {
  return new Promise((res, rej) => {
    const child = spawn(process.execPath, [engine, ...args], { cwd: repo, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    let output = "";
    let errors = "";
    const timeout = setTimeout(() => child.kill(), 240_000);
    child.stdout.setEncoding("utf8").on("data", (value) => { output = (output + value).slice(-6_000); });
    child.stderr.setEncoding("utf8").on("data", (value) => { errors = (errors + value).slice(-6_000); });
    child.on("error", (error) => { clearTimeout(timeout); rej(error); });
    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code === 0) res(output);
      else rej(new Error(errors.trim().slice(0, 500) || "A execução da engine foi interrompida."));
    });
  });
}
