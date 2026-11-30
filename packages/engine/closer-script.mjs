const sections = [
  ["Script de Apresentação", [
    ["abertura", "Abertura, agenda e pacto de diagnóstico"],
    ["situacao", "SPIN · Situação"],
    ["problema", "SPIN · Problema"],
    ["implicacao", "SPIN · Implicação"],
    ["necessidade", "SPIN · Necessidade e solução"],
    ["gap", "Síntese do GAP e transição para o pitch"],
    ["pitch", "Empresa, cenário e método"],
    ["produto", "Produto, entregáveis e validação"],
    ["ancoragem", "Ancoragem e passagem para o preço"],
  ]],
  ["Script de Fechamento · Parte 1", [
    ["rota", "Rota de decisão"],
    ["regular", "Preço regular, sustentação e temperatura"],
    ["razao", "Razão da condição e pacto"],
    ["condicao", "Condição para fechar e pausa"],
  ]],
  ["Script de Fechamento · Parte 2", [
    ["negociacao", "Argumenta, melhora, fecha"],
    ["objecoes", "Objeções e critérios de decisão"],
    ["aceite", "Confirmação verbal"],
    ["formalizacao", "Contrato, cobrança e início"],
    ["decisor", "Decisor ausente e segunda reunião"],
    ["seguimento", "Follow-up ou encerramento"],
  ]],
];

const asText = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const money = (text) => [...(text?.matchAll(/R\$\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?/gu) ?? [])]
  .map(([, integers, decimal = "00"]) => integers.replaceAll(".", "") + "." + decimal);

export function validateCloserScript(script, slides) {
  if (!asText(script?.contexto, 500) || !script?.etapas || typeof script.etapas !== "object" || Array.isArray(script.etapas)) {
    throw new TypeError("Informe o contexto e as etapas dos três scripts do closer.");
  }
  const amountsIn = (pages) => new Set(money(pages.flatMap(({ copy }) => Object.values(copy).flat()).join(" ")));
  const amounts = amountsIn(slides);
  const closingCodes = { regular: ["F01"], razao: ["F02", "F03"], condicao: ["F03"] };
  const closingAmounts = Object.fromEntries(Object.entries(closingCodes).map(([key, codes]) =>
    [key, amountsIn(slides.filter(({ archetype }) => codes.includes(archetype)))]));
  const steps = new Map(sections.flatMap(([, entries]) => entries));
  for (const [key, label] of steps) {
    const step = script.etapas[key];
    if (!asText(step?.fala, 1800) || !asText(step?.conducao, 1100)) {
      throw new TypeError(`Preencha a fala e a condução de ${label}.`);
    }
    if (step.slides != null && (!Array.isArray(step.slides) || step.slides.length !== 2 ||
      !step.slides.every((number) => Number.isInteger(number) && number >= 1 && number <= slides.length) ||
      step.slides[0] > step.slides[1])) {
      throw new TypeError(`Confira o intervalo de slides de ${label}.`);
    }
    if (money(step.fala + "\n" + step.conducao).some((amount) => !(closingAmounts[key] ?? amounts).has(amount))) {
      throw new TypeError(`Use somente valores da oferta exportada em ${label}.`);
    }
  }
  if (Object.keys(script.etapas).some((key) => !steps.has(key))) throw new TypeError("Há etapas desconhecidas no roteiro do closer.");
  if (money(script.contexto).some((amount) => !amounts.has(amount))) throw new TypeError("Confira os valores no contexto do roteiro do closer.");
}

export function closerSections(script) {
  return sections.map(([title, entries]) => ({
    title,
    steps: entries.map(([key, title]) => {
      const { fala, conducao, slides } = script.etapas[key];
      return { title, fala, conducao, slides };
    }),
  }));
}

export function slideReference([start, end]) {
  return start === end ? `Slide ${start}` : `Slides ${start} a ${end}`;
}

export function formatCloserScript(script) {
  return [script.contexto, "", ...closerSections(script).flatMap(({ title, steps }) => [
    `## ${title}`, "", ...steps.flatMap(({ title, slides, fala, conducao }) => [
      `### ${title}${slides ? " · " + slideReference(slides) : ""}`, "",
      "**Fala**", "", fala.replaceAll("\n", "\n\n"), "", "**Condução**", "", conducao, "",
    ]),
  ]), "## Mapa de slides", ""];
}
