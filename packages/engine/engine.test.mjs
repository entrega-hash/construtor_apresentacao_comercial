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

const docs = [{ id: "reuniao", text: "O programa Liderar reúne gerentes de lojas." }];
const ref = { documento: "reuniao", trecho: docs[0].text };
const reply = {
  fatos: [
    { campo: "produto.nome", valor: "Liderar", referencia: ref },
    { campo: "empresa.nome", valor: "Nome inventado", referencia: ref },
  ],
  provas: [], entregaveis: [],
};

test("preserva lacunas de ofertas concorrentes na proposta local", () => {
  const draft = draftBriefing([{ id: "a", text: "Produto: Curso A" }, { id: "b", text: "Produto: Curso B" }]);
  assert.equal(draft.briefing.produto, undefined);
  assert.equal(draft.suggestions["produto.nome"].length, 2);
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
