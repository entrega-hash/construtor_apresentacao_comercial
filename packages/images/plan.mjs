import { readFileSync } from "node:fs";

const routingFile = new URL("../../knowledge/image-prompts/routing.json", import.meta.url);
const { routes } = JSON.parse(readFileSync(routingFile, "utf8"));
const routeByAsset = new Map(routes.map((route) => [route.asset, route]));

const prompts = {
  block_background: (concept, composition) => `Fundo 16:9 para ${concept}. Reserve ${composition} para a copy; concentre os detalhes fora dessa área.`,
  hero: (concept, composition) => `Visual principal de ${concept}. Enquadre o elemento de destaque com espaço negativo em ${composition}.`,
  icon_set: (concept) => `Conjunto de ícones vetoriais para ${concept}. Preserve traço, espessura, preenchimento e cantos consistentes.`,
  illustration: (concept, composition) => `Ilustração de ${concept}. Preserve ${composition} para rótulos fora da imagem.`,
  full_image: (concept, composition, copy) => `Slide 16:9 sobre ${concept}. Em ${composition}, escreva literalmente: ${JSON.stringify(copy)}. Use apenas essa copy.`,
};

function eligibleCopy(copy) {
  return typeof copy === "string" && copy.trim().length > 0 &&
    copy.trim().split(/\s+/).length <= 8 &&
    !/(?:R\$|US\$|€|£|\bBRL\b|\b(?:preço|honorários|investimento|valor)\b.*\d)/iu.test(copy);
}

export function buildImageBrief({
  asset,
  concept,
  composition = "a área de texto do template",
  style,
  palette = [],
  copy,
  sourceImage,
  availableProviders,
}){
  if (!routeByAsset.has(asset)) throw new RangeError(`Tipo de asset não reconhecido: ${asset}`);
  const configured = (kind) => {
    const route = routeByAsset.get(kind);
    const allowed = (provider) => availableProviders === undefined || availableProviders.includes(provider);
    const primary = route.primary.filter(allowed);
    const fallback = (route.fallback ?? []).filter(allowed);
    if (!primary.length && fallback.length) {
      return { ...route, primary: fallback.slice(0, 1), fallback: fallback.slice(1) };
    }
    return { ...route, primary, fallback };
  };
  const noProvider = (route) => route.primary.length + route.fallback.length === 0;

  if (asset === "background_removal") {
    if (!sourceImage) throw new TypeError("Remoção de fundo exige imagem de origem.");
    const route = configured(asset);
    return {
      ...route,
      requestedAsset: asset,
      operation: noProvider(route) ? "keep_original" : "background_removal",
      sourceImage,
    };
  }

  const ineligibleCopy = asset === "full_image" && !eligibleCopy(copy);
  const fullImageUnavailable = asset === "full_image" && noProvider(configured(asset));
  const effective = ineligibleCopy || fullImageUnavailable ? "block_background" : asset;
  const route = configured(effective);
  const aspect = ["block_background", "full_image"].includes(effective) ? "16:9" : "1:1";
  if (noProvider(route)) {
    return {
      ...route, requestedAsset: asset, mode: "hybrid", aspect, operation: "use_local_assets",
      fallbackReason: "Nenhum provedor disponível para esta rota.",
    };
  }
  if (!concept?.trim() || !style?.trim()) throw new TypeError("Informe o conceito e a direção de estilo aprovados.");
  if (!palette.every((color) => /^#[0-9a-f]{6}$/i.test(color))) throw new TypeError("Paleta inválida: use cores HEX de seis dígitos.");
  const typography = effective === "full_image";
  const prompt = [
    prompts[effective](concept, composition, copy),
    `Direção de arte: ${style.trim()}.`,
    palette.length ? `Paleta: ${palette.join(", ")}.` : "",
  ].filter(Boolean).join(" ");
  return {
    ...route,
    requestedAsset: asset,
    mode: typography ? "full_image" : "hybrid",
    aspect,
    prompt,
    negative: typography
      ? "Texto adicional, mudança de acentos ou palavras, caracteres espúrios e marcas d’água."
      : "Palavras, logotipos inventados, cifras, marcas d’água, artefatos e ruído na área de texto.",
    ...(typography ? { expectedCopy: copy, requireTextCheck: true, onTextMismatch: "hybrid" } : {}),
    ...(ineligibleCopy ? { fallbackReason: "Copy inelegível para geração de slide inteiro." } : {}),
  };
}
