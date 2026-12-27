import Link from "next/link";
import Image from "next/image";
import { Hero } from "./hero";
import { Ask, Bill } from "./choices";
import { Day } from "./day";
import { Skyline } from "./skyline";
import { Closing } from "./closing";
export function Story() {
  return (
    <>
      <main>
        <Hero />
        <Ask />
        <Day />
        <Skyline />
        <Bill />
        <section className="reverse">
          <Image
            fill
            sizes="100vw"
            src="/reverse.webp"
            alt="Behind the stone counter, looking towards the shop window"
          />
          <h2>Now stand on this side.</h2>
          <p>Put your products on our shelves.</p>
          <Link className="btn" href="/seller/apply">
            Apply to sell
          </Link>
        </section>
      </main>
      <Closing />
    </>
  );
}
