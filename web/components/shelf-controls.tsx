"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Select } from "radix-ui";
import { Ledges } from "./ledges";
import type { ProductPage } from "../server/product-query";
import { readList, useGroups } from "./shop-menu";

const orders = { shelf: "Shelf order", "price-asc": "Lowest price", "price-desc": "Highest price" };
export type ShelfProps = { initial?: string; first: ProductPage };
type Filters = { search: string; group: string; sort: string; page: string };

function address({ search, group, sort, page }: Filters) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (group) params.set("group", group);
  if (sort !== "shelf") params.set("sort", sort);
  if (page !== "1") params.set("page", page);
  return params.toString();
}

export function ShelfAddress(props: ShelfProps) {
  const params = useSearchParams();
  const path = usePathname();
  return <ShelfContent {...props} params={params} baseGroup={path === "/shelf" ? "" : props.initial} />;
}

export function ShelfContent({ initial = "", first, params, baseGroup = initial }: ShelfProps & { baseGroup?: string; params?: URLSearchParams }) {
  const groups = useGroups();
  const search = params?.get("search") ?? "";
  const group = params?.get("group") ?? baseGroup;
  const sort = params?.get("sort") ?? "shelf";
  const page = params?.get("page") ?? "1";
  const filters = { search, group, sort, page };
  const key = address(filters);
  const original = address({ search: "", group: initial, sort: "shelf", page: "1" });
  const [draft, setDraft] = useState<string | null>(null);
  const [result, setResult] = useState({ key: original, data: first });
  const [failure, setFailure] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const data = key === original ? first : result.data;
  const failed = failure === key && draft === null && result.key !== key;
  const beyondEnd = data.page > 1 && !data.items.length;
  const pending = draft !== null || (!failed && key !== original && result.key !== key);

  useEffect(() => {
    if (window.location.hash === "#search") input.current?.focus();
  }, []);

  function change(patch: Partial<Filters>) {
    const next = address({ ...filters, search: draft ?? search, page: "1", ...patch });
    setDraft(null);
    setFailure(undefined);
    if (next !== key) window.history.pushState(null, "", "/shelf" + (next ? "?" + next : ""));
  }
  useEffect(() => {
    const reset = () => setDraft(null);
    window.addEventListener("popstate", reset);
    return () => window.removeEventListener("popstate", reset);
  }, []);
  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      const next = address({ search: draft, group, sort, page: "1" });
      if (next !== key) window.history.pushState(null, "", "/shelf" + (next ? "?" + next : ""));
      setDraft(null);
    }, 250);
    return () => clearTimeout(timer);
  }, [draft, group, sort, key]);
  useEffect(() => {
    if (draft !== null || failed || key === original || key === result.key) return;
    const controller = new AbortController();
    const { signal } = controller;
    readList<ProductPage>("/api/products?" + key, signal)
      .then(data => { if (!signal.aborted) setResult({ key, data }); })
      .catch(() => { if (!signal.aborted) setFailure(key); });
    return () => controller.abort();
  }, [key, original, result.key, draft, failed]);

  return (
    <section className="shelf">
      <div className="between">
        <h1>The shelves</h1>
        <div className="shelfSearch">
          <Search size={21} strokeWidth={1.75} aria-hidden />
          <input ref={input} type="search" aria-label="Search the shelves"
            placeholder="Search by name or material" maxLength={200}
            value={draft ?? search} onChange={e => setDraft(e.target.value)} />
          {(draft ?? search) && <button className="plain" aria-label="Clear search"
            onClick={() => { change({ search: "" }); input.current?.focus(); }}><X size={20} /></button>}
        </div>
      </div>
      <div className="between shelfFilters">
        <nav aria-label="Filter by group">
          {["", ...groups].map(g => <button key={g} className="plain"
            aria-pressed={g === group} onClick={() => change({ group: g })}>{g || "All"}</button>)}
        </nav>
        <Select.Root value={sort} onValueChange={sort => change({ sort })}>
          <Select.Trigger className="plain shelfOrder" aria-label="Order products">
            <Select.Value placeholder="Shelf order" /><Select.Icon><ChevronDown size={18} /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content position="popper" sideOffset={4} className="orderMenu">
              <Select.Viewport>
                {Object.entries(orders).map(([value, label]) =>
                  <Select.Item key={value} value={value}>
                    <Select.ItemText>{label}</Select.ItemText>
                    <Select.ItemIndicator><Check size={18} /></Select.ItemIndicator>
                  </Select.Item>)}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
      <small role="status">{failed ? "Couldn’t load these shelves." : pending ? "Searching…" :
        data.total + (data.total === 1 ? " item" : " items")}</small>
      {failed && <div className="between"><button onClick={() => {
        setFailure(undefined);
      }}>Try again</button><button className="plain" onClick={() => change({ search: "", group: "", sort: "shelf" })}>Reset filters</button></div>}
      {beyondEnd && !pending && !failed && <div className="empty">
        <h2>Nothing on this page.</h2>
        <button onClick={() => change({ page: "1" })}>Back to the first page</button>
      </div>}
      {!beyondEnd && !data.total && !pending && !failed && <div className="empty">
        <h2>{search ? "Nothing here for “" + search + "”." : "Nothing on this shelf yet."}</h2>
        <p>Try a material like steel or choose another group.</p>
        <button onClick={() => change({ search: "", group: "" })}>Clear search and filters</button>
      </div>}
      <div className="ledgeList" aria-busy={pending} data-quiet={pending || failed}>
        <Ledges shown={data.items} />
      </div>
      {!failed && !beyondEnd && data.totalPages > 1 && <div className="between">
        <button disabled={pending || data.page <= 1} onClick={() => change({ page: String(data.page - 1) })}>Previous</button>
        <span>Page {data.page} of {data.totalPages}</span>
        <button disabled={pending || data.page >= data.totalPages} onClick={() => change({ page: String(data.page + 1) })}>Next</button>
      </div>}
    </section>
  );
}
