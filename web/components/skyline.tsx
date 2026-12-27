"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Product } from "./catalogue";
import { useProducts } from "./shared";
import { ObjectPhoto } from "./scene";

/** Height at a point along the shelf, read between the two nearest products. */
function heightAt(line: Product[], progress: number) {
  if (line.length < 2) return line[0]?.cm ?? 0;
  const last = line.length - 1;
  const place = progress * last;
  const i = Math.min(last - 1, Math.floor(place));
  return line[i].cm + (line[i + 1].cm - line[i].cm) * (place - i);
}
export function Skyline() {
  const line = [...useProducts()].sort((a, b) => a.cm - b.cm);
  const ruler = useRef<HTMLInputElement>(null);
  const reading = useRef<HTMLOutputElement>(null);
  function read() {
    const el = viewport.current!;
    const progress = el.scrollLeft / (el.scrollWidth - el.clientWidth || 1);
    const text = Math.round(heightAt(line, Math.min(1, Math.max(0, progress)))) + " cm";
    ruler.current!.value = String(progress * 1000);
    ruler.current!.setAttribute("aria-valuetext", text);
    reading.current!.textContent = text;
  }
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef({ start: 0, left: 0, active: false, moved: false });
  function move(direction: number) {
    const el = viewport.current!;
    el.scrollBy({ left: el.clientWidth * 0.76 * direction, behavior: "smooth" });
  }
  if (!line.length) return null;
  return (
    <section className="sky">
      <div className="skyTools">
        <output ref={reading}>{line[0]?.cm ?? 0} cm</output>
        <input
          ref={ruler}
          type="range"
          min="0"
          max="1000"
          defaultValue="0"
          aria-label="Move along the shelf by height"
          aria-valuetext={(line[0]?.cm ?? 0) + " cm"}
          onChange={(e) => {
            const el = viewport.current!;
            el.scrollLeft =
              (Number(e.target.value) / 1000) *
              (el.scrollWidth - el.clientWidth);
          }}
        />
        {[-1, 1].map((n) => (
          <button
            key={n}
            onClick={() => move(n)}
            aria-label={n === 1 ? "Taller items" : "Shorter items"}
          >
            {n === 1 ? <ArrowRight /> : <ArrowLeft />}
          </button>
        ))}
      </div>
      <div
        className="pan"
        ref={viewport}
        onScroll={read}
        tabIndex={0}
        role="region"
        aria-label="Products from shortest to tallest"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          drag.current = {
            start: e.clientX,
            left: e.currentTarget.scrollLeft,
            active: e.pointerType === "mouse",
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.active || !e.buttons) return;
          if (Math.abs(e.clientX - d.start) > 5) {
            e.currentTarget.setPointerCapture(e.pointerId);
            d.moved = true;
            e.currentTarget.scrollLeft = d.left + d.start - e.clientX;
          }
        }}
        onPointerUp={() => {
          drag.current.active = false;
        }}
        onClickCapture={(e) => {
          if (e.detail && drag.current.moved) e.preventDefault();
        }}
      >
        <div className="lineup">
          <h2>
            From {line[0].cm} cm
            <br />
            to {line.at(-1)!.cm} cm.
          </h2>
          {line.map((p) => (
            <Link key={p.id} href={"/product/" + p.id} draggable={false}>
              <ObjectPhoto
                small
                item={p}
                size={
                  "calc(var(--cm) * " + (p.id === "pen" ? 1.44 : p.cm) + ")"
                }
              />
              <span>
                {p.name}
                <br />
                {p.cm} cm
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
