"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { groups, money, pick } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Parcel, useProducts } from "./shared";
import { totalPrice } from "./totals";

const uses = [
  "my home",
  "my kitchen",
  "the road",
  "my wardrobe",
  "listening",
  "my desk",
];
const limits = [2500, 5000, 10000, 20000, 40000, 60000];
function Choice({
  label,
  options,
  index,
  select,
}: {
  label: string;
  options: string[];
  index: number;
  select: (n: number) => void;
}) {
  return (
    <span className="choice">
      {options[index]}
      <ChevronDown aria-hidden="true" strokeWidth={1.75} />
      <select
        aria-label={label}
        value={options[index]}
        onChange={(e) => select(e.target.selectedIndex)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </span>
  );
}
export function Ask() {
  const products = useProducts();
  const [group, setGroup] = useState(1),
    [budget, setBudget] = useState(1);
  const available = products
    .filter((p) => p.group === groups[group] && p.stock)
    .sort((a, b) => a.price - b.price);
  const matches = available.filter((p) => p.price < limits[budget]).slice(0, 3);
  const closest = available.length ? available : [pick(products, "mug")];
  const shown = matches.length ? matches : closest.slice(0, 1);
  const scale = Math.max(
    ...shown.map((p) =>
      p.id === "pen" ? p.cm : Math.max(p.cm, (p.cm * p.width) / p.height),
    ),
  );
  return (
    <section className="ask stage">
      <h2>
        Something for{" "}
        <Choice
          label="What do you need?"
          options={uses}
          index={group}
          select={setGroup}
        />
        <br /> under{" "}
        <Choice
          label="Budget"
          options={limits.map(money)}
          index={budget}
          select={setBudget}
        />
        .
      </h2>
      <p role="status">
        {matches.length
          ? ""
          : "Nothing under " +
            money(limits[budget]) +
            ". The closest is " +
            shown[0].name +
            "."}
      </p>
      <div className="suggestions">
        {shown.map((p) => (
          <Link key={p.id} href={"/product/" + p.id}>
            <ObjectPhoto
              small
              item={p}
              size={
                "min(" +
                (34 * p.cm) / scale +
                "svh," +
                ((shown.length === 3 ? 27 : 44) * p.cm) / scale +
                "vw)"
              }
            />
            <span>
              {p.name}
              <br />
              {money(p.price)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Bill() {
  const products = useProducts();
  const example = ["vase", "tote", "phones"].map((id) => pick(products, id));
  const [wrong, mark] = useState<string[]>([]);
  const kept = example.filter((p) => !wrong.includes(p.id));
  const total = totalPrice(kept);
  return (
    <section className="trial stage">
      <div className="bill">
        <h2>Open the box.</h2>
        <p>Try this example. Check each item before you pay.</p>
        {example.map((p) => (
          <fieldset key={p.id}>
            <legend>
              {p.name} · {money(p.price)}
            </legend>
            {["It’s right", "Something’s wrong"].map((label, i) => (
              <label key={label}>
                <input
                  type="radio"
                  name={"check-" + p.id}
                  checked={wrong.includes(p.id) === !!i}
                  onChange={() =>
                    mark(
                      i ? [...wrong, p.id] : wrong.filter((id) => id !== p.id),
                    )
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
        ))}
        <h3 aria-live="polite">
          {total
            ? "You pay " + money(total) + " for what you keep."
            : "You pay nothing."}
        </h3>
      </div>
      <Parcel lazy state="open" items={kept} />
    </section>
  );
}
