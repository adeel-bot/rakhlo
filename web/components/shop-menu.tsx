"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ApiEnvelope } from "../server/api";

export async function readList<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  const result: ApiEnvelope<T> = await response.json();
  if (!response.ok || result.error) throw new Error("Catalogue unavailable");
  return result.data;
}

const Menu = createContext<string[]>([]);
export const useGroups = () => useContext(Menu);
export function ShopMenu({ initial, children }: { initial: string[]; children: React.ReactNode }) {
  const [names, setNames] = useState(initial);
  useEffect(() => {
    const controller = new AbortController();
    readList<{ items: { name: string }[] }>("/api/groups/all", controller.signal)
      .then(({ items }) => setNames(items.map(item => item.name)))
      .catch(() => { /* Keep the prebuilt menu when offline. */ });
    return () => controller.abort();
  }, []);
  return <Menu.Provider value={names}>{children}</Menu.Provider>;
}
