"use client";
import { Suspense, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { products, type Product } from "./catalogue";
import { auth } from "./live";
import { Logo } from "./logo";
import { ObjectPhoto } from "./scene";
import { useBag } from "./shared";
import "../app/sign-in.css";

// The server cannot see the browser’s counter or accept a Google click.
const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// The pen lies flat. Its catalogue measurement is its length.
const height = (p: Product) => p.id === "pen" ? p.cm * p.height / p.width : p.cm;

function Lineup({ items }: { items: Product[] }) {
  const tallest = Math.max(...items.map(height));
  const width = items.reduce((sum, p) => sum + height(p) * p.width / p.height, 0);
  const scale = `min(calc(var(--high) / ${tallest}), calc((100cqw - ${items.length - 1} * var(--space)) / ${width}))`;
  return (
    <div className="signin-items">
      {items.map((p, i) => (
        <ObjectPhoto key={i} item={p} size={`calc(${height(p)} * ${scale})`} />
      ))}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19A23.71 23.71 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.9l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function GoogleReturn() {
  const error = useSearchParams().get("error");
  if (!error) return null;
  return (
    <p role="alert">
      {error === "access_denied"
        ? "You cancelled sign-in."
        : "Google sign-in didn’t finish."}
    </p>
  );
}

type Props = { ready: boolean; signedIn: boolean; next: "/checkout" | "/account" };

export function SignIn({ ready, signedIn, next }: Props) {
  const loaded = useSyncExternalStore(subscribe, client, server);
  const { bag, count, items } = useBag();
  const checkout = next === "/checkout";
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const busy = state === "busy";

  async function signIn() {
    if (busy || !ready) return;
    setState("busy");
    const result = await auth.signIn.social({
      provider: "google",
      callbackURL: next,
      errorCallbackURL: checkout ? "/signin/checkout" : "/signin",
    }).catch(() => ({ error: true }));
    if (result.error) setState("failed");
  }

  // Show each different product before filling spare places with repeats.
  const lineup = items.slice(0, 4);
  for (const item of items) {
    if (lineup.length === 4) break;
    for (let n = 1; n < bag[item.id] && lineup.length < 4; n++) lineup.push(item);
  }
  return (
    <main className="signin">
      <nav aria-label="Shop">
        <Link className="brand" href="/"><Logo /></Link>
        <Link href={checkout ? "/counter" : "/shelf"}>
          <ArrowLeft size={20} strokeWidth={1.75} />
          <span>Back<span>{checkout ? " to counter" : " to shop"}</span></span>
        </Link>
      </nav>
      <div className="signin-hanger" data-busy={busy}>
        <div className="signin-tag">
          <h1>Put your<br />name on it.</h1>
          <p>{signedIn ? "You’re signed in."
            : checkout ? "Sign in to choose your address and place your order."
            : "Sign in to see your orders, save addresses and start returns."}</p>
          {signedIn ? (
            <Link href={next} className="btn">{checkout ? "Continue to checkout" : "Go to my account"}</Link>
          ) : (
            <>
              <button type="button" disabled={!loaded || !ready || busy} onClick={signIn} aria-live="polite">
                {busy ? <Loader2 className="animate-spin" size={20} /> : <GoogleMark />}
                {busy ? "Opening Google..." : "Continue with Google"}
              </button>
              {state === "failed" && <p role="alert">Google didn’t open. Please try again.</p>}
              {state === "idle" && <Suspense><GoogleReturn /></Suspense>}
              {!ready ? <p role="status">Google sign-in isn’t set up yet.</p>
                : !loaded && <p role="status">Loading sign-in...</p>}
            </>
          )}
        </div>
      </div>
      <figure>
        {loaded && <Lineup items={count ? lineup : [products[0]]} />}
        <figcaption aria-live="polite">
          {!loaded ? "Checking your counter..." : !count ? "Your counter is empty."
            : count === 1 ? "1 thing is waiting on your counter."
            : `${count} things are waiting on your counter.`}
        </figcaption>
      </figure>
    </main>
  );
}
