import { Opening } from "../components/opening";
import { Shop } from "../components/shop";
import { Story } from "../components/story";
export default function Home() {
  return (
    <>
      <Opening />
      <Shop>
        <Story />
      </Shop>
    </>
  );
}
