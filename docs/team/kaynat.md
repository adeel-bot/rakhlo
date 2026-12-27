# Kaynat: a customer places an order

Read [the team plan](README.md) first and set up your computer. [What the project PDF asks for](pdf-checklist.md) is our master list. The last part of this file is for your coding agent.

## Your 5 commits
All on one branch, `kaynat/delivery-slot`. Five is the minimum, more small ones are fine.

| | Part | What goes in | Commit message |
|---|---|---|---|
| 1 | Problem, actors and scope | `01-problem.md`, `02-actors.md`, `03-scope.md` | `Add the problem, actors and scope` |
| 2 | Requirements | FR-01 to FR-08, NFR-01 and NFR-02 | `Add the ordering requirements` |
| 3 | Use case Place Order | the fully dressed use case, its system sequence diagram and the detailed one with the loop | `Add the Place Order use case and diagrams` |
| 4 | Java: check the delivery slot | `DeliverySlot.java`, the change in `PlaceOrder.java` and the tests | `Check the delivery slot` |
| 5 | Strategy pattern and your check | the class diagram with the reason, and your check of Ayesha's part | `Add the Strategy pattern and check returns` |

Push after every commit, so your work is safe and the others can see it. Open the pull request after the first one and keep adding to it. For the check in commit 5, read Ayesha's work in the open pull request on GitHub, under **Files changed**. You do not have to wait until it is merged.

## Your report parts
- [ ] **Section 1, Problem:** one or two paragraphs. Our angle: people in Pakistan pay for a parcel before they can see what is inside. In Rakhlo they open it first and pay only for what they keep.
- [ ] **Section 2, Actors:** a table of the 5 actors and what each one needs.
- [ ] **Section 3, Scope:** the 5 modules, and what is out of scope. Real card payments are out of scope, because we only have a test card.
- [ ] **FR-01 to FR-08:** catalog, search, "My counter" (the cart), checkout and payment. Give each one a MoSCoW priority.
- [ ] **NFR-01 and NFR-02:** speed, and how easy the shop is to use. Write numbers that can be tested, not "fast".
- [ ] **Section 6:** fully dressed use case **UC-01 Place Order**, with the main path and at least 3 alternatives: an item is short, cash above Rs 50,000, more than 5 of one product.
- [ ] **Section 8:** a system sequence diagram and a detailed sequence diagram of Place Order. Yours is the one with the **loop**: the service goes over every product and reserves its stock.
- [ ] **Section 12, Strategy:** a class diagram of `PaymentPolicy`, `CashOnDelivery` and `TestCard`, and why we chose it.

## Read this code first
All in `order-service/src/main/java/rakhlo/orders/`:
1. `application/PlaceOrder.java`: the whole use case. Start at `run`, then `place`.
2. `domain/Basket.java`: at most 5 of one product.
3. `domain/Product.java`: reserving stock.
4. `domain/PaymentPolicy.java` and the two classes that use it.

## Your Java task: check the delivery slot
**The problem:** a customer can choose only two slots on the website, but the Java service accepts any text. Someone could order for "yesterday".

**Build it:**
1. Add `domain/DeliverySlot.java`, an enum with these two slots: `Tomorrow, 9 am to noon` and `Tomorrow, 3 to 6 pm`. `ReturnReason.java` has the same shape, so study it first.
2. Any other text must throw a `RuleViolation` with a message a customer understands.
3. Use it in `PlaceOrder.run`, before any stock is touched.

**Test it** in `PlaceOrderTest.java`:
- both real slots work
- an unknown slot is refused, and the stock is still the same afterwards

**Expect this:** some older tests will turn red, because they use the made-up slot "Tomorrow". That is your change working. Give them a real slot.

**Done when:** all tests are green, you pushed your branch and opened a pull request.

## Can you answer these?
- What happens to the lamp's stock if the vase in the same order is sold out? Why?
- What happens if the customer presses the order button twice?
- Why is payment a Strategy and not an `if`? What changes if we add a third way to pay?
- Why does the order copy the product's price?

## Everything your coding agent needs
You can give this whole file to Codex, Claude or another coding agent. Open the agent inside the `rakhlo` folder and start with:

> Read docs/team/kaynat.md and docs/team/pdf-checklist.md. Do only the first unfinished part, then stop and explain it to me in simple words.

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

**What Place Order really does**, from `PlaceOrder.java`:
1. The website sends the customer, a request key, the address, the delivery slot, the payment method and the items to `POST /orders`.
2. If this request key was used before, the first order is returned. Pressing twice makes one order.
3. `Basket` checks the quantities (BR-02) and `PaymentPolicy.named` picks `CashOnDelivery` or `TestCard`.
4. Inside one database transaction: find the customer's address, lock the products, then **for every product** reserve its stock and make an order line. This is the loop.
5. `Order.place` lets the payment policy check the total (BR-03), then the order is saved.
6. If anything fails, all reserved stock goes back.
7. `OrderEvents` tells the listeners, and the customer gets an order number, starting at 1001.

**Limits for scope:** no real card payments, no SMS or email, no live map, delivery inside Pakistan only.

**Files to make** in `docs/report/`, one per part:
- `01-problem.md`, `02-actors.md`, `03-scope.md`
- `05-requirements-kaynat.md`: FR-01 to FR-08, NFR-01, NFR-02
- `06-place-order.md`, `08-place-order.md`, `12-strategy.md`
- `09-check-kaynat.md`: your check of Ayesha's part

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
- Work on the branch `kaynat/delivery-slot`, never on `main`. Make one commit for each of my 5 parts, only after I have read it. Before the first commit check that `git config user.name` and `git config user.email` are mine.
- Stop after each part, show me what changed and ask me two questions about it that a teacher could ask.
