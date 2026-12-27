"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { ShelfAddress, ShelfContent, type ShelfProps } from "./shelf-controls";
import { money, pick, type Product } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Keep, Tag, useBag, useProducts, Bench, Popup } from "./shared";

export function Shelf(props: ShelfProps) {
  return (
    <Suspense fallback={<ShelfContent {...props} />}>
      <ShelfAddress {...props} />
    </Suspense>
  );
}
export function ProductView({ item }: { item: Product }) {
  const [compare, set] = useState(false);
  const { bag } = useBag();
  const products = useProducts();
  const reference = pick(products, item.id === "mug" ? "lamp" : "mug");
  const objects = compare ? [item, reference] : [item];
  const max = Math.max(...objects.map((p) => p.cm));
  const width = objects.reduce(
    (sum, p) => sum + (p.id === "pen" ? p.cm : (p.cm * p.width) / p.height),
    0,
  );
  const height = (p: Product) => {
    const cm = p.id === "pen" ? (p.cm * p.height) / p.width : p.cm;
    return (
      "min(" +
      (48 * cm) / max +
      "svh,calc(var(--space) * " +
      cm / width +
      "),calc(var(--max-object) * " +
      cm / max +
      "))"
    );
  };
  const [quantity, setQuantity] = useState(1);
  return (
    <main className="detail">
      <Bench>
        <div className="relative">
          <ObjectPhoto item={item} size={height(item)} />
          {!!bag[item.id] && <Tag />}
        </div>
        {compare && <ObjectPhoto item={reference} size={height(reference)} />}
      </Bench>
      <section className="copy">
        <Link href={"/shelf/" + encodeURIComponent(item.group)}>Back to {item.group}</Link>
        <h1>{item.name}</h1>
        <div className="plate">
          <div className="between">
            <div className="name">{money(item.price)}</div>
            <small>{item.stock ? item.stock + " in stock" : "Sold out"}</small>
          </div>
          <div className="row">
            {item.stock > 0 && !bag[item.id] && (
              <select
                aria-label="Quantity"
                className="qty"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              >
                {Array.from({ length: Math.min(5, item.stock) }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            )}
            <Keep item={item} quantity={quantity} />
            <button
              className="plain"
              aria-pressed={compare}
              onClick={() => set(!compare)}
            >
              {compare ? "Hide " + reference.name : "See its size"}
            </button>
          </div>
        </div>
        <div className="between facts">
        <p>
          {compare
            ? "Beside the " + reference.name + " (" + reference.cm + " cm)."
            : "One size · " +
              item.cm +
              (item.id === "pen" ? " cm long" : " cm high")}
        </p>
        <Popup title="See detail">
          <div className="crop">
            <ObjectPhoto item={item} size="135%" />
          </div>
        </Popup>
        </div>
        <ul>
          <li>{item.material}</li>
          <li>Open in front of the rider before paying.</li>
          <li>Request a return within 7 days of acceptance.</li>
        </ul>
      </section>
    </main>
  );
}
