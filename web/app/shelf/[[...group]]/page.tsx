import { Store } from "../../../components/shared";
import { notFound } from "next/navigation";
import { loadGroups } from "../../../server/catalogue";
import { listProducts } from "../../../server/list-products";
import { productQuery } from "../../../server/product-query";
import { Closing } from "../../../components/closing";
import { Header } from "../../../components/hero";
import { Shelf } from "../../../components/shelf";

/** Built ahead of time and refreshed by the layout, so no visitor waits for the database. */
export const generateStaticParams = async () => [
  { group: [] },
  ...(await loadGroups()).map((g) => ({ group: [g] })),
];
function decode(part: string) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}
export default async function Page({ params }: { params: Promise<{ group?: string[] }> }) {
  const [part, more] = (await params).group ?? [];
  // The address arrives encoded, so "Garden & Yard" has to be decoded first.
  const group = part && (await loadGroups()).find((g) => g === part || g === decode(part));
  if (more || (part && !group)) notFound();
  const first = await listProducts(productQuery.parse({ group }));
  return (
    <Store catalogue={first.items}>
      <Header />
      <Shelf key={group} initial={group} first={first} />
      <Closing compact />
    </Store>
  );
}
