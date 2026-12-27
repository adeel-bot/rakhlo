"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { money } from "./catalogue";
import { useBag, useProducts } from "./shared";
import { totalPrice } from "./totals";
import "./desk-set.css";

// Coordinates on the original 1800 × 1350 photo.
const spots = [
  { id: "desk", x: 41.3, y: 23.9 },
  { id: "keys", x: 38.1, y: 77 },
  { id: "book", x: 85, y: 85 },
  { id: "pen", x: 71, y: 76.5 },
  { id: "mug", x: 85.6, y: 55.4 },
];
const counts = ["", "one", "two", "three", "four", "five"];

export function DeskSet() {
  const products = useProducts();
  const { bag, keepAll } = useBag();
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const active = hovered ?? focused;
  const rows = spots.flatMap((spot) => {
    const item = products.find(({ id }) => id === spot.id);
    return item ? [{ ...spot, item }] : [];
  });
  const available = rows.map(({ item }) => item).filter((item) => item.stock >= 1);
  if (available.length < 2) return null;

  const remaining = available.filter(({ id }) => !bag[id]);
  function highlight(id: string) {
    return {
      "data-active": active === id || undefined,
      onMouseEnter: () => setHovered(id),
      onMouseLeave: () => setHovered(undefined),
      onFocus: () => setFocused(id),
      onBlur: () => setFocused(undefined),
    };
  }

  return (
    <section className="desk-set" aria-labelledby="desk-set-title">
      <div className="desk-set-photo">
        <div className="desk-set-image">
          <Image
            fill
            sizes="(max-width: 860px) 100vw, 68vw"
            src="/home/set.webp"
            alt="A lit desk lamp, green keyboard, brass pen, cloth notebook and speckled mug on a stone counter"
          />
          {rows.map(({ id, x, y, item }) => (
            <Link
              key={id}
              href={`/product/${id}`}
              aria-label={item.name}
              className="desk-set-dot"
              style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}
              {...highlight(id)}
            />
          ))}
        </div>
      </div>
      <div className="desk-set-list">
        <h2 id="desk-set-title">The evening desk.</h2>
        <ul>
          {rows.map(({ id, item }) => (
            <li key={id}>
              <Link href={`/product/${id}`} className="desk-set-row" {...highlight(id)}>
                <Image
                  unoptimized
                  loading="lazy"
                  src={`/small/${id}.webp`}
                  width={item.width}
                  height={item.height}
                  alt=""
                />
                <span>{item.name}</span>
                <span className="desk-set-price">{item.stock ? money(item.price) : "Sold out"}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="desk-set-total">
          <strong>{money(totalPrice(available))}</strong>
          {remaining.length ? (
            <button onClick={() => keepAll(available)}>
              {remaining.length === available.length
                ? `Keep all ${counts[remaining.length]}`
                : `Keep the other ${remaining.length}`}
            </button>
          ) : (
            <Link className="btn" href="/counter">On your counter</Link>
          )}
        </div>
      </div>
    </section>
  );
}
