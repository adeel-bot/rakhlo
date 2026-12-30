# Order models

## State machine

An order has eight states. Accepted, Partly Accepted, Refused and Cancelled are final. A first failed attempt leaves the order With Rider. The moves are the same as in `web/server/rules.ts`.

![State machine of an order](diagrams/11-order-states.png)

## Activity diagram

The swimlanes show what the Customer, the Warehouse Staff and the Delivery Agent each do. The Delivery Agent records the Customer's checks in Rakhlo.

![Activity diagram of a delivery](diagrams/11-deliver-order-activity.png)
