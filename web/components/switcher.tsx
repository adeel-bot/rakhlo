import Link from "next/link";
import { routes } from "./routes";
export function Switcher() {
  return (
    <details open className="switcher">
      <summary>Sample screens</summary>
      {Object.entries(routes).map(([role, links]) => (
        <section key={role}>
          <h3>{role}</h3>
          <nav className="row">
            {links.map((path) => (
              <Link prefetch={false} key={path} href={"/" + path}>
                {path.split("/").at(-1) || "Start"}
              </Link>
            ))}
          </nav>
        </section>
      ))}
    </details>
  );
}
