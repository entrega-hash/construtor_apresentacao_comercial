const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const normalize = (text) => typeof text === "string" ? text.normalize("NFC").replace(/\s+/gu, " ").trim() : "";
const money = (cents) => normalize(currency.format(cents / 100));
const positive = (value) => Number.isSafeInteger(value) && value > 0;

export function checkFrameworkCompleteness(slides, plan, commercial) {
  const errors = [];
  const find = (code, block, condition = () => true) => slides.findIndex((slide, index) =>
    slide.archetype === code && plan[index].block === block && condition(slide));
  const opening = [["E01", "capa"], ["E01", "promessa"], ["E08", "mosaico"], ["E04", "trajetoria"]];
  if (opening.some(([code, kind], index) => slides[index]?.archetype !== code ||
    slides[index].art?.institutional !== kind || plan[index].block !== "Empresa") ||
    find("E02", "Empresa") < 0) {
    errors.push("Abra com nome da empresa, promessa, mosaico fotográfico e trajetória, nessa ordem, e apresente os sócios no bloco Empresa.");
  }
  const scenario = ["C01", "C02", "C06", "C04", "C05"].map((code) => find(code, "Cenário"));
  if (scenario.some((index, i) => index < 0 || (i > 0 && index <= scenario[i - 1]))) {
    errors.push("Cenário requer mercado, inferno, céu, risco de fazer sozinho e risco da alternativa despreparada, nessa ordem.");
  } else if (["inferno", "ceu", "riscos"].some((kind, index) =>
    slides[scenario[index + 1]].art?.scenario !== kind || !slides[scenario[index + 1]].assets.fundo)) {
    errors.push("Inferno, céu e risco de fazer sozinho exigem seus gabaritos de composição e fundos próprios da marca.");
  }
  if (!["M02", "M05"].some((code) => find(code, "Método", (slide) =>
    ["method-wheel", "method-flow"].includes(slide.layoutVariant)) >= 0) ||
    find("P01", "Produto") < 0 || find("P02", "Produto") < 0) {
    errors.push("Mostre o mecanismo no Método e apresente a oferta e suas demonstrações no Produto.");
  }
  const sequence = [["P09", "Produto"], ["A01", "Ancoragem"], ["A02", "Ancoragem"], ["A03", "Ancoragem"],
    ["F01", "Fechamento"], ["F02", "Fechamento"], ["F03", "Fechamento"]];
  const beats = sequence.map(([code, block]) => find(code, block));
  if (beats.some((index, i) => index < 0 || (i > 0 && index <= beats[i - 1]))) {
    errors.push("A sequência requer Dúvidas?, Quanto vale?, Valor × Preço, âncora monetária, preço regular, razão para a queda e preço para fechar.");
  } else {
    const [questions, worth, compare, anchor, regular, reason, closing] = beats;
    const reasonSlides = slides.slice(reason, closing);
    if (!/^dúvidas\?$/iu.test(normalize(slides[questions].copy.titulo)) ||
      !/^quanto vale\?$/iu.test(normalize(slides[worth].copy.titulo)) ||
      !/^valor\s*[×x]\s*preço$/iu.test(normalize(slides[compare].copy.titulo)) ||
      worth !== questions + 1 || compare !== worth + 1 || anchor !== compare + 1) {
      errors.push("Use telas distintas para Dúvidas?, Quanto vale? e Valor × Preço.");
    }
    if (!positive(commercial?.total) || !positive(commercial?.naReuniao) ||
      slides[anchor].copy.valor !== money(commercial.total) ||
      [compare, regular, closing].some((index) => slides[index].art?.reference !== "full-stack") ||
      slides[regular].layoutVariant !== "offer" || slides[closing].layoutVariant !== "rate-compare" ||
      !slides[regular].copy.titulos?.length || reason !== regular + 1 ||
      /\btabela\b/iu.test(Object.values(slides[regular].copy).flat().join(" ")) ||
      reasonSlides.length !== 3 || reasonSlides.some((slide, index) =>
        slide.archetype !== "F02" || slide.art?.reference !== "full-stack" || slide.art?.step !== index + 1 || !slide.copy.texto)) {
      errors.push("Use ancoragem monetária, a disposição de preço e escopo, três telas de razão e o comparativo de fechamento.");
    }
  }
  return errors;
}

function checkReservation({ modo, tabela, reserva }, slides) {
  const errors = [];
  const warnings = [];
  if (modo !== "documentado" || !positive(tabela) || !positive(reserva) || reserva >= tabela) {
    return { errors: ["Informe o preço documentado e a reserva abatida do total."], warnings };
  }
  const sequence = ["A01", "A02", "A03", "A04", "F01", "F02", "F02", "F02", "F03"];
  const start = slides.findIndex((slide) => slide.arquetipo === "A01");
  const pages = slides.slice(start, start + sequence.length);
  if (start < 0 || !sequence.every((code, i) => pages[i]?.arquetipo === code &&
    pages[i].bloco === (i < 4 ? "Ancoragem" : "Fechamento") &&
    (i < 2 || pages[i].arte?.referencia === "full-stack")) ||
    !pages.slice(5, 8).every((slide, i) => slide.arte?.etapa === i + 1)) {
    return { errors: ["Siga a sequência de valor, tabela e três etapas de reserva antes do comparativo."], warnings };
  }
  const copy = (i) => pages[i].copy ?? {};
  const terms = (i) => normalize(Object.values(copy(i)).flat().join(" "));
  const balance = tabela - reserva;
  if (pages[2].layout !== "pricing-table" || !copy(2).titulos?.length || !copy(2).detalhes?.length ||
    copy(2).valor || copy(3).valor ||
    normalize(copy(4).valor) !== money(tabela) || normalize(copy(6).valor) !== money(reserva) ||
    normalize(copy(7).valor) !== money(balance) || pages[8].layout !== "rate-compare" ||
    normalize(copy(8).detalhes?.[0]) !== money(tabela) || normalize(copy(8).detalhes?.[1]) !== money(reserva) ||
    ![4, 8].every((i) => terms(i).includes(money(balance)) && terms(i).includes(money(reserva)))) {
    errors.push("Confira o quadro de valor, o total da consulta, a reserva e o saldo nas telas comerciais.");
  }
  return { errors, warnings, summary: { modo, tabela, reserva, saldo: balance } };
}

function checkFixedPrice({ modo, tabela, itens, ancoraDireta, naReuniao, reserva, hipotesePercentual, pagamentoTabela }, slides) {
  const errors = [];
  const warnings = [];
  if (modo !== "documentado" || !positive(tabela) || [itens, ancoraDireta, naReuniao, reserva, hipotesePercentual, pagamentoTabela].some((value) => value != null)) {
    return { errors: ["Informe apenas o preço de tabela documentado para a oferta sem condição especial."], warnings };
  }
  const sequence = ["A01", "A02", "A03", "A04", "F01", "F02", "F03"];
  const start = slides.findIndex((slide) => slide.arquetipo === "A01");
  const pages = slides.slice(start, start + sequence.length);
  if (start < 0 || !sequence.every((code, index) => pages[index]?.arquetipo === code &&
    pages[index].bloco === (index < 4 ? "Ancoragem" : "Fechamento"))) {
    return { errors: ["Siga a sequência de valor, preço de tabela, condições de contratação e próximo passo."], warnings };
  }
  const copy = (index) => pages[index].copy ?? {};
  const texts = (index) => normalize([...Object.values(copy(index)).flat(), pages[index].fala, pages[index].pacto].join(" "));
  const isNumericOffer = (index) => /R\$|\b\d+(?:,\d+)?\s*%/u.test(texts(index));
  if ([0, 1, 2, 3, 5].some(isNumericOffer) || normalize(copy(4).valor) !== money(tabela) ||
    normalize(copy(6).valor) !== money(tabela) || pages[2].layout === "pricing-table" ||
    [4, 6].some((index) => (texts(index).match(/R\$\s*\d+(?:\.\d{3})*(?:,\d{2})?|\b\d+(?:,\d+)?\s*%/gu) ?? [])
      .some((term) => normalize(term) !== money(tabela)))) {
    errors.push("Mantenha a ancoragem qualitativa e mostre apenas o preço documentado no F01 e no F03.");
  }
  return { errors, warnings, summary: { modo, tabela, semCondicaoEspecial: true } };
}

export function checkCommercialFramework(input, slides) {
  if (input?.semCondicaoEspecial === true) return checkFixedPrice(input, slides);
  if (input?.reserva != null) return checkReservation(input, slides);
  const { modo, itens, ancoraDireta, tabela, naReuniao, hipotesePercentual, pagamentoTabela } = input ?? {};
  const errors = [];
  const warnings = [];
  const direta = ancoraDireta != null;
  const anchorOk = direta
    ? modo === "documentado" && positive(ancoraDireta) && itens == null
    : Array.isArray(itens) && itens.length >= 2 && itens.length <= 6 &&
      itens.every((item) => typeof item?.nome === "string" && item.nome.trim() && positive(item.centavos)) &&
      new Set(itens.map(({ nome }) => normalize(nome).toLocaleLowerCase("pt-BR"))).size === itens.length;
  const hasHypothesis = hipotesePercentual != null;
  const validHypothesis = Number.isInteger(hipotesePercentual) && hipotesePercentual > 0 && hipotesePercentual < 100;
  if (!["documentado", "simulado"].includes(modo) || !anchorOk ||
    !positive(tabela) || !positive(naReuniao) || naReuniao >= tabela ||
    ((!direta || hasHypothesis) && !validHypothesis)) {
    return { errors: ["Informe uma âncora monetária, preço regular e condição de fechamento coerentes com o modo comercial."], warnings };
  }

  const total = direta ? ancoraDireta : itens.reduce((sum, { centavos }) => sum + centavos, 0);
  if (!positive(total) || total <= tabela || !Number.isSafeInteger(total * 100)) {
    return { errors: ["A âncora em centavos deve superar o preço regular."], warnings };
  }
  const hipotese = hasHypothesis ? total * (100 - hipotesePercentual) / 100 : null;
  if (hasHypothesis && !positive(hipotese)) errors.push("A hipótese percentual deve resultar em um valor exato em centavos.");
  if (!direta && (total / tabela < 3.5 || total / tabela > 6)) warnings.push("O total ancorado está fora da faixa de 3,5× a 6× da tabela observada nas referências.");
  if (pagamentoTabela != null) {
    const { entrada, parcelas, valorParcela } = pagamentoTabela;
    if (!(entrada === 0 || positive(entrada)) || !positive(parcelas) || !positive(valorParcela) || entrada + parcelas * valorParcela !== tabela) {
      errors.push("A entrada e as parcelas da tabela precisam somar exatamente o preço regular.");
    }
  }

  const codes = slides.map((slide) => slide?.arquetipo);
  const order = ["A01", "A02", "A03", "A04", "F01", "F02", "F03"].map((code) => codes.indexOf(code));
  const [a01, a02, a03, a04, f01, f02, f03] = order;
  const caf = slides.slice(f02, f03);
  if (order.some((index, i) => index < 0 || (i > 0 && index <= order[i - 1])) || f02 !== f01 + 1 ||
    caf.length < 2 || caf.length > 3 || caf.some((slide) => slide?.arquetipo !== "F02") ||
    [a01, a02, a03, a04].some((index) => slides[index]?.bloco !== "Ancoragem") ||
    [f01, f02, f03].some((index) => slides[index]?.bloco !== "Fechamento")) {
    errors.push("Siga A01 → A02 → A03 → A04 → F01 → F02 em duas ou três etapas → F03.");
    return { errors, warnings };
  }
  const copy = (index) => slides[index].copy ?? {};
  const text = (index) => normalize(Object.values(copy(index)).flat().join(" "));
  const delivered = new Set(slides.slice(0, a01).filter((slide) => slide?.bloco === "Produto" && ["P02", "P04"].includes(slide.arquetipo))
    .map((slide) => normalize(slide.copy?.titulo).toLocaleLowerCase("pt-BR")));
  if (!direta && itens.some(({ nome }) => !delivered.has(normalize(nome).toLocaleLowerCase("pt-BR")))) {
    errors.push("Cada item ancorado precisa corresponder ao título de um entregável ou bônus apresentado no Produto.");
  }
  const anchor = copy(a03);
  const validAnchorLayout = direta
    ? slides[a03].layout === "pricing-table" && !anchor.titulos?.length && !anchor.detalhes?.length && Boolean(anchor.texto)
    : slides[a03].layout === "pricing-table" && anchor.titulos?.length === itens.length && anchor.detalhes?.length === itens.length &&
      itens.every(({ nome, centavos }, i) => anchor.titulos[i] === nome && normalize(anchor.detalhes[i]) === money(centavos));
  if (!validAnchorLayout || normalize(anchor.valor ?? "") !== money(total)) {
    errors.push("Confira itens, valores e total da tabela de ancoragem no A03.");
  }
  if (hasHypothesis && (!new RegExp(`\\b${hipotesePercentual}%`, "u").test(text(a04)) || !text(a04).includes(money(hipotese)))) {
    errors.push("Confira o percentual e o valor hipotético no A04.");
  }
  if (normalize(copy(f01).valor ?? "") !== money(tabela) || slides[f03].layout !== "rate-compare" ||
    normalize(copy(f03).detalhes?.[0] ?? "") !== money(tabela) || normalize(copy(f03).detalhes?.[1] ?? "") !== money(naReuniao)) {
    errors.push("Confira tabela no F01 e a comparação dos dois preços no F03.");
  }
  if (pagamentoTabela && ![`${pagamentoTabela.parcelas} ×`, money(pagamentoTabela.valorParcela),
    ...(pagamentoTabela.entrada ? [money(pagamentoTabela.entrada)] : [])].every((term) => text(f01).includes(term))) {
    errors.push("Mostre a entrada, o número e o valor das parcelas da tabela no F01.");
  }
  const difference = money(tabela - naReuniao);
  if (!text(f03 - 1).includes(difference) || !text(f03).includes(difference)) {
    errors.push("Confira se a redução anunciada no último F02 e no F03 é igual à diferença para a tabela.");
  }
  const commercialPages = [a03, a04, f01, ...caf.map((_, index) => f02 + index), f03];
  if (commercialPages.some((index) => slides[index].arte?.referencia === "full-stack")) {
    if (commercialPages.some((index) => slides[index].arte?.referencia !== "full-stack") || caf.length !== 3 ||
      caf.some((slide, index) => slide.arte?.etapa !== index + 1)) {
      errors.push("Use o gabarito Full Stack em todas as telas de preço e nas três etapas de C.A.F. em ordem.");
    }
    if (pagamentoTabela && ![f01, f03].every((index) =>
      normalize(copy(index).parcela) === `${pagamentoTabela.parcelas} × ${money(pagamentoTabela.valorParcela)}` &&
      (pagamentoTabela.entrada ? normalize(copy(index).entrada).includes(money(pagamentoTabela.entrada)) : !copy(index).entrada))) {
      errors.push("O parcelamento regular do gabarito deve aparecer com os mesmos valores no F01 e no F03.");
    }
  }
  if (modo === "simulado" && commercialPages
    .some((index) => !/simulação comercial/iu.test(text(index)))) errors.push("Identifique os valores e a justificativa simulados nos slides comerciais.");
  return { errors, warnings, summary: { modo, total, tabela, naReuniao, hipotese } };
}
