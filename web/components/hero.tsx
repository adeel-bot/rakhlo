"use client";
import Link from "next/link";
import { Package, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { ObjectPhoto } from "./scene";
import { useGroups } from "./shop-menu";
import { Logo } from "./logo";
import { money, pick } from "./catalogue";
import { Keep, Tag, useBag, useProducts } from "./shared";
export function Header() {
  const groups = useGroups();
  const { count } = useBag();
  return (
    <header>
      <Link href="/" className="brand">
        <Logo />
      </Link>
      {/* On the shelf the box is already there. From other pages, #search asks the shelf to focus it. */}
      <Link aria-label="Search" href="/shelf#search"
        onClick={(e) => {
          const box = document.querySelector<HTMLInputElement>(".shelfSearch input");
          if (!box || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          box.focus();
        }}>
        <Search size={21} strokeWidth={1.75} />
      </Link>
      <nav>
        {groups.map((g) => (
          <Link key={g} href={"/shelf/" + encodeURIComponent(g)}>
            {g}
          </Link>
        ))}
      </nav>
      <Link href="/orders" aria-label="My orders" className="headerOrders">
        <Package size={21} strokeWidth={1.75} aria-hidden />
        <span>My orders</span>
      </Link>
      <Link href="/account" aria-label="Account">
        <UserRound size={21} strokeWidth={1.75} />
      </Link>
      <Link href="/counter">On your counter ({count})</Link>
    </header>
  );
}
export function Hero() {
  const [index, setIndex] = useState(0);
  const { bag } = useBag();
  const products = useProducts();
  const featured = ["lamp", "vase", "mug"].map((id) => pick(products, id));
  const item = featured[index],
    next = featured[(index + 1) % 3];
  const size = (cm: number) => "max(56px,calc(var(--scale) * " + cm + " / 46))";
  return (
    <section className="stage hero">
      <Header />
      <div className="pitch">
        <h1>
          Open it first.
          <br />
          Pay after.
        </h1>
        <p>
          Your order arrives in a box you open in front of the rider. If
          something is wrong, hand it back.
        </p>
      </div>
      <Link className="heroItem" href={"/product/" + item.id}>
        <ObjectPhoto item={item} size={size(item.cm)} />
        {!!bag[item.id] && <Tag />}
      </Link>
      <button
        className="plain peek"
        aria-label={"Show " + next.name}
        onClick={() => setIndex((index + 1) % 3)}
      >
        <ObjectPhoto item={next} size={size(next.cm)} />
      </button>
      <div className="ticket">
        <div>
          <Link href={"/product/" + item.id} className="name">
            {item.name}
          </Link>
          <div>{money(item.price)}</div>
        </div>
        <Keep item={item} />
      </div>
    </section>
  );
}
