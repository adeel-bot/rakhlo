import { notFound } from "next/navigation";
import { Switcher } from "../../components/switcher";
export default function Screens() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main>
      <Switcher />
    </main>
  );
}
