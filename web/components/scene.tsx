"use client";
import Image from "next/image";
import type { CSSProperties } from "react";
import type { Product } from "./catalogue";

/**
 * Gives the shadow its picture once the photo is here. CSS pictures ignore
 * lazy loading, so naming it earlier would fetch every photo on the page.
 */
export function shareWithShadow(name: string) {
  return (img: HTMLImageElement | null) => {
    if (!img) return;
    const share = () =>
      img.parentElement?.style.setProperty(name, "url(" + img.getAttribute("src") + ")");
    if (img.complete && img.naturalWidth) share();
    img.addEventListener("load", share);
    return () => img.removeEventListener("load", share);
  };
}
const toObject = shareWithShadow("--img");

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
          ...(small ? {} : { "--img": "url(" + src + ")" }),
          "--ratio": item.width / item.height,
          "--size": size,
        } as CSSProperties
      }
    >
      <Image
        ref={small ? toObject : undefined}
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
