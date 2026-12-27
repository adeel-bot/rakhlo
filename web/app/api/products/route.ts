import { badQuery, publicList } from "../../../server/api";
import { listProducts } from "../../../server/list-products";
import { productQuery } from "../../../server/product-query";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if (new Set(params.keys()).size !== params.size) return badQuery("Use each filter once.");
  const query = productQuery.safeParse(Object.fromEntries(params));
  if (!query.success) {
    const issue = query.error.issues[0];
    return badQuery(String(issue.path[0] ?? "Query") + ": " + issue.message);
  }
  return publicList("Products loaded", () => listProducts(query.data));
}
