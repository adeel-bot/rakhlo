"use client";
import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
export const calm = "(prefers-reduced-motion: reduce)";
let lenis: Lenis | null = null;

export function glideTo(y: number, done?: () => void) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2, onComplete: done });
  else {
    window.scrollTo({ top: y });
    done?.();
  }
}

/** Smooth wheel scrolling, driven by GSAP's clock so pinned scenes stay in step. */
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const smooth = new Lenis({
        lerp: 0.11,
        anchors: true,
        stopInertiaOnNavigate: true,
        // An open dialog locks the page, so leave the wheel to the browser.
        prevent: () => document.body.hasAttribute("data-scroll-locked"),
      });
      const tick = (time: number) => smooth.raf(time * 1000);
      lenis = smooth;
      smooth.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        smooth.destroy();
        lenis = null;
      };
    });
    return () => media.revert();
  }, []);
  return null;
}

/**
 * Fades the lamp-on photo over the lamp-off photo from the same camera, so the
 * light on the stone, the wall and the shade all change together.
 */
export function useLamp(
  photo: RefObject<HTMLElement | null>,
  lit: boolean,
  delay = 0,
) {
  useEffect(() => {
    const el = photo.current;
    if (!el) return;
    if (window.matchMedia(calm).matches) {
      gsap.set(el, { opacity: lit ? 1 : 0 });
      return;
    }
    const light = gsap.timeline({ delay: lit ? delay : 0 });
    if (lit)
      light
        .to(el, { opacity: 0.2, duration: 0.14, ease: "power1.out" })
        .to(el, { opacity: 0.08, duration: 0.22, ease: "power1.inOut" })
        .to(el, { opacity: 1, duration: 2.6, ease: "power2.inOut" })
        .to(el, {
          opacity: 0.8,
          duration: 3.6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
    else light.to(el, { opacity: 0, duration: 1.3, ease: "power2.out" });
    const seen = new IntersectionObserver(([entry]) =>
      light.paused(!entry.isIntersecting),
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      light.kill();
    };
  }, [photo, lit, delay]);
}
