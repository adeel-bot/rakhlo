import { z } from "zod";
import { groups, products, type Product } from "../components/catalogue.ts";

const positive = z.string().regex(/^[1-9]\d*$/, "Use a positive whole number.")
  .transform(Number).pipe(z.int().max(2147483647));
const term = z.string().trim().max(200).refine(s => !s.includes("\0"), "Invalid text.");
export const productQuery = z.strictObject({
  search: term.default(""),
  group: term.default(""),
  sort: z.enum(["shelf", "price-asc", "price-desc"]).default("shelf"),
  page: positive.default(1),
  pageSize: positive.pipe(z.number().max(100)).default(24),
});
export type ProductQuery = z.infer<typeof productQuery>;
export const words = (search: string) => search.split(/\s+/).filter(Boolean);
export const escapeLike = (word: string) => word.replace(/[\\%_]/g, "\\$&");

export function pageOf(items: Product[], total: number, { page, pageSize }: ProductQuery) {
  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}
export type ProductPage = ReturnType<typeof pageOf>;

// Samples are the approved house shop's listed products, in display order within each group.
export function samplePage(query: ProductQuery) {
  const { group, sort, page, pageSize } = query;
  const terms = words(query.search.toLowerCase());
  const matches = groups.flatMap(name => products.filter(p => p.group === name))
    .filter(p => (!group || group === p.group) && terms.every(word =>
      [p.name, p.material, p.group].some(field => field.toLowerCase().includes(word))));
  if (sort !== "shelf")
    matches.sort((a, b) => sort === "price-asc" ? a.price - b.price : b.price - a.price);
  return pageOf(matches.slice((page - 1) * pageSize, page * pageSize), matches.length, query);
}
