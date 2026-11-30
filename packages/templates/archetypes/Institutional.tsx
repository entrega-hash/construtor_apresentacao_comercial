import { SlideFrame } from "../SlideFrame.js";
import type { SlideAsset } from "../types.js";
import type { EditorialSlide } from "./Editorial.js";

export interface PhotoSlot { label: string; index?: number }

type Props = Pick<EditorialSlide, "archetype" | "context" | "copy" | "assets" | "theme"> & {
  kind: "capa" | "promessa" | "mosaico" | "trajetoria";
  slots?: readonly PhotoSlot[];
  emphasis?: string;
};

function Photo({ slot, photo }: { slot: PhotoSlot; photo?: SlideAsset }) {
  if (photo) return <figure className="institutional-photo"><img src={photo.src} alt={photo.alt} /></figure>;

  return <figure className="institutional-photo" data-placeholder>
    <svg viewBox="0 0 48 36" aria-hidden="true"><path d="M4 9h10l4-6h12l4 6h10v24H4zM24 28a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" /></svg>
    <figcaption><small>Foto a inserir</small>{slot.label}</figcaption>
  </figure>;
}

export function Institutional({ archetype, context, copy, assets, theme, kind, slots = [], emphasis }: Props) {
  const { titulo, titulos = [], detalhes = [], nota } = copy;
  const mark = assets.recorte;
  const position = emphasis ? titulo.indexOf(emphasis) : -1;
  const photos = slots.map((slot, i) =>
    <Photo key={i} slot={slot} photo={slot.index != null ? assets.imagens?.[slot.index] : undefined} />);
  return <SlideFrame code={archetype} context={context} logo={assets.logo} theme={theme}>
    <div className="institutional" data-kind={kind}>
      {assets.fundo ? <img className="institutional-backdrop" src={assets.fundo.src} alt={assets.fundo.alt} /> : null}
      <div className="institutional-shade" />
      {kind === "capa" ? <div className="institutional-brand">
        {mark ? <img src={mark.src} alt={mark.alt} /> : null}
        <h1>{titulo}</h1>
      </div> : kind === "promessa" ? <>
        <div className="institutional-promise">
          <span className="institutional-rule" aria-hidden="true" />
          <h1>{emphasis && position >= 0 ? <>{titulo.slice(0, position)}<em>{emphasis}</em>{titulo.slice(position + emphasis.length)}</> : titulo}</h1>
        </div>
        <ul className="institutional-support">{titulos.map((item, i) =>
          <li key={item}><span>{item}</span>{detalhes[i] ? <p>{detalhes[i]}</p> : null}</li>)}</ul>
      </> : kind === "mosaico" ? <div className="institutional-mosaic">
        {photos}
        <h1>{titulo}</h1>
      </div> : <>
        <div className="institutional-history">
          <span className="institutional-rule" aria-hidden="true" />
          <h1>{titulo}</h1>
          <ul>{titulos.map((item, i) => <li key={item}>{item}{detalhes[i] ? <p>{detalhes[i]}</p> : null}</li>)}</ul>
          {nota ? <p className="institutional-history-note">{nota}</p> : null}
        </div>
        <div className="institutional-strip">{photos}</div>
      </>}
    </div>
  </SlideFrame>;
}
