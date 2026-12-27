"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { money } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { useProducts } from "./shared";

// Split the continuous strand at bends so each return casts onto the run below.
const turns = [
  "M-900 209 H-100 C92 209 104 256 206 113 C260 37 319 14 286 61 C252 110 157 187 201 189 C300 194 417 158 373 138 C327 117 314 92 332 48",
  "M332 48 C351 3 311 181 310 244 C309 317 401 273 421 166 C449 12 589 1 596 119 C602 232 502 322 423 240",
  "M423 240 C375 190 414 153 437 213 C474 308 608 265 663 151 C714 45 794 7 757 65 C715 131 619 199 679 193 C771 183 892 202 845 159 C807 124 794 99 812 54",
  "M812 54 C833 0 788 208 795 253 C804 309 886 219 962 245",
];

function Cotton({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#24140e" strokeOpacity=".55" strokeWidth="11" transform="translate(2 4)" filter="blur(2.4px)" />
      <path d={d} stroke="#550d06" strokeWidth="10" />
      <path d={d} stroke="#700f06" strokeWidth="10.6" strokeDasharray="13 19 7 31" />
      <path d={d} stroke="#b4200d" strokeWidth="9" transform="translate(-.5 -1)" />
      <path d={d} stroke="#eb4525" strokeWidth="5.5" transform="translate(-1 -2)" />
      {[0, 1, 2, 3, 4].map((ply) => (
        <path key={ply} d={d} stroke="#650d05" strokeWidth="1.5"
          strokeDasharray=".35 4.15" strokeDashoffset={ply * .64}
          transform={`translate(0 ${ply * 1.5 - 4})`} opacity=".45" />
      ))}
      <path d={d} stroke="#ffbf91" strokeWidth="1.3" strokeDasharray="1 3.5" transform="translate(-1 -3.5)" opacity=".65" />
    </g>
  );
}

function Loose() {
  return (
    <svg className="lost-loose" viewBox="0 0 1000 320" aria-hidden="true">
      {turns.map((d) => <Cotton key={d} d={d} />)}
      <g stroke="#ab260e" fill="none" strokeWidth="2" strokeLinecap="round">
        <path d="M960 240 q11 2 22 -2 M960 243 q17 1 25 6 M960 246 l19 9 M960 249 q8 2 12 11" />
        <path d="M959 245 q18 -1 21 4 M960 247 l16 5" stroke="#e24a29" />
      </g>
    </svg>
  );
}

// Where the thread passes behind the silhouette, as a fraction of the photo.
const ties: Record<string, [number, number]> = {
  lamp: [.50, .09],
  desk: [.79, .10],
  mug: [.36, .71],
  vase: [.5, .87],
  watch: [.46, .78],
  pot: [.50, .76],
  kettle: [.54, .83],
  deck: [.50, .86],
};

const bow = "M250 87 C100 -31 99 127 250 87 C397 -42 388 116 250 87 Q206 112 188 167";

function Knot({ id }: { id: string }) {
  const mask = useId();
  const [center, width] = ties[id] ?? [.5, .97];
  // Keep the bow legible even when tied around a narrow lamp stem.
  const scale = Math.max(width, .72);
  const radius = 250 * width / scale;
  return (
    <svg
      className="lost-knot"
      viewBox="0 0 500 180"
      style={{ left: (center - scale / 2) * 100 + "%", width: scale * 100 + "%" }}
      aria-hidden="true"
    >
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="180">
        <path d={bow} fill="none" stroke="white" strokeWidth="32" pathLength="1" strokeDasharray="1" />
      </mask>
      <Cotton d="M-12000 148 H-360 C-130 148 -150 10 0 65 Q132 101 250 87" />
      <g className="lost-wrap">
        <Cotton d={`M250 87 q${radius * .6} 0 ${radius} ${-radius * .1}`} />
      </g>
      <g mask={`url(#${mask})`}>
        <Cotton d={bow} />
      </g>
      <g className="lost-tails">
        <Cotton d="M243 75 Q233 106 269 93 Q282 79 255 77 Q292 104 331 148" />
      </g>
    </svg>
  );
}

export function Lost() {
  const available = useProducts().filter((item) => item.stock > 0);
  const [pick, setPick] = useState({ id: "", pull: 0 });
  const item = available.find((product) => product.id === pick.id);

  function pull() {
    const others = available.filter((product) => product !== item);
    const pool = others.length ? others : available;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setPick({ id: next.id, pull: pick.pull + 1 });
  }

  return (
    <main className="lost">
      <div className="lost-scene">
        {(!item || pick.pull === 1) && <Loose />}
        {item && (
          <div className="lost-catch" key={pick.pull} aria-hidden="true">
            <div className="lost-parcel">
              <ObjectPhoto item={item} size="min(100cqh, 62vw / var(--ratio))" />
              <Knot id={item.id} />
            </div>
          </div>
        )}
        <div className="lost-label" aria-live="polite" aria-atomic="true">
          {item && (
            <Link key={pick.pull} href={"/product/" + item.id}>
              {item.name} · {money(item.price)} <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
      <div className="lost-copy">
        <h1>{item ? "Now it’s tied to something." : "This string isn’t tied to anything."}</h1>
        <p>The page you asked for isn&apos;t here. It may have moved or the address has a typo.</p>
        <nav aria-label="Find your way">
          {available.length > 0 && <button onClick={pull}>Pull the string</button>}
          <Link href="/shelf">Go to the shelves</Link>
          <Link href="/orders">My orders</Link>
        </nav>
      </div>
    </main>
  );
}
