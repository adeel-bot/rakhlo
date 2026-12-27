import { Closing } from "../../components/closing";
import { notFound } from "next/navigation";
import { products, groups } from "../../components/catalogue";
import { Header } from "../../components/hero";
import { Shelf, ProductView } from "../../components/shelf";
import { screens } from "../../components/screens";
import { Work, type Desk } from "../../components/work";
import { routes } from "../../components/routes";
export default async function Page({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const path = (await params).path;
  const [area, section, id] = path;
  const route = path.join("/");
  const item = products.find((p) => p.id === section);
  let content = Object.hasOwn(screens, route) ? screens[route] : null;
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
