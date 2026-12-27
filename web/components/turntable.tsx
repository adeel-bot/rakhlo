"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { calm } from "./motion";
import { tunes } from "./record";
import { brand } from "./catalogue";

// The arm is a set of pictures rendered to match gold.webp (1672 x 941).
// docs/arm explains how to make them again if that photo changes.
const pivot = "1162.7 551.3";
const flat = 0.281; // how much the camera flattens a circle on the deck
const pose = { first: -0.5, step: 3, count: 14 };
// Degrees. 0 points at the viewer, more goes over the record.
const rest = -0.5;
const edge = 28.5;
const inner = 38.5;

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
  // The arm waits until the page itself has loaded.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if (document.readyState === "complete") {
      const soon = setTimeout(go);
      return () => clearTimeout(soon);
    }
    window.addEventListener("load", go);
    return () => window.removeEventListener("load", go);
  }, []);
  const spin = useRef<gsap.core.Tween | null>(null);
  const arm = useRef({ swing: rest });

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
    const turn = root.querySelector(".turn")!;
    const frame = root.querySelector(".pose")!;
    const draw = () => {
      const { swing } = arm.current;
      const i = Math.min(pose.count - 1, Math.max(0, Math.round((swing - pose.first) / pose.step)));
      frame.setAttribute("viewBox", (i % 7) * 200 + " " + Math.floor(i / 7) * 135 + " 200 135");
      // The nearest picture is turned the last degree or so, which keeps the swing smooth.
      const left = swing - (pose.first + i * pose.step);
      turn.setAttribute(
        "transform",
        `translate(${pivot}) scale(1 ${flat}) rotate(${left.toFixed(3)}) scale(1 ${1 / flat}) translate(${pivot
          .split(" ")
          .map((n) => -n)
          .join(" ")})`,
      );
    };
    draw();
    const spinning = spin.current!;
    const scene = gsap.timeline();
    if (playing) {
      scene
        .to(".disc", { opacity: 1, y: 0, duration: quiet ? 0 : 0.7 }, 0)
        .to(".arm", { opacity: 1, duration: 0.15 }, 0);
      if (quiet) {
        arm.current.swing = edge;
        draw();
      } else {
        spinning.play();
        scene
          .fromTo(spinning, { timeScale: 0 }, { timeScale: 1, duration: 1.4 }, 0.4)
          .to(
            arm.current,
            { swing: edge, duration: 1.1, ease: "power2.inOut", onUpdate: draw },
            0.3,
          )
          .to(arm.current, {
            swing: inner,
            duration: 150,
            ease: "none",
            onUpdate: draw,
          });
      }
    } else {
      scene
        .to(arm.current, {
          swing: rest,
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
        <linearGradient id="gleam" x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="#ffc983" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffc983" stopOpacity="0" />
        </linearGradient>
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
      <g className="arm" opacity="0">
        <image href={ready ? "/arm-plate.webp" : undefined} x="1100" y="515" width="130" height="135" />
        <g className="turn">
          <svg className="pose" x="1010" y="515" width="200" height="135" viewBox="0 0 200 135">
            <image href={ready ? "/arm-swing.webp" : undefined} width="1400" height="270" />
          </svg>
        </g>
      </g>
      <rect className="press" x="785" y="340" width="460" height="375" fill="transparent" onClick={onToggle} />
    </svg>
  );
}
