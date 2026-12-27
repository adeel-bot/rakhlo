"use client";
import { useState } from "react";
import Link from "next/link";
import { groups, money, pick, type Product } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Keep, Tag, useBag, useProducts, Bench, Popup } from "./shared";

const perRow = 6;
function drawnWidth(p: Product) {
  return p.id === "pen" ? p.cm : (p.cm * p.width) / p.height;
}
export function Shelf({ initial = "" }: { initial?: string }) {
  const [query, search] = useState(""),
    [group, filter] = useState(initial),
    [order, sort] = useState("Shelf order");
  const { bag } = useBag();
  const products = useProducts();
  const list = groups
    .flatMap((g) => products.filter((p) => p.group === g))
    .filter(
      (p) =>
        (!group || group === p.group) &&
        [p.name, p.material, p.group]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  if (order !== "Shelf order")
    list.sort(
      (a, b) => (a.price - b.price) * (order === "Lowest price" ? 1 : -1),
    );
  const shown = list;
  return (
    <section className="shelf">
      <div className="between">
        <h1>The shelves</h1>
        <input
          type="search"
          aria-label="Search the shelves"
          placeholder="Search by name or material"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="between">
        <nav className="row">
          {["", ...groups].map((g) => (
            <button
              key={g}
              className="plain"
              aria-pressed={g === group}
              onClick={() => filter(g)}
            >
              {g || "All"}
            </button>
          ))}
        </nav>
        <select
          aria-label="Sort by price"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          {["Shelf order", "Lowest price", "Highest price"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <small aria-live="polite">
        {shown.length} {shown.length === 1 ? "item" : "items"}
      </small>
      {!shown.length && (
        <div className="empty">
          <h2>Nothing here for “{query}”.</h2>
          <p>Try a material like steel or choose another group.</p>
          <button
            onClick={() => {
              search("");
              filter("");
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
      <div className="ledgeList">
        {Array.from({ length: Math.ceil(shown.length / perRow) }, (_, i) => {
          const row = shown.slice(i * perRow, (i + 1) * perRow);
          return (
            <div
              className="ledge"
              key={i}
              style={
                {
                  "--count": Math.max(row.length, 4),
                  "--part": (i * 37) % 100 + "%",
                  "--tall": Math.max(...row.map((p) => p.cm)),
                  "--wide": Math.max(...row.map(drawnWidth)),
                } as React.CSSProperties
              }
            >
              {row.map((p, j) => (
                <article
                  key={p.id}
                  style={
                    {
                      "--pairWidth": Math.max(
                        ...row
                          .slice(j - (j % 2), j - (j % 2) + 2)
                          .map(drawnWidth),
                      ),
                      "--pair": Math.max(
                        ...row
                          .slice(j - (j % 2), j - (j % 2) + 2)
                          .map((x) => x.cm),
                      ),
                    } as React.CSSProperties
                  }
                >
                  <Link className="stand" href={"/product/" + p.id}>
                    <ObjectPhoto
                      small
                      item={p}
                      size={
                        p.id === "pen"
                          ? "calc(1.45 * var(--unit))"
                          : "calc(" + p.cm + " * var(--unit))"
                      }
                    />
                    {!!bag[p.id] && <Tag />}
                  </Link>
                  <div className="edgeLabel">
                    <Link href={"/product/" + p.id}>
                      {p.name}
                      <span>{money(p.price)}</span>
                    </Link>
                    <Keep item={p} />
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </div>
    </section>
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
        <Link href={"/shelf/" + item.group}>Back to {item.group}</Link>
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
