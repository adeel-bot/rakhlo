"use client";
import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { money, pick, products as samples } from "./catalogue";
import { SampleForm, address as addressFields } from "./forms";
import { ObjectPhoto } from "./scene";
import { Confirm, Panel, Parcel, Popup, Summary, useBag, useProducts } from "./shared";
import { addAddress, removeAddress } from "../server/address-actions";
import { cashLimit, payments, reasons, slots } from "../server/choices";
import { placeOrder, requestReturn } from "../server/customer-actions";
import type { Role } from "../server/rules";
import type { MyOrder } from "../server/my-orders";
import { cancelOrder } from "../server/order-actions";

const auth = createAuthClient();
const workplaces: Partial<Record<Role, [string, string]>> = {
  Seller: ["/seller/today", "My shop"],
  "Warehouse Staff": ["/warehouse/queue", "Warehouse"],
  "Delivery Agent": ["/rider/stops", "Today’s stops"],
  Administrator: ["/admin/today", "Administration"],
};
type Address = { id: string; label: string };
const lost = "That didn’t work. Check your connection and try again.";

/** Says what happened when Google sent the visitor back without signing in. */
function SignInProblem() {
  const error = useSearchParams().get("error");
  if (!error) return null;
  return (
    <p role="alert">
      <strong>
        {error === "access_denied"
          ? "You cancelled the Google sign-in."
          : "Google sign-in didn’t finish. Please try again."}
      </strong>
    </p>
  );
}
export function LiveSignIn({ ready, next }: { ready: boolean; next: string }) {
  const [busy, setBusy] = useState(false);
  async function signIn() {
    setBusy(true);
    const { error } = await auth.signIn
      .social({
        provider: "google",
        callbackURL: next,
        errorCallbackURL: next === "/checkout" ? "/signin/checkout" : "/signin",
      })
      .catch(() => ({ error: true }));
    // On success the browser is already leaving for Google.
    if (error) {
      toast.error("Google sign-in didn’t open. Please try again.");
      setBusy(false);
    }
  }
  return (
    <Panel title="Sign in" scene={<Parcel />}>
      <Suspense>
        <SignInProblem />
      </Suspense>
      <p>See your orders and addresses. What you kept stays on your counter.</p>
      <button disabled={!ready || busy} onClick={signIn}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Opening Google..." : ready ? "Continue with Google" : "Google sign-in isn’t set up yet"}
      </button>
    </Panel>
  );
}
export function LiveAccount({ name, role }: { name: string; role: Role }) {
  const work = workplaces[role];
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function signOut() {
    setBusy(true);
    const { error } = await auth.signOut().catch(() => ({ error: true }));
    if (error) {
      toast.error("You’re still signed in. Please try again.");
      setBusy(false);
      return;
    }
    router.push("/");
    router.refresh();
  }
  return (
    <Panel title="My account" scene={<ObjectPhoto item={samples[1]} size="min(36svh,40vw)" />}>
      <h3>{name}</h3>
      {work && <Link href={work[0]}>{work[1]}</Link>}
      <Link href="/orders">My orders</Link>
      <Link href="/addresses">Delivery addresses</Link>
      <Link href="/counter">My counter</Link>
      {role === "Customer" && <Link href="/seller/apply">Apply to sell</Link>}
      <button disabled={busy} onClick={signOut}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Signing out..." : "Sign out"}
      </button>
    </Panel>
  );
}
function AddAddress() {
  const router = useRouter();
  return (
    <Popup title="Add address">
      <SampleForm
        fields={addressFields}
        action="Save address"
        success="Address saved."
        send={async (v) => {
          const result = await addAddress({ fullName: v.f0, street: v.f1, city: v.f2, phone: v.f3 });
          if (result.ok) router.refresh();
          return result;
        }}
      />
    </Popup>
  );
}
/** A confirmed action that waits for the server and blocks a second press. */
export function useSend() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function send(work: Promise<{ ok: true } | { ok: false; message: string }>, done: string) {
    setBusy(true);
    const result = await work.catch(() => ({ ok: false as const, message: lost }));
    if (result.ok) toast.success(done);
    else toast.error(result.message);
    router.refresh();
    setBusy(false);
  }
  return { busy, send };
}
export function LiveAddresses({ addresses }: { addresses: Address[] }) {
  const { busy, send } = useSend();
  return (
    <Panel
      title="Addresses"
      kind="sheet"
      flip
      scene={<ObjectPhoto item={samples[1]} size="min(36svh,40vw)" />}
    >
      {addresses.map((a) => (
        <div key={a.id} className="between line">
          {a.label}
          {busy ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Confirm
              action="Remove address"
              what={a.label}
              onConfirm={() => send(removeAddress(a.id), "Address removed.")}
            />
          )}
        </div>
      ))}
      {!addresses.length && <p>No delivery addresses yet.</p>}
      <AddAddress />
    </Panel>
  );
}
export function LiveCheckout({ addresses }: { addresses: Address[] }) {
  const { items, bag, total, clear } = useBag();
  const router = useRouter();
  const request = useRef({ content: "", key: "" });
  if (!items.length)
    return (
      <Panel title="Checkout" scene={null}>
        <p>Your counter is empty. Keep something first.</p>
        <Link className="btn" href="/shelf">
          Browse the shelves
        </Link>
      </Panel>
    );
  return (
    <Panel title="Checkout" kind="sheet" scene={<Parcel state="open" items={items} />}>
      <Summary items={items} bag={bag} />
      <h3>Total {money(total)}</h3>
      <p>
        Delivery included. Open before paying.{" "}
        {total > cashLimit ? "Card only above Rs 50,000. " : ""}We charge the
        test card only for the items you keep.
      </p>
      {addresses.length ? (
        <SampleForm
          key={total > cashLimit ? "card" : "any"}
          fields={[
            { label: "Address", options: addresses.map((a) => a.label), value: addresses[0].label },
            { label: "Delivery", options: [...slots] },
            { label: "Payment", options: payments.filter((p) => total <= cashLimit || p === "Test card") },
          ]}
          action="Place order"
          success="Order placed."
          send={async (v) => {
            const lines = items.map((p) => ({ productId: p.id, quantity: bag[p.id] }));
            const content = JSON.stringify([lines, v]);
            // The same order sent again keeps its key, so it can never be placed twice.
            if (request.current.content !== content)
              request.current = { content, key: crypto.randomUUID() };
            const result = await placeOrder({
              requestKey: request.current.key,
              addressId: addresses.find((a) => a.label === v.f0)!.id,
              deliverySlot: v.f1 as (typeof slots)[number],
              paymentMethod: v.f2 as (typeof payments)[number],
              lines,
            });
            if (result.ok) {
              router.push("/orders/" + result.value.id);
              clear();
            }
            return result;
          }}
        />
      ) : (
        <>
          <p>Where should it go?</p>
          <AddAddress />
        </>
      )}
    </Panel>
  );
}
function Lines({ order }: { order: MyOrder }) {
  return (
    <ul>
      {order.items.map((i) => (
        <li className="between" key={i.id}>
          <span>
            {i.name} × {i.quantity}
            {i.kept === false && " · went back"}
            {i.returned && ` · return ${i.returned.number} ${i.returned.state}`}
          </span>
          {money(i.price * i.quantity)}
        </li>
      ))}
    </ul>
  );
}
function paid({ payment: { method, state, amount } }: MyOrder) {
  if (state === "Released") return "Nothing to pay";
  if (state === "Paid") return "Paid " + money(amount);
  return method === "Test card"
    ? money(amount) + " held on the test card"
    : money(amount) + " in cash at the door";
}
export function LiveOrders({ orders }: { orders: MyOrder[] }) {
  return (
    <Panel title="My orders" kind={orders.length ? "sheet" : "wall"} flip={!!orders.length} scene={<Parcel />}>
      {orders.map((o) => (
        <div className="line" key={o.id}>
          <h3>
            {o.number} · {o.state}
          </h3>
          <Lines order={o} />
          <Link className="btn" href={"/orders/" + o.id}>
            See order
          </Link>
        </div>
      ))}
      {!orders.length && (
        <>
          <p>No orders yet.</p>
          <Link className="btn" href="/shelf">
            Browse the shelves
          </Link>
        </>
      )}
    </Panel>
  );
}
export function LiveOrder({ order }: { order: MyOrder }) {
  const { busy, send } = useSend();
  const products = useProducts();
  const kept = order.items.filter((i) => i.kept);
  const done = ["Accepted", "Partly Accepted"].includes(order.state);
  const scene =
    order.state === "With Rider" ? (
      <div className="shipment">
        <Parcel />
        <span>{order.number}</span>
      </div>
    ) : done ? (
      <Parcel state="open" items={kept.map((i) => pick(products, i.productId))} />
    ) : (
      <Parcel state={["Refused", "Cancelled"].includes(order.state) ? "loose" : "tied"} />
    );
  return (
    <Panel title={order.state === "Placed" ? "Order placed" : order.state} kind="sheet" scene={scene}>
      <p>
        Order {order.number} · {order.address}
        <br />
        {order.slot}
      </p>
      <Lines order={order} />
      <h3>{paid(order)}</h3>
      <ul>
        {order.events.map((e) => (
          <li key={e.id}>
            {e.at} · {e.note ? "Failed attempt, " + e.note.toLowerCase() : e.state}
          </li>
        ))}
      </ul>
      {done &&
        kept
          .filter((i) => !i.returned)
          .map((i) => (
            <Link key={i.id} href={"/return/" + i.id}>
              Return the {i.name}
            </Link>
          ))}
      {order.state === "Placed" &&
        (busy ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Confirm
            action="Cancel order"
            what={"Order " + order.number}
            onConfirm={() => send(cancelOrder(order.id), "Order cancelled.")}
          />
        ))}
      <Link href="/orders">My orders</Link>
    </Panel>
  );
}
export function LiveReturn({
  item,
  orderId,
}: {
  item: MyOrder["items"][number];
  orderId: string;
}) {
  const router = useRouter();
  const product = pick(useProducts(), item.productId);
  return (
    <Panel
      title="Request a return"
      kind="sheet"
      scene={
        <>
          <ObjectPhoto item={product} size="min(33svh,40vw)" />
          <Parcel state="loose" />
        </>
      }
    >
      <h3>{item.name}</h3>
      <p>You can ask within 7 days of accepting it. We check the item before the refund.</p>
      <SampleForm
        fields={[{ label: "Reason", options: [...reasons] }]}
        action="Request return"
        success="Return requested."
        send={async (v) => {
          const result = await requestReturn({
            orderItemId: item.id,
            reason: v.f0 as (typeof reasons)[number],
          });
          if (result.ok) router.push("/orders/" + orderId);
          return result;
        }}
      />
    </Panel>
  );
}
