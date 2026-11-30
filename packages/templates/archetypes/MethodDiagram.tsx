import type { SlideAsset } from "../types.js";

const icons = [
  "M20 34a14 14 0 1 1 14-14 14 14 0 0 1-14 14Zm10-4 14 14M14 20h12M20 14v12",
  "M11 4h20l10 10v30H11zM31 4v11h10M17 23h18M17 30h18M17 37h11",
  "M6 11c7-2 13 0 18 5 5-5 11-7 18-5v25c-7-2-13 0-18 5-5-5-11-7-18-5zM24 16v25M11 19c3 0 6 1 9 3M28 22c3-2 6-3 9-3",
  "M5 17 24 6l19 11ZM9 40h30M5 45h38M12 21v15m8-15v15m8-15v15m8-15v15",
  "M8 6v35h34M15 33l8-9 7 4 11-14M35 14h6v6",
  "M6 10h36v24H22l-9 8v-8H6zM14 18h20m-20 7h14",
  "M7 10h34v32H7zM7 18h34M15 5v10m18-10v10M16 29l5 5 10-10",
  "M24 5a19 19 0 1 0 0 38 19 19 0 0 0 0-38ZM32 15l-5 13-12 5 5-13z",
  "M10 8h28v34H10zM16 18l2 2 4-5m-6 15 2 2 4-5m5-8h6m-6 12h6",
];

export function Icon({ index }: { index: number }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path d={icons[index % icons.length]} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function point(radius: number, angle: number) {
  const radians = angle * Math.PI / 180;
  return [360 + radius * Math.cos(radians), 360 + radius * Math.sin(radians)];
}

function segment(start: number, end: number) {
  const pair = (radius: number, angle: number) => point(radius, angle).join(" ");
  return `M ${pair(285, start)} A 285 285 0 0 1 ${pair(285, end)} L ${pair(138, end)} A 138 138 0 0 0 ${pair(138, start)} Z`;
}

interface MethodProps {
  titles: readonly string[];
  details: readonly string[];
  step?: number;
  scene?: SlideAsset;
  iconOrder?: readonly number[];
}

export function MethodWheel({ titles, details, step, center, focus, scene, iconOrder }: MethodProps & { center?: string; focus?: string }) {
  const span = 360 / titles.length;
  const angle = (index: number) => -90 + index * span;
  return <div className="method-wheel-layout">
    <div className="method-wheel" data-focused={Boolean(step)}>
      <svg className="method-ring" viewBox="0 0 720 720" aria-hidden="true">
        <circle cx="360" cy="360" r="310" className="method-orbit" />
        <circle cx="360" cy="360" r="119" className="method-hub" />
        {titles.map((title, i) => <path className="method-sector" key={title} data-active={!step || step === i + 1}
          d={segment(angle(i) - span / 2 + 2, angle(i) + span / 2 - 2)} />)}
      </svg>
      <div className="method-center">{center}</div>
      {titles.map((title, i) => {
        const [x, y] = point(211, angle(i));
        return <div className="method-wheel-node" key={title} data-active={!step || step === i + 1} data-long-word={/\S{14}/.test(title)}
          style={{ left: `${x / 7.2}%`, top: `${y / 7.2}%` }}><Icon index={iconOrder?.[i] ?? i} /><strong>{title}</strong></div>;
      })}
    </div>
    {step && focus ? <div className="method-focus">
      {scene ? <figure className="method-scene"><img src={scene.src} alt={scene.alt} /><figcaption>Visual ilustrativo</figcaption></figure> : <Icon index={iconOrder?.[step - 1] ?? step - 1} />}
      <div className="method-focus-copy">
        <span>Frente {step} de {titles.length}</span>
        <h2>{titles[step - 1]}</h2>
        <p>{focus}</p>
      </div>
    </div> : <ol className="method-key">{titles.map((title, i) => <li key={title}>
      <span>{String(i + 1).padStart(2, "0")}</span><div><h2>{title}</h2>{details[i] ? <p>{details[i]}</p> : null}</div>
    </li>)}</ol>}
  </div>;
}

export function MethodFlow({ titles, details, step, scene, iconOrder }: MethodProps) {
  return <div className="method-flow-layout">
    <ol className="method-flow" style={scene ? undefined : { gridTemplateColumns: `repeat(${titles.length}, minmax(0, 1fr))` }}>
    {titles.map((title, i) => <li key={title}>
      <div className="method-flow-node"><Icon index={iconOrder?.[i] ?? i + (step ?? 1) - 1} /></div>
      <div className="method-flow-copy"><h2>{title}</h2>{details[i] ? <p>{details[i]}</p> : null}</div>
    </li>)}
    </ol>
    {scene ? <figure className="method-scene"><img src={scene.src} alt={scene.alt} /><figcaption>Visual ilustrativo</figcaption></figure> : null}
  </div>;
}
