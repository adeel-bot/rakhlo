"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { money } from "./catalogue";
import { lowStock } from "../server/choices";
import type { InventoryRow, Sales } from "../server/sales";
import type { Ending } from "../server/tally";

/* Sales: an order is a sale only once the customer keeps the item. The strip
   is everything that was ordered, cut into how it ended, so it always adds up.
   Stock: one mark for every piece on the shelf. */

const parts: [Ending, string][] = [
  ["kept", "Kept"],
  ["onTheWay", "On the way"],
  ["back", "Sent back at the door"],
  ["refunded", "Refunded later"],
  ["cancelled", "Cancelled"],
];
const ranges = [
  ["7", "7 days"],
  ["30", "30 days"],
  ["all", "All time"],
] as const;
const label = (key: string) =>
  new Date(key.length === 7 ? key + "-01" : key).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    ...(key.length === 7 ? { month: "short", year: "numeric" } : { day: "numeric", month: "short" }),
  });
/** A round number at or above the tallest bar, for the top of the chart. */
function roundUp(n: number) {
  const size = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((x) => x * size).find((x) => x >= n)!;
}
const Item = ({ id, name, note }: { id: string; name: string; note: string }) => (
  <span className="itemCell">
    <Image src={"/small/" + id + ".webp"} alt="" width={56} height={56} unoptimized />
    <span>
      {name}
      <small>{note}</small>
    </span>
  </span>
);

export function SalesPage({ sales }: { sales: Sales }) {
  const top = Math.max(...sales.bars.map((b) => b.amount));
  const ceiling = top ? roundUp(top) : 0;
  return (
    <main className="desk figures">
      <div className="between">
        <h1>Sales</h1>
        <nav className="pick" aria-label="Period">
          {ranges.map(([key, name]) => (
            <Link key={key} href={"/admin/sales/" + key} aria-current={sales.range === key ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
      {!sales.ordered ? (
        <p className="quiet">No orders in this time.</p>
      ) : (
        <>
          <section className="ending" aria-label="Where every order ended">
            <p className="total">
              <strong>{money(sales.parts.kept)}</strong>
              <span>
                kept, of {money(sales.ordered)} in {sales.orders} {sales.orders === 1 ? "order" : "orders"}
                {sales.before !== null && <small>{money(sales.before)} the {sales.range} days before</small>}
              </span>
            </p>
            <div className="strip" aria-hidden="true">
              {parts.map(
                ([key]) => sales.parts[key] > 0 && <i key={key} className={key} style={{ flexGrow: sales.parts[key] }} />,
              )}
            </div>
            <dl>
              {parts.map(([key, name]) => (
                <div key={key}>
                  <dt>
                    <i className={key} aria-hidden="true" />
                    {name}
                  </dt>
                  <dd>{money(sales.parts[key])}</dd>
                </div>
              ))}
            </dl>
          </section>
          {top > 0 && (
            <section aria-label="Kept, by the day it was ordered">
              <h2>{sales.range === "all" ? "Kept, by month ordered" : "Kept, by day ordered"}</h2>
              <div className="chart">
                <span className="ceiling">{money(ceiling)}</span>
                <ol style={{ gap: sales.bars.length > 12 ? "3px" : "8px" }}>
                  {sales.bars.map(({ key, amount }) => (
                    <li key={key} tabIndex={0} aria-label={label(key) + ", " + money(amount)}>
                      <i style={{ height: (amount / ceiling) * 100 + "%" }} />
                      <span aria-hidden="true">
                        {label(key)} <b>{money(amount)}</b>
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="ends" aria-hidden="true">
                  <span>{label(sales.bars[0].key)}</span>
                  {sales.bars.length > 1 && <span>{label(sales.bars.at(-1)!.key)}</span>}
                </div>
              </div>
            </section>
          )}
          {sales.products.length > 0 && (
            <section>
              <h2>By product</h2>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Kept</th>
                    <th>Came back</th>
                    <th>Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Item id={p.id} name={p.name} note={p.shop} />
                      </td>
                      <td>{p.sold}</td>
                      <td>{p.back}</td>
                      <td>{money(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </main>
  );
}

const most = 20;
function Marks({ stock }: { stock: number }) {
  if (!stock) return <strong className="out">Sold out</strong>;
  return (
    <span className={"marks" + (stock <= lowStock ? " low" : "")}>
      <b>{stock}</b>
      <span aria-hidden="true">
        {Array.from({ length: Math.min(stock, most) }, (_, i) => (
          <i key={i} />
        ))}
        {stock > most && "+"}
      </span>
    </span>
  );
}
export function InventoryPage({ rows }: { rows: InventoryRow[] }) {
  const [shown, show] = useState("All");
  const views: Record<string, InventoryRow[]> = {
    All: rows,
    "Running low": rows.filter((p) => p.stock > 0 && p.stock <= lowStock),
    "Sold out": rows.filter((p) => !p.stock),
  };
  const sum = (of: (p: InventoryRow) => number) => rows.reduce((total, p) => total + of(p), 0);
  return (
    <main className="desk figures">
      <div className="between">
        <h1>Stock</h1>
        <div className="pick" role="group" aria-label="Show">
          {Object.entries(views).map(([name, found]) => (
            <button key={name} aria-pressed={shown === name} onClick={() => show(name)}>
              {name} {found.length}
            </button>
          ))}
        </div>
      </div>
      <p className="total">
        <strong>{sum((p) => p.stock).toLocaleString("en-US")}</strong>
        <span>
          pieces on the shelf, worth {money(sum((p) => p.stock * p.price))}
          <small>{sum((p) => p.held)} more in open orders</small>
        </span>
      </p>
      {views[shown].length ? (
        <table className="inventory">
          <thead>
            <tr>
              <th>Item</th>
              <th>On the shelf</th>
              <th>In orders</th>
              <th>Kept, 30 days</th>
              <th>Worth</th>
            </tr>
          </thead>
          <tbody>
            {views[shown].map((p) => (
              <tr key={p.id}>
                <td>
                  <Item id={p.id} name={p.name} note={p.group + " · " + p.shop + (p.listed ? "" : " · Hidden")} />
                </td>
                <td>
                  <Marks stock={p.stock} />
                </td>
                <td>{p.held}</td>
                <td>{p.sold}</td>
                <td>{money(p.stock * p.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="quiet">Nothing is {shown.toLowerCase()}.</p>
      )}
    </main>
  );
}
