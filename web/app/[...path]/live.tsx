import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  LiveAccount,
  LiveAddresses,
  LiveCheckout,
  LiveOrder,
  LiveOrders,
  LiveReturn,
} from "../../components/live";
import { desks, type Desk } from "../../components/desks";
import { deskPage } from "./desk";
import { getMe } from "../../server/access";
import { myAddresses, myOrders } from "../../server/my-orders";
import { Shop } from "../../components/shop";
import { Header } from "../../components/hero";
import { Closing } from "../../components/closing";
import { screens } from "../../components/screens";
import { Work } from "../../components/work";
import { routes } from "../../components/routes";
import { isLive, loadCatalogue } from "../../server/catalogue";

type Area = Desk | "account" | "addresses" | "checkout" | "orders" | "return";

export function privatePage(area: Area) {
  return async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
    const path = (await params).path ?? [];
    const [page, id] = path;
    if (Object.hasOwn(desks, area)) {
      if (isLive()) return <Shop>{await deskPage([area, ...path])}</Shop>;
      const known = Object.values(routes).flat().includes(area + "/" + page);
      if (!known || path.length > 2 || (id && (area !== "seller" || page !== "edit" ||
        !(await loadCatalogue()).some((p) => p.id === id)))) notFound();
      return <Shop><Work role={area as Desk} page={page} id={id} /></Shop>;
    }
    if (path.length > 1 || (page && (!isLive() || !z.uuid().safeParse(page).success))) notFound();
    return (
      <Shop>
        <Header />
        {isLive() ? await customerPage(area, page) : screens[area]}
        <Closing compact />
      </Shop>
    );
  };
}

async function customerPage(area: Area, id?: string) {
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
  const [order] = await myOrders(me.id, undefined, id);
  if (!order) notFound();
  return <LiveReturn item={order.items.find((i) => i.id === id)!} orderId={order.id} />;
}
