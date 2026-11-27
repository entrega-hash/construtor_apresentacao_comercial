import { catalog, type CatalogCode, type CatalogVariant } from "../catalog.js";
import { SlideFrame } from "../SlideFrame.js";
import type { SlideAsset, SlideProps } from "../types.js";

export type CatalogCopy = Readonly<Record<string, string | readonly string[] | undefined>>;
type CatalogAssets = { logo?: SlideAsset; destaque?: SlideAsset; imagens?: readonly SlideAsset[] };
export type CatalogSlide = {
  [Code in CatalogCode]: { archetype: Code } & SlideProps<CatalogCopy, CatalogVariant<Code>, CatalogAssets>;
}[CatalogCode];

const labels: Record<string, string> = {
  "base-de-comparacao": "Base de comparação",
  "estado-ideal": "Estado ideal",
  "pilar-ativo": "Pilar em foco",
  "ponto-de-equilibrio": "Ponto de equilíbrio",
  "preco-regular": "Preço regular",
  "valor-de-mercado": "Valor de mercado",
  acao: "O que foi feito",
  dores: "Cenário atual",
  hoje: "Hoje",
  depois: "Depois",
  parcelamento: "Forma de pagamento",
  perda: "Custo de oportunidade",
  premissas: "Premissas",
  resultado: "Resultado",
  total: "Total recebido",
};

function titleFor(key: string) {
  const fallback = key.replaceAll("-", " ");
  return labels[key] ?? fallback.charAt(0).toUpperCase() + fallback.slice(1);
}

function values(copy: CatalogCopy, key: string): readonly string[] {
  const value = copy[key];
  return typeof value === "string" ? [value] : value ?? [];
}

function CopyGroups({ copy, omit = [] }: { copy: CatalogCopy; omit?: readonly string[] }) {
  const groups = Object.keys(copy).filter((key) => !omit.includes(key) && values(copy, key).length > 0);
  return <div className="catalog-groups">{groups.map((key) => (
    <section key={key}>
      <h2 className="slide-label">{titleFor(key)}</h2>
      <ul>{values(copy, key).map((text, index) => <li key={index}>{text}</li>)}</ul>
    </section>
  ))}</div>;
}

function PairedTable({ copy, code }: { copy: CatalogCopy; code: CatalogCode }) {
  if (code === "P06") {
    const plans = values(copy, "planos");
    const criteria = values(copy, "criterios");
    const cells = values(copy, "celulas");
    if (cells.length !== plans.length * criteria.length) {
      throw new RangeError("P06: informe uma célula por plano para cada critério.");
    }
    return (
      <table className="catalog-table">
        <thead><tr><th scope="col">Critério</th>{plans.map((plan, index) => <th key={index} scope="col">{plan}</th>)}</tr></thead>
        <tbody>{criteria.map((criterion, row) => (
          <tr key={row}><th scope="row">{criterion}</th>{plans.map((_, column) => (
            <td key={column}>{cells[row * plans.length + column]}</td>
          ))}</tr>
        ))}</tbody>
      </table>
    );
  }

  const [itemKey, valueKey] = code === "A03"
    ? ["itens", "valores"]
    : code === "A06" ? ["custos", "valores"] : ["modulos", "subtotais"];
  const items = values(copy, itemKey);
  const amounts = values(copy, valueKey);
  if (items.length !== amounts.length) {
    throw new RangeError(`${code}: cada item precisa ter seu valor correspondente.`);
  }
  return <>
    <table className="catalog-table">
      <thead><tr><th scope="col">{titleFor(itemKey)}</th><th scope="col">{titleFor(valueKey)}</th></tr></thead>
      <tbody>{items.map((item, index) => (
        <tr key={index}><th scope="row">{item}</th><td>{amounts[index]}</td></tr>
      ))}</tbody>
      {copy.total ? <tfoot><tr><th scope="row">Total recebido</th><td>{copy.total}</td></tr></tfoot> : null}
    </table>
    <CopyGroups copy={copy} omit={["titulo", itemKey, valueKey, "total"]} />
  </>;
}

const series: Partial<Record<CatalogCode, readonly [string, string?]>> = {
  A07: ["premissas"],
  A08: ["modulos", "subtotais"],
  C01: ["dores"],
  C04: ["riscos"],
  C05: ["armadilhas"],
  C06: ["ingredientes"],
  C07: ["beneficios"],
  E04: ["marcos"],
  F02: ["marcos"],
  M02: ["pilares", "resumos"],
  M03: ["pilares"],
  M05: ["etapas", "rotulos"],
  M07: ["indicadores"],
  P01: ["pontos"],
  P03: ["itens"],
  P04: ["detalhes"],
  P05: ["etapas", "prazos"],
};

function Series({ copy, code, heading, mode }: { copy: CatalogCopy; code: CatalogCode; heading: string; mode: string }) {
  const [key, detail] = series[code] ?? ["itens"];
  const items = values(copy, key);
  const supporting = detail ? values(copy, detail) : [];
  if (code === "A08" && items.length !== supporting.length) {
    throw new RangeError("A08: cada módulo precisa ter seu subtotal correspondente.");
  }
  return <>
    {items.length ? <ol className="catalog-series" data-mode={mode}>{
      items.map((item, index) => {
        const angle = ((index * 360) / items.length - 90) * (Math.PI / 180);
        const position = mode === "radial" ? {
          insetInlineStart: `${50 + 35 * Math.cos(angle)}%`, insetBlockStart: `${50 + 34 * Math.sin(angle)}%`
        } : undefined;
        return <li key={index} style={position} data-active={item === copy["pilar-ativo"]}>
          <span className="slide-label">{String(index + 1).padStart(2, "0")}</span>
          <strong>{item}</strong>
          {supporting[index] ? <span>{supporting[index]}</span> : null}
        </li>;
      })
    }</ol> : null}
    <CopyGroups copy={copy} omit={[heading, key, ...(detail ? [detail] : []), "pilar-ativo"]} />
  </>;
}

const metricKey: Partial<Record<CatalogCode, string>> = {
  A04: "hipotese",
  A05: "perda",
  A07: "ponto-de-equilibrio",
  E03: "indicador",
  F01: "preco-regular",
};

export function CatalogArchetype({ archetype, copy, assets, theme, context, layoutVariant }: CatalogSlide) {
  const entry = catalog[archetype];
  if (!entry) throw new RangeError(`Arquétipo indisponível: ${archetype}`);
  const mode = (entry.variants as Record<string, string>)[layoutVariant];
  if (!mode) {
    throw new RangeError(`${archetype}: variante de layout não implementada: ${layoutVariant}`);
  }
  const heading = entry.title;
  const headline = values(copy, heading)[0];
  const metric = metricKey[archetype];
  let body;

  if (["table", "dotted", "stairs", "compare"].includes(mode) && (mode !== "compare" || archetype === "P06") && ["A03", "A06", "A08", "P06"].includes(archetype)) {
    body = <PairedTable copy={copy} code={archetype} />;
  } else if (mode === "table" && archetype === "P03") {
    body = <table className="catalog-table"><tbody>{values(copy, "itens").map((item, index) => (
      <tr key={index}><th scope="row">{index + 1}</th><td>{item}</td></tr>
    ))}</tbody></table>;
  } else if (mode === "table" && archetype === "M07") {
    body = <table className="catalog-table"><tbody>
      {["premissas", "indicadores", "resultado"].map((key) => (
        <tr key={key}><th scope="row">{titleFor(key)}</th><td>{values(copy, key).map((value, index) => (
          <p key={index}>{value}</p>
        ))}</td></tr>
      ))}
    </tbody></table>;
  } else if (mode === "metric" && metric) {
    body = <><p className="catalog-metric">{copy[metric]}</p><CopyGroups copy={copy} omit={[heading, metric]} /></>;
  } else if (mode.startsWith("gallery")) {
    const gallery = assets.imagens ?? (assets.destaque ? [assets.destaque] : []);
    body = <>
      {gallery.length ? <div className="catalog-gallery">{gallery.map((asset, index) => (
        <img key={index} src={asset.src} alt={asset.alt} />
      ))}</div> : null}
      {archetype === "E05" && values(copy, "extratos").length ? (
        <div className="catalog-testimonials">
          {values(copy, "extratos").map((quote, index) => (
            <figure key={index}>
              <blockquote>{quote}</blockquote>
              {values(copy, "atribuicoes")[index] ? <figcaption>{values(copy, "atribuicoes")[index]}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : <CopyGroups copy={copy} omit={[heading]} />}
    </>;
  } else if (mode.startsWith("split") || mode === "wide") {
    body = <div className="catalog-split">
      <CopyGroups copy={copy} omit={[heading]} />
      {assets.destaque ? <img src={assets.destaque.src} alt={assets.destaque.alt} /> : null}
    </div>;
  } else if (["cards", "list", "flow", "funnel", "radial"].includes(mode) && series[archetype]) {
    body = <Series copy={copy} code={archetype} heading={heading} mode={mode} />;
  } else {
    body = <CopyGroups copy={copy} omit={[heading]} />;
  }

  return <SlideFrame code={archetype} context={context} logo={assets.logo} theme={theme}>
    <div className="catalog-content" data-mode={mode}>
      {headline ? <h1>{headline}</h1> : null}
      {body}
    </div>
  </SlideFrame>;
}
