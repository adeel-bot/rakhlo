# Behavior models of an order

## State machine of an order

An order starts as Placed. It ends as Accepted, Partly Accepted, Refused or Cancelled. Any move that is not drawn here is refused with a message. The moves are in the table orderMoves in the file web/server/rules.ts.

A Customer can cancel only while the order is Placed (BR-04). The second failed attempt cancels the order (BR-09).

![State machine of an order](diagrams/order-state-machine.png)

## Activity diagram of an order

The diagram shows the work of the Customer, Warehouse Staff and the Delivery Agent from the order to the door. The state after a step is written in brackets. The Customer pays only for the items they keep (BR-05).

When an order is Cancelled, all its stock is returned at once. Items that the Customer sends back at the door are first checked by Warehouse Staff, because they can be damaged.

![Activity diagram of an order with swimlanes](diagrams/order-activity.png)
