import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { planCase } from "./briefing.mjs";
import { ingest, readJson } from "./sources.mjs";

// Each pattern captures an explicit value. A unique match can populate the draft.
const fields = [
  ["empresa", "nome", /^(?:nome fantasia|nome (?:da empresa|comercial))\*{0,2}\s*[:|]\s*([^|;]+?)(?:\.\s+(?=site:)|\s*[|;]|$)/iu],
  ["empresa", "promessa", /^(?:promessa(?: da empresa)?|proposta de valor)\*{0,2}\s*:\s*(.+)$/iu],
  ["autoridade", "nome", /^nome d[oa] (?:especialista|fundador[ao]?)\*{0,2}\s*:\s*(.+)$/iu],
  ["autoridade", "cargo", /^cargo\*{0,2}\s*:\s*(.+)$/iu],
  ["autoridade", "credenciais", /^credenciais\*{0,2}\s*:\s*(.+;.+)$/iu, true],
  ["publico", "descricao", /^(?:público[- ]alvo|cliente ideal|perfil de cliente ideal)\*{0,2}\s*:\s*(.+)$/iu],
  ["publico", "dores", /^dores(?: do (?:cliente|público))?\*{0,2}\s*:\s*(.+;.+)$/iu, true],
  ["metodo", "nome", /^metodologia própria\s+["“]([^"”]+)["”]|^(?:nome do método|método)\*{0,2}\s*:\s*(.+)$/iu],
  ["metodo", "promessa", /^promessa do método\*{0,2}\s*:\s*(.+)$/iu],
  ["produto", "nome", /^(?:nome (?:do produto|da oferta)|produto|oferta)\*{0,2}\s*:\s*(.+)$|^(programa de estruturação\s+[^.!?:;|]+)$/iu],
  ["produto", "definicao", /^(?:definição (?:do produto|da oferta)\*{0,2}\s*:\s*(.+)|((?:é um|é uma) (?:programa|curso|consultoria|mentoria|serviço)\b[^.!?]+[.!?]))/iu],
];

// Keywords surface excerpts for review without assigning claims or commercial terms.
const topics = [
  ["empresa", /\b(?:nome fantasia|proposta de valor|promessa da empresa)\b/iu],
  ["autoridade", /\b(?:credenciais|formad[oa]|especialista em|fundador[ao]|MBA)\b/iu],
  ["provas", /\b(?:depoimentos?|cases?|resultado comprovado|casos de sucesso|milhões de reais gerados|liderou equipes)\b/iu],
  ["publico", /\b(?:público[- ]alvo|cliente ideal|para quem é|dores do cliente|cenário do mercado|ICP)\b/iu],
  ["metodo", /\b(?:metodologia própria|pilares da metodologia|nome do método|promessa do método)\b/iu],
  ["produto", /\b(?:entregáveis|benefício do entregável|definição do produto|nome do produto|programa de estruturação|o que é|acompanhamento personalizado)\b/iu],
  ["precos", /\b(?:preço regular|preço especial|condição especial|valor protagonista|política comercial|honorários|ticket|entrada|parcelas?)\b/iu],
  ["marca", /\b(?:paleta|tipografia|identidade visual|logotipo)\b/iu],
];

const normalize = (value) => value.normalize("NFC").replace(/\s+/g, " ").trim();
const moneyEvidence = /R\$\s*\d|\b\d[\d.,]*\s+mil\b/iu;

function excerpts(text) {
  return text.split(/\r?\n\s*\r?\n/).flatMap((paragraph) => {
    const lines = paragraph.split(/\r?\n/).map(normalize).filter(Boolean);
    // Long tables or transcripts need small windows. Keep consecutive lines so that
    // a heading, payment amount or sentence broken by the PDF extractor stays together.
    return lines.map((line, index) => ({
      line,
      next: lines.slice(index + 1, index + 6),
      following: lines.slice(index, index + 6).join(" "),
    }));
  });
}

function addUnique(matches, value, referencia) {
  const key = normalize(Array.isArray(value) ? value.join("; ") : value).toLocaleLowerCase("pt-BR");
  if (!matches.has(key)) matches.set(key, { valor: value, referencia });
}

export function draftBriefing(documents, supplied = {}) {
  const matches = fields.map(() => new Map());
  const evidence = Object.fromEntries(topics.map(([group]) => [group, new Map()]));
  for (const { id, text } of documents) {
    for (const { line, next, following } of excerpts(text)) {
      const startsWithLabel = line.replace(/^(?:[-*#|]+\s*)+/u, "").trimStart();
      const heading = line.replace(/\s/g, "");
      fields.forEach(([, field, pattern, list], index) => {
        const input = field === "definicao" && /^é uma?\s/iu.test(startsWithLabel) ? following : startsWithLabel;
        const match = pattern.exec(input);
        const value = (match?.[1] ?? match?.[2])?.replace(/\*\*/g, "").trim();
        if (field === "dores" && /^cenáriodomercado$/iu.test(heading)) {
          const pains = next.slice(0, 3);
          if (pains.length === 3 && pains.every((pain) => pain.length <= 82)) {
            addUnique(matches[index], pains, { documento: id, trecho: [line, ...pains].join(" ") });
          }
        }
        if (!value || value.length > (list ? 480 : 180)) return;
        const pieces = list ? value.split(";").map((item) => item.trim()).filter(Boolean) : value;
        if (list && pieces.length < 3) return;
        const trecho = input === following ? match[0] : match[0] === input ? line : match[0];
        addUnique(matches[index], pieces, { documento: id, trecho });
      });
      for (const [group, pattern] of topics) {
        // PDF headings may separate words across lines or extract one uppercase letter at a time.
        const found = pattern.test(line) || (group === "publico" && /^cenáriodomercado$/iu.test(heading)) ||
          (group === "precos" && /^valor$/iu.test(line) && /^protagonista$/iu.test(next[0] ?? ""));
        if (!found) continue;
        const trecho = group === "precos" && moneyEvidence.test(line) ? line : following.length <= 550 ? following : line;
        if (group === "precos" && !moneyEvidence.test(trecho)) continue;
        addUnique(evidence[group], trecho, { documento: id, trecho });
      }
    }
  }

  const briefing = { ...supplied };
  const suggestions = {};
  fields.forEach(([group, field], index) => {
    const options = [...matches[index].values()];
    if (!options.length) return;
    suggestions[`${group}.${field}`] = options;
    if (options.length !== 1 || supplied[group] != null) return;
    const [{ valor, referencia }] = options;
    const previous = briefing[group];
    briefing[group] = {
      ...previous, [field]: valor,
      referencia: previous?.referencia ?? referencia,
      referencias: { ...previous?.referencias, [field]: referencia },
    };
  });
  return {
    briefing, suggestions,
    evidence: Object.fromEntries(Object.entries(evidence).map(([group, values]) =>
      [group, [...values.values()].map(({ referencia }) => referencia)])),
  };
}

function formatProposal(draft, documents, validation) {
  const refs = ({ documento, trecho }) => `${documento} · ${trecho}`;
  function excerptsForReview(entries) {
    const counts = new Map();
    const selected = entries.filter(({ documento }) => {
      const count = (counts.get(documento) ?? 0) + 1;
      counts.set(documento, count);
      return count <= 12;
    });
    return [...selected.map((ref) => `- ${refs(ref)}`),
      ...(selected.length < entries.length ? [`- Mais ${entries.length - selected.length} trecho(s) nos insumos.`] : [])];
  }
  return [
    "# Proposta de briefing", "",
    ...(draft.usage ? ["Extração semântica. O arquivo uso.json registra tokens e custo estimado.", ""] : []),
    "Confira os campos sugeridos no caso gerado, confirme a oferta e sua vigência e complete as lacunas antes de preparar a revisão.", "",
    "## Fontes", "",
    ...documents.map(({ id, path, text }) => `- ${id} · ${path}${text.trim() ? "" : " · sem texto extraído"}`), "",
    "## Campos identificados", "",
    ...Object.entries(draft.suggestions).flatMap(([field, options]) => [
      `- **${field}**${options.length > 1 && !/\.(?:dores|credenciais)$/.test(field) ? " · alternativas a confirmar" : ""}`,
      ...options.map(({ valor, referencia }) => `  - ${Array.isArray(valor) ? valor.join(" · ") : valor} · ${refs(referencia)}`),
    ]), "",
    "## Trechos para revisar", "",
    ...Object.entries(draft.evidence).flatMap(([group, refsForGroup]) => [
      `### ${group}`, "",
      ...(refsForGroup.length ? excerptsForReview(refsForGroup) : ["- Nenhum trecho identificado."]), "",
    ]),
    ...(draft.rejected?.length ? ["## Campos com evidência descartada", "",
      ...draft.rejected.map((field) => `- ${field}`), ""] : []),
    "## Lacunas do caso", "",
    ...(validation.missing.length ? validation.missing.map((item) => `- ${item}`) : ["- Campos obrigatórios preenchidos. Confira o conteúdo na revisão."]), "",
  ].join("\n");
}

function openCase(casePath, runPath) {
  const input = resolve(casePath);
  const base = dirname(input);
  const run = resolve(runPath);
  if (existsSync(run)) throw new Error("A execução já existe. Escolha outra pasta para a proposta.");
  const data = readJson(input);
  const documents = ingest(data.documents, base);
  return { base, run, data, documents };
}

function writeProposal({ base, run, data, documents }, draft) {
  const validation = planCase(draft.briefing, documents, base);
  const portable = (path) => {
    const target = resolve(base, path);
    return (relative(run, target) || target).replaceAll("\\", "/");
  };
  const { briefing } = draft;
  const rebaseAsset = (asset) => ({ ...asset, src: portable(asset.src) });
  const deliverables = briefing.produto?.entregaveis;
  const productCase = {
    ...data,
    documents: data.documents.map((document) => ({ ...document, path: portable(document.path) })),
    briefing: {
      ...briefing,
      ...(briefing.autoridade?.retrato?.src ? { autoridade: { ...briefing.autoridade, retrato: rebaseAsset(briefing.autoridade.retrato) } } : {}),
      ...(briefing.marca ? { marca: {
        ...briefing.marca,
        ...(briefing.marca.brandBoard ? { brandBoard: portable(briefing.marca.brandBoard) } : {}),
        ...(briefing.marca.logo?.src ? { logo: rebaseAsset(briefing.marca.logo) } : {}),
        ...(briefing.marca.fontes ? { fontes: briefing.marca.fontes.map(rebaseAsset) } : {}),
      } } : {}),
      ...(Array.isArray(deliverables) && deliverables.some((item) => item?.material?.src) ? { produto: {
        ...briefing.produto,
        entregaveis: deliverables.map((item) =>
          item?.material?.src ? { ...item, material: rebaseAsset(item.material) } : item),
      } } : {}),
    },
  };
  const report = formatProposal(draft, documents, validation);
  mkdirSync(dirname(run), { recursive: true });
  mkdirSync(run);
  writeFileSync(resolve(run, "caso.json"), JSON.stringify(productCase, null, 2) + "\n", { flag: "wx" });
  writeFileSync(resolve(run, "proposta.md"), report, { flag: "wx" });
  if (draft.usage) writeFileSync(resolve(run, "uso.json"), JSON.stringify(draft.usage, null, 2) + "\n", { flag: "wx" });
  return validation.missing;
}

export function proposeCase(casePath, runPath) {
  const context = openCase(casePath, runPath);
  return writeProposal(context, draftBriefing(context.documents, context.data.briefing ?? {}));
}

export async function proposeSemanticCase(casePath, runPath, product, options) {
  const context = openCase(casePath, runPath);
  const { extractSemanticBriefing } = await import("./llm/brief.mjs");
  const semantic = await extractSemanticBriefing(context.documents, product, options);
  const { evidence } = draftBriefing(context.documents);
  const extractedProofs = semantic.briefing.provas ?? [];
  const extractedDeliverables = semantic.briefing.produto?.entregaveis ?? [];
  evidence.provas.unshift(...extractedProofs.map(({ referencia }) => referencia));
  evidence.produto.unshift(...extractedDeliverables.map(({ referencia }) => referencia));
  return writeProposal(context, {
    ...semantic, evidence,
    briefing: { ...semantic.briefing, ...context.data.briefing },
  });
}
