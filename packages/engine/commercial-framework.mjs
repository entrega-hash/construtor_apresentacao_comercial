const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const normalize = (text) => typeof text === "string" ? text.normalize("NFC").replace(/\s+/gu, " ").trim() : "";
const money = (cents) => normalize(currency.format(cents / 100));
const positive = (value) => Number.isSafeInteger(value) && value > 0;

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

export function checkCommercialFramework(input, slides) {
  if (input?.reserva != null) return checkReservation(input, slides);
  const { modo, itens, tabela, naReuniao, hipotesePercentual, pagamentoTabela } = input ?? {};
  const errors = [];
  const warnings = [];
  if (!["documentado", "simulado"].includes(modo) || !Array.isArray(itens) || itens.length < 2 || itens.length > 6 ||
    itens.some((item) => typeof item?.nome !== "string" || !item.nome.trim() || !positive(item.centavos)) ||
    new Set(itens.map(({ nome }) => normalize(nome).toLocaleLowerCase("pt-BR"))).size !== itens.length ||
    !positive(tabela) || !positive(naReuniao) || naReuniao >= tabela || !Number.isInteger(hipotesePercentual) ||
    hipotesePercentual <= 0 || hipotesePercentual >= 100) {
    return { errors: ["Informe ancoragem por entregável, tabela, hipótese e condição de fechamento coerentes."], warnings };
  }

  const total = itens.reduce((sum, { centavos }) => sum + centavos, 0);
  if (!positive(total) || total <= tabela || !Number.isSafeInteger(total * 100)) {
    return { errors: ["Some os itens de ancoragem em centavos e mantenha o total acima da tabela."], warnings };
  }
  const hipotese = total * (100 - hipotesePercentual) / 100;
  if (!positive(hipotese)) errors.push("A hipótese percentual deve resultar em um valor exato em centavos.");
  if (total / tabela < 3.5 || total / tabela > 6) warnings.push("O total ancorado está fora da faixa de 3,5× a 6× da tabela observada nas referências.");
  if (pagamentoTabela != null) {
    const { entrada, parcelas, valorParcela } = pagamentoTabela;
    if (!positive(entrada) || !positive(parcelas) || !positive(valorParcela) || entrada + parcelas * valorParcela !== tabela) {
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
  if (itens.some(({ nome }) => !delivered.has(normalize(nome).toLocaleLowerCase("pt-BR")))) {
    errors.push("Cada item ancorado precisa corresponder ao título de um entregável ou bônus apresentado no Produto.");
  }
  if (slides[a03].layout !== "pricing-table" || normalize(copy(a03).valor ?? "") !== money(total) ||
    copy(a03).titulos?.length !== itens.length || copy(a03).detalhes?.length !== itens.length ||
    itens.some(({ nome, centavos }, i) => copy(a03).titulos[i] !== nome || normalize(copy(a03).detalhes[i]) !== money(centavos))) {
    errors.push("Confira itens, valores e total da tabela de ancoragem no A03.");
  }
  if (!new RegExp(`\\b${hipotesePercentual}%`, "u").test(text(a04)) || !text(a04).includes(money(hipotese))) {
    errors.push("Confira o percentual e o valor hipotético no A04.");
  }
  if (normalize(copy(f01).valor ?? "") !== money(tabela) || slides[f03].layout !== "rate-compare" ||
    normalize(copy(f03).detalhes?.[0] ?? "") !== money(tabela) || normalize(copy(f03).detalhes?.[1] ?? "") !== money(naReuniao)) {
    errors.push("Confira tabela no F01 e a comparação dos dois preços no F03.");
  }
  if (pagamentoTabela && ![money(pagamentoTabela.entrada), `${pagamentoTabela.parcelas} ×`, money(pagamentoTabela.valorParcela)].every((term) => text(f01).includes(term))) {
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
      normalize(copy(index).entrada).includes(money(pagamentoTabela.entrada)))) {
      errors.push("O parcelamento regular do gabarito deve aparecer com os mesmos valores no F01 e no F03.");
    }
  }
  if (modo === "simulado" && commercialPages
    .some((index) => !/simulação comercial/iu.test(text(index)))) errors.push("Identifique os valores e a justificativa simulados nos slides comerciais.");
  return { errors, warnings, summary: { modo, total, tabela, naReuniao, hipotese } };
}
