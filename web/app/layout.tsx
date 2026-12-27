import { Store } from "../components/shared";
import localFont from "next/font/local";
import "./globals.css";
import "./ledge.css";
import "./story.css";
import "./motion.css";
import "./rooms.css";
import { SmoothScroll } from "../components/motion";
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
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={familjen.className + " " + anek.variable}
        // Browser extensions add attributes here before React loads.
        suppressHydrationWarning
      >
        <SmoothScroll />
        <Store>{children}</Store>
      </body>
    </html>
  );
}
