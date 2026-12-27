"use client";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./logo";
import Link from "next/link";
import Image from "next/image";
import { Power } from "lucide-react";
import { useGroups } from "./shop-menu";
import { brand } from "./catalogue";
import { useLamp } from "./motion";
const columns = (groups: string[]) => [
  ["Shop", groups.map((g) => [g, "/shelf/" + encodeURIComponent(g)])],
  [
    "Your orders",
    [
      ["My orders", "/orders"],
      ["Track a parcel", "/tracking"],
      ["Returns", "/return-status"],
    ],
  ],
  ["Sell on " + brand, [["Apply to sell", "/seller/apply"]]],
  [
    "Account",
    [
      ["Sign in", "/signin"],
      ["My account", "/account"],
      ["Addresses", "/addresses"],
    ],
  ],
] as const;
export function Closing({ compact = false }: { compact?: boolean }) {
  const groups = useGroups();
  const [on, set] = useState(true);
  const [arrived, arrive] = useState(false);
  const photo = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  // The lamp warms up when the visitor gets here, not before.
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        arrive(true);
        seen.disconnect();
      },
      { threshold: 0.2 },
    );
    seen.observe(photo.current!);
    return () => seen.disconnect();
  }, []);
  useLamp(light, on && arrived, 0.25);
  return (
    <footer className={"closing " + (compact ? "compact" : "")} data-on={on}>
      <div className="closingPhoto" ref={photo}>
        <Image src="/off.webp" fill sizes="100vw" quality={90} alt="" />
        <div className="frameLight" ref={light}>
          <Image
            src="/r3/night-on.webp"
            fill
            sizes="100vw"
            quality={90}
            alt="Cobalt lamp on the empty counter"
          />
        </div>
      </div>
      <div className="lastWords">
        <h2>
          Take your time.
          <br />
          The light stays on.
        </h2>
        <button aria-pressed={on} onClick={() => set(!on)}>
          <Power size={20} strokeWidth={1.75} />
          {on ? "Turn the light off" : "Turn the light on"}
        </button>
      </div>
      <nav aria-label="Footer">
        {columns(groups).map(([title, links]) => (
          <div key={title}>
            <h3>{title}</h3>
            {links.map(([name, url]) => (
              <Link href={url} key={name}>
                {name}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="engraving">
        <Link href="/" className="brand">
          <Logo finish="engraved" />
        </Link>
        <p>Student project. Products and prices are examples.</p>
      </div>
    </footer>
  );
}
