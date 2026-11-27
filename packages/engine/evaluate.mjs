import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { readJson, sha256 } from "./sources.mjs";

export const criteria = [
  "framework", "autoridade", "gap", "metodo", "produto", "ancoragem",
  "fechamento", "marca", "qualidadeVisual", "consistencia", "legibilidade",
];

const existsFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile();
const average = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const rate = (value) => value === null ? "pendente" : `${(value * 100).toFixed(1)}%`;

function reviewResult(review, slides, digest) {
  if (!review || typeof review.avaliador !== "string" || !review.avaliador.trim() || review.digest !== digest ||
      !criteria.every((key) => Number.isInteger(review.notas?.[key]) && review.notas[key] >= 1 && review.notas[key] <= 5)) return;
  const counts = [review.semEdicao, review.semRegeneracao];
  if (!counts.every((count) => Number.isInteger(count) && count >= 0 && count <= slides)) return;
  if (!["texto", "preco", "provas", "marca"].every((key) =>
    Number.isInteger(review.erros?.[key]) && review.erros[key] >= 0)) return;
  return {
    media: average(criteria.map((key) => review.notas[key])),
    notas: review.notas,
    semEdicao: review.semEdicao,
    semRegeneracao: review.semRegeneracao,
    erros: review.erros,
  };
}

export function evaluateCorpus(base, corpus) {
  if (!Array.isArray(corpus.casos) || !corpus.casos.length) throw new Error("Informe os casos da calibração.");
  const ids = new Set();
  const references = new Set();
  const decks = new Set();
  const cases = corpus.casos.map(({ id, tipo, marca, referencia, revisao, pacote, avaliacao }) => {
    if (typeof id !== "string" || !id.trim() || ids.has(id) || !["referencia", "cliente"].includes(tipo)) {
      throw new Error(`Caso inválido ou duplicado: ${id}`);
    }
    ids.add(id);
    const original = referencia ? resolve(base, referencia) : null;
    if (tipo === "referencia" && original && references.has(original)) throw new Error(`Referência repetida: ${id}`);
    if (tipo === "referencia" && original) references.add(original);
    if (!original || !existsFile(original)) return { id, tipo, status: "referência pendente" };
    const review = revisao ? resolve(base, revisao) : null;
    const packageStatus = review && existsFile(join(review, "revisao.md")) && !existsFile(join(review, "aprovacao.json"))
      ? "roteiro aguarda aprovação" : "pacote pendente";
    if (!pacote) return { id, tipo, status: packageStatus };
    const output = resolve(base, pacote);
    const pdf = join(output, "apresentacao.pdf");
    const quality = join(output, "qa.json");
    if (!existsFile(pdf) || !existsFile(quality)) return { id, tipo, status: packageStatus };
    const digest = sha256(readFileSync(pdf));
    if (decks.has(digest)) throw new Error(`Apresentação repetida na calibração: ${id}`);
    decks.add(digest);
    const qa = readJson(quality);
    if (!Number.isInteger(qa.slides) || qa.slides < 1 || !Array.isArray(qa.testes) || !qa.testes.length) {
      return { id, tipo, status: "QA automático pendente" };
    }
    const reviewFile = avaliacao ? resolve(base, avaliacao) : null;
    const assessment = reviewFile && existsFile(reviewFile) ? reviewResult(readJson(reviewFile), qa.slides, digest) : null;
    return {
      id, tipo, marca, slides: qa.slides, digest, qa,
      status: assessment ? "avaliado" : "avaliação humana pendente",
      ...(assessment ? { assessment } : {}),
    };
  });
  const reviewed = cases.filter(({ assessment }) => assessment);
  const total = reviewed.reduce((sum, item) => sum + item.slides, 0);
  const score = reviewed.length ? average(reviewed.map(({ assessment }) => assessment.media)) : null;
  const copy = total ? reviewed.reduce((sum, item) => sum + item.assessment.semEdicao, 0) / total : null;
  const visual = total ? reviewed.reduce((sum, item) => sum + item.assessment.semRegeneracao, 0) / total : null;
  const referencesReviewed = reviewed.filter(({ tipo }) => tipo === "referencia").length;
  const customersReviewed = reviewed.filter(({ tipo }) => tipo === "cliente").length;
  const brands = new Set(reviewed.flatMap(({ marca }) =>
    typeof marca === "string" && marca.trim() ? [marca.trim().toLocaleLowerCase("pt-BR")] : []));
  const failures = [
    ...(referencesReviewed < 5 ? ["Avaliar cinco reconstruções dos decks de referência."] : []),
    ...(customersReviewed < 2 ? ["Avaliar pelo menos dois casos reais."] : []),
    ...(brands.size < 3 ? ["Validar três identidades de marca."] : []),
    ...(score === null || score < 4.5 ? ["Atingir média de pelo menos 4,5/5."] : []),
    ...(copy === null || copy < 0.90 ? ["Atingir 90% de slides aceitos sem edição de copy."] : []),
  ];
  const alerts = [
    ...(visual !== null && visual < 0.85 ? ["O aceite visual ficou abaixo da meta de 85%."] : []),
    ...(reviewed.some(({ assessment }) => Object.values(assessment.erros).some((count) => count > 0))
      ? ["Corrigir erros de texto, preços, provas ou marca registrados."] : []),
  ];
  return {
    fase6Liberada: failures.length === 0 || corpus.decisaoFase6?.autorizada === true,
    criteriosQuantitativosAtingidos: score === null ? null : failures.length === 0,
    ...(corpus.decisaoFase6?.autorizada === true ? { decisaoFase6: corpus.decisaoFase6 } : {}),
    casos: cases,
    media: score, taxaSemEdicao: copy, taxaSemRegeneracao: visual,
    referenciasAvaliadas: referencesReviewed, clientesAvaliados: customersReviewed, marcasAvaliadas: brands.size,
    pendencias: failures, alertas: alerts,
  };
}

export function evaluate(corpusFile, outputDir) {
  const input = resolve(corpusFile);
  const output = resolve(outputDir);
  if (existsSync(output)) throw new Error("Escolha uma pasta nova para o relatório de calibração.");
  const corpus = readJson(input);
  const result = evaluateCorpus(dirname(input), corpus);
  const manifest = new Map(corpus.casos.map((item) => [item.id, item]));
  const link = (label, path) => {
    const target = resolve(dirname(input), path);
    return existsFile(target) ? ` · [${label}](<${relative(output, target).replaceAll("\\", "/")}>)` : "";
  };
  const lines = [
    "# Calibração da engine", "",
    result.decisaoFase6
      ? `Fase 6 autorizada pelo responsável em ${result.decisaoFase6.data} após a revisão dos PDFs.`
      : `Fase 6 ${result.fase6Liberada ? "liberada" : "aguarda os critérios de saída da Fase 5"}.`, "",
    `- Média humana · ${result.media === null ? "pendente" : `${result.media.toFixed(2)}/5`}`,
    `- Aceite sem edição de copy · ${rate(result.taxaSemEdicao)}`,
    `- Aceite sem regeneração · ${rate(result.taxaSemRegeneracao)}`, "",
    "## Casos", "",
    ...result.casos.map(({ id, status, slides, digest }) => {
      const { referencia, revisao, pacote } = manifest.get(id);
      return `- ${id} · ${status}${slides ? ` · ${slides} slides` : ""}${digest ? ` · \`${digest}\`` : ""}` +
        (referencia ? link("original", referencia) : "") + (revisao ? link("roteiro", join(revisao, "revisao.md")) : "") +
        (pacote ? link("PDF gerado", join(pacote, "apresentacao.pdf")) : "");
    }),
    "", "## Pendências", "", ...result.pendencias.map((item) => `- ${item}`), "",
    ...(result.alertas.length ? ["## Alertas de qualidade", "", ...result.alertas.map((item) => `- ${item}`), ""] : []),
  ];
  mkdirSync(dirname(output), { recursive: true });
  mkdirSync(output);
  writeFileSync(join(output, "calibracao.json"), JSON.stringify(result, null, 2) + "\n", { flag: "wx" });
  writeFileSync(join(output, "calibracao.md"), lines.join("\n"), { flag: "wx" });
  return result;
}
