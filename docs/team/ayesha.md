# Ayesha: a customer returns an item

Read [the team plan](README.md) first and set up your computer.

## Your report parts
- [ ] **Section 4, Business rules:** write out our ten agreed rules in full sentences, numbered BR-01 to BR-10, with a short reason for each.
- [ ] **FR-09 to FR-14:** asking for a return, the seller's decision, pickup, inspection, refund, and seeing the status. Give each one a MoSCoW priority.
- [ ] **NFR-03 and NFR-04:** security and privacy. For example, a customer can never see or return another customer's item.
- [ ] **Section 6:** fully dressed use case **Request Return**, with the main path and at least 3 alternatives: too late, already asked, the item was not kept.
- [ ] **Section 8:** a system sequence diagram and a detailed sequence diagram of Request Return. Yours is the one with the **alt**: allowed or refused.
- [ ] **Section 11:** the **state machine** of a return (Requested, Approved, Picked Up, Inspected, Refunded, Rejected). The exact moves are in `returnMoves` in `web/server/rules.ts`. Also an **activity diagram with swimlanes** for Customer, Seller, Delivery Agent, Warehouse Staff and Administrator.
- [ ] **Section 12, State:** a class diagram of `OrderState` and `DeliveredItem`, and why we chose it.

## Read this code first
All in `order-service/src/main/java/rakhlo/orders/`:
1. `application/RequestReturn.java`: the whole use case.
2. `domain/DeliveredItem.java`: the 7 day rule.
3. `domain/OrderState.java`: each state decides if an item can come back.
4. The tests in `RequestReturnTest.java`. They explain the rule better than words.

## Your Java task: tell the customer the last day
**The problem:** a customer who is too late only reads "The 7 days to return this item are over." They cannot tell which day they missed.

**Build it** in `domain/DeliveredItem.java`:
1. Add a method `lastReturnDay` that gives the last day as a `LocalDate`. Use the shop's time zone, like the code that is already there.
2. Use it for the check, so the rule is written in one place only.
3. Change the message to: `The last day to return this item was 29 December 2026.` Use `DateTimeFormatter` with `Locale.ENGLISH`, or the month changes with the computer's language.

**Test it** in `RequestReturnTest.java`:
- the late message shows the right date
- an item accepted on 28 December 2026 can still come back on 4 January 2027
- an item accepted at 11:30 pm in Pakistan counts from that day, not from the day in London

**Done when:** all tests are green, you pushed your branch and opened a pull request.

## Can you answer these?
- Why is day 7 allowed and day 8 not? Which test proves it?
- Why do we count days in Pakistan time?
- In a Partly Accepted order, which items can be returned? Where in the code is that decided?
- Why must Warehouse Staff inspect an item before the refund?
