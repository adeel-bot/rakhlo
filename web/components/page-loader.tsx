"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { StringLoader } from "./string-loader";

export const Waiting = createContext<() => () => void>(() => () => {});

export function PageLoader({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"idle" | "running" | "leaving">("idle");
  const pending = useRef(0);
  const delay = useRef<number>(0);

  const begin = useCallback(() => {
    if (++pending.current === 1) {
      delay.current = window.setTimeout(() => setPhase("running"), 150);
    }
    return () => {
      if (--pending.current) return;
      clearTimeout(delay.current);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPhase("idle");
      }
    };
  }, []);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => {
      if (motion.matches && !pending.current) setPhase("idle");
    };
    motion.addEventListener("change", changed);
    return () => {
      clearTimeout(delay.current);
      motion.removeEventListener("change", changed);
    };
  }, []);

  return (
    <Waiting.Provider value={begin}>
      {children}
      {phase !== "idle" && (
        <div
          className="page-loader"
          data-leaving={phase === "leaving" || undefined}
          onAnimationIteration={(event) => {
            if (event.animationName === "tighten" && !pending.current) setPhase("leaving");
          }}
          onAnimationEnd={(event) => {
            if (event.animationName === "leave-counter") setPhase("idle");
          }}
        >
          <StringLoader />
        </div>
      )}
    </Waiting.Provider>
  );
}
