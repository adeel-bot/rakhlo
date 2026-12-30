# Requirements by Mian Umar

## Functional requirements FR-15 to FR-20

| No. | Requirement | Priority | Rule | How it is tested |
|---|---|---|---|---|
| FR-15 | **Pack an order.** The system shall let Warehouse Staff check off every item of a Placed order and mark the order Packed. | Must | None | Pack a Placed order and check that it becomes Packed. Try to pack it again and check that it is refused. |
| FR-16 | **Take a packed order.** The system shall let a Delivery Agent take a Packed order. The order shall become With Rider, and only that agent shall be able to continue the delivery. | Must | None | Take a Packed order and check that it becomes With Rider. Try to continue it as another Delivery Agent and check that it is refused. |
| FR-17 | **See an order's state and history.** The system shall show a Customer the state of each of their own orders and every change of state with its time. | Should | None | Move an order through packing and delivery and check that each change is listed in order. Sign in as another Customer and check that the order is not shown. |
| FR-18 | **Open the parcel and pay for kept items.** The system shall require every item to be marked right or wrong at the door, and shall charge only for the items the Customer keeps. | Must | BR-05, BR-06 | Keep all, some and none of the items. Check that the order becomes Accepted, Partly Accepted or Refused and that the amount equals the price of the kept items. Leave one item unchecked and check that the delivery cannot be finished. |
| FR-19 | **Record a failed attempt.** The system shall let the Delivery Agent who took an order record a failed attempt with a reason while the order is With Rider. The second failed attempt shall cancel the order and return its stock. | Must | BR-09 | Record one attempt and check that the order stays With Rider. Record a second one and check that the order is Cancelled and the stock is returned. |
| FR-20 | **Cancel before packing.** The system shall let a Customer cancel their own order only while it is Placed. A cancelled order shall return its stock and charge nothing. | Should | BR-04 | Cancel a Placed order and check the state, stock and payment. Try to cancel a Packed order and check that it is refused. |

## Non-functional requirements NFR-05 and NFR-06

| No. | Requirement | Priority | How it is tested |
|---|---|---|---|
| NFR-05 | **Reliability.** A delivery action shall be saved completely or not at all. If two Delivery Agents take the same order at the same time, exactly one shall succeed. | Must | Send two take requests at the same time, 20 times. Each time exactly 1 must succeed. Force a save to fail and check that the state, payment and stock have not changed. |
| NFR-06 | **Use on a phone.** The Delivery Agent's pages shall work on a screen 360 pixels wide with no sideways scrolling. Every button used during a delivery shall be at least 44 by 44 pixels. | Should | Open the pages at a width of 360 pixels in the browser's device view. Check for sideways scrolling and measure each button. |
