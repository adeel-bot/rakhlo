import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { desks, type Desk } from "../../components/desks";
import { Groups } from "../../components/groups";
import { InventoryPage, SalesPage } from "../../components/live-admin";
import * as Live from "../../components/live-desk";
import { screens } from "../../components/screens";
import { Work } from "../../components/work";
import { getMe } from "../../server/access";
import { lowStock } from "../../server/choices";
import * as desk from "../../server/desk";
import { inventory, ranges, salesFor, type Range } from "../../server/sales";

const names = (items: { name: string; quantity: number }[]) =>
  items.map((i) => (i.quantity > 1 ? i.quantity + " × " : "") + i.name).join(", ");
const photos = (items: { productId: string }[]) => items.slice(0, 2).map((i) => i.productId);

/** The real staff pages. The role is checked here, and again by every action. */
export async function deskPage([area, page, id, more]: string[]) {
  const role = area as Desk;
  if (more || !desks[role].slice(1).some((name) => name.toLowerCase() === page)) notFound();
  const me = await getMe();
  if (!me) redirect("/signin");
  const applying = role === "seller" && page === "apply";
  if (applying ? me.role !== "Customer" && me.role !== "Seller" : me.role !== desks[role][0]) return screens["no-access"];
  const content = await build(role, page, id, me.id);
  if (!content) notFound();
  return (
    <Work role={role} page={page}>
      {content}
    </Work>
  );
}

async function build(role: Desk, page: string, id: string | undefined, me: string) {
  const uuid = z.uuid().safeParse(id).data;
  // Pages about one thing are opened from a list.
  if (page === "pack" || page === "inspect" || page === "delivery" || page === "failed") {
    if (!id) redirect(role === "rider" ? "/rider/stops" : "/warehouse/queue");
    if (!uuid) return null;
  } else if (id && page !== "edit" && page !== "sales") return null;

  switch (role + "/" + page) {
    case "seller/today": {
      const [orders, returns, stock] = await Promise.all([
        desk.sellerOrders(me),
        desk.returnsIn(["Requested"], { ownerId: me }),
        desk.stockList(me),
      ]);
      return (
        <Live.Jobs
          title="Today"
          empty="Nothing needs you today."
          jobs={[
            ...returns.map((r) => ({
              key: r.id,
              ids: [r.productId],
              ref: String(r.number),
              name: "Check a return",
              note: r.name,
              href: "/seller/returns",
            })),
            ...orders
              .filter((o) => o.state === "Placed")
              .map((o) => ({
                key: o.id,
                ids: photos(o.items),
                ref: String(o.number),
                name: "New order",
                note: names(o.items),
                href: "/seller/orders",
              })),
            ...stock
              .filter((p) => p.stock <= lowStock)
              .map((p) => ({
                key: p.id,
                ids: [p.id],
                ref: p.stock ? "Low stock" : "Sold out",
                name: p.name,
                note: p.stock + " left",
                href: "/seller/edit/" + p.id,
              })),
          ]}
        />
      );
    }
    case "seller/products":
      return <Live.Listings rows={await desk.stockList(me)} />;
    case "seller/edit": {
      const [stock, groups] = await Promise.all([desk.stockList(me), desk.groupList()]);
      const item = stock.find((p) => p.id === id);
      return item ? <Live.EditListing item={item} groups={groups} /> : null;
    }
    case "seller/orders":
      return (
        <Live.Jobs
          title="Orders"
          empty="No orders yet."
          jobs={(await desk.sellerOrders(me)).map((o) => ({
            key: o.id,
            ids: photos(o.items),
            ref: String(o.number),
            name: names(o.items),
            note: o.state,
          }))}
        />
      );
    case "seller/returns":
      return <Live.SellerReturns rows={await desk.sellerReturns(me)} />;
    case "seller/apply":
      return <Live.Apply shop={await desk.shopOf(me)} />;
    case "warehouse/queue": {
      const [orders, returns] = await Promise.all([desk.ordersIn("Placed"), desk.returnsIn(["Picked Up"])]);
      return (
        <Live.Jobs
          title="Pick and pack"
          empty="Nothing to pack or inspect."
          jobs={[
            ...orders.map((o) => ({
              key: o.id,
              ids: photos(o.items),
              ref: String(o.number),
              name: names(o.items),
              note: o.slot,
              href: "/warehouse/pack/" + o.id,
            })),
            ...returns.map((r) => ({
              key: r.id,
              ids: [r.productId],
              ref: String(r.number),
              name: "Returned: " + r.name,
              note: r.reason,
              href: "/warehouse/inspect/" + r.id,
            })),
          ]}
        />
      );
    }
    case "warehouse/pack": {
      const order = await desk.orderById(uuid!);
      if (order && order.state !== "Placed") redirect("/warehouse/queue");
      return order ? <Live.Pack order={{ id: order.id, number: order.number, items: order.items }} /> : null;
    }
    case "warehouse/stock":
      return <Live.Stock rows={await desk.stockList()} />;
    case "warehouse/inspect": {
      const [item] = await desk.returnsIn(["Picked Up"], { id: uuid });
      if (!item) redirect("/warehouse/queue");
      const { id, number, name, productId, reason, quantity } = item;
      return <Live.InspectReturn item={{ id, number, name, productId, reason, quantity }} />;
    }
    case "rider/stops": {
      const [mine, packed] = await Promise.all([desk.riderOrders(me), desk.ordersIn("Packed")]);
      const available = packed.map(({ id, number, city, slot }) => ({ id, number, city, slot }));
      return <Live.Stops mine={mine} packed={available} />;
    }
    case "rider/delivery": {
      // Only this rider's own parcels are looked at.
      const order = (await desk.riderOrders(me)).find((o) => o.id === uuid);
      if (!order) redirect("/rider/stops");
      return <Live.Delivery order={order} />;
    }
    case "rider/pickups":
      return <Live.Pickups rows={await desk.returnsIn(["Approved"])} />;
    case "admin/today": {
      const [refunds, shops, orders, stock] = await Promise.all([
        desk.returnsIn(["Inspected"]),
        desk.waitingShops(),
        desk.ordersIn("With Rider", "At Door"),
        desk.stockList(),
      ]);
      const short = stock.filter((p) => p.stock <= lowStock).sort((a, b) => a.stock - b.stock);
      return (
        <Live.Jobs
          title="Today"
          empty="Nothing needs you today."
          jobs={[
            ...refunds.map((r) => ({
              key: r.id,
              ids: [r.productId],
              ref: String(r.number),
              name: "Refund due",
              note: r.name,
              href: "/admin/refunds",
            })),
            ...shops.map((s) => ({
              key: s.id,
              ids: [],
              ref: s.name,
              name: "Waiting to sell",
              note: s.owner,
              href: "/admin/approvals",
            })),
            ...(short.length
              ? [
                  {
                    key: "stock",
                    ids: short.slice(0, 2).map((p) => p.id),
                    ref: short.length + (short.length === 1 ? " product" : " products"),
                    name: "Running low or sold out",
                    note: short.slice(0, 2).map((p) => p.name).join(", ") + (short.length > 2 ? "…" : ""),
                    href: "/admin/stock",
                  },
                ]
              : []),
            ...orders.map((o) => ({
              key: o.id,
              ids: ["parcel"],
              ref: String(o.number),
              name: "Out for delivery",
              note: o.slot,
              href: "/admin/orders",
            })),
          ]}
        />
      );
    }
    case "admin/sales":
      if (id && !Object.hasOwn(ranges, id)) return null;
      return <SalesPage sales={await salesFor((id ?? "30") as Range)} />;
    case "admin/stock":
      return <InventoryPage rows={await inventory()} />;
    case "admin/users":
      return <Live.Users rows={await desk.people()} me={me} />;
    case "admin/approvals":
      return <Live.Approvals rows={await desk.waitingShops()} />;
    case "admin/orders":
      return <Live.AllOrders rows={await desk.allOrders()} />;
    case "admin/refunds":
      return <Live.Refunds rows={await desk.returnsIn(["Inspected"])} />;
    case "admin/groups":
      return <Groups rows={await desk.groupList()} />;
    default:
      return null;
  }
}
