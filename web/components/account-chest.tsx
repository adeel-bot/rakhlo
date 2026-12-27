"use client";

import Link from "next/link";
import { preload } from "react-dom";
import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { products } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { mountString } from "./account-roll";
import "./account.css";

type Props = {
  name: string;
  work?: [string, string];
  apply: boolean;
  /** "busy" lifts the name plate, "gone" lets it drop once the sign-out has worked. */
  state?: "busy" | "gone";
  onGone?: () => void;
  children: ReactNode;
};

function pictures(count: number) {
  return ["/account/edge.webp", "/account/ball.webp",
    ...Array.from({ length: count }, (_, i) => `/account/${i + 1}.webp`)];
}

// The path is shared by the two shadow passes and all three cotton layers.
function Cord() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="account-thread" fill="none"
      strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <path id={id} className="account-cord" />
        <pattern id={id + "-ply"} width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <path d="M-1 2.2L2.2 -1 M-1 5.4L5.4 -1 M2.2 5.4L5.4 2.2"
            stroke="#891f10" strokeWidth=".85" />
          <path d="M-1 3.6L3.6 -1 M.4 5.4L5.4 .4" stroke="#ee6037" strokeWidth=".75" />
        </pattern>
        <pattern id={id + "-support"} className="account-support" patternUnits="userSpaceOnUse"
          width="100%" height="72">
          <path d="M0 0H3000" stroke="white" strokeWidth="9" />
        </pattern>
        <mask id={id + "-contact"} maskUnits="userSpaceOnUse" x="0" y="-8" width="100%" height="120%">
          <rect y="-8" width="100%" height="120%" fill={`url(#${id}-support)`} />
        </mask>
        <path id={id + "-wrap"} d="M-3 -7 C-5 -5 -4 7 -1 7 L2 7 C0 4 -1 -6 1 -7
          M1 -7 Q4 -8 4 -6 C3 -1 3 4 5 7 Q7 10 3 11 Q-1 12 -4 17" />
      </defs>
      <g stroke="#151718" strokeWidth="3">
        <use href={`#${id}`} transform="translate(2 2)" opacity=".29" filter="blur(1.7px)" />
        <use href={`#${id}`} transform="translate(.5 1)" opacity=".38" filter="blur(.55px)"
          mask={`url(#${id}-contact)`} />
      </g>
      {["#881e0d", "var(--string)", `url(#${id}-ply)`].map((stroke, i) => (
        <use key={stroke} href={`#${id}`} stroke={stroke} strokeWidth={[2.7, 2.25, 2.1][i]} />
      ))}
      <g className="account-tie">
        <use href={`#${id}-wrap`} stroke="#801c0d" strokeWidth="3" />
        <use href={`#${id}-wrap`} stroke="var(--string)" strokeWidth="2.35" />
        <use href={`#${id}-wrap`} stroke={`url(#${id}-ply)`} strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/** A name plate on the string from the sign-in tag. Signing out takes it off its knob. */
function NameTag({ name, state, onGone, children }: Pick<Props, "name" | "state" | "onGone" | "children">) {
  return (
    <div className="account-hanger" data-state={state}
      onAnimationEnd={(event) => event.animationName.startsWith("account-off") && onGone?.()}>
      <i className="account-knob" />
      <div className="account-plate">
        <div className="account-ropes"><i /><i /></div>
        <strong title={name} style={{ "--letters": name.length } as CSSProperties}>{name}</strong>
        {children}
      </div>
    </div>
  );
}

export function AccountChest({ name, work, apply, state, onGone, children }: Props) {
  const scene = useRef<HTMLElement>(null);
  const links = [
    ...(work ? [work] : []),
    ["/orders", "My orders"],
    ["/addresses", "Delivery addresses"],
    ["/counter", "My counter"],
    ...(apply ? [["/seller/apply", "Apply to sell"]] : []),
  ];
  const count = links.length;
  for (const src of pictures(count)) preload(src, { as: "image" });
  useLayoutEffect(() => mountString(scene.current!, pictures(count)), [count]);

  return (
    <main ref={scene} className="stage account-room" aria-labelledby="account-title"
      style={{ "--count": links.length } as CSSProperties}>
      <h1 id="account-title">My account</h1>
      <div className="account-bench">
        <ObjectPhoto item={products[1]} size="var(--vase)" />
        <nav aria-label="My account" style={{ "--base": `url(/account/${count}.webp)` } as CSSProperties}>
          {links.map(([href, label], i) => (
            <Link key={href} href={href} style={{
              "--index": i,
              "--photo": `url(/account/${i + 1}.webp)`,
            } as CSSProperties}>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="account-edge" />
        <Cord />
        <div className="account-shadow" />
        <button className="plain account-ball" aria-label="Roll the ball of string">
          <span><i /></span>
        </button>
      </div>
      <NameTag name={name} state={state} onGone={onGone}>{children}</NameTag>
    </main>
  );
}
