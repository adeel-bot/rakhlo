import { notFound, redirect } from "next/navigation";
import { Header } from "../../components/hero";
import { Closing } from "../../components/closing";
import { screens } from "../../components/screens";
import { Shop } from "../../components/shop";
import { isLive } from "../../server/catalogue";

// Only public screens here. Reject unknown paths before the loading boundary streams.
const publicPages = ["counter", "404", "error", "no-access", "loading"];
const previews = ["placed", "tracking", "open", "return-status"];
export const dynamicParams = false;
export function generateStaticParams() {
  return [...publicPages, ...previews].map((route) => ({ path: route.split("/") }));
}

export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const route = (await params).path.join("/");
  if (isLive() && previews.includes(route)) redirect("/orders");
  if (!publicPages.includes(route) && !previews.includes(route)) notFound();
  return (
    <Shop>
      <Header />
      {screens[route]}
      {route !== "loading" && <Closing compact />}
    </Shop>
  );
}
