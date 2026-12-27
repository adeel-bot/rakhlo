"use client";
import { useState } from "react";
import Link from "next/link";
import { products, money } from "./catalogue";
import { ObjectPhoto } from "./scene";
import { totalPrice } from "./totals";
import {
  Panel,
  Popup,
  Tag,
  Parcel,
  Confirm,
  Summary,
  useBag,
  sample,
} from "./shared";
import { SampleForm, address } from "./forms";
export function Counter() {
  const { bag, items, change, total } = useBag();
  return (
    <Panel
      title="My counter"
      kind={items.length ? "sheet" : "wall"}
      flip={!!items.length}
      scene={
        items.length ? (
          <div
            className="collection"
            tabIndex={0}
            role="region"
            aria-label="Kept items"
          >
            {items.map((item) => (
              <div key={item.id} className="relative">
                <ObjectPhoto
                  item={item}
                  size={
                    item.id === "pen"
                      ? "min(28px,6vw)"
                      : "max(56px,calc(" + item.cm + " * var(--unit)))"
                  }
                />
                <Tag />
              </div>
            ))}
          </div>
        ) : null
      }
    >
      {items.length ? (
        <>
          {items.map((p) => (
            <div key={p.id} className="line">
              <div className="between">
                <Link href={"/product/" + p.id}>{p.name}</Link>
                {money(p.price * bag[p.id])}
              </div>
              <div className="between">
                <div className="row">
                  <button
                    aria-label={"Fewer " + p.name}
                    disabled={bag[p.id] === 1}
                    onClick={() => change(p, bag[p.id] - 1)}
                  >
                    −
                  </button>
                  {bag[p.id]}
                  <button
                    aria-label={"More " + p.name}
                    disabled={bag[p.id] >= Math.min(p.stock, 5)}
                    onClick={() => change(p, bag[p.id] + 1)}
                  >
                    +
                  </button>
                </div>
                <Confirm
                  action="Put it back"
                  what={p.name + " × " + bag[p.id]}
                  detail="You can keep it again from the shelf."
                  onConfirm={() => change(p, 0)}
                />
              </div>
            </div>
          ))}
          <h3>Total {money(total)}</h3>
          <Link className="btn" href="/checkout">
            Checkout
          </Link>
        </>
      ) : (
        <>
          <p>Nothing kept yet. Choose something from the shelves.</p>
          <Link className="btn" href="/shelf">
            Browse the shelves
          </Link>
        </>
      )}
    </Panel>
  );
}
export function Checkout() {
  const cart = useBag(),
    items = cart.count ? cart.items : sample,
    total = cart.total || 24500;
  return (
    <Panel
      title="Checkout"
      kind="sheet"
      scene={<Parcel state="open" items={items} />}
    >
      <Summary items={items} bag={cart.bag} />
      <h3>Total {money(total)}</h3>
      <p>
        Delivery included. Open before paying.{" "}
        {total > 50000 ? "Card only above Rs 50,000. " : ""}We charge the test
        card only for the items you keep.
      </p>
      <SampleForm
        fields={[
          {
            label: "Address",
            options: ["12 Garden Road, Lahore", "8 Lake Street, Karachi"],
          },
          {
            label: "Delivery",
            options: ["Tomorrow, 9 am to noon", "Tomorrow, 3 to 6 pm"],
          },
          {
            label: "Payment",
            options: [
              ...(total <= 50000 ? ["Cash on delivery"] : []),
              "Test card",
            ],
          },
        ]}
        action="Place sample order"
        success="Sample order placed."
        after={["/placed", "See order"]}
      />
    </Panel>
  );
}
export function Inspect({ rider = false }: { rider?: boolean }) {
  const [checks, set] = useState<Record<string, string>>({}),
    [result, finish] = useState("");
  const kept = sample.filter((p) => checks[p.id] !== "Wrong"),
    back = sample.filter((p) => checks[p.id] === "Wrong"),
    checked = sample.every((p) => checks[p.id]),
    due = money(totalPrice(kept));
  return (
    <Panel
      title={rider ? "Delivery 1042" : "Open your parcel"}
      kind="sheet"
      flip={!rider}
      scene={
        <Parcel
          state={result === "Refused" ? "loose" : "open"}
          items={kept}
        />
      }
    >
      {rider && (
        <p>
          Samia Khan · 12 Garden Road, Lahore
          <br />
          Let Samia open the parcel before collecting cash.
        </p>
      )}
      {result ? (
        <div role="status" className="outcome">
          <h3>{result}</h3>
          <p>
            {result === "Refused"
              ? "Nothing to pay. The whole parcel goes back."
              : (rider ? "Collected " : "Paid ") + due + "."}
          </p>
          {result === "Partly Accepted" && (
            <p>
              Going back with {rider ? "you" : "the rider"}:{" "}
              {back.map((p) => p.name).join(", ")}.
            </p>
          )}
        </div>
      ) : (
        <>
          <p>
            Check each item. {rider ? "Samia pays" : "You pay"} only for what
            is right. The rest goes back for free.
          </p>
          {sample.map((p) => (
            <fieldset className="line" key={p.id}>
              <legend>
                {p.name} · {money(p.price)}
              </legend>
              <div className="row">
                {["Right", "Wrong"].map((v) => (
                  <label key={v}>
                    <input
                      type="radio"
                      name={p.id}
                      checked={checks[p.id] === v}
                      onChange={() => set({ ...checks, [p.id]: v })}
                    />{" "}
                    {v}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {checked && !kept.length ? null : (
            <button
              disabled={!checked}
              onClick={() =>
                finish(back.length ? "Partly Accepted" : "Accepted")
              }
            >
              {!checked
                ? "Check every item first"
                : (rider ? "Collect " : "Pay ") +
                  due +
                  (back.length ? " for what is kept" : "")}
            </button>
          )}
          <Confirm
            action={rider ? "Refuse parcel" : "Hand it all back"}
            what="Order 1042 costs nothing if the whole parcel goes back"
            onConfirm={() => finish("Refused")}
          />
        </>
      )}
      {rider && !result && <Link href="/rider/failed">Couldn’t deliver?</Link>}
    </Panel>
  );
}
export function Tracking() {
  return (
    <Panel
      title="With Rider"
      kind="sheet"
      scene={
        <div className="shipment">
          <Parcel />
          <span>Bilal · Lahore · 1042</span>
        </div>
      }
    >
      <p>Order 1042 · 12 Garden Road, Lahore</p>
      <p>Bilal has your parcel. It should reach you today by 6 pm.</p>
      <Summary />
      <h3>Cash at the door · Rs 24,500</h3>
      <ul>
        <li>Today, 10:15 am · With Rider, Lahore</li>
        <li>Yesterday, 5:20 pm · Packed at the warehouse</li>
        <li>Yesterday, 1:10 pm · Placed</li>
      </ul>
      <Link href="/open" className="btn">
        Preview opening at the door
      </Link>
      <Link href="/orders">My orders</Link>
    </Panel>
  );
}
export function Orders() {
  const [cancelled, set] = useState(false);
  return (
    <Panel title="My orders" kind="sheet" flip scene={<Parcel />}>
      <div className="line">
        <h3>1043 · {cancelled ? "Cancelled" : "Placed"}</h3>
        <p>Speckled mug · Rs 1,650</p>
        {!cancelled && (
          <Confirm
            action="Cancel order"
            what="Order 1043, Speckled mug"
            onConfirm={() => set(true)}
          />
        )}
      </div>
      <div className="line">
        <h3>1042 · With Rider</h3>
        <Summary />
        <Link className="btn" href="/tracking">
          Track parcel
        </Link>
      </div>
      <div className="line">
        <h3>1035 · Accepted</h3>
        <p>22 December 2026 · Celadon vase</p>
        <Link href="/return">Request a return</Link>
      </div>
      <Link href="/return-status">Check return 1028</Link>
    </Panel>
  );
}
export function Account({ addresses = false }: { addresses?: boolean }) {
  const [saved, set] = useState([
    "12 Garden Road, Lahore",
    "8 Lake Street, Karachi",
  ]);
  return (
    <Panel
      title={addresses ? "Addresses" : "My account"}
      kind={addresses ? "sheet" : "wall"}
      flip={addresses}
      scene={<ObjectPhoto item={products[1]} size="min(36svh,40vw)" />}
    >
      {addresses ? (
        <>
          {saved.map((a, i) => (
            <div key={i} className="between line">
              {a}
              <Confirm
                action="Remove address"
                what={a}
                onConfirm={() => set(saved.filter((_, j) => j !== i))}
              />
            </div>
          ))}
          {!saved.length && <p>No delivery addresses yet.</p>}
          <Popup title="Add address">
            <SampleForm
              fields={address}
              action="Save address"
              success="Address added."
              onSave={(v) => set([...saved, v.f1 + ", " + v.f2])}
            />
          </Popup>
        </>
      ) : (
        <>
          <h3>Samia Khan</h3>
          <Link href="/orders">My orders</Link>
          <Link href="/addresses">Delivery addresses</Link>
          <Link href="/counter">My counter</Link>
          <Link href="/seller/apply">Apply to sell</Link>
          <Link href="/signin">Sign in</Link>
        </>
      )}
    </Panel>
  );
}
