# Umar: a rider delivers a parcel

Read [the team plan](README.md) first and set up your computer.

## Your report parts
- [ ] **FR-15 to FR-20:** packing, taking a parcel, tracking, opening it at the door, failed attempts and cancelling. Give each one a MoSCoW priority.
- [ ] **NFR-05 and NFR-06:** reliability, and working on a rider's phone. Write numbers that can be tested.
- [ ] **Section 6:** fully dressed use case **Deliver Order**, with the main path and at least 3 alternatives: one item is wrong, everything is refused, nobody is home. Also join everyone's use cases into **the use case diagram**, with include and extend.
- [ ] **Section 8:** a system sequence diagram and a detailed sequence diagram of Deliver Order. The customer checks every item, then the order becomes Accepted, Partly Accepted or Refused.
- [ ] **Section 11:** the **state machine** of an order. The exact moves are in `orderMoves` in `web/server/rules.ts`. Also an **activity diagram with swimlanes** from Placed to Accepted, for Customer, Warehouse Staff and Delivery Agent.
- [ ] **Section 12, Observer:** a class diagram of `OrderEvents`, `OrderListener` and the listeners, and why we chose it.

## Read this code first
1. `web/server/rules.ts`: `settleDelivery` and `failDelivery` are your use case. The tests next to it show every result.
2. In `order-service/src/main/java/rakhlo/orders/`: `application/OrderEvents.java`, `application/OrderListener.java` and `infrastructure/ActivityLog.java`.
3. `PlaceOrderIntegrationTest.java`: how we test over real HTTP.

## Your Java task, part 1: a packing list
**The problem:** when an order is placed, nobody tells Warehouse Staff what to put in the box.

**Build it:**
1. Add `infrastructure/PackingList.java`. It is an `OrderListener`, like `ActivityLog`.
2. When an order is placed it makes one line, such as: `Pack order 1001: 1 x Cobalt dome lamp, 2 x Celadon vase`
3. Its constructor takes a `Consumer<String>` that receives the line. The test can then collect lines in a list, and `Main.java` can send them to the log.
4. Add it to `OrderEvents` in `Main.java`. You do not change `PlaceOrder` at all, and that is the point of the Observer pattern.

**Test it** in a new `PackingListTest.java`:
- an order with two products gives exactly the line above
- a refused order gives no line

## Your Java task, part 2: test a return over HTTP
We have an integration test for Place Order but none for Request Return.

Add `RequestReturnIntegrationTest.java`, using `PlaceOrderIntegrationTest.java` as your example:
- a good request to `/returns` answers 201 with a number
- asking twice for the same item answers 422
- a wrong token answers 401

Hint: put a `DeliveredItem` in the `MemoryStore` that was accepted just now.

**Done when:** all tests are green, you pushed your branch and opened a pull request.

## Can you answer these?
- What happens after the first failed attempt? And after the second?
- One of two items is wrong. What does the customer pay, and what state is the order in?
- What happens to an order if the packing list crashes? Where in the code is that decided?
- Why can only the rider who took the parcel finish the delivery?
