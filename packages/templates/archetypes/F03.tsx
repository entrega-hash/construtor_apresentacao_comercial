import { SlideFrame } from "../SlideFrame.js";
import type { SlideProps } from "../types.js";

export type F03Props = SlideProps<
  {
    "nome-da-condicao": string;
    "preco-regular": string;
    "preco-especial": string;
    parcelamento?: string;
    termos?: readonly string[];
    titulo?: string;
    subtitulo?: string;
    rotuloRegular?: string;
    nota?: string;
  },
  "precos-lado-a-lado" | "regular-riscado"
>;

export function F03({ copy, assets, theme, layoutVariant, context }: F03Props) {
  return (
    <SlideFrame code="F03" context={context} logo={assets.logo} theme={theme}>
      <div className="condition" data-layout={layoutVariant}>
        <h1>{copy.titulo ?? "Condição comercial"}</h1>
        {copy.subtitulo ? <p className="slide-intro">{copy.subtitulo}</p> : null}
        <div className="offers">
          <section className="offer">
            <h2 className="slide-label">{copy.rotuloRegular ?? "Preço regular"}</h2>
            <strong>{copy["preco-regular"]}</strong>
            {copy.parcelamento ? <p>{copy.parcelamento}</p> : null}
          </section>
          <section className="offer offer-special">
            <h2 className="slide-label">{copy["nome-da-condicao"]}</h2>
            <strong>{copy["preco-especial"]}</strong>
            {copy.termos?.map((term, index) => <p key={index}>{term}</p>)}
          </section>
        </div>
        {copy.nota ? <footer>{copy.nota}</footer> : null}
      </div>
    </SlideFrame>
  );
}
