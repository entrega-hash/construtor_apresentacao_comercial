import type { SlideAsset } from "../types.js";

const captions = {
  parecer: "Parecer de triagem",
  peticao: "Minuta e caderno de anexos",
  precedentes: "Quadro de pesquisa",
  memorial: "Caderno para exposição técnica",
  painel: "Painel de atualização",
  preparo: "Antes da consulta",
  consulta: "Durante a consulta",
  orientacao: "Ao encerrar a conversa",
};

type DeliveryKind = keyof typeof captions;

function Field({ value }: { value: string }) {
  const separator = value.indexOf(" · ");
  return <p className="delivery-field">{separator < 0 ? value : <>
    <strong>{value.slice(0, separator)}</strong>{value.slice(separator)}
  </>}</p>;
}

export function DeliveryDemonstration({ kind, title, fields, scene }: {
  kind: DeliveryKind; title: string; fields: readonly string[]; scene: SlideAsset;
}) {
  const [first, second, third, fourth] = fields;
  const header = <header className="delivery-header">
    <p>{captions[kind]}</p>
    <h2>{title}</h2>
  </header>;
  return <figure className="editorial-mockup delivery-demo" data-delivery={kind}>
    <img className="delivery-scene" src={scene.src} alt={scene.alt} />
    <div className="delivery-artifact">
      {kind === "parecer" || kind === "preparo" ? <div className="delivery-report">
        {header}
        <div className="delivery-report-facts"><Field value={first} /><Field value={second} /></div>
        <div className="delivery-report-action"><Field value={third} /><Field value={fourth} /></div>
      </div> : null}
      {kind === "peticao" ? <div className="delivery-dossier">
        <aside>
          <p>SUMÁRIO DA MINUTA</p>
          <ol><li>Histórico essencial</li><li>Requisitos da medida</li><li>Fundamentos</li><li>Pedido e anexos</li></ol>
        </aside>
        <div className="delivery-dossier-page">{header}
          <Field value={first} /><Field value={second} /><Field value={third} />
          <div className="delivery-dossier-appendix"><Field value={fourth} /></div>
        </div>
      </div> : null}
      {kind === "precedentes" || kind === "orientacao" ? <div className="delivery-matrix">
        {header}
        <div className="delivery-matrix-question"><Field value={first} /></div>
        <div className="delivery-matrix-columns">
          {[second, third, fourth].map((field, i) => <div key={field}>
            <span className="delivery-matrix-mark" aria-hidden="true">{i + 1}</span><Field value={field} />
          </div>)}
        </div>
      </div> : null}
      {kind === "memorial" || kind === "consulta" ? <div className="delivery-spread">
        <section>{header}<Field value={first} /><Field value={second} /></section>
        <section><h3>{kind === "consulta" ? "O que levar para a conversa" : "Roteiro de exposição"}</h3><Field value={third} /><Field value={fourth} /></section>
      </div> : null}
      {kind === "painel" ? <div className="delivery-dashboard">
        {header}
        <div className="delivery-dashboard-columns">
          <section><h3>Histórico do caso</h3><Field value={first} /><Field value={second} /></section>
          <section><h3>Plano de ação</h3><Field value={third} /><Field value={fourth} /></section>
        </div>
      </div> : null}
    </div>
    <figcaption className="delivery-caption">Exemplo fictício</figcaption>
  </figure>;
}
