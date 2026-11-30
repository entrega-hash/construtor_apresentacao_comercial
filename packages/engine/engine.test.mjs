import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import Anthropic from "@anthropic-ai/sdk";
import { applyCopyEdits, applySlideOrder, planCase } from "./briefing.mjs";
import { criteria, evaluateCorpus } from "./evaluate.mjs";
import { extractSemanticBriefing, validateSemanticBriefing } from "./llm/brief.mjs";
import { draftBriefing } from "./proposal.mjs";
import { sha256 } from "./sources.mjs";
import { formatCloserScript, validateCloserScript } from "./closer-script.mjs";
import { planEditorial } from "./editorial.mjs";
import { checkCommercialFramework, checkFrameworkCompleteness } from "./commercial-framework.mjs";

test("roteiro do closer exige as três partes, referências válidas e valores do deck", () => {
  const keys = "abertura situacao problema implicacao necessidade gap pitch produto ancoragem rota regular razao condicao negociacao objecoes aceite formalizacao decisor seguimento".split(" ");
  const deck = [{ archetype: "F01", copy: { valor: "R$ 9.200,00" } }, { archetype: "F03", copy: { detalhes: ["R$ 8.000,00"] } }];
  const script = { contexto: "Teste local.", etapas: Object.fromEntries(keys.map((key) =>
    [key, { fala: "Qual é sua prioridade?", conducao: "Escute e anote." }])) };
  script.etapas.regular = { fala: "O preço regular é R$ 9.200.", conducao: "Aguarde a resposta.", slides: [1, 1] };
  assert.doesNotThrow(() => validateCloserScript(script, deck));
  const markdown = formatCloserScript(script).join("\n");
  assert.match(markdown, /Apresentação[\s\S]*Parte 1[\s\S]*Parte 2[\s\S]*Mapa de slides/);
  script.etapas.regular.slides = [1, 3];
  assert.throws(() => validateCloserScript(script, deck), /intervalo de slides/);
  script.etapas.regular.slides = [1, 1];
  script.etapas.condicao.fala = "A condição é R$ 7.000.";
  assert.throws(() => validateCloserScript(script, deck), /valores da oferta/);
  script.etapas.condicao.fala = "A condição é R$ 9.200.";
  assert.throws(() => validateCloserScript(script, deck), /valores da oferta/);
  delete script.etapas.condicao;
  assert.throws(() => validateCloserScript(script, deck), /Preencha a fala e a condução/);
});

test("entrega direta exige os oito momentos e seus slides indispensáveis", () => {
  const planned = {
    Empresa: ["E01", "E01", "E08", "E04", "E02"], Cenário: ["C01", "C02", "C06", "C04", "C05"],
    Método: ["M02"], Produto: ["P01", "P02", "P09"], Ancoragem: ["A01", "A02", "A03", "A04"],
    Fechamento: ["F01", "F02", "F02", "F02", "F03"],
  };
  const beats = Object.entries(planned).flatMap(([block, codes]) => codes.map((archetype) => ({ block, archetype })));
  const titles = { P09: "Dúvidas?", A01: "Quanto vale?", A02: "Valor × Preço" };
  const layouts = { M02: "method-wheel", F01: "offer", F03: "rate-compare" };
  const scenarios = { C02: "inferno", C06: "ceu", C04: "riscos" };
  const institutional = ["capa", "promessa", "mosaico", "trajetoria"];
  let step = 0;
  const slides = beats.map(({ archetype }, index) => ({
    archetype,
    layoutVariant: layouts[archetype],
    assets: { destaque: { src: "prova.png" }, fundo: { src: "fundo.png" } },
    copy: { titulo: titles[archetype] ?? "Programa", valor: "R$ 30.000,00", titulos: ["Escopo"], texto: "Detalhe" },
    art: { reference: "full-stack", step: archetype === "F02" ? ++step : undefined, scenario: scenarios[archetype], institutional: institutional[index] },
  }));
  const commercial = { total: 3_000_000, naReuniao: 750_000 };
  assert.deepEqual(checkFrameworkCompleteness(slides, beats, commercial), []);
  for (const [missing, message] of [["E08", /mosaico fotográfico/], ["C06", /inferno, céu/],
    ["A02", /Valor × Preço/], ["F02", /três telas de razão/]]) {
    const index = beats.findIndex(({ archetype }) => archetype === missing);
    assert.match(checkFrameworkCompleteness(
      slides.filter((_, i) => i !== index), beats.filter((_, i) => i !== index), commercial,
    ).join(" "), message);
  }
  assert.match(checkFrameworkCompleteness(slides, beats, { ...commercial, total: undefined }).join(" "), /ancoragem monetária/);
  slides.find(({ archetype }) => archetype === "C04").art.scenario = undefined;
  assert.match(checkFrameworkCompleteness(slides, beats, commercial).join(" "), /gabaritos de composição/);
  slides.find(({ archetype }) => archetype === "F01").copy.titulo = "Preço de tabela";
  assert.match(checkFrameworkCompleteness(slides, beats, commercial).join(" "), /preço e escopo/);
});

test("oferta documentada de preço único preserva a ancoragem qualitativa", () => {
  const quadro = { modo: "documentado", tabela: 10_000_000, semCondicaoEspecial: true };
  const slides = ["A01", "A02", "A03", "A04", "F01", "F02", "F03"].map((arquetipo, i) => ({
    arquetipo, bloco: i < 4 ? "Ancoragem" : "Fechamento", layout: "cards", copy: { titulo: "Escopo documentado" },
  }));
  for (const i of [4, 6]) slides[i].copy.valor = "R$ 100.000,00";
  assert.deepEqual(checkCommercialFramework(quadro, slides).errors, []);
  assert.match(checkCommercialFramework({ ...quadro, naReuniao: 9_000_000 }, slides).errors[0], /apenas o preço/);
  slides[3].pacto = "Aceitaria se houvesse 10% de desconto?";
  assert.match(checkCommercialFramework(quadro, slides).errors[0], /ancoragem qualitativa/);
  delete slides[3].pacto;
  slides[6].copy.valor = "R$ 90.000,00";
  assert.match(checkCommercialFramework(quadro, slides).errors[0], /preço documentado/);
});

const docs = [{ id: "reuniao", text: "O programa Liderar reúne gerentes de lojas." }];
const ref = { documento: "reuniao", trecho: docs[0].text };
const reply = {
  fatos: [
    { campo: "produto.nome", valor: "Liderar", referencia: ref },
    { campo: "empresa.nome", valor: "Nome inventado", referencia: ref },
  ],
  provas: [], entregaveis: [],
};

test("âncora direta documentada usa a referência inteira sem inventar valores por entrega", () => {
  const slides = [
    { arquetipo: "A01", bloco: "Ancoragem", copy: {} },
    { arquetipo: "A02", bloco: "Ancoragem", copy: {} },
    { arquetipo: "A03", bloco: "Ancoragem", layout: "pricing-table", copy: { valor: "R$ 60.000,00", texto: "Referência do onboarding." } },
    { arquetipo: "A04", bloco: "Ancoragem", copy: {} },
    { arquetipo: "F01", bloco: "Fechamento", copy: { valor: "R$ 48.000,00" } },
    { arquetipo: "F02", bloco: "Fechamento", copy: {} },
    { arquetipo: "F02", bloco: "Fechamento", copy: { valor: "R$ 6.000,00" } },
    { arquetipo: "F03", bloco: "Fechamento", layout: "rate-compare",
      copy: { detalhes: ["R$ 48.000,00", "R$ 42.000,00"], texto: "Diferença de R$ 6.000,00." } },
  ];
  const quadro = { modo: "documentado", ancoraDireta: 6_000_000, tabela: 4_800_000, naReuniao: 4_200_000 };
  assert.deepEqual(checkCommercialFramework(quadro, slides).errors, []);
  assert.ok(checkCommercialFramework({ ...quadro, modo: "simulado" }, slides).errors.length);
  assert.ok(checkCommercialFramework({ ...quadro, ancoraDireta: 6_100_000 }, slides).errors.length);
  assert.ok(checkCommercialFramework({ ...quadro, itens: [] }, slides).errors.length);
  slides[2].copy.titulos = ["Parcela sem valor documentado"];
  assert.ok(checkCommercialFramework(quadro, slides).errors.length);
});

test("quadro comercial valida ancoragem, tabela, C.A.F. e condição na reunião", () => {
  const quadro = {
    modo: "simulado", itens: [{ nome: "Diagnóstico", centavos: 150_000 }, { nome: "Execução", centavos: 250_000 }],
    tabela: 100_000, naReuniao: 80_000, hipotesePercentual: 75,
    pagamentoTabela: { entrada: 40_000, parcelas: 3, valorParcela: 20_000 },
  };
  const slide = (bloco, arquetipo, copy = {}, layout) => ({ bloco, arquetipo, copy: { chamada: "Simulação comercial", ...copy }, layout });
  const slides = [
    slide("Produto", "P02", { titulo: "Diagnóstico" }), slide("Produto", "P02", { titulo: "Execução" }),
    slide("Ancoragem", "A01"), slide("Ancoragem", "A02"),
    slide("Ancoragem", "A03", { titulos: ["Diagnóstico", "Execução"], detalhes: ["R$ 1.500,00", "R$ 2.500,00"], valor: "R$ 4.000,00" }, "pricing-table"),
    slide("Ancoragem", "A04", { texto: "75%", valor: "R$ 1.000,00" }),
    slide("Fechamento", "F01", { valor: "R$ 1.000,00", nota: "R$ 400,00 + 3 × R$ 200,00" }),
    slide("Fechamento", "F02"), slide("Fechamento", "F02", { valor: "R$ 200,00" }),
    slide("Fechamento", "F03", { detalhes: ["R$ 1.000,00", "R$ 800,00"], nota: "Economia de R$ 200,00" }, "rate-compare"),
  ];
  assert.deepEqual(checkCommercialFramework(quadro, slides).errors, []);
  assert.match(checkCommercialFramework(quadro, slides.filter((_, i) => i !== 7)).errors[0], /etapas/);
  const invalid = structuredClone(slides);
  invalid[4].copy.valor = "R$ 4.500,00";
  invalid[8].copy.valor = "R$ 300,00";
  invalid[9].copy.chamada = "Fechamento";
  assert.equal(checkCommercialFramework(quadro, invalid).errors.length, 3);
  assert.match(checkCommercialFramework({ ...quadro, pagamentoTabela: { ...quadro.pagamentoTabela, valorParcela: 19_999 } }, slides).errors[0], /somar exatamente/);
});

test("quadro com reserva abate o sinal e confere o saldo em todas as telas", () => {
  const quadro = { modo: "documentado", tabela: 20000, reserva: 5000 };
  const slides = ["A01", "A02", "A03", "A04", "F01", "F02", "F02", "F02", "F03"].map((arquetipo, i) => ({
    bloco: i < 4 ? "Ancoragem" : "Fechamento",
    arquetipo,
    arte: { referencia: "full-stack", etapa: i >= 5 && i <= 7 ? i - 4 : undefined },
    copy: {},
  }));
  Object.assign(slides[2], { layout: "pricing-table", copy: { titulos: ["Preparo", "Atendimento"], detalhes: ["Antes", "No dia"] } });
  slides[4].copy = { valor: "R$ 200,00", nota: "R$ 50,00 de reserva e R$ 150,00 no dia." };
  slides[6].copy.valor = "R$ 50,00";
  slides[7].copy.valor = "R$ 150,00";
  Object.assign(slides[8], { layout: "rate-compare", copy: { detalhes: ["R$ 200,00", "R$ 50,00"], texto: "Saldo de R$ 150,00" } });
  assert.equal(checkCommercialFramework(quadro, slides).summary.saldo, 15000);
  assert.deepEqual(checkCommercialFramework(quadro, slides).errors, []);
  assert.match(checkCommercialFramework({ ...quadro, reserva: 20000 }, slides).errors[0], /abatida do total/);
  slides[7].copy.valor = "R$ 100,00";
  assert.match(checkCommercialFramework(quadro, slides).errors[0], /Confira/);
  slides[6].arte.etapa = 1;
  assert.match(checkCommercialFramework(quadro, slides).errors[0], /três etapas/);
});
test("roteiro editorial exige visual por entregável e fonte para preço exibido", () => {
  const text = "Programa Liderar. Proposta: R$ 4.500,00 com entrada de 35%.";
  const fontes = [{ documento: "proposta", trecho: text }];
  const blocks = ["Empresa", "Cenário", "Método", "Produto", "Ancoragem", "Fechamento"];
  const codes = ["E01", "C01", "M01", "P02", "A01", "F01"];
  const slides = blocks.map((bloco, i) => ({
    bloco, arquetipo: codes[i], layout: "statement", copy: { titulo: bloco }, fala: "Explique o programa.", fontes,
  }));
  const product = slides[3];
  const commercial = slides[5];
  commercial.copy.valor = "R$ 4.000,00";
  const result = () => planEditorial({
    briefing: { marca: { logo: { src: "package.json" }, theme: {} } },
    roteiroEditorial: { titulo: "Programa Liderar", slides },
  }, [{ id: "proposta", text }], ".");
  assert.match(result().missing[0], /Slide 4: inclua um mockup/);
  assert.match(result().missing[1], /Slide 6: confirme a origem/);
  Object.assign(product, { layout: "mockup", mockup: "documento" });
  product.arte = { objeto: "parecer", fundo: { src: "package.json", alt: "Ativo de teste" } };
  Object.assign(product.copy, { mockupTitulo: "Plano de trabalho", mockupCampos: ["Objetivos", "Próximos passos"] });
  commercial.copy.valor = "R$ 4.500,00";
  product.pacto = "Esta é a próxima prioridade?";
  assert.deepEqual(result().missing, []);
  assert.equal(result().plan[3].fala, product.fala);
  assert.equal(result().plan[3].pact, product.pacto);
  assert.equal(result().deck.slides[3].art.object, "parecer");
  assert.equal(result().deck.slides[3].assets.fundo.alt, "Ativo de teste");
  const corners = [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]];
  product.arte.cena3d = { imagem: { src: "package.json", alt: "Cena de teste" }, superficie: corners };
  assert.deepEqual(result().deck.slides[3].art.surface, corners);
  assert.equal(result().deck.slides[3].assets.objeto3d.alt, "Cena de teste");
  product.arte.cena3d.superficie = [corners[0], corners[2], corners[1], corners[3]];
  assert.match(result().missing[0], /quatro cantos da superfície/);
});

test("preserva lacunas de ofertas concorrentes na proposta local", () => {
  const draft = draftBriefing([{ id: "a", text: "Produto: Curso A" }, { id: "b", text: "Produto: Curso B" }]);
  assert.equal(draft.briefing.produto, undefined);
  assert.equal(draft.suggestions["produto.nome"].length, 2);
});

test("registra honorários e ticket divergentes como evidência sem preencher o preço", () => {
  const documents = [
    { id: "roteiro", text: "Para essa atuação, os honorários ficam em R$ 30.000,00." },
    { id: "onboarding", text: "A estimativa de ticket ficou entre 20 mil e 25 mil." },
    { id: "rascunho", text: "O número de parcelas será combinado." },
  ];
  const draft = draftBriefing(documents);
  assert.equal(draft.briefing.precos, undefined);
  assert.deepEqual(draft.evidence.precos, documents.slice(0, 2).map(({ id, text }) => ({ documento: id, trecho: text })));
});

test("só admite preço ausente na prévia e exige fonte para os marcos institucionais", () => {
  const briefing = { empresa: { marcos: [
    { texto: "Fundação", referencia: ref },
    { texto: "Expansão do escritório", referencia: ref },
    { texto: "Reconhecimento institucional", referencia: { ...ref, trecho: "Fonte inexistente" } },
  ] } };
  const draft = planCase(briefing, docs, ".", { draft: true });
  assert.match(draft.warnings[0], /Honorários/);
  assert.ok(draft.missing.some((item) => item.includes("marco institucional 3")));
  assert.ok(!draft.missing.some((item) => item.startsWith("Confirme preços") || item.startsWith("Informe ao menos três depoimentos")));
  assert.ok(planCase(briefing, docs, ".").missing.some((item) => item.startsWith("Confirme preços")));
  assert.ok(planCase({ ...briefing, precos: {} }, docs, ".", { draft: true }).missing.some((item) => item.startsWith("Confirme preços")));
});

test("a referência precisa sustentar o próprio valor semântico", () => {
  const result = validateSemanticBriefing(reply, docs);
  assert.equal(result.briefing.produto.nome, "Liderar");
  assert.equal(result.briefing.empresa, undefined);
  assert.deepEqual(result.rejected, ["empresa.nome"]);
  assert.throws(() => validateSemanticBriefing({ ...reply, provas: "texto" }, docs));
});

test("SDK estrutura e valida o briefing com resposta simulada e contabiliza uso", async () => {
  const client = new Anthropic({
    apiKey: "fake-test-key",
    fetch: async (url, init) => {
      assert.match(String(url), /messages$/);
      const sent = JSON.parse(init.body);
      assert.equal(sent.output_config.format.type, "json_schema");
      assert.equal(sent.messages.length, 1);
      assert.equal(JSON.parse(sent.messages[0].content).produtoAlvo, "Liderar");
      return Response.json({
        id: "msg_test", type: "message", role: "assistant", model: "claude-opus-5-5",
        content: [{ type: "text", text: JSON.stringify(reply) }],
        stop_reason: "end_turn", stop_sequence: null,
        usage: { input_tokens: 100, output_tokens: 200 },
      });
    },
  });
  const result = await extractSemanticBriefing(docs, "Liderar", { client, model: "claude-opus-5-5" });
  assert.equal(result.briefing.produto.nome, "Liderar");
  assert.equal(result.usage.tokensEntrada, 100);
  assert.equal(result.usage.custoEstimadoUsd, 0.0044);
});

test("total de entrada e parcelas precisa coincidir com o valor declarado", () => {
  const price = {
    nomeCondicao: "Oferta", regular: { modalidade: "vista", totalCentavos: 15_000 },
    especial: { modalidade: "parcelado", totalCentavos: 12_000, entradaCentavos: 2_000, parcelas: 2, parcelaCentavos: 5_000 },
    referencia: ref,
  };
  const hasPaymentError = (precos) => planCase({ precos }, docs, ".").missing.some((item) => item.startsWith("Confirme preços"));
  assert.equal(hasPaymentError(price), false);
  assert.equal(hasPaymentError({ ...price, especial: { ...price.especial, parcelaCentavos: 4_999 } }), true);
});

test("compara mensalidades e taxa inicial sem inferir um parcelamento", () => {
  const price = {
    nomeCondicao: "Oferta",
    regular: { modalidade: "recorrente", mensalCentavos: 1000, setupCentavos: 1500 },
    especial: { modalidade: "recorrente", mensalCentavos: 800, setupCentavos: 1200 },
    referencia: ref,
  };
  const hasPaymentError = (precos) => planCase({ precos }, docs, ".").missing.some((item) => item.startsWith("Confirme preços"));
  assert.equal(hasPaymentError(price), false);
  assert.equal(hasPaymentError({ ...price, especial: { ...price.especial, setupCentavos: 2000 } }), true);
  assert.equal(hasPaymentError({ ...price, especial: { modalidade: "vista", totalCentavos: 1000 } }), true);
});

test("reordena entregáveis e preserva a sequência de blocos", () => {
  const slides = [{ copy: { titulo: "Produto" } }, { copy: { beneficio: "Primeiro" } }, { copy: { beneficio: "Segundo" } }];
  const plan = ["P01", "P02", "P02"].map((archetype, index) => ({ archetype, slide: index + 1, block: "Produto" }));
  const result = { missing: [], deck: { slides }, plan };
  applySlideOrder(result, [1, 3, 2]);
  assert.deepEqual(result.plan.map(({ sourceSlide }) => sourceSlide), [1, 3, 2]);
  assert.equal(result.deck.slides[1].copy.beneficio, "Segundo");
  applySlideOrder(result, [3, 1, 2]);
  assert.equal(result.missing.length, 1);
});

test("mantém os valores da oferta no briefing quando há edições de copy", () => {
  const copy = { produto: "Projeto", "preco-regular": "R$ 4.000,00", parcelamento: "À vista" };
  const result = { missing: [], deck: { slides: [{ archetype: "F01", copy }] } };
  applyCopyEdits(result, [{ slide: 1, copy: { "preco-regular": "US$ 4.000,00" } }]);
  assert.equal(copy["preco-regular"], "R$ 4.000,00");
  assert.equal(result.missing.length, 1);
});

test("liberação usa sete casos distintos com avaliação humana ligada à versão", (context) => {
  const root = mkdtempSync(join(tmpdir(), "engine-avaliacao-"));
  context.after(() => {
    for (const child of readdirSync(root, { withFileTypes: true })) {
      const path = join(root, child.name);
      if (child.isDirectory()) {
        for (const file of readdirSync(path)) rmSync(join(path, file));
        rmdirSync(path);
      } else {
        rmSync(path);
      }
    }
    rmdirSync(root);
  });
  const cases = Array.from({ length: 7 }, (_, index) => {
    const id = `caso-${index}`;
    const output = join(root, id);
    mkdirSync(output);
    const pdf = `fixture-${id}`;
    writeFileSync(join(root, `${id}.ref.pdf`), pdf);
    writeFileSync(join(output, "apresentacao.pdf"), pdf);
    writeFileSync(join(output, "qa.json"), JSON.stringify({ slides: 10, testes: ["copy"] }));
    writeFileSync(join(output, "avaliacao.json"), JSON.stringify({
      avaliador: "Avaliador de teste", digest: sha256(pdf),
      notas: Object.fromEntries(criteria.map((criterion) => [criterion, 5])),
      semEdicao: 9, semRegeneracao: 9, erros: { texto: 0, preco: 0, provas: 0, marca: 0 },
    }));
    return {
      id, tipo: index < 5 ? "referencia" : "cliente",
      marca: `marca-${index % 3}`, referencia: `${id}.ref.pdf`, pacote: id, avaliacao: `${id}/avaliacao.json`,
    };
  });
  assert.equal(evaluateCorpus(root, { casos: cases }).fase6Liberada, true);
  delete cases[0].avaliacao;
  assert.equal(evaluateCorpus(root, { casos: cases }).fase6Liberada, false);
  const authorized = evaluateCorpus(root, { casos: cases, decisaoFase6: { autorizada: true } });
  assert.equal(authorized.fase6Liberada, true);
  assert.equal(authorized.criteriosQuantitativosAtingidos, false);
});
