import { Closing } from "../components/closing";
import { Header } from "../components/hero";
import { Shop } from "../components/shop";
import { Lost } from "../components/lost";
import "./lost.css";

export default function NotFound() {
  return (
    <Shop>
      <Header />
      <Lost />
      <Closing compact />
    </Shop>
  );
}
