import Link from "next/link";
import Image from "next/image";
import { Hero } from "./hero";
import { Ask, Bill } from "./choices";
import { Day } from "./day";
import { OakWall } from "./oak-wall";
import { Closing } from "./closing";
import { DeskSet } from "./desk-set";
export function Story() {
  return (
    <>
      <main>
        <Hero />
        <Ask />
        <Day />
        <OakWall />
        <DeskSet />
        <Bill />
        <section className="reverse">
          <div className="seller-copy">
            <h2>Sell what you make.</h2>
            <p>Put your products on our shelves. We take the orders and bring them to the door.</p>
            <Link className="btn" href="/seller/apply">
              Apply to sell
            </Link>
          </div>
          <div className="seller-photo">
            <Image
              fill
              sizes="(max-width: 760px) 160vw, 100vw"
              src="/home/seller.webp"
              alt="Hands tying red string around a box beside a green vase"
            />
          </div>
        </section>
      </main>
      <Closing />
    </>
  );
}
