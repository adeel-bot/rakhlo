import { useId } from "react";
import { brand } from "./catalogue";

// Shared centreline, split at the outside of the loop for the overpass.
export const bowl = "M55 180V68C55 32 77 12 111 12C145 12 167 33 167 63C167 98 138 113 101 120C57 128 0 139 -6 107";
export const leg = "M-6 107C-12 75 34 73 67 96C106 123 128 185 185 180";
export const wordBox = "-19 0 965 198";

type Finish = "ink" | "light" | "mono" | "engraved";

function Knot() {
  const id = useId();
  return (
    <g fill="none" stroke="currentColor" strokeWidth="24" strokeLinecap="round">
      <mask id={id} maskUnits="userSpaceOnUse" x="-20" y="0" width="220" height="200">
        <rect x="-20" width="220" height="200" fill="white" stroke="none" />
        <path d={leg} stroke="black" strokeWidth="39" pathLength="100" strokeDasharray="0 18 50 100" strokeLinecap="butt" />
      </mask>
      <path d={bowl} mask={`url(#${id})`} />
      <path d={leg} />
    </g>
  );
}

// Anek Latin, wdth 118, wght 560, tracked at -0.04em. Baseline y=192.
export function Letters() {
  return (
    <g fill="currentColor" transform="translate(201 192) scale(1.24)">
      <path transform="translate(0)" d="M97.5 0 L98.6 -29.7 L98 -34 L98 -61.3 L98 -65.8 C98 -73.6 95.3 -79.5 89.9 -83.5 C84.6 -87.4 76.1 -89.4 64.5 -89.4 C54.6 -89.4 45.5 -88.2 37.2 -85.8 C29 -83.3 21.4 -80.6 14.5 -77.5 L17.4 -99.8 C21.2 -101.7 25.7 -103.6 30.9 -105.4 C36 -107.2 41.7 -108.7 48.1 -109.9 C54.5 -111.1 61.5 -111.7 69.1 -111.7 C79.9 -111.7 88.9 -110.4 96.2 -108 C103.4 -105.6 109.2 -102.2 113.5 -97.9 C117.8 -93.5 120.9 -88.5 122.8 -82.7 C124.7 -76.8 125.6 -70.5 125.6 -63.7 L125.6 0 ZM50 3.1 C36.8 3.1 26.5 0.3 19.4 -5.2 C12.2 -10.8 8.6 -18.7 8.6 -28.8 L8.6 -30.5 C8.6 -41.9 12.7 -50.2 21 -55.4 C29.4 -60.5 42 -63.8 59 -65.3 L100.5 -69 L101.3 -51.3 L61.5 -47.5 C52.1 -46.7 45.6 -45.2 41.9 -43.1 C38.2 -41 36.4 -37.7 36.4 -33.1 L36.4 -32.2 C36.4 -28 38.2 -24.7 41.9 -22.3 C45.6 -20 51.1 -18.8 58.5 -18.8 C66 -18.8 72.5 -19.9 78 -22 C83.5 -24.2 87.9 -27 91.4 -30.5 C94.8 -34.1 97.2 -38 98.6 -42.1 L102.8 -26 L97.3 -26 C95.9 -20.8 93.3 -15.9 89.8 -11.5 C86.2 -7.1 81.2 -3.6 74.8 -0.9 C68.4 1.8 60.1 3.1 50 3.1 ZM50 3.1" />
      <path transform="translate(130.3)" d="M102.8 0 L53.6 -47.5 L40.1 -47.5 L40.1 -67.2 L53.8 -67.2 L101.3 -108.3 L137 -108.3 L76.3 -55.6 L76.3 -61.1 L139.3 0 ZM15.8 0 L15.8 -148.1 L44 -148.1 L44 0 ZM15.8 0" />
      <path transform="translate(262.5)" d="M106.6 0 L106.6 -58.7 C106.6 -64.4 105.8 -69.4 104 -73.8 C102.3 -78.2 99.4 -81.7 95.2 -84.3 C91.1 -86.8 85.5 -88.1 78.3 -88.1 C71.8 -88.1 66.2 -87.1 61.5 -84.9 C56.7 -82.8 52.9 -79.9 49.9 -76.3 C46.9 -72.7 44.7 -68.7 43.3 -64.2 L38.5 -82 L44.5 -82 C46.1 -87.4 48.7 -92.3 52.3 -96.7 C56 -101.2 60.9 -104.8 67.1 -107.4 C73.2 -110.1 80.7 -111.4 89.5 -111.4 C100.1 -111.4 108.8 -109.6 115.4 -105.8 C122.1 -102 127 -96.5 130.2 -89.3 C133.3 -82.1 134.9 -73.3 134.9 -62.9 L134.9 0 ZM15.8 0 L15.8 -148.1 L43.8 -148.1 L43.8 -109.4 L43.3 -75 L44.1 -73.8 L44.1 0 ZM15.8 0" />
      <path transform="translate(402.7)" d="M16 -148.1 L44.3 -148.1 L44.3 0 L16 0 ZM16 -148.1" />
      <path transform="translate(454)" d="M73.8 3.4 C53 3.4 37.2 -1.3 26.4 -10.7 C15.5 -20.1 10 -33.6 10 -51.2 L10 -57.4 C10 -74.9 15.5 -88.4 26.4 -97.8 C37.3 -107.2 53.1 -111.9 73.8 -111.9 C94.5 -111.9 110.4 -107.2 121.2 -97.8 C132.1 -88.4 137.6 -74.9 137.6 -57.4 L137.6 -51.2 C137.6 -33.6 132.1 -20.1 121.2 -10.7 C110.4 -1.3 94.5 3.4 73.8 3.4 ZM73.8 -18.9 C85.2 -18.9 93.9 -21.6 100 -27.1 C106.2 -32.6 109.2 -40.5 109.2 -50.8 L109.2 -57.8 C109.2 -68.1 106.2 -75.9 100.1 -81.4 C93.9 -86.9 85.2 -89.7 73.8 -89.7 C62.5 -89.7 53.8 -86.9 47.6 -81.4 C41.5 -75.9 38.4 -68.1 38.4 -57.8 L38.4 -50.8 C38.4 -40.5 41.5 -32.6 47.6 -27.1 C53.8 -21.6 62.5 -18.9 73.8 -18.9 ZM73.8 -18.9" />
    </g>
  );
}

export function Logo({ finish = "ink" }: { finish?: Finish }) {
  return (
    <svg className="wordmark" data-finish={finish} role="img" aria-label={brand} viewBox={wordBox}>
      <g className="string-mark"><Knot /></g>
      <Letters />
    </svg>
  );
}

export function StringMark({ mono = false }: { mono?: boolean }) {
  return (
    <svg className={mono ? undefined : "string-mark"} role="img" aria-label={brand} viewBox="-19 0 217 198">
      <Knot />
    </svg>
  );
}
