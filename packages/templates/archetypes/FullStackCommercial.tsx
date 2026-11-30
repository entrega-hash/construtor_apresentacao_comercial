import type { CSSProperties } from "react";
import type { EditorialSlide } from "./Editorial.js";

type CommercialSlide = Pick<EditorialSlide, "archetype" | "context" | "copy" | "assets" | "art" | "theme">;

export function FullStackCommercial({ archetype, context, copy, assets, art, theme }: CommercialSlide) {
  const { titulo, chamada, texto, titulos = [], detalhes = [], nota, valor, parcela, entrada, centro } = copy;
  const logo = assets.logo ? <img className="fullstack-logo" src={assets.logo.src} alt={assets.logo.alt} /> : null;
  const phase = art?.step ?? 1;
  const reservation = art?.reservation;
  const { colors, typography } = theme;
  const style = {
    "--commercial-background": colors.background,
    "--commercial-surface": colors.surface,
    "--commercial-text": colors.text,
    "--commercial-muted": colors.muted,
    "--commercial-line": colors.line,
    "--commercial-accent": colors.accent,
    "--commercial-emphasis": colors.accentText,
    "--commercial-offer": colors.specialBackground,
    "--commercial-offer-text": colors.specialText,
    "--commercial-offer-price": colors.specialPrice,
    "--commercial-heading": typography.headingFamily,
    "--commercial-body": typography.bodyFamily,
  } as CSSProperties;

  return <section className="slide fullstack-commerce" data-archetype={archetype} data-reservation={reservation} aria-label={`${context} · ${titulo}`} style={style}>
    {archetype === "A02" ? <>
      <div className="fullstack-split-brand">{logo}{chamada ? <small>{chamada}</small> : null}</div>
      <div className="fullstack-anchor-question fullstack-value-price">
        <h1>{titulo}</h1>
        <div className="fullstack-value-pair">
          <div><h2>{titulos[0]}</h2><p>{detalhes[0]}</p></div>
          <span aria-hidden="true">×</span>
          <div><h2>{titulos[1]}</h2><p>{detalhes[1]}</p></div>
        </div>
        {texto ? <p>{texto}</p> : null}{nota ? <small>{nota}</small> : null}
      </div>
    </> : archetype === "A03" ? <>
      <header className="fullstack-anchor-head">{logo}<h1>{titulo}</h1>{chamada ? <span>{chamada}</span> : null}</header>
      <ul className="fullstack-anchor-list">{titulos.map((item, index) => <li key={index}>
        <span className="fullstack-anchor-item">{item}</span><span className="fullstack-leader" aria-hidden="true" /><strong>{detalhes[index]}</strong>
      </li>)}</ul>
      <div className="fullstack-anchor-footer">
        <div>{texto ? <p>{texto}</p> : null}{nota ? <small>{nota}</small> : null}</div>
          {valor ? <div className="fullstack-anchor-total"><span>{centro ?? "Total recebido"}</span><strong>{valor}</strong></div> : null}
      </div>
    </> : archetype === "A04" ? <>
      <div className="fullstack-split-brand">{logo}{chamada ? <small>{chamada}</small> : null}</div>
      <div className="fullstack-anchor-question">
        <h1>{titulo}</h1>{texto ? <p>{texto}</p> : null}
        {valor ? <strong className="fullstack-prominent-price">{valor}</strong> : null}{nota ? <small>{nota}</small> : null}
      </div>
    </> : archetype === "F01" ? <>
      <div className="fullstack-list-price">
        <span className="fullstack-accent-rule" aria-hidden="true" />
        {texto ? <p className="fullstack-product-name">{texto}</p> : null}
        <h1>{titulo}</h1>
        <p className="fullstack-prominent-price">{parcela ?? valor}</p>
        {entrada ? <p className="fullstack-entry">{entrada}</p> : null}
        {parcela && valor ? <p className="fullstack-value-total">Valor total: {valor}</p> : null}
        {nota ? <p className="fullstack-terms">{nota}</p> : null}
      </div>
      <ul className="fullstack-scope">{titulos.map((item, index) => <li key={index}>
        <strong>{item}</strong>{detalhes[index] ? <span>{detalhes[index]}</span> : null}
      </li>)}</ul>
      <div className="fullstack-list-brand">{logo}{chamada ? <small>{chamada}</small> : null}</div>
    </> : archetype === "F02" ? <>
      <h1 className="fullstack-caf-heading">{titulo}</h1>
      <div className="fullstack-caf-chart" data-phase={phase}>
        <div className="fullstack-caf-bar"><span /></div>
        <span className="fullstack-caf-tick fullstack-caf-start">{titulos[0] ?? (reservation ? "Escolha do horário" : "Na reunião")}</span>
        <span className="fullstack-caf-tick fullstack-caf-end">{titulos[1] ?? (reservation ? "Dia da consulta" : "Decisão posterior")}</span>
        {phase >= 2 && <div className="fullstack-caf-costs">{titulos[2] ?? (reservation ? "Reserva do horário" : "Custos C.A.F.")}{reservation && phase === 2 ? <strong className="fullstack-reservation-amount">{valor}</strong> : null}<span aria-hidden="true">⌄</span></div>}
        {phase === 3 && <div className="fullstack-caf-saving">{titulos[3] ?? (reservation ? "Saldo no atendimento" : "Economia na formalização")}<strong>{valor}</strong><span aria-hidden="true" /></div>}
      </div>
      {texto ? <p className="fullstack-caf-caption">{texto}</p> : null}
      {nota ? <p className="fullstack-caf-note">{nota}</p> : null}
      {chamada ? <small className="fullstack-caf-simulation">{chamada}</small> : null}
    </> : <>
      <div className="fullstack-split-accent" />
      <div className="fullstack-split-brand">{logo}{chamada ? <small>{chamada}</small> : null}</div>
      <div className="fullstack-split-left">
        <h1>{titulo}</h1>
        <span className="fullstack-accent-rule" aria-hidden="true" />
        <h2>{titulos[0]}</h2>
        <p className="fullstack-prominent-price">{parcela ?? detalhes[0]}</p>
        {entrada ? <p className="fullstack-entry">{entrada}</p> : null}
        {parcela ? <p className="fullstack-value-total">Valor total: {detalhes[0]}</p> : null}
      </div>
      <div className="fullstack-split-offer">
        <span className="fullstack-offer-star" aria-hidden="true">*</span>
        <h2>{titulos[1]}</h2>
        <p className="fullstack-prominent-price">{detalhes[1]}</p>
        <p className="fullstack-value-total">{centro ?? (reservation ? "Abatida do valor total" : "À vista")}</p>
        {texto ? <p className="fullstack-offer-rule">{texto}</p> : null}
        {nota ? <p className="fullstack-offer-note">{nota}</p> : null}
      </div>
    </>}
  </section>;
}
