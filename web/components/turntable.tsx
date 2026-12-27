"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { calm } from "./motion";
import { tunes } from "./record";
import { brand } from "./catalogue";

// Measured on gold.webp (1672 x 941). Measure again if that photo changes.
const pivot = [1160, 551];
const rest = { x: 1169, y: 624 };
const edge = { x: 1083, y: 612 };
const inner = { x: 1048, y: 603 };

export function Turntable({
  tune,
  playing,
  onToggle,
}: {
  tune: number;
  playing: boolean;
  onToggle: () => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const spin = useRef<gsap.core.Tween | null>(null);
  const tip = useRef({ ...rest });

  useEffect(() => {
    const scope = gsap.context(() => {
      spin.current = gsap.to(".vinyl", {
        rotation: 360,
        svgOrigin: "0 0",
        duration: 1.8,
        ease: "none",
        repeat: -1,
        paused: true,
      });
    }, svg);
    return () => scope.revert();
  }, []);

  useEffect(() => {
    const root = svg.current!;
    const quiet = window.matchMedia(calm).matches;
    const at = (t: number) =>
      (pivot[0] + (tip.current.x - pivot[0]) * t).toFixed(1) +
      " " +
      (pivot[1] + (tip.current.y - pivot[1]) * t).toFixed(1);
    const draw = () => {
      const line = (name: string, from: number, to: number) =>
        root
          .querySelectorAll("." + name)
          .forEach((p) =>
            p.setAttribute("d", "M" + at(from) + "L" + at(to)),
          );
      line("tube", 0, 0.7);
      line("shell", 0.66, 0.9);
      line("needle", 0.88, 1);
    };
    draw();
    const spinning = spin.current!;
    const scene = gsap.timeline();
    if (playing) {
      scene
        .to(".disc", { opacity: 1, y: 0, duration: quiet ? 0 : 0.7 }, 0)
        .to(".arm", { opacity: 1, duration: 0.15 }, 0);
      if (quiet) {
        Object.assign(tip.current, edge);
        draw();
      } else {
        spinning.play();
        scene
          .fromTo(spinning, { timeScale: 0 }, { timeScale: 1, duration: 1.4 }, 0.4)
          .to(
            tip.current,
            { ...edge, duration: 1.1, ease: "power2.inOut", onUpdate: draw },
            0.3,
          )
          .to(tip.current, {
            ...inner,
            duration: 150,
            ease: "none",
            onUpdate: draw,
          });
      }
    } else {
      scene
        .to(tip.current, {
          ...rest,
          duration: quiet ? 0 : 0.8,
          ease: "power2.inOut",
          onUpdate: draw,
        })
        .to(spinning, { timeScale: 0, duration: quiet ? 0 : 1.2 }, 0)
        .call(() => void spinning.pause())
        .to(".arm", { opacity: 0, duration: 0.15 })
        .to(".disc", { opacity: 0, y: -14, duration: quiet ? 0 : 0.5 }, "<");
    }
    return () => void scene.kill();
  }, [playing]);

  return (
    <svg
      ref={svg}
      className="turntable"
      viewBox="0 0 1672 941"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="plinth" x1="0" x2="1">
          <stop offset="0" stopColor="#352c24" />
          <stop offset="1" stopColor="#41372e" />
        </linearGradient>
        <linearGradient id="gleam" x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="#ffc983" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffc983" stopOpacity="0" />
        </linearGradient>
        <filter id="feather" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <g className="disc" opacity="0" transform="translate(0 -14)">
        <ellipse cx="983" cy="589.5" rx="137" ry="38.5" fill="#050404" />
        <g transform="translate(983 587) scale(1 .281)">
          <circle r="137" fill="#100d0b" />
          {[128, 119, 111, 102, 94, 85, 77, 68, 60].map((r) => (
            <circle key={r} r={r} fill="none" stroke="#5b4b3b" strokeWidth=".8" opacity=".5" />
          ))}
          <path d="M0 0L-134 -28A137 137 0 0 1 -96 -98Z" fill="url(#gleam)" />
          <path d="M0 0L134 28A137 137 0 0 1 112 79Z" fill="#ffc983" opacity=".09" />
          <g className="vinyl">
            <circle r="48" fill={tunes[tune].label} />
            <circle r="43" fill="none" stroke="#14191c" strokeWidth="1.5" opacity=".5" />
            <text y="-18" textAnchor="middle" fontSize="19" fontWeight="700" fill="#14191c">
              {brand}
            </text>
            <path d="M-26 20H26M-17 29H17" stroke="#14191c" strokeWidth="4" />
          </g>
        </g>
        <path d="M986.5 587V573" stroke="#8f7a60" strokeWidth="7" strokeLinecap="round" />
        <path d="M985 586V573" stroke="#f0d9b5" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="arm" opacity="0" fill="none" strokeLinecap="round">
        <path d="M1154 590L1190 588L1202 612L1186 634L1156 634Z" fill="url(#plinth)" stroke="url(#plinth)" strokeWidth="5" strokeLinejoin="round" filter="url(#feather)" />
        <ellipse cx="1163" cy="576" rx="34" ry="11.5" fill="#251e18" />
        <path d="M1130 579A34 11.5 0 0 0 1196 579" stroke="#5a4835" strokeWidth=".8" opacity=".7" />
        <g transform="translate(5 9)" stroke="#000" strokeWidth="9" opacity=".4" filter="url(#soft)">
          <path className="tube" />
          <path className="shell" />
        </g>
        <path className="tube" stroke="#17120f" strokeWidth="9.5" />
        <path className="tube" stroke="#5a4a3b" strokeWidth="3" transform="translate(-1.6 -.6)" />
        <path className="shell" stroke="#1c1714" strokeWidth="13" strokeLinecap="butt" />
        <path className="needle" stroke="#75664f" strokeWidth="8.5" strokeLinecap="butt" />
      </g>
      <rect className="press" x="785" y="340" width="460" height="375" fill="transparent" onClick={onToggle} />
    </svg>
  );
}
