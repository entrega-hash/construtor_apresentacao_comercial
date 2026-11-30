import { renderToStaticMarkup } from "react-dom/server";
import { E02, type E02Props } from "./archetypes/E02.js";
import { P02, type P02Props } from "./archetypes/P02.js";
import { F03, type F03Props } from "./archetypes/F03.js";
import { CatalogArchetype, type CatalogSlide } from "./archetypes/CatalogArchetype.js";
import { Editorial, type EditorialSlide } from "./archetypes/Editorial.js";
import type { FontFace } from "./types.js";

export { E02, P02, F03, CatalogArchetype };
export { catalog } from "./catalog.js";
export type { CatalogSlide };
export type { E02Props, P02Props, F03Props };
export type { FontFace, SlideAsset, SlideTheme } from "./types.js";

export type Slide =
  | EditorialSlide
  | ({ archetype: "E02" } & E02Props)
  | ({ archetype: "P02" } & P02Props)
  | ({ archetype: "F03" } & F03Props)
  | CatalogSlide;

interface RenderOptions {
  title: string;
  stylesheetHref: string;
  designStylesheetHref?: string;
  fonts?: readonly FontFace[];
  slides: readonly Slide[];
}

function cssString(value: string): string {
  return '"' + value.replace(/["\\\n\r<]/g, (char) => "\\" + char.charCodeAt(0).toString(16) + " ") + '"';
}

export function renderSlides({ title, stylesheetHref, designStylesheetHref, fonts = [], slides }: RenderOptions): string {
  const fontCss = fonts.map(({ family, src, weight }) =>
    `@font-face{font-family:${cssString(family)};src:url(${cssString(src)});font-weight:${Array.isArray(weight) ? weight.join(" ") : weight}}`
  ).join("\n");
  const content = renderToStaticMarkup(
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <title>{title}</title>
        <link rel="stylesheet" href={stylesheetHref} />
        {designStylesheetHref ? <link rel="stylesheet" href={designStylesheetHref} /> : null}
        {fontCss ? <style>{fontCss}</style> : null}
      </head>
      <body>
        <main>
          {slides.map((slide, index) => {
            if ("presentation" in slide) return <Editorial key={index} {...slide} />;
            switch (slide.archetype) {
              case "E02": return <E02 key={index} {...slide} />;
              case "P02": return <P02 key={index} {...slide} />;
              case "F03": return <F03 key={index} {...slide} />;
              default: return <CatalogArchetype key={index} {...slide} />;
            }
          })}
        </main>
      </body>
    </html>
  );
  return "<!doctype html>" + content;
}
