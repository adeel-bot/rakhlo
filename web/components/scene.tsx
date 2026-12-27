import Image from "next/image";
import type { CSSProperties } from "react";
import type { Product } from "./catalogue";

export function ObjectPhoto({
  item,
  size,
  small = false,
}: {
  item: Product;
  size?: string;
  small?: boolean;
}) {
  const src = (small ? "/small/" : "/") + item.id + ".webp";
  return (
    <span
      className="object"
      style={
        {
          "--img": "url(" + src + ")",
          "--ratio": item.width / item.height,
          "--size": size,
        } as CSSProperties
      }
    >
      <Image
        unoptimized
        src={src}
        alt={item.name}
        width={item.width}
        height={item.height}
        loading={small ? "lazy" : "eager"}
      />
    </span>
  );
}
