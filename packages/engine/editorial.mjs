import { existsSync } from "node:fs";
import { localFile } from "./sources.mjs";
import { checkCommercialFramework, checkFrameworkCompleteness } from "./commercial-framework.mjs";

const blocks = ["Empresa", "Cenário", "Método", "Produto", "Ancoragem", "Fechamento"];
const layouts = new Set(["hero", "statement", "split", "cards", "timeline", "mockup", "offer", "people", "pricing-table", "rate-compare", "method-wheel", "method-flow"]);
const mockups = new Set(["documento", "quadro", "tela"]);
const artVariants = new Set(["retrato", "comparativo", "colunas", "lista", "pilares", "etapa", "condicoes"]);
const artMotifs = new Set(["arcos", "grade", "eixo"]);
const institutionalCodes = { capa: "E01", promessa: "E01", mosaico: "E08", trajetoria: "E04" };
const artObjects = new Set(["parecer", "peticao", "precedentes", "memorial", "painel", "preparo", "consulta", "orientacao"]);
const textLimits = { titulo: 98, chamada: 75, texto: 290, nota: 200, valor: 42, mockupTitulo: 52, parcela: 42, entrada: 66, centro: 40 };
const listLimits = { titulos: 61, detalhes: 175, mockupCampos: 57 };
const normalize = (s) => s.normalize("NFC").replace(/\s+/gu, " ").trim();
const short = (s, max) => typeof s === "string" && Boolean(s.trim()) && Array.from(s).length <= max;
const financialTerms = (s) => (s.match(/R\$\s*\d+(?:\.\d{3})*(?:,\d{2})?|\b\d+(?:,\d+)?\s*%/gu) ?? [])
  .map((term) => term.replace(/\s/gu, ""));

function validSurface(surface) {
  if (!Array.isArray(surface) || surface.length !== 4 || !surface.every((point) =>
    Array.isArray(point) && point.length === 2 && point.every((n) => typeof n === "number" && n >= 0 && n <= 1))) return false;
  return surface.every(([x, y], index) => {
    const [bx, by] = surface[(index + 1) % 4], [cx, cy] = surface[(index + 2) % 4];
    return (bx - x) * (cy - by) - (by - y) * (cx - bx) > 0.002;
  });
}

export function planEditorial(data, documents, base) {
  const { titulo, slides, pendencias = [] } = data.roteiroEditorial ?? {};
  const marca = data.briefing?.marca;
  const missing = [];
  if (!short(titulo, 160) || !Array.isArray(slides) || slides.length < blocks.length || !marca?.theme || !marca?.logo) {
    return { missing: ["Informe título, os seis blocos de slides e a identidade visual no roteiro editorial."], warnings: [] };
  }
  if (!Array.isArray(pendencias) || pendencias.some((item) => !short(item, 300))) missing.push("Revise as observações do roteiro editorial.");

  const sources = new Map(documents.map(({ id, text }) => [id, normalize(text)]));
  const plan = [];
  const deck = { title: titulo, fonts: [], slides: [] };
  if (marca.direcaoArte) deck.designStylesheet = localFile(base, marca.direcaoArte);
  const asset = (value) => ({ ...value, src: localFile(base, value.src) });
  const logo = asset(marca.logo);
  const lightLogo = marca.logoFundoClaro ? asset(marca.logoFundoClaro) : logo;
  const brandBoard = marca.brandBoard ? localFile(base, marca.brandBoard) : undefined;
  deck.fonts = (marca.fontes ?? []).map(asset);
  let seenBlock = -1;
  slides.forEach((entry, index) => {
    const { bloco, arquetipo, layout, tom, copy, visual, imagens, mockup, fontes, fala, pacto, arte } = entry ?? {};
    const slide = index + 1;
    const fail = (reason) => missing.push(`Slide ${slide}: ${reason}.`);
    const blockIndex = blocks.indexOf(bloco);
    if (blockIndex < 0 || blockIndex < seenBlock || blockIndex > seenBlock + 1) fail("siga a ordem dos seis blocos");
    seenBlock = Math.max(seenBlock, blockIndex);
    if (!/^[ACEFMP]\d{2}$/u.test(arquetipo ?? "") || !existsSync(new URL(`../../knowledge/archetypes/${arquetipo}/spec.json`, import.meta.url))) fail("informe um arquétipo válido");
    if (!layouts.has(layout) || (tom != null && !["dark", "light"].includes(tom))) fail("revise a composição visual");
    if (!short(copy?.titulo, textLimits.titulo) || !short(fala, 320)) fail("informe título e fala de apoio");
    if (pacto != null && !short(pacto, 175)) fail("concentre a pergunta de confirmação");
    for (const [field, value] of Object.entries(copy ?? {})) {
      const limit = field === "mockupCampos" && (arte?.cena3d || arte?.demonstracao) ? 115 : listLimits[field];
      const valid = Object.hasOwn(textLimits, field) ? short(value, textLimits[field])
        : Object.hasOwn(listLimits, field) && Array.isArray(value) && value.length > 0 && value.length <= 6 && value.every((item) => short(item, limit));
      if (!valid) fail(`revise o texto de ${field}`);
    }
    if (copy?.detalhes?.length && copy.detalhes.length !== copy.titulos?.length) fail("alinhe títulos e detalhes");
    if (layout === "mockup" && (!mockups.has(mockup) || !copy?.mockupTitulo || !copy?.mockupCampos?.length)) fail("preencha a estrutura do mockup");
    if (layout !== "mockup" && (mockup || copy?.mockupTitulo || copy?.mockupCampos)) fail("use a composição de mockup para apresentar seus campos");
    if (arquetipo === "P02" && !mockup && !visual) fail("inclua um mockup ou material visual para este entregável");
    if (layout === "people" && imagens?.length !== copy?.titulos?.length) fail("associe cada retrato a um título");
    if (layout === "method-wheel" && (!short(copy?.centro, 40) || !Array.isArray(copy?.titulos) || copy.titulos.length < 3 || copy.titulos.length > 6 ||
      (arte?.etapa != null && (!copy.titulos[arte.etapa - 1] || !copy.texto || copy.detalhes != null)))) fail("preencha o centro, as frentes e o foco da mandala do método");
    if (layout === "method-flow" && (!Array.isArray(copy?.titulos) || copy.titulos.length < 2 || copy.titulos.length > 4 ||
      copy.detalhes?.length !== copy.titulos.length)) fail("preencha de duas a quatro etapas no esquema do método");
    if (arte != null) {
      if (typeof arte !== "object" || Array.isArray(arte) ||
        (arte.variante != null && !artVariants.has(arte.variante)) ||
        (arte.motivo != null && !artMotifs.has(arte.motivo)) ||
        (arte.objeto != null && (!artObjects.has(arte.objeto) || layout !== "mockup"))) fail("revise a direção de arte do slide");
      if (arte.etapa != null && (!Number.isInteger(arte.etapa) || arte.etapa < 1 || arte.etapa > 5)) fail("use uma etapa entre 1 e 5");
      if (arte.enfase != null && (!short(arte.enfase, 55) || !copy?.titulo?.includes(arte.enfase))) fail("alinhe a ênfase ao título");
      if (arte.abertura != null) {
        const photoCount = { mosaico: 7, trajetoria: 3 }[arte.abertura];
        const photos = arte.fotos;
        if (!Object.hasOwn(institutionalCodes, arte.abertura) || institutionalCodes[arte.abertura] !== arquetipo ||
          bloco !== "Empresa" || tom !== "dark" ||
          (arte.abertura === "capa" && (copy?.titulo !== marca.theme.brandName || Object.keys(copy ?? {}).length !== 1)) ||
          (arte.abertura === "promessa" && (!arte.fundo || copy?.titulos?.length !== 3)) ||
          (arte.abertura === "trajetoria" && !copy?.titulos?.length)) {
          fail("siga a composição institucional prevista para esta tela");
        }
        if (photoCount && (!Array.isArray(photos) || photos.length !== photoCount || fotosInvalidas(photos))) {
          fail("preencha as posições do mosaico ou trajetória com fotos ou espaços identificados");
        }
      }
      if (arte.cenario != null) {
        const expected = { C02: "inferno", C06: "ceu", C04: "riscos" }[arquetipo];
        if (arte.cenario !== expected || bloco !== "Cenário" || tom !== "dark" || !arte.fundo ||
          (arte.cenario === "riscos" ? copy?.titulos?.length !== 6 || !copy.nota || !arte.icones
            : !copy?.titulos?.length || (arte.cenario === "ceu" && !copy.texto))) {
          fail("use o gabarito de cenário, fundo da marca e conteúdo completo");
        }
      }
      if (arte.referencia != null && (arte.referencia !== "full-stack" || !["A02", "A03", "A04", "F01", "F02", "F03"].includes(arquetipo) ||
        (arquetipo === "F02" && ![1, 2, 3].includes(arte.etapa)))) fail("use o layout Full Stack na ancoragem, tabela, etapas de C.A.F. ou condição especial");
      if (arte.icones != null && (!(["method-wheel", "method-flow"].includes(layout) || arte.cenario === "riscos") || !Array.isArray(arte.icones) ||
        arte.icones.length !== copy?.titulos?.length || arte.icones.some((icon) => !Number.isInteger(icon) || icon < 0 || icon > 8))) {
        fail("associe um ícone de zero a oito a cada etapa do método");
      }
      if (arte.demonstracao != null && (arte.demonstracao !== true || layout !== "mockup" ||
        !artObjects.has(arte.objeto) || !visual || copy?.mockupCampos?.length !== 4 || arte.cena3d != null)) {
        fail("associe uma imagem e quatro campos à demonstração do entregável");
      }
      if (arte.cena3d != null && (layout !== "mockup" || !validSurface(arte.cena3d.superficie))) fail("alinhe o mockup 3D aos quatro cantos da superfície");
      for (const image of [arte.fundo, arte.recorte, arte.cena3d?.imagem]) {
        if (image != null && (!short(image.src, 500) || !short(image.alt, 240))) fail("informe caminho e descrição do ativo visual");
      }
      if (arte.cena3d != null && !arte.cena3d.imagem) fail("informe a imagem do objeto 3D");
    }

    const validRefs = Array.isArray(fontes) && fontes.length && fontes.every((ref) =>
      short(ref?.trecho, 1200) && sources.get(ref.documento)?.includes(normalize(ref.trecho)));
    if (!validRefs) fail("informe trechos literais dos insumos");
    else {
      const evidence = new Set(fontes.flatMap(({ trecho }) => financialTerms(trecho)));
      const amounts = financialTerms([...(Object.values(copy ?? {}).flat()), fala, pacto].join(" "));
      if (amounts.some((amount) => !evidence.has(amount))) fail("confirme a origem literal de cada valor ou percentual exibido");
    }

    plan.push({ slide, block: bloco, archetype: arquetipo, objective: copy?.titulo, fala, pact: pacto, factRefs: fontes });
    const institutionalPhotos = Array.isArray(arte?.fotos) && Object.hasOwn(institutionalCodes, arte.abertura) &&
      !fotosInvalidas(arte.fotos) ? arte.fotos : [];
    const photos = [];
    const photoSlots = institutionalPhotos.map(({ rotulo, imagem }) => {
      if (!imagem) return { label: rotulo };
      const index = photos.length;
      photos.push(asset(imagem));
      return { label: rotulo, index };
    });
    deck.slides.push({ presentation: "editorial", archetype: arquetipo, context: bloco, layoutVariant: layout,
      tone: tom, copy, theme: marca.theme, mockup,
      art: arte && { variant: arte.variante, motif: arte.motivo, object: arte.objeto, step: arte.etapa, surface: arte.cena3d?.superficie, reference: arte.referencia, reservation: arte.referencia === "full-stack" && data.roteiroEditorial.quadroComercial?.reserva != null, demonstration: arte.demonstracao, icons: arte.icones, scenario: arte.cenario, emphasis: arte.enfase, institutional: arte.abertura, photoSlots },
      assets: { logo: tom === "light" && arte?.referencia !== "full-stack" ? lightLogo : logo, destaque: visual && asset(visual), imagens: institutionalPhotos.length ? photos : imagens?.map(asset),
        fundo: arte?.fundo && asset(arte.fundo), recorte: arte?.recorte && asset(arte.recorte),
        objeto3d: arte?.cena3d?.imagem && asset(arte.cena3d.imagem) } });
  });
  if (seenBlock !== blocks.length - 1) missing.push("O roteiro editorial precisa incluir o fechamento.");
  const commercial = data.roteiroEditorial.quadroComercial == null ? null : checkCommercialFramework(data.roteiroEditorial.quadroComercial, slides);
  if (commercial) missing.push(...commercial.errors);
  if (data.roteiroEditorial.frameworkRigoroso === true && !missing.length) {
    missing.push(...checkFrameworkCompleteness(deck.slides, plan, commercial?.summary));
    if (!deck.designStylesheet) missing.push("Informe a direção de arte autoral da marca.");
  }
  const warnings = Array.isArray(pendencias) ? pendencias : [];
  return { missing, warnings: [...warnings, ...(commercial?.warnings ?? [])], commercialFramework: commercial?.summary, plan, brandBoard, deck };
}

function fotosInvalidas(photos) {
  return photos.some((photo) => !short(photo?.rotulo, 66) || (photo.imagem != null &&
    (!short(photo.imagem.src, 500) || !short(photo.imagem.alt, 240))));
}
