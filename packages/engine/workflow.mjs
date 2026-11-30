import { copyFileSync, constants, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { ingest, localFile, readJson, sha256 } from "./sources.mjs";
import { applyCopyEdits, applySlideOrder, planCase } from "./briefing.mjs";
import { planEditorial } from "./editorial.mjs";
import { checkFrameworkCompleteness } from "./commercial-framework.mjs";

import { formatCloserScript, validateCloserScript } from "./closer-script.mjs";

const json = (value) => JSON.stringify(value, null, 2) + "\n";
const fileHash = (path) => sha256(readFileSync(path));

function formatReview(result, digest) {
  if (result.missing.length) {
    return ["# Revisão do briefing", "", "Resolva as pendências e prepare uma nova execução.", "",
      ...result.missing.map((item) => `- ${item}`), ""].join("\n");
  }
  const blocks = result.plan.flatMap((item, index) => {
    const slide = result.deck.slides[index];
    return [
      `## ${item.slide}. ${item.block} · ${item.archetype}`, "", item.objective, "",
      ...Object.entries(slide.copy).filter(([, value]) => value !== undefined).map(([key, value]) =>
        `- ${key} · ${Array.isArray(value) ? value.join(" · ") : value}`),
      ...item.factRefs.map(({ documento, trecho }) => `- Origem ${documento} · ${trecho}`),
      ...(item.pact ? [`- Pacto sugerido · ${item.pact}`] : []), "",
    ];
  });
  const first = result.deck.slides[0];
  return [
    `# Revisão · ${result.deck.title}`, "", `Digest desta versão \`${digest}\`.`, "",
    ...(result.draft ? ["Prévia interna para revisão. Prepare uma nova execução com as condições confirmadas para aprovar.", ""] : []),
    ...(result.closerScript ? formatCloserScript(result.closerScript).slice(0, -2) : []),
    "## Identidade visual", "", `- Marca · ${first.theme.brandName}`,
    `- Logo · ${first.assets.logo.src}`,
    ...(result.brandBoard ? [`- Brand Board · ${result.brandBoard}`] : []),
    `- Tipografia · ${first.theme.typography.headingFamily} e ${first.theme.typography.bodyFamily}`,
    ...Object.entries(first.theme.colors).map(([role, color]) => `- ${role} · ${color}`),
    "", "## Pontos de revisão", "", ...result.warnings.map((problem) => `- ${problem}`),
    "", ...blocks,
  ].join("\n");
}

export function prepareCase(casePath, runPath, { draft = false } = {}) {
  const input = resolve(casePath);
  const run = resolve(runPath);
  if (existsSync(run)) throw new Error("A execução já existe. Escolha outra pasta para a nova revisão.");
  const caseBytes = readFileSync(input);
  const data = JSON.parse(caseBytes.toString("utf8").replace(/^\uFEFF/, ""));
  const base = dirname(input);
  const docs = ingest(data.documents, base);
  const editorial = data.roteiroEditorial != null;
  const result = editorial ? planEditorial(data, docs, base) : planCase(data.briefing, docs, base, { draft });
  if (draft) result.draft = true;
  if (editorial) {
    if (data.edicoes != null || data.ordem != null) result.missing.push("Edite o texto e a sequência diretamente no roteiro editorial.");
  } else {
    applyCopyEdits(result, data.edicoes);
    applySlideOrder(result, data.ordem);
  }
  const sourceRefs = docs.map(({ path, sha256 }) => ({ path, sha256 }));
  if (data.roteiroCloser != null && !result.missing.length) {
    try {
      const path = typeof data.roteiroCloser === "string" ? localFile(base, data.roteiroCloser) : null;
      const script = path ? readJson(path) : data.roteiroCloser;
      validateCloserScript(script, result.deck.slides);
      result.closerScript = script;
      if (path) sourceRefs.push({ path, sha256: fileHash(path) });
    } catch (error) {
      result.missing.push(error.message);
    }
  }
  const assetPaths = result.missing.length ? [] : [
    ...(result.brandBoard ? [result.brandBoard] : []),
    ...(result.deck.designStylesheet ? [result.deck.designStylesheet] : []),
    ...result.deck.fonts.map((font) => font.src),
    ...result.deck.slides.flatMap((slide) => Object.values(slide.assets).flat().filter(Boolean).map((asset) => asset.src)),
  ];
  const assets = [...new Set(assetPaths)].map((path) => ({ path, sha256: fileHash(path) }));
  const snapshot = json({
    ...result, sourceRefs, assets,
    caseRef: { path: input, sha256: sha256(caseBytes) },
  });
  const digest = sha256(snapshot);
  mkdirSync(dirname(run), { recursive: true });
  mkdirSync(run);
  writeFileSync(join(run, "ingestao.json"), json(docs), { flag: "wx" });
  writeFileSync(join(run, "briefing.json"), json({ dados: data.briefing ?? null, lacunas: result.missing }), { flag: "wx" });
  writeFileSync(join(run, "revisao.md"), formatReview(result, digest), { flag: "wx" });
  writeFileSync(join(run, "roteiro.json"), snapshot, { flag: "wx" });
  return { digest, missing: result.missing };
}

function loadReady(run) {
  const raw = readFileSync(join(run, "roteiro.json"), "utf8");
  const snapshot = JSON.parse(raw);
  if (snapshot.missing.length) throw new Error("O briefing tem pendências. Consulte revisao.md e prepare uma nova execução.");
  if (!snapshot.deck?.slides?.length) throw new Error("A execução está sem roteiro.");
  const digest = sha256(raw);
  if (readFileSync(join(run, "revisao.md"), "utf8") !== formatReview(snapshot, digest)) {
    throw new Error("A revisão não corresponde ao roteiro. Prepare uma nova execução.");
  }
  for (const file of [snapshot.caseRef, ...snapshot.sourceRefs, ...snapshot.assets]) {
    if (fileHash(file.path) !== file.sha256) {
      throw new Error(`O insumo mudou depois da preparação: ${file.path}. Prepare uma nova execução.`);
    }
  }
  return { digest, snapshot };
}

function assertFinal(snapshot) {
  if (snapshot.draft) throw new Error("A prévia interna não pode ser aprovada nem publicada. Prepare uma nova execução sem --draft.");
}

export function reviewedRun(runPath) {
  return loadReady(resolve(runPath)).snapshot;
}

export function deliveryRun(runPath) {
  const snapshot = reviewedRun(runPath);
  assertFinal(snapshot);
  if (!snapshot.deck.slides.every((slide) => slide.presentation === "editorial")) {
    throw new Error("A entrega direta requer um roteiro editorial completo.");
  }
  if (!snapshot.commercialFramework) throw new Error("A entrega direta requer a sequência completa de ancoragem, preço de tabela, justificativa e fechamento.");
  if (!snapshot.deck.designStylesheet) throw new Error("A entrega direta requer uma direção de arte própria da marca.");
  const gaps = checkFrameworkCompleteness(snapshot.deck.slides, snapshot.plan, snapshot.commercialFramework);
  if (gaps.length) throw new Error(gaps.join(" "));
  return snapshot;
}

export function approveRun(runPath, digest, operator) {
  const run = resolve(runPath);
  const current = loadReady(run);
  assertFinal(current.snapshot);
  if (digest !== current.digest) throw new Error("O hash informado não corresponde à revisão atual.");
  if (!operator?.trim()) throw new Error("Informe o operador com --by.");
  const approvalFile = join(run, "aprovacao.json");
  if (existsSync(approvalFile)) {
    const existing = readJson(approvalFile);
    if (existing.digest === digest && existing.operator === operator.trim()) return;
    throw new Error("Já existe uma aprovação para a execução. Prepare outra revisão para aprovar novamente.");
  }
  writeFileSync(approvalFile, json({ digest, operator: operator.trim(), approvedAt: new Date().toISOString() }), { flag: "wx" });
}

export function approvedRun(runPath) {
  const run = resolve(runPath);
  const current = loadReady(run);
  assertFinal(current.snapshot);
  const file = join(run, "aprovacao.json");
  if (!existsSync(file) || readJson(file).digest !== current.digest) {
    throw new Error("Exporte apenas depois de aprovar a revisão com pnpm engine approve.");
  }
  return current.snapshot;
}

export function closerNotes(snapshot) {
  const budget = { Empresa: 180, Cenário: 180, Método: 300, Produto: 540, Ancoragem: 300, Fechamento: 240 };
  const counts = Object.fromEntries(Object.keys(budget).map((block) =>
    [block, snapshot.plan.filter((item) => item.block === block).length]));
  return snapshot.plan.map((item, index) => {
    const { slide, block, objective, pact, fala } = item;
    const { copy } = snapshot.deck.slides[index];
    const key = Object.keys(copy).find((field) => typeof copy[field] === "string");
    return {
      slide, block, objetivo: objective,
      pontoDeApoio: (fala ?? copy.beneficio ?? copy.promessa ?? copy.definicao ?? copy["preco-especial"] ?? copy[key]) ?? "",
      pacto: pact ?? "", segundos: Math.round(budget[block] / counts[block]),
    };
  });
}

export function closerMarkdown(snapshot) {
  const notes = closerNotes(snapshot).flatMap(({ slide, block, objetivo, pontoDeApoio, pacto, segundos }) =>
    [`##${snapshot.closerScript ? "#" : ""} Slide ${slide} · ${block}`, "", objetivo, "", `Ponto de apoio · ${pontoDeApoio}`, `Tempo estimado · ${segundos} s`,
      ...(pacto ? ["", `Pacto · ${pacto}`] : []), ""]);
  return ["# Roteiro do closer", "", ...(snapshot.closerScript ? formatCloserScript(snapshot.closerScript) : []), ...notes].join("\n");
}

export function exportNotes(snapshot, output) {
  writeFileSync(join(output, "roteiro-do-closer.md"), closerMarkdown(snapshot), { flag: "wx" });
  writeFileSync(join(output, "pendencias.md"), ["# Pendências e observações", "", ...snapshot.warnings.map((item) => `- ${item}`), ""].join("\n"), { flag: "wx" });
  writeFileSync(join(output, "deck.json"), json({ version: 1, ...snapshot.deck, plan: snapshot.plan, quality: "qa.json",
    ...(snapshot.draft ? { draft: true } : {}) }), { flag: "wx" });
  if (snapshot.brandBoard) copyFileSync(snapshot.brandBoard, join(output, "brand-board.pdf"), constants.COPYFILE_EXCL);
}
