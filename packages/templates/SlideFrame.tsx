import type { CSSProperties, ReactNode } from "react";
import type { CatalogCode } from "./catalog.js";
import type { SlideAsset, SlideTheme } from "./types.js";

interface FrameProps {
  code: "E02" | "P02" | "F03" | CatalogCode;
  context: string;
  logo?: SlideAsset;
  theme: SlideTheme;
  children: ReactNode;
}

export function SlideFrame({ code, context, logo, theme, children }: FrameProps) {
  const { colors, typography } = theme;
  const style = {
    "--slide-background": colors.background,
    "--slide-surface": colors.surface,
    "--slide-text": colors.text,
    "--slide-muted": colors.muted,
    "--slide-accent": colors.accent,
    "--slide-accent-text": colors.accentText,
    "--slide-line": colors.line,
    "--slide-light-background": theme.light?.background,
    "--slide-light-surface": theme.light?.surface,
    "--slide-light-text": theme.light?.text,
    "--slide-light-muted": theme.light?.muted,
    "--slide-light-accent-text": theme.light?.accentText,
    "--slide-light-line": theme.light?.line,
    "--special-background": colors.specialBackground,
    "--special-text": colors.specialText,
    "--special-label": colors.specialLabel,
    "--special-price": colors.specialPrice,
    "--heading-font": typography.headingFamily,
    "--body-font": typography.bodyFamily,
    "--heading-weight": typography.headingWeight,
    "--heading-size": `${typography.headingSize ?? 79}px`,
    "--heading-tracking": `${typography.headingTracking ?? -0.02}em`,
    "--logo-background": theme.logo?.background ?? "transparent",
    "--logo-width": theme.logo?.width === undefined ? "auto" : `${theme.logo.width}px`,
    "--logo-blend": theme.logo?.blend ?? "normal",
    "--portrait-radius": `${theme.portrait?.radius ?? 0}px`,
    "--portrait-focus": `${theme.portrait?.focusY ?? 33}%`,
    "--detail-radius": `${theme.detailRadius ?? 0}px`,
  } as CSSProperties;

  return (
    <section className="slide" data-archetype={code} aria-label={`${code} · ${theme.brandName}`} style={style}>
      <header className="slide-header">
        <div className="slide-logo" data-custom-width={theme.logo?.width !== undefined}>
          {logo ? <img src={logo.src} alt={logo.alt} loading="eager" /> : <p className="slide-label">{theme.brandName}</p>}
        </div>
        <p className="slide-label">{context}</p>
      </header>
      {children}
    </section>
  );
}
