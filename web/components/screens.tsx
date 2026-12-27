import Link from "next/link";
import {
  Account,
  Checkout,
  Counter,
  Inspect,
  Orders,
  Tracking,
} from "./customer";
import { Panel, Parcel, Summary } from "./shared";
import { SampleForm } from "./forms";
import { Missing, Status } from "./status";
import { ObjectPhoto } from "./scene";
import { products } from "./catalogue";
import Loading from "../app/loading";
export const screens: Record<string, React.ReactNode> = {
  counter: <Counter />,
  checkout: <Checkout />,
  orders: <Orders />,
  tracking: <Tracking />,
  open: <Inspect />,
  account: <Account />,
  addresses: <Account addresses />,
  placed: (
    <Panel title="Order placed" scene={<Parcel />}>
      <p>Order 1042 · Arriving tomorrow by 6 pm at 12 Garden Road, Lahore</p>
      <Summary />
      <h3>Rs 24,500 on delivery</h3>
      <p>Open it first. Pay only for what you keep.</p>
      <Link className="btn" href="/tracking">
        Track parcel
      </Link>
    </Panel>
  ),
  return: (
    <Panel
      title="Request a return"
      kind="sheet"
      scene={
        <>
          <ObjectPhoto item={products[1]} size="min(33svh,40vw)" />
          <Parcel state="loose" />
        </>
      }
    >
      <p>
        Order 1035 · Accepted 22 December 2026. Last day to request a return is
        29 December 2026.
      </p>
      <SampleForm
        fields={[
          { label: "Item", options: ["Celadon vase"] },
          {
            label: "Reason",
            options: ["Damaged", "Different from the listing", "Wrong item"],
          },
          { label: "Photo (optional)", kind: "file" },
        ]}
        action="Request return"
        success="Return requested for the sample vase."
      />
    </Panel>
  ),
  "return-status": (
    <Panel title="Return approved" flip scene={<Parcel state="loose" />}>
      <p>Return 1028 · Speckled mug</p>
      <h3>Keep the mug ready for pickup.</h3>
      <p>
        Ali’s pickup is due today at 1:30 pm. The warehouse will inspect the mug
        before the Rs 1,650 refund.
      </p>
      <ul>
        <li>27 December · Approved</li>
        <li>26 December · Requested</li>
      </ul>
      <Link href="/orders">My orders</Link>
    </Panel>
  ),
  signin: (
    <Panel title="Sign in" scene={<Parcel />}>
      <p>See your orders and addresses. This preview uses a sample account.</p>
      <Link className="btn" href="/account">
        Continue as Samia
      </Link>
      <button disabled>Google sign-in unavailable in preview</button>
    </Panel>
  ),
  "404": <Missing />,
  "no-access": (
    <Status title="This counter is for staff.">
      <p>
        Ask an Administrator for staff access. You can still shop as a Customer.
      </p>
    </Status>
  ),
  error: (
    <Status title="The counter didn’t load.">
      <Link className="btn" href="/">
        Try again
      </Link>
    </Status>
  ),
  loading: <Loading />,
};
