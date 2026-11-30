import { SlideFrame } from "../SlideFrame.js";
import { Icon } from "./MethodDiagram.js";
import type { EditorialSlide } from "./Editorial.js";

type Props = Pick<EditorialSlide, "archetype" | "context" | "copy" | "assets" | "theme"> & {
  kind: "inferno" | "ceu" | "riscos";
  icons?: readonly number[];
};

export function Scenario({ archetype, context, copy, assets, theme, kind, icons }: Props) {
  const { titulo, texto, nota, titulos = [], detalhes = [] } = copy;
  const risks = kind === "riscos";
  return <SlideFrame code={archetype} context={context} logo={assets.logo} theme={theme}>
    <div className="scenario-reference" data-kind={kind}>
      {assets.fundo ? <img className="scenario-image" src={assets.fundo.src} alt={assets.fundo.alt} /> : null}
      <div className="scenario-shade" />
      <div className="scenario-body">
        <h1>{titulo}</h1>
        {kind === "inferno" ? <span className="scenario-rule" aria-hidden="true" /> : null}
        {texto ? <p className="scenario-intro">{texto}</p> : null}
        <ul className="scenario-list">
          {titulos.map((item, index) => <li key={item}>
            {risks ? <span className="risk-hex" aria-hidden="true"><Icon index={icons?.[index] ?? index} /></span>
              : <i className="scenario-bullet" aria-hidden="true" />}
            <div className="scenario-label"><span>{item}</span>{detalhes[index] ? <small>{detalhes[index]}</small> : null}</div>
          </li>)}
        </ul>
        {risks ? <span className="scenario-alert" aria-hidden="true">!</span> : null}
        {nota ? <p className="scenario-consequence">{nota}</p> : null}
      </div>
    </div>
  </SlideFrame>;
}
