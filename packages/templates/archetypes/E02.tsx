import { SlideFrame } from "../SlideFrame.js";
import type { SlideAsset, SlideProps } from "../types.js";

export type E02Props = SlideProps<
  { nome: string; cargo?: string; credenciais: readonly string[] },
  "foto-esq-credenciais-dir" | "foto-dir-credenciais-esq",
  { logo?: SlideAsset; retrato?: SlideAsset }
>;

export function E02({ copy, assets, theme, layoutVariant, context }: E02Props) {
  return (
    <SlideFrame code="E02" context={context} logo={assets.logo} theme={theme}>
      <div className="bio-grid" data-layout={layoutVariant} data-compact={copy.credenciais.length > 5}>
        <div className="bio-portrait" data-border={theme.portrait?.border ?? "accent-edge"}>
          {assets.retrato
            ? <img src={assets.retrato.src} alt={assets.retrato.alt} loading="eager" />
            : <span className="slide-label">Retrato autorizado</span>}
        </div>
        <div className="bio-copy">
          {copy.cargo ? <p className="slide-label">{copy.cargo}</p> : null}
          <h1>{copy.nome}</h1>
          <ul data-marker={theme.credentialMarker ?? "square"}>
            {copy.credenciais.map((text, index) => <li key={index}><span>{text}</span></li>)}
          </ul>
        </div>
      </div>
    </SlideFrame>
  );
}
