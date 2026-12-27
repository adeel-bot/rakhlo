"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { brand, products, groups, money } from "./catalogue";
import { ObjectPhoto } from "./scene";
import {
  Confirm,
  Panel,
  Parcel,
  Popup,
  Stand,
  Summary,
  sample,
} from "./shared";
import { SampleForm } from "./forms";
import { Inspect } from "./customer";
import { desks, type Desk } from "./desks";

const actors = ["Customer", ...Object.values(desks).map((d) => d[0])];
const tasks: Record<string, [string, string, string, string, string[]][]> = {
  "seller/today": [
    ["1044", "Prepare two items", "Collect by noon", "/seller/orders", ["lamp", "vase"]],
    ["1028", "Check a return", "Mug with a chipped rim", "/seller/returns", ["mug"]],
    ["Vase", "3 left on the shelf", "Review listing", "/seller/products", ["vase"]],
  ],
  "warehouse/queue": [
    ["1044", "Lamp and vase", "A12 · B04", "/warehouse/pack", ["lamp", "vase"]],
    ["1028", "Returned mug", "Inspection bench", "/warehouse/inspect", ["mug"]],
  ],
  "admin/today": [
    ["1028", "Refund due", "Inspected yesterday", "/admin/refunds", ["mug"]],
    ["Noor Studio", "Waiting to sell", "Applied 26 Dec", "/admin/approvals", []],
    ["1042", "Delivery due", "By 6 pm", "/admin/orders", ["parcel"]],
  ],
  "rider/stops": [
    ["10:30 am", "Samia · 1042", "12 Garden Road, Lahore", "/rider/delivery", ["parcel"]],
    ["1:30 pm", "Ali · 1028", "8 Lake Street, Lahore", "/rider/pickups", ["mug"]],
  ],
};
const titles: Record<string, string> = {
  today: "Today",
  products: "Your products",
  orders: "Orders",
  returns: "Returns",
  queue: "Pick and pack",
  stock: "Stock",
  stops: "Today’s stops",
  users: "Users and roles",
  approvals: "Seller approvals",
  refunds: "Refunds",
  groups: "Groups",
};
export function JobTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function Decision({
  name,
  yes,
  no,
}: {
  name: string;
  yes: string;
  no?: string;
}) {
  const [state, mark] = useState("");
  return state ? (
    <span role="status">{state}</span>
  ) : (
    <div className="row">
      <button onClick={() => mark(yes.split(" → ").at(-1)!)}>
        {yes.split(" → ")[0]}
      </button>
      {no && (
        <Confirm action={no} what={name} onConfirm={() => mark("Rejected")} />
      )}
    </div>
  );
}
function Packing() {
  const [checked, check] = useState<string[]>([]);
  return (
    <Panel
      title="Pack 1044"
      kind="sheet"
      scene={
        <Parcel
          state="open"
          items={sample.filter((p) => checked.includes(p.id))}
        />
      }
    >
      <p>Check each item against the shelf before sealing the box.</p>
      {sample.map((p, i) => (
        <label key={p.id}>
          <input
            type="checkbox"
            onChange={(e) =>
              check(
                e.target.checked
                  ? [...checked, p.id]
                  : checked.filter((x) => x !== p.id),
              )
            }
          />{" "}
          {i ? "B04" : "A12"} · {p.name} × 1
        </label>
      ))}
      {checked.length === 2 ? (
        <Decision name="Order 1044" yes="Seal parcel → Packed" />
      ) : (
        <button disabled>Seal parcel</button>
      )}
    </Panel>
  );
}
function Content({
  role,
  page,
  id,
}: {
  role: Desk;
  page: string;
  id?: string;
}) {
  const key = role + "/" + page,
    item = products.find((p) => p.id === id) || products[0];
  const jobs = tasks[key];
  const mug = <ObjectPhoto item={products[2]} size="min(22svh,36vw)" />;
  if (page === "delivery") return <Inspect rider />;
  if (page === "pack") return <Packing />;
  if (page === "apply")
    return (
      <Panel
        title="Apply to sell" kind="sheet"
        scene={<ObjectPhoto item={products[1]} size="34svh" />}
      >
        <p>An Administrator must approve your shop before you list anything.</p>
        <SampleForm
          fields={[
            { label: "Shop name as shown on the shelf" },
            { label: "Email", kind: "email" },
            { label: "What will you sell?" },
          ]}
          action="Send application"
          success="Sample application ready for review."
        />
      </Panel>
    );
  if (page === "add" || page === "edit") {
    const edit = page === "edit";
    return (
      <Panel
        title={edit ? "Edit product" : "Add product"}
        kind="sheet"
        scene={
          edit ? (
            <ObjectPhoto
              item={item}
              size={"min(38svh," + (38 * item.height) / item.width + "vw)"}
            />
          ) : null
        }
      >
        <SampleForm
          fields={[
            { label: "Product name", value: edit ? item.name : "", max: 60 },
            {
              label: "Group",
              options: [...groups],
              value: edit ? item.group : "",
            },
            {
              label: "Price in rupees",
              kind: "number",
              value: edit ? String(item.price) : "",
            },
            {
              label: "Stock",
              kind: "number",
              min: 0,
              value: edit ? String(item.stock) : "",
            },
            { label: "Product photo (optional)", kind: "file" },
          ]}
          action="Save sample listing"
          success="Listing saved in this preview."
          after={["/seller/products", "Products"]}
        />
      </Panel>
    );
  }
  if (page === "inspect")
    return (
      <Panel title="Inspect return 1028" kind="sheet" scene={mug}>
        <p>
          Speckled mug · Reported chip on the rim. Check it before a refund is
          issued.
        </p>
        <SampleForm
          fields={[
            {
              label: "Condition",
              options: ["Chipped rim", "Intact", "Other damage"],
            },
            { label: "Inspection notes for the refund" },
          ]}
          action="Record inspection"
          success="Inspected · Review ready for the Administrator."
        />
      </Panel>
    );
  if (page === "failed")
    return (
      <Panel title="Failed attempt" kind="sheet" scene={<Parcel />}>
        <p>12 Garden Road, Lahore</p>
        <p>
          Order 1042 · Attempt 1 of 2. After a second failed attempt, take the
          parcel back to the warehouse.
        </p>
        <SampleForm
          fields={[
            {
              label: "Reason",
              options: ["No answer", "Address not found", "Road closed"],
            },
          ]}
          action="Record failed attempt"
          success="Attempt recorded. One attempt left."
        />
      </Panel>
    );
  if (page === "pickups")
    return (
      <Panel title="Return pickups" scene={<Parcel state="loose" />}>
        <h3>Ali · 1028</h3>
        <p>8 Lake Street, Lahore · 1:30 pm</p>
        <p>
          Collect one speckled mug. No payment at pickup. Bring it to the
          inspection bench.
        </p>
        <Decision name="Return 1028" yes="Confirm pickup → Picked Up" />
      </Panel>
    );
  if (key === "seller/orders")
    return (
      <Panel
        title="Order 1044"
        kind="sheet"
        scene={sample.map((p) => (
          <ObjectPhoto key={p.id} item={p} size={(44 * p.cm) / 46 + "svh"} />
        ))}
      >
        <h3>Prepare by noon</h3>
        <Summary />
        <Decision name="1044" yes="Mark ready → Ready for pickup" />
      </Panel>
    );
  if (page === "returns")
    return (
      <Panel title="Return 1028" kind="sheet" scene={mug}>
        <h3>Speckled mug · Rs 1,650</h3>
        <p>Ali says the rim is chipped. Approve it to send a rider.</p>
        <Decision
          name="Return 1028"
          yes="Approve → Approved"
          no="Reject return"
        />
      </Panel>
    );
  if (page === "refunds")
    return (
      <Panel title="Refund Rs 1,650" kind="sheet" scene={mug}>
        <h3>Return 1028 · Inspected</h3>
        <p>Warehouse Staff confirmed the chipped rim. The money goes to Ali.</p>
        <ConfirmRefund />
      </Panel>
    );
  if (page === "approvals")
    return (
      <Panel title="Noor Studio" kind="sheet" scene={null}>
        <h3>Waiting to sell</h3>
        <p>
          Home and kitchen · Lahore · Applied 26 December. Their shelf stays
          empty until you approve them.
        </p>
        <Decision
          name="Noor Studio"
          yes="Approve seller → Approved"
          no="Reject seller"
        />
      </Panel>
    );
  const inventory = page === "products" || page === "stock";
  return (
    <main className="desk">
      <div className="between">
        <h1>{titles[page]}</h1>
        {page === "products" && (
          <Link className="btn" href="/seller/add">
            Add product
          </Link>
        )}
      </div>
      {jobs && (
        <ul>
          {jobs.map(([ref, name, note, url, ids]) => (
            <li key={ref}>
              <Link className="job" href={url}>
                <Stand ids={ids} />
                <span>{ref}</span>
                <h3>{name}</h3>
                <span>{note}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {inventory && (
        <JobTable
          columns={[
            "Item",
            page === "stock" ? "Shelf" : "Price",
            "Stock",
            page === "stock" ? "Count" : "Listing",
          ]}
          rows={products.map((p, i) => [
            <span className="itemCell" key={p.id}>
              <Image src={"/small/" + p.id + ".webp"} alt="" width={56} height={56} unoptimized />
              {p.name}
            </span>,
            page === "stock" ? "A" + (i + 1) : money(p.price),
            p.stock,
            page === "stock" ? (
              <Popup key={p.id} title="Count">
                <p>{p.name}</p>
                <SampleForm
                  fields={[{ label: "On hand", kind: "number", min: 0 }]}
                  action="Record count"
                  success="Sample count recorded."
                />
              </Popup>
            ) : (
              <Link key={p.id} href={"/seller/edit/" + p.id}>
                Edit
              </Link>
            ),
          ])}
        />
      )}
      {page === "users" && (
        <JobTable
          columns={["Name", "Role", "Access"]}
          rows={actors.map((role, i) => {
            const name = ["Samia", "Noor", "Imran", "Bilal", "Amal"][i];
            return [
              name,
              role,
              <Popup key={role} title="Edit role">
                <p>{name}</p>
                <SampleForm
                  fields={[{ label: "Role", options: actors, value: role }]}
                  action="Save role"
                  success="Sample role selected."
                />
              </Popup>,
            ];
          })}
        />
      )}
      {key === "admin/orders" && (
        <JobTable
          columns={["Order", "State", "Total"]}
          rows={[
            ["1044", "Placed", "Rs 24,500"],
            [
              <Link key="track" href="/tracking">
                1042
              </Link>,
              "With Rider",
              "Rs 24,500",
            ],
            ["1035", "Accepted", "Rs 6,000"],
          ]}
        />
      )}
      {page === "groups" && (
        <>
          <Popup title="Add group">
            <SampleForm
              fields={[{ label: "Group name" }]}
              action="Save group"
              success="Sample group added."
            />
          </Popup>
          <JobTable
            columns={["Group", "Products", "Shelf"]}
            rows={groups.map((g) => [
              g,
              products.filter((p) => p.group === g).length,
              <Link key={g} href={"/shelf/" + g}>
                View
              </Link>,
            ])}
          />
        </>
      )}
    </main>
  );
}
function ConfirmRefund() {
  const [done, set] = useState(false);
  return done ? (
    <p>Refunded</p>
  ) : (
    <Confirm
      action="Issue refund"
      what="Return 1028, Rs 1,650"
      onConfirm={() => set(true)}
    />
  );
}
/** Pages that are opened from a list, or that a real seller does not need. */
const opened = ["Pack", "Inspect", "Delivery", "Failed", "Apply"];
export function Work({
  role,
  page,
  id,
  children,
}: {
  role: Desk;
  page: string;
  id?: string;
  /** The real page. Without it the sample screen is shown. */
  children?: React.ReactNode;
}) {
  return (
    <div className={"work " + role}>
      <header className="staffBar">
        <Link href="/" className="brand">
          {brand}
        </Link>
        <span>{desks[role][0]}</span>
        <nav aria-label={desks[role][0] + " pages"}>
        {desks[role]
          .slice(1)
          .filter((x) => !["Edit", "Add"].includes(x))
          .filter((x) => !children || !opened.includes(x))
          // These two need real orders, so the sample screens leave them out.
          .filter((x) => children || role !== "admin" || !["Sales", "Stock"].includes(x))
          .map((x) => (
            <Link
              key={x}
              aria-current={x.toLowerCase() === page ? "page" : undefined}
              href={"/" + role + "/" + x.toLowerCase()}
            >
              {x}
            </Link>
          ))}
        </nav>
        <Link href="/shelf">Go to the shop</Link>
      </header>
      {children ?? <Content role={role} page={page} id={id} />}
    </div>
  );
}
