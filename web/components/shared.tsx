"use client";
import { totalPrice } from "./totals";
import { addUnkept, emptyBag, readBag, watchBag, writeBag } from "./bag";
import { createContext, useContext, useId, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { AlertDialog, Dialog } from "radix-ui";
import { toast } from "sonner";
import { products, money, type Product } from "./catalogue";
import { ObjectPhoto, shareWithShadow } from "./scene";
type Bag = Record<string, number>;
const BagContext = createContext<{
  products: Product[];
  bag: Bag;
  change: (item: Product, n: number) => void;
  keepAll: (items: Product[]) => void;
  clear: () => void;
} | null>(null);
export function Store({
  catalogue,
  children,
}: {
  catalogue: Product[];
  children: React.ReactNode;
}) {
  const bag = useSyncExternalStore(watchBag, readBag, emptyBag);
  function change(item: Product, n: number) {
    if (n < 0 || (n > Math.min(5, item.stock) && n >= (bag[item.id] ?? 0))) return;
    writeBag({ ...bag, [item.id]: n });
    toast.success(
      n ? item.name + " on your counter × " + n : item.name + " put back",
    );
  }
  function keepAll(items: Product[]) {
    const { next, added } = addUnkept(readBag(), items);
    if (!added) return;
    writeBag(next);
    toast.success(`${added} ${added === 1 ? "thing" : "things"} on your counter`);
  }
  return (
    <BagContext.Provider
      value={{ products: catalogue, bag, change, keepAll, clear: () => writeBag({}) }}
    >
      {children}
    </BagContext.Provider>
  );
}
export const useProducts = () => useContext(BagContext)!.products;
export function useBag() {
  const { products, bag, change, keepAll, clear } = useContext(BagContext)!;
  const items = products.filter((p) => bag[p.id] > 0);
  return {
    bag,
    items,
    change,
    keepAll,
    clear,
    count: Object.values(bag).reduce((sum, n) => sum + n, 0),
    total: totalPrice(items, bag),
  };
}
export function Keep({
  item,
  quantity = 1,
}: {
  item: Product;
  quantity?: number;
}) {
  const { change, bag } = useBag();
  return bag[item.id] ? (
    <Link className="btn" href="/counter">
      Kept ({bag[item.id]})
    </Link>
  ) : (
    <button disabled={!item.stock} onClick={() => change(item, quantity)}>
      {item.stock ? "Keep it" : "Sold out"}
    </button>
  );
}
export function Confirm({
  action,
  what,
  onConfirm,
  detail = "This cannot be undone.",
  calm = false,
}: {
  /** For a confirmed step that is not destructive. */
  calm?: boolean;
  action: string;
  what: string;
  onConfirm: () => void;
  detail?: string;
}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className={calm ? undefined : "danger"}>{action}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="veil" />
        <AlertDialog.Content className="modal">
          <AlertDialog.Title>{action}?</AlertDialog.Title>
          <AlertDialog.Description>
            {what}. {detail}
          </AlertDialog.Description>
          <div className="row">
            <AlertDialog.Cancel className="plain">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action
              className={calm ? undefined : "danger"}
              onClick={onConfirm}>
              {action}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
export function Popup({
  title,
  label,
  open,
  onOpenChange,
  busy,
  children,
}: {
  title: string;
  label?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  busy?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger aria-label={label}>{title}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          <Dialog.Title>{label ?? title}</Dialog.Title>
          {children}
          <Dialog.Close disabled={busy} className="plain">Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Tag() {
  return (
    <Image
      loading="eager"
      className="tag"
      src="/tag.webp"
      alt="Kept"
      width={346}
      height={965}
      unoptimized
    />
  );
}
const toParcel = shareWithShadow("--box");
export const sample = products.slice(0, 2);
export function Parcel({
  state = "tied",
  items = sample,
  lazy = false,
}: {
  lazy?: boolean;
  state?: "tied" | "loose" | "open" | "empty";
  items?: Product[];
}) {
  const src = "/" + (state === "empty" ? "open" : state) + ".webp";
  return (
    <div
      className="parcel"
      style={{ "--box": lazy ? "none" : "url(" + src + ")" } as React.CSSProperties}
    >
      <Image
        ref={lazy ? toParcel : undefined}
        loading={lazy ? "lazy" : "eager"}
        unoptimized
        src={src}
        width={state === "tied" ? 1065 : state === "loose" ? 1033 : 1449}
        height={state === "tied" ? 785 : state === "loose" ? 867 : 921}
        alt={state + " parcel"}
      />
      {state === "open" && (
        <>
          <div className="inside">
            {items.slice(0, 3).map((p) => (
              <ObjectPhoto
                small
                key={p.id}
                item={p}
                size={"calc(" + p.cm + " * 1cqw)"}
              />
            ))}
          </div>
          <Image
            loading={lazy ? "lazy" : "eager"}
            unoptimized
            src={src}
            width={1449}
            height={921}
            alt=""
            className="front"
          />
        </>
      )}
    </div>
  );
}
export function Bench({ children }: { children: React.ReactNode }) {
  return <div className="stage bench">{children}</div>;
}
export function Summary({
  items = sample,
  bag = {},
}: {
  items?: Product[];
  bag?: Bag;
}) {
  return (
    <ul>
      {items.map((p) => (
        <li className="between" key={p.id}>
          <span>
            {p.name} × {bag[p.id] || 1}
          </span>
          {money(p.price * (bag[p.id] || 1))}
        </li>
      ))}
    </ul>
  );
}
export function Panel({
  title,
  children,
  scene,
  kind = "wall",
  flip = false,
}: {
  title: string;
  children: React.ReactNode;
  scene: React.ReactNode;
  /** "wall" puts a short message on the wall, "sheet" lays a bill or form on paper. */
  kind?: "wall" | "sheet";
  flip?: boolean;
}) {
  const id = useId();
  return (
    <main aria-labelledby={id} className={"split " + kind + (flip ? " flip" : "")}>
      <section className="copy">
        <h1 id={id}>{title}</h1>
        {children}
      </section>
      <Bench>{scene}</Bench>
    </main>
  );
}

/** A small piece of the counter with the real items on it, for staff lists. */
export function Stand({ ids }: { ids: string[] }) {
  const items = ids.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const tallest = Math.max(1, ...items.map((p) => p.cm));
  return (
    <span className="stage standTile" aria-hidden="true">
      {ids[0] === "parcel" ? (
        <Parcel />
      ) : (
        items.map((p) => (
          <ObjectPhoto
            small
            key={p.id}
            item={p}
            size={(items.length > 1 ? 92 : 78) * (p.cm / tallest) + "px"}
          />
        ))
      )}
    </span>
  );
}
