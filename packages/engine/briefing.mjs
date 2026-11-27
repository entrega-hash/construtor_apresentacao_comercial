import { readJson, localFile } from "./sources.mjs";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const money = (cents) => currency.format(cents / 100);
const str = (value) => typeof value === "string" && value.trim().length > 0;
const list = (value, min = 1) => Array.isArray(value) && value.length >= min && value.every(str);
const cents = (value) => Number.isSafeInteger(value) && value > 0;
const normalize = (value) => value.normalize("NFC").replace(/\s+/g, " ").trim();
const specs = new Map();
const blocks = ["Empresa", "Cenário", "Método", "Produto", "Ancoragem", "Fechamento"];

function payment(price) {
  if (price?.modalidade === "recorrente") {
    const { mensalCentavos, setupCentavos = 0 } = price;
    if (!cents(mensalCentavos) || !Number.isSafeInteger(setupCentavos) || setupCentavos < 0) return;
    return setupCentavos ? `Setup de ${money(setupCentavos)}` : "Cobrança mensal";
  }
  if (!cents(price?.totalCentavos)) return;
  if (price.modalidade === "vista") return "À vista";
  const { parcelas, parcelaCentavos, entradaCentavos = 0, totalCentavos } = price;
  if (price.modalidade === "parcelado" && Number.isSafeInteger(parcelas) && parcelas > 0 &&
      cents(parcelaCentavos) && Number.isSafeInteger(entradaCentavos) && entradaCentavos >= 0 &&
      entradaCentavos + parcelas * parcelaCentavos === totalCentavos) {
    return `${entradaCentavos ? money(entradaCentavos) + " de entrada + " : ""}${parcelas} × ${money(parcelaCentavos)}`;
  }
}

function amount(price) {
  return price.modalidade === "recorrente" ? `${money(price.mensalCentavos)}/mês` : money(price.totalCentavos);
}

function comparablePrices(regular, special) {
  if (regular.modalidade === "recorrente" || special.modalidade === "recorrente") {
    return regular.modalidade === special.modalidade && special.mensalCentavos <= regular.mensalCentavos &&
      (special.setupCentavos ?? 0) <= (regular.setupCentavos ?? 0);
  }
  return special.totalCentavos <= regular.totalCentavos;
}

function validateCopy(archetype, copy, errors, slide) {
  if (!specs.has(archetype)) {
    specs.set(archetype, readJson(new URL(`../../knowledge/archetypes/${archetype}/spec.json`, import.meta.url)));
  }
  for (const [key, spec] of Object.entries(specs.get(archetype).copy)) {
    const value = copy[key];
    const items = Array.isArray(value) ? value : value === undefined ? [] : [value];
    if (items.length < spec.min_itens || items.length > spec.max_itens ||
        items.some((text) => !str(text) || Array.from(text).length > spec.max_caracteres)) {
      errors.push(`Slide ${slide} (${archetype}): revise ${key}, de ${spec.min_itens} a ${spec.max_itens} itens de até ${spec.max_caracteres} caracteres.`);
    }
  }
}

export function applyCopyEdits(result, edits) {
  if (edits == null || result.missing.length) return;
  if (!Array.isArray(edits) || edits.length > result.deck.slides.length) {
    result.missing.push("Informe uma lista de edições de copy por slide.");
    return;
  }
  const used = new Set();
  const numbers = (value) => (Array.isArray(value) ? value.join(" ") : value).match(/\d+(?:[.,]\d+)*/g)?.sort().join("|") ?? "";
  const priceFields = new Set(["preco-regular", "preco-especial", "parcelamento", "termos", "valores", "total", "valor-de-mercado"]);
  for (const edit of edits) {
    const index = edit?.slide - 1;
    const slide = Number.isInteger(edit?.slide) ? result.deck.slides[index] : null;
    if (!slide || used.has(index) || !edit.copy || typeof edit.copy !== "object" || Array.isArray(edit.copy)) {
      result.missing.push("Inclua uma edição válida por slide.");
      continue;
    }
    used.add(index);
    for (const [field, value] of Object.entries(edit.copy)) {
      const previous = slide.copy[field];
      const valid = str(previous) ? str(value) : Array.isArray(previous) && list(value, 0);
      const fixed = priceFields.has(field) && JSON.stringify(value) !== JSON.stringify(previous);
      if (!Object.hasOwn(slide.copy, field) || !valid || fixed || numbers(value) !== numbers(previous)) {
        result.missing.push(`Slide ${edit.slide}: revise ${field}. Alterações de números precisam vir do briefing.`);
        continue;
      }
      slide.copy[field] = value;
    }
    validateCopy(slide.archetype, slide.copy, result.missing, edit.slide);
  }
}

export function applySlideOrder(result, order) {
  if (order == null || result.missing.length) return;
  const plan = result.plan;
  const valid = Array.isArray(order) && order.length === plan.length && new Set(order).size === plan.length &&
    order.every((slide, i) => Number.isInteger(slide) && plan[slide - 1]?.block === plan[i].block &&
      plan[slide - 1]?.archetype === plan[i].archetype);
  if (!valid) {
    result.missing.push("Reordene apenas slides do mesmo bloco e tipo de conteúdo.");
    return;
  }
  result.deck.slides = order.map(slide => result.deck.slides[slide - 1]);
  result.plan = order.map((sourceSlide, i) => ({ ...plan[sourceSlide - 1], sourceSlide, slide: i + 1 }));
}

export function planCase(data, documents, base, { draft = false } = {}) {
  const missing = [];
  const warnings = [];
  if (!data || typeof data !== "object") {
    return { missing: ["Preencha briefing no arquivo do caso."], warnings };
  }
  const { empresa, autoridade, provas, publico, metodo, produto, precos, marca } = data;
  const pricingPending = draft && precos == null;
  const hasTestimonials = provas != null || empresa?.marcos == null;
  const sourceById = new Map(documents.map(({ id, text }) => [id, normalize(text)]));
  const check = (condition, message) => { if (!condition) missing.push(message); };
  const matchesSource = (ref) => str(ref?.documento) && str(ref?.trecho) &&
    sourceById.get(ref.documento)?.includes(normalize(ref.trecho));
  function evidence(group, label) {
    if (!matchesSource(group?.referencia)) {
      missing.push(`Confirme a evidência de ${label}: documento e trecho literal encontrado nos insumos.`);
    }
    for (const [field, ref] of Object.entries(group?.referencias ?? {})) {
      if (!matchesSource(ref)) missing.push(`Confirme a evidência de ${label} (${field}).`);
    }
  }

  check(str(empresa?.nome) && str(empresa?.promessa), "Informe o nome e a promessa da empresa.");
  check(str(autoridade?.nome) && list(autoridade?.credenciais, 3), "Informe uma bio com nome e ao menos três credenciais verificadas.");
  if (hasTestimonials) {
    check(Array.isArray(provas) && new Set(provas.map((proof) => str(proof?.depoimento) ? normalize(proof.depoimento).toLowerCase() : null).filter(Boolean)).size >= 3,
      "Informe ao menos três depoimentos distintos com fonte ou use marcos institucionais documentados.");
  }
  if (empresa?.marcos != null) {
    check(Array.isArray(empresa.marcos) && new Set(empresa.marcos.map((event) => str(event?.texto) ? normalize(event.texto).toLowerCase() : null).filter(Boolean)).size >= 3,
      "Informe ao menos três marcos institucionais distintos com fonte.");
    if (Array.isArray(empresa.marcos)) empresa.marcos.forEach((event, index) => {
      check(str(event?.texto), `Informe o texto do marco institucional ${index + 1}.`);
      evidence(event, `marco institucional ${index + 1}`);
    });
  }
  check(str(publico?.descricao) && list(publico?.dores, 3), "Informe o público e três dores identificadas.");
  if (publico?.estadoIdeal != null) {
    check(list(publico.estadoIdeal, 3) && publico.estadoIdeal.length === publico.dores?.length,
      "Informe um estado desejado para cada desafio do público.");
  }
  check(str(metodo?.nome) && str(metodo?.promessa), "Informe o método e sua promessa com origem nos insumos.");
  check(str(produto?.nome) && str(produto?.definicao) && Array.isArray(produto?.entregaveis) && produto.entregaveis.length > 0,
    "Informe o produto, a definição e ao menos um entregável.");
  if (pricingPending) {
    warnings.push("Honorários e condições comerciais pendentes de confirmação. A prévia termina com a definição do próximo passo.");
  } else {
    check(Boolean(payment(precos?.regular)) && Boolean(payment(precos?.especial)) && comparablePrices(precos.regular, precos.especial) &&
      str(precos?.nomeCondicao), "Confirme preços, nome da condição e pagamento; a soma de entrada e parcelas deve bater com o total declarado.");
    evidence(precos, "preços");
  }
  const requiredColors = ["background","surface","text","muted","accent","accentText","line","specialBackground","specialText","specialLabel","specialPrice"];
  const theme = marca?.theme;
  check(str(theme?.brandName) && requiredColors.every((key) => /^#[0-9a-f]{6}$/i.test(theme.colors?.[key] ?? "")) &&
    str(theme?.typography?.headingFamily) && str(theme?.typography?.bodyFamily) &&
    Number.isFinite(theme?.typography?.headingWeight) && str(marca?.logo?.src) && str(marca?.logo?.alt),
    "Informe logo e tema de marca com a paleta e a tipografia.");

  for (const [group, label] of [[empresa,"empresa"],[autoridade,"bio"],[publico,"público"],[metodo,"método"],
    [produto,"produto"],[marca,"marca"]]) evidence(group, label);
  if (Array.isArray(provas)) provas.forEach((proof, i) => {
    check(str(proof?.depoimento) && str(proof?.atribuicao), `Informe o conteúdo e a atribuição da prova ${i + 1}.`);
    evidence(proof, `prova ${i + 1}`);
  });
  if (Array.isArray(produto?.entregaveis)) produto.entregaveis.forEach((item, i) => {
    check(str(item?.nome) && str(item?.beneficio), `Informe nome e benefício do entregável ${i + 1}.`);
    evidence(item, `entregável ${i + 1}`);
    if (item?.material != null) {
      check(str(item.material.src) && str(item.material.alt), `Informe o arquivo e a descrição do material do entregável ${i + 1}.`);
      evidence(item.material, `material do entregável ${i + 1}`);
    }
    if (item?.valorMercadoCentavos != null) {
      check(cents(item.valorMercadoCentavos), `Informe o valor de mercado em centavos no entregável ${i + 1}.`);
      evidence({ referencia: item.referenciaValor }, `valor de mercado do entregável ${i + 1}`);
      if (cents(item.valorMercadoCentavos) && matchesSource(item.referenciaValor)) {
        check(normalize(item.referenciaValor.trecho).replace(/\s+/g, "").includes(money(item.valorMercadoCentavos).replace(/\s+/g, "")),
          `Confirme o valor de mercado declarado no trecho do entregável ${i + 1}.`);
      }
    }
  });
  if (metodo?.pilares != null) {
    check(Array.isArray(metodo.pilares) && metodo.pilares.length >= 3 && metodo.pilares.length <= 7,
      "Informe de três a sete pilares documentados.");
    if (Array.isArray(metodo.pilares)) metodo.pilares.forEach((pillar, index) => {
      check(str(pillar?.nome), `Informe o nome do pilar ${index + 1}.`);
      evidence(pillar, `pilar ${index + 1}`);
    });
  }
  if (precos?.justificativa != null) {
    check(str(precos.justificativa.texto) && list(precos.justificativa.marcos, 2),
      "Informe justificativa da condição e pelo menos dois marcos documentados.");
    evidence(precos.justificativa, "justificativa da condição");
  }
  if (missing.length) return { missing, warnings };

  const assets = (value) => ({ ...value, src: localFile(base, value.src) });
  const logo = assets(marca.logo);
  const brandBoard = marca.brandBoard ? localFile(base, marca.brandBoard) : undefined;
  const retrato = autoridade.retrato ? assets(autoridade.retrato) : undefined;
  const fonts = (marca.fontes ?? []).map(assets);
  if (!retrato) warnings.push("Bio: inserir retrato autorizado, se disponível.");
  const allMarketValues = produto.entregaveis.length <= 10 && produto.entregaveis.every((item) => cents(item.valorMercadoCentavos));
  const marketTotal = allMarketValues ? produto.entregaveis.reduce((sum, item) => sum + item.valorMercadoCentavos, 0) : null;
  check(marketTotal === null || cents(marketTotal), "Confirme o total dos valores de mercado, pois a soma excede a faixa suportada.");
  if (!allMarketValues) warnings.push("Ancoragem qualitativa: a tabela exige até dez entregáveis com valores documentados.");
  if (marketTotal !== null && !pricingPending && precos.regular.modalidade !== "recorrente") {
    const ratio = marketTotal / precos.regular.totalCentavos;
    if (ratio < 3.5 || ratio > 6) warnings.push("Total ancorado fora da faixa observada de 3,5× a 6× o preço de tabela.");
  }
  const plan = [];
  const slides = [];

  function add(block, archetype, layoutVariant, copy, groups, objective, pact, extraAssets = {}) {
    validateCopy(archetype, copy, missing, slides.length + 1);
    const references = groups.flatMap(({ referencia, referencias }) => [referencia, ...Object.values(referencias ?? {})]);
    plan.push({
      slide: slides.length + 1,
      block, archetype, objective, pact,
      factRefs: [...new Map(references.map((ref) => [JSON.stringify(ref), ref])).values()],
    });
    slides.push({ archetype, layoutVariant, copy, theme, context: block, assets: { logo, ...extraAssets } });
  }
  add(blocks[0], "E01", "marca-centralizada", { marca: empresa.nome, promessa: empresa.promessa }, [empresa, marca], "Apresentar a empresa e a promessa.");
  add(blocks[0], "E02", "foto-esq-credenciais-dir",
    { nome: autoridade.nome, cargo: autoridade.cargo, credenciais: autoridade.credenciais },
    [autoridade], "Apresentar a autoridade.", undefined, { retrato });
  if (empresa.marcos) {
    add(blocks[0], "E04", "linha-do-tempo", { titulo: "Trajetória do escritório", marcos: empresa.marcos.map((event) => event.texto) },
      empresa.marcos, "Apresentar marcos institucionais verificáveis.");
  }
  for (let i = 0; i < (provas?.length ?? 0); i += 6) {
    const group = provas.slice(i, i + 6);
    add(blocks[0], "E05", "colagem-de-depoimentos", {
      titulo: "Provas e resultados", extratos: group.map((proof) => proof.depoimento), atribuicoes: group.map((proof) => proof.atribuicao),
    }, group, "Apresentar as evidências fornecidas.");
  }
  add(blocks[1], "C01", "grade-de-dores", { titulo: publico.descricao, dores: publico.dores }, [publico],
    "Mostrar os desafios relatados pelo público.", "Esse panorama corresponde à sua situação hoje?");
  if (publico.estadoIdeal) {
    add(blocks[1], "C02", "comparativo-duas-colunas", { titulo: "Do risco à estratégia", dores: publico.dores, "estado-ideal": publico.estadoIdeal },
      [publico], "Relacionar cada risco a uma frente de trabalho aplicável.");
  }
  add(blocks[2], "M01", "abertura-do-metodo", { "nome-do-metodo": metodo.nome, promessa: metodo.promessa },
    [metodo], "Explicar a proposta do método.", "Qual parte do método faz mais sentido para o seu caso?");
  if (metodo.pilares) {
    add(blocks[2], "M02", "hub-em-grade", { titulo: metodo.nome, pilares: metodo.pilares.map(({ nome }) => nome) },
      metodo.pilares, "Relacionar os pilares do método aos desafios discutidos.");
  }
  add(blocks[3], "P01", "capa-e-definicao", { "nome-do-produto": produto.nome, definicao: produto.definicao },
    [produto], "Apresentar o produto.");
  for (const item of produto.entregaveis) {
    const material = item.material ? assets(item.material) : undefined;
    add(blocks[3], "P02", material ? "texto-e-mockup" : "lista-de-entrega", {
      "nome-do-entregavel": item.nome, beneficio: item.beneficio, detalhes: item.detalhes,
    }, material ? [item, item.material] : [item], "Explicar como o entregável será usado.", undefined, { material });
  }
  add(blocks[3], "P09", "pergunta-central", { pergunta: "Dúvidas?" }, [], "Resolver dúvidas antes de falar sobre valores.", "Faz sentido para sua situação hoje?");
  add(blocks[4], "A01", "pergunta-central", { pergunta: pricingPending ? "O que está em jogo?" : "Quanto vale?" },
    [produto], "Introduzir a recapitulação de valor.");
  if (marketTotal !== null) {
    add(blocks[4], "A03", "tabela-de-valor", {
      titulo: "Valor dos entregáveis", itens: produto.entregaveis.map((item) => item.nome),
      valores: produto.entregaveis.map((item) => money(item.valorMercadoCentavos)), total: money(marketTotal),
    }, produto.entregaveis.map((item) => ({ referencia: item.referenciaValor })),
    "Recapitular o valor documentado de cada entregável.");
  }
  for (let i = 0; !allMarketValues && i < produto.entregaveis.length; i += 9) {
    const group = produto.entregaveis.slice(i, i + 9);
    if (group.length === 1) {
      add(blocks[4], "P02", "lista-de-entrega", { "nome-do-entregavel": group[0].nome, beneficio: group[0].beneficio },
        group, "Recapitular o valor do entregável recebido.");
    } else {
      add(blocks[4], "P03", "grade-de-entregas", { titulo: "O que está incluído", itens: group.map((item) => item.nome) },
        group, "Recapitular os entregáveis.");
    }
  }
  if (pricingPending) {
    add(blocks[5], "F05", "agradecimento-e-marca", { agradecimento: "Próximo passo: definir o escopo" },
      [produto], "Revisar o escopo e alinhar os dados necessários para formalizar uma proposta.",
      "Podemos alinhar agora o que deve entrar na proposta?");
    return { missing, warnings, plan, brandBoard, deck: { title: `${empresa.nome} · ${produto.nome}`, fonts, slides } };
  }
  add(blocks[5], "F01", "preco-em-destaque",
    { produto: produto.nome, "preco-regular": amount(precos.regular), parcelamento: payment(precos.regular) },
    [precos, produto], "Apresentar o preço regular conferido.");
  if (precos.justificativa) {
    add(blocks[5], "F02", "linha-do-tempo-progressiva", {
      titulo: "Como funciona a condição", marcos: precos.justificativa.marcos, justificativa: precos.justificativa.texto,
    }, [precos.justificativa], "Explicar a origem da condição especial.");
  }
  add(blocks[5], "F03", "precos-lado-a-lado", {
    "nome-da-condicao": precos.nomeCondicao,
    "preco-regular": amount(precos.regular),
    "preco-especial": amount(precos.especial),
    parcelamento: payment(precos.regular), termos: [payment(precos.especial)],
  }, [precos], "Apresentar a condição comercial fornecida.", "Ficou clara a diferença entre as duas condições?");
  return { missing, warnings, plan, brandBoard, deck: { title: `${empresa.nome} · ${produto.nome}`, fonts, slides } };
}
