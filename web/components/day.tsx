"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Disc3, Pause, SkipForward } from "lucide-react";
import { calm, glideTo, useLamp } from "./motion";
import { playRecord, tunes } from "./record";
import { Turntable } from "./turntable";

const hours = [
  ["7 am", "morning", "Put the kettle on.", "Steel kettle and speckled mug in early sunlight"],
  ["1 pm", "noon", "A pair of shoes and a bag to go.", "Canvas backpack and white trainers at midday"],
  ["6 pm", "gold", "Put a record on.", "Turntable and headphones in golden light"],
  ["11 pm", "night", "One more page before bed.", "Cobalt lamp lighting the counter"],
] as const;
const photos = {
  morning: "/r3/morning.webp",
  noon: "/r3/noon.webp",
  gold: "/gold.webp",
  night: "/r3/night-on.webp",
};
const evening = 2;

export function Day() {
  const [index, setIndex] = useState(0);
  const [tune, setTune] = useState(0);
  const [playing, setPlaying] = useState(false);
  const section = useRef<HTMLElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const jumping = useRef(false);
  const [time, scene, line] = hours[index];

  const show = useCallback((i: number) => {
    setIndex(i);
    if (i !== evening) setPlaying(false);
  }, []);

  // Scrolling moves the clock. On phones and with reduced motion the hours are buttons only.
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
      () => {
        trigger.current = ScrollTrigger.create({
          trigger: section.current,
          start: "center center",
          end: () => "+=" + window.innerHeight * 2.8,
          pin: true,
          onUpdate: ({ progress }) => {
            if (!jumping.current) show(Math.min(3, Math.floor(progress * 4)));
          },
        });
        return () => {
          trigger.current = null;
        };
      },
    );
    return () => media.revert();
  }, [show]);

  useEffect(() => {
    const layers = gsap.utils.toArray<HTMLElement>(".hour", section.current);
    const still = window.matchMedia(calm).matches;
    const fade = gsap.timeline();
    layers.forEach((layer, i) => {
      gsap.set(layer, { zIndex: i === index ? -1 : -2 });
      if (i === index)
        fade.to(layer, { opacity: 1, duration: still ? 0 : 1.3, ease: "power1.inOut" }, 0);
      else fade.set(layer, { opacity: 0 }, still ? 0 : 1.3);
    });
    return () => void fade.kill();
  }, [index]);
  useLamp(lamp, scene === "night", 0.9);

  useEffect(() => {
    if (!playing) return;
    const lift = playRecord(tune);
    const stop = () => setPlaying(false);
    const hidden = () => document.hidden && stop();
    const away = new IntersectionObserver(
      ([entry]) => !entry.isIntersecting && stop(),
      { threshold: 0.15 },
    );
    away.observe(section.current!);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      lift();
      away.disconnect();
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [playing, tune]);

  function choose(i: number) {
    show(i);
    const st = trigger.current;
    if (!st) return;
    jumping.current = true;
    glideTo(st.start + ((i + 0.5) / 4) * (st.end - st.start), () => {
      jumping.current = false;
    });
  }

  return (
    <div>
      <section
        ref={section}
        className="day"
        data-hour={scene}
        aria-label="A day on the counter"
      >
        {hours.map(([, image, , description], i) => (
          <div
            key={image}
            className={"hour " + image}
            aria-hidden={i !== index}
            style={i ? { opacity: 0 } : undefined}
          >
            <div className="hourPhoto">
              <div className="frame">
                {image === "night" && (
                  <Image fill sizes="100vw" quality={90} src="/off.webp" alt="" />
                )}
                <div className="frameLight" ref={image === "night" ? lamp : undefined}>
                  <Image fill sizes="100vw" quality={90} src={photos[image]} alt={description} />
                </div>
                {i === evening && (
                  <Turntable
                    tune={tune}
                    playing={playing}
                    onToggle={() => index === evening && setPlaying(!playing)}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
        <div className="hourWords" aria-live="polite">
          <h2>{time}</h2>
          <p>{line}</p>
        </div>
        <nav aria-label="Time of day">
          {hours.map(([hour], i) => (
            <button
              key={hour}
              className="plain"
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              {hour}
            </button>
          ))}
        </nav>
        <div className="player" data-on={index === evening} inert={index !== evening}>
          <button onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={20} strokeWidth={1.75} /> : <Disc3 size={20} strokeWidth={1.75} />}
            {playing ? "Lift the needle" : "Play the record"}
          </button>
          <button className="plain" onClick={() => setTune((tune + 1) % tunes.length)}>
            {tunes[tune].name}
            <SkipForward size={18} strokeWidth={1.75} aria-hidden />
            <span className="sr-only">, next record</span>
          </button>
        </div>
      </section>
    </div>
  );
}
