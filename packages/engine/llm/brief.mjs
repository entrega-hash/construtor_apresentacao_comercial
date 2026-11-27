import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod/v4";

const fields = {
  empresa: ["nome", "promessa"],
  autoridade: ["nome", "cargo", "credenciais"],
  publico: ["descricao", "dores"],
  metodo: ["nome", "promessa"],
  produto: ["nome", "definicao"],
};
const fieldNames = Object.entries(fields).flatMap(([group, names]) => names.map((name) => `${group}.${name}`));
const reference = z.object({ documento: z.string(), trecho: z.string() });
const response = z.object({
  fatos: z.array(z.object({ campo: z.enum(fieldNames), valor: z.string(), referencia: reference })),
  provas: z.array(z.object({ depoimento: z.string(), atribuicao: z.string(), referencia: reference })),
  entregaveis: z.array(z.object({ nome: z.string(), beneficio: z.string(), referencia: reference })),
});

const normalize = (value) => value.normalize("NFC").replace(/\s+/gu, " ").trim();
const prompt = readFileSync(new URL("./prompts/brief.md", import.meta.url), "utf8");
const defaultModel = "claude-opus-5-5";

export function validateSemanticBriefing(result, documents) {
  const raw = response.parse(result);
  const sources = new Map(documents.map(({ id, text }) => [id, normalize(text)]));
  const supports = (ref, values) => {
    const excerpt = normalize(ref.trecho);
    return excerpt.length > 0 && sources.get(ref.documento)?.includes(excerpt) &&
      values.every((value) => normalize(value) && excerpt.includes(normalize(value)));
  };
  const grouped = new Map(fieldNames.map((name) => [name, new Map()]));
  const rejected = [];
  for (const { campo, valor, referencia } of raw.fatos) {
    if (!supports(referencia, [valor])) {
      rejected.push(campo);
      continue;
    }
    const choices = grouped.get(campo);
    const value = normalize(valor);
    const key = value.toLocaleLowerCase("pt-BR");
    if (!choices.has(key)) choices.set(key, { valor: value, referencia });
  }

  const briefing = {};
  const suggestions = {};
  for (const [name, options] of grouped) {
    const entries = [...options.values()];
    if (!entries.length) continue;
    suggestions[name] = entries;
    const [group, field] = name.split(".");
    const isList = field === "credenciais" || field === "dores";
    if (!isList && entries.length > 1) continue;
    const selected = isList ? entries.slice(0, 8) : entries;
    const section = briefing[group] ??= { referencia: selected[0].referencia, referencias: {} };
    section[field] = isList ? selected.map(({ valor }) => valor) : selected[0].valor;
    for (const [index, entry] of selected.entries()) {
      section.referencias[isList ? `${field}.${index + 1}` : field] = entry.referencia;
    }
  }
  const proofs = raw.provas.filter(({ depoimento, atribuicao, referencia }) => supports(referencia, [depoimento, atribuicao]));
  const delivery = raw.entregaveis.filter(({ nome, beneficio, referencia }) => supports(referencia, [nome, beneficio]));
  if (proofs.length !== raw.provas.length) rejected.push("provas");
  if (delivery.length !== raw.entregaveis.length) rejected.push("produto.entregaveis");
  if (proofs.length) briefing.provas = proofs;
  if (delivery.length) (briefing.produto ??= { referencia: delivery[0].referencia }).entregaveis = delivery;
  return { briefing, suggestions, rejected: [...new Set(rejected)] };
}

export async function extractSemanticBriefing(documents, product, options = {}) {
  const content = JSON.stringify({ produtoAlvo: product ?? null, documentos: documents.map(({ id, text }) => ({ id, text })) });
  if (content.length > 180_000) {
    throw new Error("Selecione os documentos relevantes para a extração semântica. O conjunto excede 180 mil caracteres.");
  }
  if (!options.client && !process.env.ANTHROPIC_API_KEY) {
    throw new Error("Configure ANTHROPIC_API_KEY para usar --semantic. A proposta local segue disponível.");
  }
  const client = options.client ?? new Anthropic({ timeout: 120_000, maxRetries: 2 });
  const model = options.model ?? process.env.ENGINE_BRIEF_MODEL ?? defaultModel;
  const result = await client.messages.parse({
    model,
    max_tokens: 8_192,
    thinking: { type: "adaptive" },
    system: [{ type: "text", text: prompt, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content }],
    output_config: { format: zodOutputFormat(response), effort: "medium" },
  }).catch((error) => {
    const status = Number.isInteger(error?.status) ? ` (HTTP ${error.status})` : "";
    throw new Error(`A extração semântica falhou${status}.`);
  });
  if (result.stop_reason !== "end_turn" || !result.parsed_output) {
    throw new Error("A extração semântica terminou sem um briefing estruturado completo.");
  }
  const { input_tokens = 0, output_tokens = 0, cache_read_input_tokens = 0, cache_creation_input_tokens = 0 } = result.usage ?? {};
  return {
    ...validateSemanticBriefing(result.parsed_output, documents),
    usage: {
      etapa: "brief", provedor: "anthropic", modelo: model,
      tokensEntrada: input_tokens, tokensSaida: output_tokens,
      tokensLidosDoCache: cache_read_input_tokens, tokensGravadosNoCache: cache_creation_input_tokens,
      custoEstimadoUsd: model === defaultModel
        ? (input_tokens * 4 + output_tokens * 20 + cache_read_input_tokens * 0.2 + cache_creation_input_tokens * 5) / 1_000_000
        : null,
    },
  };
}
