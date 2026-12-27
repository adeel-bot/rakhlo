import Link from "next/link";
import { money, type Product } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { Keep, Tag, useBag } from "./shared";

const perRow = 6;
function drawnWidth(p: Product) {
  return p.id === "pen" ? p.cm : (p.cm * p.width) / p.height;
}
export function Ledges({ shown }: { shown: Product[] }) {
  const { bag } = useBag();
  return (
    <>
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
                <div className="displaySpace">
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
                </div>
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
    </>
  );
}
