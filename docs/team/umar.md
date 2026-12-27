# Umar: a rider delivers a parcel

Read [the team plan](README.md) first and set up your computer. [What the project PDF asks for](pdf-checklist.md) is our master list. The last part of this file is for your coding agent.

## Your 5 commits
All on one branch, `umar/packing-list`. Five is the minimum, more small ones are fine.

| | Part | What goes in | Commit message |
|---|---|---|---|
| 1 | Requirements | FR-15 to FR-20, NFR-05 and NFR-06 | `Add the delivery requirements` |
| 2 | Use cases | the use case diagram for the whole system, the fully dressed Deliver Order, its system sequence diagram and its detailed one | `Add the use case diagram and Deliver Order` |
| 3 | Java: packing list | `PackingList.java`, one line in `Main.java` and `PackingListTest.java` | `Make a packing list for each order` |
| 4 | Java: test a return over HTTP | `RequestReturnIntegrationTest.java` | `Test a return over HTTP` |
| 5 | Order behaviour, Observer pattern and your check | the state machine, the activity diagram with swimlanes, the class diagram with the reason, and your check of Adeel's part | `Add the order models and the Observer pattern` |

Push after every commit, so your work is safe and the others can see it. Open the pull request after the first one and keep adding to it. For the check in commit 5, read Adeel's work in the open pull request on GitHub, under **Files changed**. You do not have to wait until it is merged.

## Your report parts
- [ ] **FR-15 to FR-20:** packing, taking a parcel, tracking, opening it at the door, failed attempts and cancelling. Give each one a MoSCoW priority.
- [ ] **NFR-05 and NFR-06:** reliability, and working on a rider's phone. Write numbers that can be tested.
- [ ] **Section 6:** fully dressed use case **UC-03 Deliver Order**, with the main path and at least 3 alternatives: one item is wrong, everything is refused, nobody is home. Also join everyone's use cases into **the use case diagram**, with include and extend.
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

## Everything your coding agent needs
You can give this whole file to Codex, Claude or another coding agent. Open the agent inside the `rakhlo` folder and start with:

> Read docs/team/umar.md and docs/team/pdf-checklist.md. Do only the first unfinished part, then stop and explain it to me in simple words.

Go part by part. Read each result, change what you do not agree with and commit it yourself. You must be able to explain it in the viva, so ask the agent until you can.

**The project in short.** Rakhlo is an online store in Pakistan. The customer opens the parcel at the door, checks every item and pays only for what they keep. The website is Next.js with TypeScript and Postgres (`web/`). A Java 21 service (`order-service/`) owns two use cases: Place Order and Request Return.

**Shared names, always spelled like this**
- Actors: Customer, Seller, Warehouse Staff, Delivery Agent, Administrator
- Order states: Placed, Packed, With Rider, At Door, Accepted, Partly Accepted, Refused, Cancelled
- Return states: Requested, Approved, Picked Up, Inspected, Refunded, Rejected

**Business rules**
1. BR-01: Stock is reserved when an order is placed. If one item is short, nothing is ordered.
2. BR-02: At most 5 of the same product in one order.
3. BR-03: Cash on delivery up to Rs 50,000. Above that, card only.
4. BR-04: A customer can cancel only before the order is Packed.
5. BR-05: The customer checks every item at the door before paying. All kept is Accepted, some kept is Partly Accepted, none kept is Refused and costs nothing.
6. BR-06: A card is charged only for the items the customer keeps.
7. BR-07: A return must be requested within 7 days of acceptance.
8. BR-08: A refund is made only after Warehouse Staff inspect the item.
9. BR-09: After 2 failed attempts the order is Cancelled.
10. BR-10: A seller can list products only after an Administrator approves them.

**What Deliver Order really does**, from `web/server/order-actions.ts` and `web/server/rules.ts`. This use case is in TypeScript, so its detailed sequence diagram uses these functions as boxes and messages:
1. `packOrder`: Warehouse Staff check off every item. Placed becomes Packed.
2. `takeOrder`: a Delivery Agent takes the parcel. Packed becomes With Rider, and the order remembers who took it.
3. `arriveAtDoor`: With Rider becomes At Door. Only the agent who took it can do this and the next steps.
4. `finishDelivery`: the customer says right or wrong for every item. `settleDelivery` works out the new state and what to pay (BR-05). Unchecked items stop it.
5. The payment is saved as Paid with that amount, or Released when nothing was kept.
6. `recordFailedAttempt` is for nobody at home. The first attempt leaves it With Rider. The second cancels the order and gives the stock back (BR-09).

**Moves between order states:** see `orderMoves` in `rules.ts`. Accepted, Partly Accepted, Refused and Cancelled are final.

**Use cases for the diagram**, with the numbers from [the checklist](pdf-checklist.md#use-case-numbers): Browse Products, Place Order, Pay, Cancel Order, Track Order, Request Return (Customer). Approve Return, Edit Product, Apply to Sell (Seller). Pack Order, Inspect Return, Count Stock (Warehouse Staff). Deliver Order, Check Items, Record Failed Attempt, Pick Up Return (Delivery Agent). Approve Seller, Issue Refund, Change Role, See Sales (Administrator). Place Order includes Pay. Deliver Order includes Check Items. Record Failed Attempt extends Deliver Order. Everything except browsing needs Sign In.

**Files to make** in `docs/report/`, one per part:
- `05-requirements-umar.md`: FR-15 to FR-20, NFR-05, NFR-06
- `06-use-case-diagram.md`, `06-deliver-order.md`, `08-deliver-order.md`, `11-orders.md`, `12-observer.md`
- `09-check-umar.md`: your check of Adeel's part

**How each kind of part should look**
- *Functional requirement:* number, title from the PDF checklist, one sentence "The system shall ...", MoSCoW priority, the business rule it uses and how to test it.
- *Non-functional requirement:* the same, with a number that can be measured.
- *Fully dressed use case:* name, primary actor, other people and what they want, before it starts, after it succeeds, main path as numbered steps between actor and system, alternatives numbered after the step they leave (3a, 3b), related requirements and rules.
- *System sequence diagram:* only the actor and one box called "Rakhlo". It shows what goes in and out.
- *Detailed sequence diagram:* the real classes and methods, in the order the code calls them.
- *Class diagram:* attributes with types, methods and visibility (+ public, - private), copied from the code.
- *Diagrams* are written in PlantUML (`.puml`) or draw.io in `docs/report/diagrams/`, with a picture beside them (`.svg` or `.png`). Each one has a title and sits in its section with one or two sentences.

**Rules for the agent**
- Read the code before describing it. If the text and the code disagree, tell me, do not guess.
- Plain English and short sentences. No invented numbers, sources or feedback.
- Change only the files for this task. Do not touch `web/`, other people's files or `pom.xml`.
- Never open or commit `.env` files, passwords or keys.
- Java: Java 21, the same style as the code around it, no new libraries. Run `mvn test` inside `order-service`. It needs no database and no passwords.
- Work on the branch `umar/packing-list`, never on `main`. Make one commit for each of my 5 parts, only after I have read it. Before the first commit check that `git config user.name` and `git config user.email` are mine.
- Stop after each part, show me what changed and ask me two questions about it that a teacher could ask.
