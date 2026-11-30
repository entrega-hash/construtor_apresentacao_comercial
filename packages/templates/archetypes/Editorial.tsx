import { SlideFrame } from "../SlideFrame.js";
import { DeliveryDemonstration } from "./DeliveryDemonstration.js";
import { FullStackCommercial } from "./FullStackCommercial.js";
import { MethodFlow, MethodWheel } from "./MethodDiagram.js";
import { Scenario } from "./Scenario.js";
import { Institutional, type PhotoSlot } from "./Institutional.js";
import type { CatalogCode } from "../catalog.js";
import type { SlideAsset, SlideProps } from "../types.js";

type Point = readonly [number, number];
type Surface = readonly [Point, Point, Point, Point];

type Copy = {
  titulo: string; chamada?: string; texto?: string; titulos?: readonly string[];
  detalhes?: readonly string[]; nota?: string; valor?: string;
  parcela?: string; entrada?: string;
  centro?: string;
  mockupTitulo?: string; mockupCampos?: readonly string[];
};

export type EditorialSlide = SlideProps<Copy, "hero" | "statement" | "split" | "cards" | "timeline" | "mockup" | "offer" | "people" | "pricing-table" | "rate-compare" | "method-wheel" | "method-flow", {
  logo?: SlideAsset; destaque?: SlideAsset; imagens?: readonly SlideAsset[]; fundo?: SlideAsset; recorte?: SlideAsset; objeto3d?: SlideAsset;
}> & {
  presentation: "editorial"; archetype: CatalogCode | "E02" | "P02" | "F03";
  tone?: "light" | "dark"; mockup?: "documento" | "quadro" | "tela";
  art?: {
    variant?: "retrato" | "comparativo" | "colunas" | "lista" | "pilares" | "etapa" | "condicoes";
    motif?: "arcos" | "grade" | "eixo"; step?: number;
    object?: "parecer" | "peticao" | "precedentes" | "memorial" | "painel" | "preparo" | "consulta" | "orientacao";
    surface?: Surface;
    reference?: "full-stack";
    demonstration?: boolean;
    reservation?: boolean;
    scenario?: "inferno" | "ceu" | "riscos";
    emphasis?: string;
    institutional?: "capa" | "promessa" | "mosaico" | "trajetoria";
    photoSlots?: readonly PhotoSlot[];
    icons?: readonly number[];
  };
};

function SampleFields({ fields }: { fields: readonly string[] }) {
  return <ul>{fields.map((field, index) => {
    const separator = field.indexOf(" · ");
    return <li key={index}>{separator === -1 ? field : <><strong>{field.slice(0, separator)}</strong>{field.slice(separator)}</>}</li>;
  })}</ul>;
}

function projectSurface(surface: Surface) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = surface.map(([x, y]) => [x * 860, y * 645]);
  // Use the average edge directions and inset the type in the photographed plane.
  // Chrome keeps text extractable in the print PDF with an affine transform.
  const hx = (x1 - x0 + x2 - x3) * 0.45, hy = (y1 - y0 + y2 - y3) * 0.45;
  const vx = (x3 - x0 + x2 - x1) * 0.46, vy = (y3 - y0 + y2 - y1) * 0.46;
  const width = Math.hypot(hx, hy), height = Math.hypot(vx, vy);
  const x = (x0 + x1 + x2 + x3) / 4 - (hx + vx) / 2;
  const y = (y0 + y1 + y2 + y3) / 4 - (hy + vy) / 2;
  return { width, height, transform: `matrix(${[hx / width, hy / width, vx / height, vy / height, x, y].join(",")})` };
}

function Mockup({ kind, title, fields, object, brand, scene, surface }: {
  kind: NonNullable<EditorialSlide["mockup"]>; title: string; fields: readonly string[];
  object?: NonNullable<EditorialSlide["art"]>["object"]; brand: string; scene?: SlideAsset; surface?: Surface;
}) {
  if (scene && surface) return <figure className="editorial-mockup editorial-object-scene" data-object={object}>
    <img className="editorial-object-plate" src={scene.src} alt={scene.alt} />
    <div className="editorial-object-surface" style={projectSurface(surface)}>
      <div className="editorial-object-masthead"><span>{brand}</span><small>Exemplo fictício</small></div>
      <h2>{title}</h2>
      <SampleFields fields={fields} />
    </div>
  </figure>;
  return <figure className="editorial-mockup" data-kind={kind} data-object={object}>
    <div className="editorial-object">
      {object ? <div className="editorial-document-brand">{brand}</div>
        : <div className="editorial-object-bar" aria-hidden="true"><i /><i /><i /></div>}
      <span className="editorial-sample">Modelo ilustrativo</span>
      <h2>{title}</h2>
      <SampleFields fields={fields} />
    </div>
  </figure>;
}

export function Editorial({ archetype, context, copy, assets, theme, layoutVariant, tone, mockup, art }: EditorialSlide) {
  if (art?.reference === "full-stack") return <FullStackCommercial {...{ archetype, context, copy, assets, art, theme }} />;
  if (art?.institutional) return <Institutional {...{ archetype, context, copy, assets, theme }} kind={art.institutional} slots={art.photoSlots} emphasis={art.emphasis} />;
  if (art?.scenario) return <Scenario {...{ archetype, context, copy, assets, theme }} kind={art.scenario} icons={art.icons} />;
  const { titulo, chamada, texto, titulos = [], detalhes = [], nota, valor, mockupTitulo, mockupCampos, centro } = copy;
  const emphasis = art?.emphasis;
  const emphasisStart = emphasis ? titulo.indexOf(emphasis) : -1;
  const image = assets.destaque;
  const wheel = layoutVariant === "method-wheel";
  const flow = layoutVariant === "method-flow";
  const methodScene = image && (flow || (wheel && art?.step)) ? image : undefined;
  const demonstration = art?.demonstration && art.object && image && mockupTitulo && mockupCampos ?
    <DeliveryDemonstration kind={art.object} title={mockupTitulo} fields={mockupCampos} scene={image} /> : null;
  return <SlideFrame code={archetype} theme={theme} context={context} logo={assets.logo}>
    <div className="editorial" data-layout={layoutVariant} data-tone={tone} data-art={Boolean(art)}
      data-variant={art?.variant} data-motif={art?.motif} data-method-scene={Boolean(methodScene)}
      data-delivery-demo={Boolean(demonstration)} data-gallery={(layoutVariant === "cards" || layoutVariant === "timeline") && Boolean(assets.imagens?.length)}>
      {assets.fundo ? <div className="editorial-scene"><img src={assets.fundo.src} alt={assets.fundo.alt} /></div> : null}
      {art?.motif ? <div className="editorial-motif" data-layout-guide aria-hidden="true" /> : null}
      {assets.recorte ? <img className="editorial-cutout" src={assets.recorte.src} alt={assets.recorte.alt} /> : null}
      {art?.step && !wheel && !flow ? <div className="editorial-progress" role="img" aria-label={`Etapa ${art.step} de 5`}>
        {[1, 2, 3, 4, 5].map(step => <span data-active={step === art.step} key={step} />)}
      </div> : null}
      {image && layoutVariant === "hero" ? <img className="editorial-background" src={image.src} alt={image.alt} /> : null}
      <div className="editorial-heading">
        {chamada ? <p className="editorial-kicker">{chamada}</p> : null}
        <h1>{emphasis && emphasisStart >= 0 ? <>{titulo.slice(0, emphasisStart)}<em>{emphasis}</em>{titulo.slice(emphasisStart + emphasis.length)}</> : titulo}</h1>
        {texto && !(wheel && art?.step) ? <p className="editorial-deckline">{texto}</p> : null}
        {valor && layoutVariant !== "pricing-table" ? <p className="editorial-value">{valor}</p> : null}
      </div>
      {wheel ? <MethodWheel titles={titulos} details={detalhes} step={art?.step} center={centro} focus={texto} scene={methodScene} iconOrder={art?.icons} /> :
      flow ? <MethodFlow titles={titulos} details={detalhes} step={art?.step} scene={methodScene} iconOrder={art?.icons} /> :
      layoutVariant === "pricing-table" ? <table className="editorial-pricing-table" aria-label={titulo}>
        <tbody>{titulos.map((item, index) => <tr key={index}><th scope="row">{item}</th><td>{detalhes[index]}</td></tr>)}</tbody>
        <tfoot><tr><th scope="row">Total ancorado</th><td>{valor}</td></tr></tfoot>
      </table> : titulos.length ? <ul className="editorial-items" data-count={titulos.length}>
        {titulos.map((item, index) => <li key={index} data-current={layoutVariant === "timeline" && art?.variant === "pilares" && art.step === index + 1}>
          {assets.imagens?.[index] ? <img src={assets.imagens[index].src} alt={assets.imagens[index].alt} /> : null}
          {layoutVariant === "timeline" ? <span className="editorial-step" aria-hidden="true">{index + 1}</span> : null}
          <h2>{item}</h2>
          {detalhes[index] ? <p>{detalhes[index]}</p> : null}
        </li>)}
      </ul> : null}
      {image && !methodScene && !demonstration && layoutVariant !== "hero" ? <figure className="editorial-photo"><img src={image.src} alt={image.alt} /></figure> : null}
      {demonstration ?? (mockup && mockupTitulo && mockupCampos ? <Mockup kind={mockup} title={mockupTitulo} fields={mockupCampos}
        object={art?.object} brand={theme.brandName} scene={assets.objeto3d} surface={art?.surface} /> : null)}
      {nota ? <p className="editorial-note">{nota}</p> : null}
    </div>
  </SlideFrame>;
}
