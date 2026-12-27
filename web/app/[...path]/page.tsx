import { Closing } from "../../components/closing";
import { notFound } from "next/navigation";
import { groups } from "../../components/catalogue";
import { isLive, loadCatalogue } from "../../server/catalogue";
import { livePage } from "./live";
import { Header } from "../../components/hero";
import { Shelf, ProductView } from "../../components/shelf";
import { screens } from "../../components/screens";
import type { Desk } from "../../components/desks";
import { Work } from "../../components/work";
import { routes } from "../../components/routes";
export default async function Page({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const path = (await params).path;
  const products = await loadCatalogue();
  const [area, section, id] = path;
  const route = path.join("/");
  const item = products.find((p) => p.id === section);
  let content = Object.hasOwn(screens, route) ? screens[route] : null;
  const live =
    isLive() && !["shelf", "product"].includes(area)
      ? await livePage(path)
      : null;
  if (
    area === "shelf" &&
    path.length <= 2 &&
    (!section || groups.some((g) => g === section))
  )
    content = <Shelf key={section} initial={section} />;
  if (area === "product" && item && path.length === 2)
    content = <ProductView key={item.id} item={item} />;
  if (
    section &&
    Object.values(routes)
      .slice(2)
      .flat()
      .includes(area + "/" + section) &&
    (path.length === 2 ||
      (area === "seller" &&
        section === "edit" &&
        path.length === 3 &&
        products.some((p) => p.id === id)))
  )
    content = <Work role={area as Desk} page={section} id={id} />;
  content = live ?? content;
  if (!content) notFound();
  const staff = ["seller", "warehouse", "rider", "admin"].includes(area);
  return (
    <>
      {!staff && <Header />}
      {content}
      {!staff && area !== "loading" && (
        <Closing compact />
      )}
    </>
  );
}
