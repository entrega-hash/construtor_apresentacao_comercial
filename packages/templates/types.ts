export interface SlideTheme {
  brandName: string;
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    line: string;
    specialBackground: string;
    specialText: string;
    specialLabel: string;
    specialPrice: string;
  };
  light?: { background: string; surface: string; text: string; muted: string; accentText: string; line: string };
  typography: {
    headingFamily: string;
    bodyFamily: string;
    headingWeight: number;
    headingSize?: number;
    headingTracking?: number;
  };
  logo?: {
    background?: string;
    blend?: "normal" | "screen";
    width?: number;
  };
  portrait?: {
    radius?: number;
    border?: "accent-edge" | "outline" | "none";
    focusY?: number;
  };
  detailRadius?: number;
  credentialMarker?: "square" | "diamond";
}

export interface SlideAsset {
  src: string;
  alt: string;
}

export interface SlideProps<Copy, Layout extends string, Assets = { logo?: SlideAsset }> {
  copy: Copy;
  assets: Assets;
  theme: SlideTheme;
  layoutVariant: Layout;
  context: string;
}

export interface FontFace {
  family: string;
  src: string;
  weight: number | [min: number, max: number];
}
