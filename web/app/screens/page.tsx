import { notFound } from "next/navigation";
import { Shop } from "../../components/shop";
import { Switcher } from "../../components/switcher";
export default function Screens() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <Shop>
      <main>
        <Switcher />
      </main>
    </Shop>
  );
}
