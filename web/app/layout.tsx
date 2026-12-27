import { Toaster } from "sonner";
import { ShopMenu } from "../components/shop-menu";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./ledge.css";
import "./story.css";
import "./motion.css";
import "./rooms.css";
import "./logo.css";
import { PageLoader } from "../components/page-loader";
import { SmoothScroll } from "../components/motion";
import { loadGroups } from "../server/catalogue";
import { brand } from "../components/catalogue";
const familjen = localFont({
  src: "./fonts/familjen-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
});
export const metadata = { title: brand };
/** Prices and stock on the shelves are at most a minute old. */
export const revalidate = 60;
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={familjen.className}
        // Browser extensions add attributes here before React loads.
        suppressHydrationWarning
      >
        <SmoothScroll />
        <PageLoader>
          <ShopMenu initial={await loadGroups()}>{children}</ShopMenu>
        </PageLoader>
        <Toaster position="top-center" offset={84} mobileOffset={76} />
        <Analytics />
      </body>
    </html>
  );
}
