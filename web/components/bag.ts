/** What is on the counter. Kept in the browser, so it survives a refresh and signing in. */
type Bag = Record<string, number>;
type Keepable = { id: string; stock: number };

export function addUnkept(bag: Bag, items: readonly Keepable[]) {
  const next = { ...bag };
  let added = 0;
  for (const { id, stock } of items) {
    if (!next[id] && Math.min(5, stock) >= 1) {
      next[id] = 1;
      added++;
    }
  }
  return { next, added };
}
const key = "rakhlo-counter";
const none: Bag = {};
const listeners = new Set<() => void>();
let text: string | null = null;
let bag = none;

export const emptyBag = () => none;
export function readBag() {
  let next: string | null = null;
  try {
    next = localStorage.getItem(key);
  } catch {
    return bag; // Storage is blocked, so the counter lasts until the page closes.
  }
  if (next !== text) {
    text = next;
    try {
      const saved: unknown = JSON.parse(next ?? "{}");
      bag = Object.fromEntries(
        Object.entries(saved ?? {}).filter(
          ([, n]) => Number.isInteger(n) && n > 0 && n <= 5,
        ),
      );
    } catch {
      bag = none;
    }
  }
  return bag;
}
export function writeBag(next: Bag) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    bag = next;
  }
  listeners.forEach((tell) => tell());
}
export function watchBag(tell: () => void) {
  listeners.add(tell);
  window.addEventListener("storage", tell);
  return () => {
    listeners.delete(tell);
    window.removeEventListener("storage", tell);
  };
}
