import { loadCatalogue } from "../server/catalogue";
import { Store } from "./shared";

/** Gives a page the whole catalogue. The shelf asks the API for its own part instead. */
export async function Shop({ children }: { children: React.ReactNode }) {
  return <Store catalogue={await loadCatalogue()}>{children}</Store>;
}
