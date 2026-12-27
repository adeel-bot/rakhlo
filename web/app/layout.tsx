import { Store } from "../components/shared";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./ledge.css";
import "./story.css";
import "./motion.css";
import "./rooms.css";
import { SmoothScroll } from "../components/motion";
import { loadCatalogue } from "../server/catalogue";
import { brand } from "../components/catalogue";
const familjen = localFont({
  src: "./fonts/familjen-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
});
const anek = localFont({
  variable: "--logo",
  src: "../node_modules/@fontsource-variable/anek-latin/files/anek-latin-latin-standard-normal.woff2",
  weight: "100 800",
});
export const metadata = { title: brand, icons: { icon: "/lamp.webp" } };
/** Prices and stock on the shelves are at most a minute old. */
export const revalidate = 60;
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={familjen.className + " " + anek.variable}
        // Browser extensions add attributes here before React loads.
        suppressHydrationWarning
      >
        <SmoothScroll />
        <Store catalogue={await loadCatalogue()}>{children}</Store>
        <Analytics />
      </body>
    </html>
  );
}
