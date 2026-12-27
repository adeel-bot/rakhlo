import { useId, type CSSProperties } from "react";
import { bowl, leg, Letters, wordBox } from "./logo";

const strands = {
  lead: "M-3000 182H-180C-64 182 55 265 55 180",
  bowl,
  leg,
  tail: "M185 180C265 173 300 188 460 188H3200",
};

// Short, overlapping dashes turn from the lit edge into the shaded ply.
const fibres = [
  [-10, "#e65a32"], [-8, "#ff8855"], [-6, "#f87641"], [-4, "#ed592e"],
  [-2, "#dd4727"], [0, "#d43e20"], [2, "#b82d15"], [4, "#a82613"],
  [6, "#972311"], [8, "#a42816"], [10, "#b4321c"],
] as const;

// The loose end that pulls the letters out from left to right.
const sweep = "M185 180C300 173 425 204 560 196S810 179 948 187";

// Each layer has its own moving silhouette. The upper silhouette also cuts
// the channel below it, so the space opens only as the tip crosses the stem.
function Thread({ part }: { part: keyof typeof strands }) {
  const id = useId();
  const d = strands[part];
  return (
    <g className={`thread ${part}`}>
      <mask id={id} maskUnits="userSpaceOnUse" x={part === "lead" ? -3020 : -24} width={part === "lead" || part === "tail" ? 3260 : 240} y="-30" height="310">
        <path className="draw" d={d} pathLength="100" stroke="white" />
        {part === "bowl" && (
          <g strokeWidth="39" strokeLinecap="butt" clipPath={`url(#${id}-cross)`}>
            <clipPath id={id + "-cross"}><rect x="22" width="128" height="200" /></clipPath>
            <path className="overpass" d={leg} stroke="black" pathLength="100" />
          </g>
        )}
      </mask>
      <use href={`#${id}-cord`} x="2" y="5" style={{ "--shade": 0.09 } as CSSProperties} strokeWidth="28" stroke="#14191c" />
      <use href={`#${id}-cord`} x="1" y="3" style={{ "--shade": 0.16 } as CSSProperties} stroke="#14191c" />
      <g mask={`url(#${id})`} id={id + "-cord"}>
        <path d={d} />
      </g>
      <g mask={`url(#${id})`}>
        <g className="plies" strokeWidth="6" strokeDasharray="5 13">
          {fibres.map(([offset, colour], index) => (
            <path
              key={offset}
              d={d}
              stroke={colour}
              transform={`translate(${offset * (part === "leg" ? -0.85 : 0.8)} ${offset})`}
              style={{ "--phase": index * 2.4 } as CSSProperties}
            />
          ))}
        </g>
      </g>
    </g>
  );
}

export function StringLoader({ progress, opening = false }: { progress?: number; opening?: boolean }) {
  const reveal = useId();
  // Scrub the same timeline up to the end of the settle.
  const style = progress === undefined ? undefined : {
    "--seek": `${-0.63 * Math.min(1, Math.max(0, progress))}s`,
    "--round": "1s",
    "--play": "paused",
  } as CSSProperties;
  return (
    <div className="string-loader" role="status" style={style}>
      <span className="sr-only">Loading Rakhlo</span>
      <svg viewBox={opening ? wordBox : "-19 0 217 198"} aria-hidden="true">
        <g className="knot" fill="none" stroke="var(--string)" strokeWidth="24" strokeLinecap="round">
          <Thread part="lead" />
          <Thread part="bowl" />
          <Thread part="leg" />
          {!opening && <Thread part="tail" />}
        </g>
        {opening && (
          <g className="signature">
            {/* The letters come out soft behind the rope, never cut by a hard edge. */}
            <linearGradient id={reveal + "-edge"}>
              <stop offset="0.935" stopColor="white" />
              <stop offset="1" stopColor="black" />
            </linearGradient>
            <mask id={reveal} maskUnits="userSpaceOnUse" x="-20" y="-20" width="1100" height="240">
              <rect className="wipe" x="-760" width="950" height="200" fill={`url(#${reveal}-edge)`} />
            </mask>
            <g mask={`url(#${reveal})`}><Letters /></g>
            <mask id={reveal + "-end"} maskUnits="userSpaceOnUse" x="150" y="120" width="900" height="110">
              <path className="sweep" d={sweep} pathLength="100" stroke="white" fill="none"
                strokeLinecap="round" strokeWidth="19" strokeDasharray="14 110" />
            </mask>
            <g className="rope" mask={`url(#${reveal}-end)`} fill="none">
              <path d={sweep} stroke="var(--string)" strokeWidth="20" />
              {fibres.map(([offset, colour], index) => (
                <path key={offset} d={sweep} stroke={colour} strokeWidth="5" strokeDasharray="5 13"
                  strokeLinecap="round" transform={`translate(${offset * 0.7} ${offset * 0.8})`}
                  style={{ "--phase": index * 2.4 } as CSSProperties} />
              ))}
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
