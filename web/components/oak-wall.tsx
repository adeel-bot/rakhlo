"use client";

import Link from "next/link";
import { money } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Keep, Tag, useBag, useProducts } from "./shared";
import { useGroups } from "./shop-menu";
import "./oak-wall.css";

// Widths as a percentage of the clear space between uprights.
const widths: Record<string, number> = {
  lamp: 52, kettle: 62, pack: 62, vase: 44,
  radio: 74, trainers: 82, phones: 55, board: 36,
};
const featured = Object.keys(widths);

export function OakWall() {
  const products = useProducts();
  const groups = useGroups();
  const { bag } = useBag();
  if (!products.length) return null;

  const available = products.filter(item => item.stock > 0);
  const extras = available.filter(item => !featured.includes(item.id)).values();
  const bays = featured.map(id =>
    available.find(item => item.id === id) ?? extras.next().value,
  );

  return (
    <section className="oak">
      <div className="oak-heading">
        <h2>From our shelves.</h2>
        <nav aria-label="Browse shelves">
          {groups.map(group => (
            <Link key={group} href={"/shelf/" + encodeURIComponent(group)}>{group}</Link>
          ))}
          <Link href="/shelf">See all {products.length}</Link>
        </nav>
      </div>
      <div className="oak-wall">
        {[[0, 1, 4, 5], [2, 3, 6, 7]].map(half => (
          <div className="oak-half" key={half[0]}>
            {half.map(index => {
              const item = bays[index];
              if (!item) return <div key={index} />;
              const href = "/product/" + item.id;
              return (
                <div className="oak-bay" key={item.id}>
                  <Link className="oak-photo" href={href}>
                    <ObjectPhoto small item={item} size={`min(100%, calc(${(widths[item.id] ?? 72) * 0.47}cqw / var(--ratio)))`} />
                    {!!bag[item.id] && <Tag />}
                  </Link>
                  <div className="oak-label">
                    <Link href={href}>{item.name}</Link>
                    <span>{money(item.price)}</span>
                    <Keep item={item} />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
