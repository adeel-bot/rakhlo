import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { desks, type Desk } from "./components/desks";

export const config = {
  matcher: ["/signin/:path*", "/orders/:path*", "/return/:path*", "/admin/:path*", "/seller/:path*", "/warehouse/:path*", "/rider/:path*"],
};

// Only check URL structure before loading.tsx starts streaming. The pages still
// check the session, role and ownership before reading a private record.
function knownPath([area, page, id, extra]: string[]) {
  if (extra) return false;
  if (area === "signin") return !id && (!page || page === "checkout");
  if (area === "orders" || area === "return")
    return !id && (!page || z.uuid().safeParse(page).success);
  if (!Object.hasOwn(desks, area)) return false;
  if (!id) return desks[area as Desk].slice(1).some((name) => name.toLowerCase() === page);
  const route = area + "/" + page;
  if (route === "seller/edit") return true;
  if (route === "admin/sales") return ["7", "30", "all"].includes(id);
  return ["warehouse/pack", "warehouse/inspect", "rider/delivery"].includes(route) && z.uuid().safeParse(id).success;
}

export function proxy(request: NextRequest) {
  if (knownPath(request.nextUrl.pathname.split("/").slice(1))) return NextResponse.next();
  // This path is outside the public allowlist, so it uses the normal 404 page.
  return NextResponse.rewrite(new URL("/not-found", request.url));
}
