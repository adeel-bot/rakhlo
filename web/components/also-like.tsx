"use client";

import Link from "next/link";
import { money, type Product } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Keep, Tag, useBag } from "./shared";
import "./also-like.css";

export function AlsoLike({ group, items }: { group: string; items: Product[] }) {
  const { bag } = useBag();
  if (!items.length) return null;

  return (
    <section className="also-like" aria-labelledby="also-like-title">
      <div className="also-like-head">
        <h2 id="also-like-title">You may also like.</h2>
        <Link href={`/shelf/${encodeURIComponent(group)}`}>See all in {group}</Link>
      </div>
      <ul className="also-like-grid" data-count={items.length}>
        {items.map((item, index) => (
          <li className={index === 0 && items.length >= 3 ? "also-like-feature" : undefined} key={item.id}>
            <Link href={`/product/${item.id}`} className="also-like-scene" aria-label={item.name}>
              <ObjectPhoto item={item} small size="min(65cqh, calc(77cqw / var(--ratio)))" />
              {!!bag[item.id] && <Tag />}
            </Link>
            <div className="also-like-label">
              <div>
                <Link href={`/product/${item.id}`}>{item.name}</Link>
                <span>{money(item.price)}</span>
              </div>
              <Keep item={item} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
