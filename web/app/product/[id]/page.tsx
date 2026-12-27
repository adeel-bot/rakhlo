import { Store } from "../../../components/shared";
import { notFound } from "next/navigation";
import { Closing } from "../../../components/closing";
import { Header } from "../../../components/hero";
import { ProductView } from "../../../components/shelf";
import { loadCatalogue } from "../../../server/catalogue";
import { AlsoLike } from "../../../components/also-like";
import { relatedProducts } from "../../../components/related-products";

export const generateStaticParams = async () =>
  (await loadCatalogue()).map(({ id }) => ({ id }));
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const products = await loadCatalogue();
  const item = products.find((p) => p.id === id);
  if (!item) notFound();
  return (
    <Store catalogue={products}>
      <Header />
      <ProductView key={item.id} item={item} />
      <AlsoLike group={item.group} items={relatedProducts(products, item)} />
      <Closing compact />
    </Store>
  );
}
