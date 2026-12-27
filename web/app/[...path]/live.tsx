import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  LiveAccount,
  LiveAddresses,
  LiveCheckout,
  LiveOrder,
  LiveOrders,
  LiveReturn,
  LiveSignIn,
} from "../../components/live";
import { desks } from "../../components/desks";
import { deskPage } from "./desk";
import { canSignIn, getMe } from "../../server/access";
import { myAddresses, myOrders } from "../../server/my-orders";

const mine = ["account", "addresses", "checkout", "orders", "return"];
/** Sample screens that have a real page once the database is connected. */
const replaced = ["placed", "tracking", "open", "return-status"];

/** The real version of a customer page, or null when there is none. */
export async function livePage(path: string[]) {
  const [area, id, more] = path;
  if (area in desks) return deskPage(path);
  if (area === "signin") {
    if (id && id !== "checkout") notFound();
    return <LiveSignIn ready={canSignIn()} next={id ? "/checkout" : "/account"} />;
  }
  if (replaced.includes(area)) redirect("/orders");
  if (!mine.includes(area)) return null;
  if (more || (id && (!["orders", "return"].includes(area) || !z.uuid().safeParse(id).success))) notFound();
  const me = await getMe();
  if (!me) redirect(area === "checkout" ? "/signin/checkout" : "/signin");
  if (area === "account") return <LiveAccount name={me.name} role={me.role} />;
  if (area === "addresses") return <LiveAddresses addresses={await myAddresses(me.id)} />;
  if (area === "checkout") return <LiveCheckout addresses={await myAddresses(me.id)} />;
  if (area === "orders") {
    const orders = await myOrders(me.id, id);
    if (id && !orders.length) notFound();
    return id ? <LiveOrder order={orders[0]} /> : <LiveOrders orders={orders} />;
  }
  if (!id) redirect("/orders");
  const order = (await myOrders(me.id)).find((o) => o.items.some((i) => i.id === id));
  if (!order) notFound();
  return <LiveReturn item={order.items.find((i) => i.id === id)!} orderId={order.id} />;
}
