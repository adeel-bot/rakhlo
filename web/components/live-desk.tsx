"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { money, pick } from "./catalogue";
import { SampleForm } from "./forms";
import { useSend } from "./live";
import { ObjectPhoto } from "./scene";
import { Confirm, Panel, Parcel, Popup, Stand, useProducts } from "./shared";
import { JobTable } from "./work";
import { conditions, failures } from "../server/choices";
import type { DeskOrder, DeskReturn, StockRow } from "../server/desk";
import {
  arriveAtDoor,
  finishDelivery,
  packOrder,
  recordFailedAttempt,
  takeOrder,
} from "../server/order-actions";
import { decideReturn, inspectReturn, pickUpReturn, settleReturn } from "../server/return-actions";
import { roles, type Role } from "../server/rules";
import { applyToSell, changeRole, decideShop, recordCount, updateListing } from "../server/shop-actions";

type Answer = { ok: true } | { ok: false; message: string };
const list = (items: { name: string; quantity: number }[]) =>
  items.map((i) => (i.quantity > 1 ? i.quantity + " × " : "") + i.name).join(", ");

/** Does one thing on the server, waits for it and cannot be pressed twice. */
function Do({ label, busyLabel, done, work }: { label: string; busyLabel: string; done: string; work: () => Promise<Answer> }) {
  const { busy, send } = useSend();
  return (
    <button disabled={busy} onClick={() => send(work(), done)}>
      {busy && <Loader2 className="animate-spin" />}
      {busy ? busyLabel : label}
    </button>
  );
}
function Decide({ yes, no, what, detail, choose }: { yes: string; no: string; what: string; detail?: string; choose: (approve: boolean) => Promise<Answer> }) {
  const { busy, send } = useSend();
  if (busy) return <Loader2 className="animate-spin" aria-label="Saving" />;
  return (
    <div className="row">
      <Confirm calm action={yes} what={what} detail={detail} onConfirm={() => send(choose(true), what + " · done.")} />
      <Confirm action={no} what={what} onConfirm={() => send(choose(false), what + " · rejected.")} />
    </div>
  );
}

export type Job = { key: string; ids: string[]; ref: string; name: string; note: string; href?: string; action?: React.ReactNode };
export function Jobs({ title, empty, jobs }: { title: string; empty: string; jobs: Job[] }) {
  return (
    <main className="desk">
      <h1>{title}</h1>
      {jobs.length ? (
        <ul>
          {jobs.map(({ key, ids, ref, name, note, href, action }) => {
            const inside = (
              <>
                <Stand ids={ids} />
                <span>{ref}</span>
                <h3>
                  {name}
                  {action && <small>{note}</small>}
                </h3>
                {action ?? <span>{note}</span>}
              </>
            );
            return (
              <li key={key}>
                {href ? (
                  <Link className="job" href={href}>
                    {inside}
                  </Link>
                ) : (
                  <div className="job">{inside}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="quiet">{empty}</p>
      )}
    </main>
  );
}
const product = (p: { id: string; name: string }) => (
  <span className="itemCell" key={p.id}>
    <Image src={"/small/" + p.id + ".webp"} alt="" width={56} height={56} unoptimized />
    {p.name}
  </span>
);

/* Seller */
export function Listings({ rows }: { rows: StockRow[] }) {
  return (
    <main className="desk">
      <h1>Your products</h1>
      <JobTable
        columns={["Item", "Price", "Stock", "Listing"]}
        rows={rows.map((p) => [
          product(p),
          money(p.price),
          p.stock,
          <Link key={p.id} href={"/seller/edit/" + p.id}>
            Edit
          </Link>,
        ])}
      />
    </main>
  );
}
export function EditListing({ item, groups }: { item: StockRow; groups: { id: string; name: string }[] }) {
  const router = useRouter();
  const photo = pick(useProducts(), item.id);
  return (
    <Panel
      title="Edit product"
      kind="sheet"
      scene={<ObjectPhoto item={photo} size={"min(38svh," + (38 * photo.height) / photo.width + "vw)"} />}
    >
      <SampleForm
        fields={[
          { label: "Product name", value: item.name, max: 60 },
          { label: "Group", options: groups.map((g) => g.name), value: item.group },
          { label: "Price in rupees", kind: "number", value: String(item.price) },
          { label: "Stock", kind: "number", min: 0, value: String(item.stock) },
        ]}
        action="Save listing"
        success="Listing saved."
        send={async (v) => {
          const result = await updateListing({
            productId: item.id,
            name: v.f0,
            groupId: groups.find((g) => g.name === v.f1)!.id,
            price: Number(v.f2),
            stock: Number(v.f3),
          });
          if (result.ok) router.push("/seller/products");
          return result;
        }}
      />
    </Panel>
  );
}
export function Apply({ shop }: { shop?: { name: string; state: string } }) {
  const router = useRouter();
  const vase = pick(useProducts(), "vase");
  return (
    <Panel title={shop ? shop.name : "Apply to sell"} kind="sheet" scene={<ObjectPhoto item={vase} size="34svh" />}>
      {shop ? (
        <>
          <h3>{shop.state === "Pending" ? "Waiting for approval" : shop.state}</h3>
          <p>
            {shop.state === "Rejected"
              ? "An Administrator did not approve this shop."
              : "An Administrator checks every shop before it can sell."}
          </p>
        </>
      ) : (
        <>
          <p>An Administrator must approve your shop before you can sell.</p>
          <SampleForm
            fields={[{ label: "Shop name as shown on the shelf", max: 60 }, { label: "What will you sell?" }]}
            action="Send application"
            success="Application sent."
            send={async (v) => {
              const result = await applyToSell({ name: v.f0, sells: v.f1 });
              if (result.ok) router.refresh();
              return result;
            }}
          />
        </>
      )}
    </Panel>
  );
}
export function SellerReturns({ rows }: { rows: DeskReturn[] }) {
  return (
    <Jobs
      title="Returns"
      empty="Nobody has asked to return anything."
      jobs={rows.map((r) => ({
        key: r.id,
        ids: [r.productId],
        ref: String(r.number),
        name: r.name,
        note: r.reason + " · " + money(r.amount),
        action:
          r.state === "Requested" ? (
            <Decide
              yes="Approve return"
              no="Reject return"
              what={"Return " + r.number}
              detail="A rider will be sent to pick it up."
              choose={(approve) => decideReturn({ returnId: r.id, approve })}
            />
          ) : (
            <span>{r.state}</span>
          ),
      }))}
    />
  );
}

/* Warehouse Staff */
export function Pack({ order }: { order: DeskOrder }) {
  const [checked, check] = useState<string[]>([]);
  const { busy, send } = useSend();
  const router = useRouter();
  const products = useProducts();
  const all = checked.length === order.items.length;
  async function seal() {
    const result = await packOrder(order.id);
    if (result.ok) router.push("/warehouse/queue");
    return result;
  }
  return (
    <Panel
      title={"Pack " + order.number}
      kind="sheet"
      scene={
        <Parcel
          state="open"
          items={order.items.filter((i) => checked.includes(i.id)).map((i) => pick(products, i.productId))}
        />
      }
    >
      <p>Put each item in the box and check it off.</p>
      {order.items.map((i) => (
        <label key={i.id}>
          <input
            type="checkbox"
            checked={checked.includes(i.id)}
            onChange={(e) => check(e.target.checked ? [...checked, i.id] : checked.filter((x) => x !== i.id))}
          />{" "}
          {i.name} × {i.quantity}
        </label>
      ))}
      <button disabled={!all || busy} onClick={() => send(seal(), "Order " + order.number + " is packed.")}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Sealing..." : "Seal parcel"}
      </button>
    </Panel>
  );
}
export function Stock({ rows }: { rows: StockRow[] }) {
  const router = useRouter();
  return (
    <main className="desk">
      <h1>Stock</h1>
      <JobTable
        columns={["Item", "Group", "Stock", "Count"]}
        rows={rows.map((p) => [
          product(p),
          p.group,
          p.stock,
          <Popup key={p.id} title="Count">
            <p>{p.name}</p>
            <SampleForm
              fields={[{ label: "On hand", kind: "number", min: 0, value: String(p.stock) }]}
              action="Record count"
              success={"Count saved for " + p.name + "."}
              send={async (v) => {
                const result = await recordCount({ productId: p.id, stock: Number(v.f0) });
                if (result.ok) router.refresh();
                return result;
              }}
            />
          </Popup>,
        ])}
      />
    </main>
  );
}
export function InspectReturn({ item }: { item: DeskReturn }) {
  const router = useRouter();
  const photo = pick(useProducts(), item.productId);
  return (
    <Panel title={"Inspect return " + item.number} kind="sheet" scene={<ObjectPhoto item={photo} size="min(34svh,36vw)" />}>
      <p>
        {item.name} · The customer says: {item.reason.toLowerCase()}.
      </p>
      <SampleForm
        fields={[{ label: "Condition", options: [...conditions] }, { label: "Notes for the refund" }]}
        action="Record inspection"
        success="Inspection saved for the Administrator."
        send={async (v) => {
          const result = await inspectReturn({
            returnId: item.id,
            condition: v.f0 as (typeof conditions)[number],
            notes: v.f1,
          });
          if (result.ok) router.push("/warehouse/queue");
          return result;
        }}
      />
    </Panel>
  );
}

/* Delivery Agent */
export function Stops({ mine, packed }: { mine: DeskOrder[]; packed: DeskOrder[] }) {
  return (
    <Jobs
      title="Today’s stops"
      empty="No parcels right now."
      jobs={[
        ...mine.map((o) => ({
          key: o.id,
          ids: ["parcel"],
          ref: String(o.number),
          name: o.name,
          note: o.address,
          href: "/rider/delivery/" + o.id,
        })),
        ...packed.map((o) => ({
          key: o.id,
          ids: ["parcel"],
          ref: String(o.number),
          name: o.address,
          note: o.slot,
          action: (
            <Do
              label="Take parcel"
              busyLabel="Taking..."
              done={"Order " + o.number + " is with you."}
              work={() => takeOrder(o.id)}
            />
          ),
        })),
      ]}
    />
  );
}
export function Delivery({ order }: { order: DeskOrder }) {
  const [checks, set] = useState<Record<string, boolean>>({});
  const { busy, send } = useSend();
  const router = useRouter();
  const products = useProducts();
  const atDoor = order.state === "At Door";
  const kept = order.items.filter((i) => checks[i.id] !== false);
  const checked = order.items.every((i) => i.id in checks);
  const due = kept.reduce((sum, i) => sum + i.price * i.quantity, 0);
  async function finish(items: { id: string; kept: boolean }[]) {
    const result = await finishDelivery({ orderId: order.id, items });
    if (result.ok) router.push("/rider/stops");
    return result;
  }
  const saved = "Order " + order.number + " is finished.";
  return (
    <Panel
      title={"Delivery " + order.number}
      kind="sheet"
      scene={atDoor ? <Parcel state="open" items={kept.map((i) => pick(products, i.productId))} /> : <Parcel />}
    >
      <p>
        {order.name} · {order.address}
        <br />
        <a href={"tel:" + order.phone}>{order.phone}</a>
      </p>
      {atDoor ? (
        <>
          <p>Let the customer open the box and check each item. They pay only for what is right.</p>
          {order.items.map((i) => (
            <fieldset className="line" key={i.id}>
              <legend>
                {i.name} × {i.quantity} · {money(i.price * i.quantity)}
              </legend>
              <div className="row">
                {["Right", "Wrong"].map((label, n) => (
                  <label key={label}>
                    <input
                      type="radio"
                      name={i.id}
                      checked={checks[i.id] === !n}
                      onChange={() => set({ ...checks, [i.id]: !n })}
                    />{" "}
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button
            disabled={!checked || busy}
            onClick={() => send(finish(order.items.map((i) => ({ id: i.id, kept: checks[i.id] }))), saved)}
          >
            {busy && <Loader2 className="animate-spin" />}
            {busy
              ? "Saving..."
              : !checked
                ? "Check every item first"
                : !kept.length
                  ? "Take everything back"
                  : order.method === "Test card"
                    ? "Finish, " + money(due) + " from the card"
                    : "Collect " + money(due)}
          </button>
        </>
      ) : (
        <>
          <Do label="I’m at the door" busyLabel="Saving..." done="Open the parcel together." work={() => arriveAtDoor(order.id)} />
          <h3>Nobody there?</h3>
          <p>
            Attempt {order.attempts + 1} of 2.
            {order.attempts ? " This is the last one, so the order will be cancelled." : ""}
          </p>
          <SampleForm
            fields={[{ label: "Reason", options: [...failures] }]}
            action="Record failed attempt"
            success="Attempt recorded."
            send={async (v) => {
              const result = await recordFailedAttempt({
                orderId: order.id,
                reason: v.f0 as (typeof failures)[number],
              });
              if (result.ok) router.push("/rider/stops");
              return result;
            }}
          />
        </>
      )}
    </Panel>
  );
}
export function Pickups({ rows }: { rows: DeskReturn[] }) {
  return (
    <Jobs
      title="Return pickups"
      empty="Nothing to pick up."
      jobs={rows.map((r) => ({
        key: r.id,
        ids: [r.productId],
        ref: String(r.number),
        name: r.customer + " · " + r.name,
        note: r.address + " · " + r.phone,
        action: (
          <Do label="Picked up" busyLabel="Saving..." done={"Return " + r.number + " is with you."} work={() => pickUpReturn(r.id)} />
        ),
      }))}
    />
  );
}

/* Administrator */
export function Users({ rows, me }: { rows: { id: string; name: string; email: string; role: Role }[]; me: string }) {
  const router = useRouter();
  return (
    <main className="desk">
      <h1>Users and roles</h1>
      <JobTable
        columns={["Name", "Role", "Access"]}
        rows={rows.map((u) => [
          <span className="person" key={u.id}>
            {u.name}
            <small>{u.email}</small>
          </span>,
          u.role,
          u.id === me ? (
            "You"
          ) : (
            <Popup key={u.id} title="Edit role">
              <p>{u.name}</p>
              <SampleForm
                fields={[{ label: "Role", options: [...roles], value: u.role }]}
                action="Save role"
                success={"Role saved for " + u.name + "."}
                send={async (v) => {
                  const result = await changeRole({ userId: u.id, role: v.f0 as Role });
                  if (result.ok) router.refresh();
                  return result;
                }}
              />
            </Popup>
          ),
        ])}
      />
    </main>
  );
}
export function Approvals({ rows }: { rows: { id: string; name: string; sells: string; owner: string }[] }) {
  return (
    <Jobs
      title="Seller approvals"
      empty="No shops are waiting."
      jobs={rows.map((s) => ({
        key: s.id,
        ids: [],
        ref: s.owner,
        name: s.name,
        note: s.sells,
        action: (
          <Decide
            yes="Approve seller"
            no="Reject seller"
            what={s.name}
            detail="They can sell from now on."
            choose={(approve) => decideShop({ shopId: s.id, approve })}
          />
        ),
      }))}
    />
  );
}
export function AllOrders({ rows }: { rows: DeskOrder[] }) {
  return (
    <main className="desk">
      <h1>Orders</h1>
      {rows.length ? (
        <JobTable
          columns={["Order", "Items", "State", "Amount"]}
          rows={rows.map((o) => [o.number, list(o.items), o.state, money(o.amount)])}
        />
      ) : (
        <p className="quiet">No orders yet.</p>
      )}
    </main>
  );
}
export function Refunds({ rows }: { rows: DeskReturn[] }) {
  return (
    <Jobs
      title="Refunds"
      empty="No inspected returns are waiting."
      jobs={rows.map((r) => ({
        key: r.id,
        ids: [r.productId],
        ref: String(r.number),
        name: money(r.amount) + " to " + r.customer,
        note: r.name + " · " + r.condition + " · " + r.notes,
        action: (
          <Decide
            yes="Issue refund"
            no="Reject refund"
            what={"Return " + r.number + ", " + money(r.amount)}
            choose={(approve) => settleReturn({ returnId: r.id, approve })}
          />
        ),
      }))}
    />
  );
}
export function Groups({ rows }: { rows: { id: string; name: string; products: number }[] }) {
  return (
    <main className="desk">
      <h1>Groups</h1>
      <JobTable
        columns={["Group", "Products", "Shelf"]}
        rows={rows.map((g) => [
          g.name,
          g.products,
          <Link key={g.id} href={"/shelf/" + g.name}>
            View
          </Link>,
        ])}
      />
    </main>
  );
}
