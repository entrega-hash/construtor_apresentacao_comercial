import { SlideFrame } from "../SlideFrame.js";
import type { SlideAsset, SlideProps } from "../types.js";

export type P02Props = SlideProps<
  {
    "nome-do-entregavel": string;
    beneficio: string;
    detalhes?: readonly string[];
    titulosDetalhes?: readonly string[];
    frequencia?: string;
    "valor-de-mercado"?: string;
  },
  "lista-de-entrega" | "texto-e-mockup" | "texto-e-foto",
  { logo?: SlideAsset; material?: SlideAsset }
>;

export function P02({ copy, assets, theme, layoutVariant, context }: P02Props) {
  const details = copy.detalhes ?? [];
  const cards = details.length > 0 ? (
    <ol className="deliverable-details" data-compact={details.length > 3}>
      {details.map((detail, index) => {
        const title = copy.titulosDetalhes?.[index];
        return <li key={index} data-no-title={!title}>
          <span className="slide-label">{String(index + 1).padStart(2, "0")}</span>
          {title ? <h2>{title}</h2> : null}
          <p>{detail}</p>
        </li>;
      })}
    </ol>
  ) : null;

  return (
    <SlideFrame code="P02" context={context} logo={assets.logo} theme={theme}>
      <div className="deliverable">
        <h1>{copy["nome-do-entregavel"]}</h1>
        <p className="slide-intro">{copy.beneficio}</p>
        {layoutVariant === "lista-de-entrega" ? cards : (
          <div className="deliverable-split">
            <div>{cards}</div>
            {assets.material ? <img src={assets.material.src} alt={assets.material.alt} /> :
              <p className="slide-label">Material do entregável</p>}
          </div>
        )}
        {copy.frequencia || copy["valor-de-mercado"] ? (
          <footer>
            {copy.frequencia ? <p>{copy.frequencia}</p> : null}
            {copy["valor-de-mercado"] ? <p>Valor de mercado · {copy["valor-de-mercado"]}</p> : null}
          </footer>
        ) : null}
      </div>
    </SlideFrame>
  );
}
