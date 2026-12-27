# Ayesha: a customer returns an item

Read [the team plan](README.md) first and set up your computer. [What the project PDF asks for](pdf-checklist.md) is our master list. The last part of this file is for your coding agent.

## Your 5 commits
All on one branch, `ayesha/last-return-day`. Five is the minimum, more small ones are fine.

| | Part | What goes in | Commit message |
|---|---|---|---|
| 1 | Business rules | BR-01 to BR-10 in full sentences, each with a reason | `Add the business rules` |
| 2 | Requirements | FR-09 to FR-14, NFR-03 and NFR-04 | `Add the return requirements` |
| 3 | Use case Request Return | the fully dressed use case, its system sequence diagram and the detailed one with the alt | `Add the Request Return use case and diagrams` |
| 4 | Java: show the last return day | the change in `DeliveredItem.java` and the tests | `Show the last return day` |
| 5 | Returns behaviour, State pattern and your check | the state machine, the activity diagram with swimlanes, the class diagram with the reason, and your check of Umar's part | `Add the return models and the State pattern` |

Push after every commit, so your work is safe and the others can see it. Open the pull request after the first one and keep adding to it. For the check in commit 5, read Umar's work in the open pull request on GitHub, under **Files changed**. You do not have to wait until it is merged.

## Your report parts
- [ ] **Section 4, Business rules:** write out our ten agreed rules in full sentences, numbered BR-01 to BR-10, with a short reason for each.
- [ ] **FR-09 to FR-14:** asking for a return, the seller's decision, pickup, inspection, refund, and seeing the status. Give each one a MoSCoW priority.
- [ ] **NFR-03 and NFR-04:** security and privacy. For example, a customer can never see or return another customer's item.
- [ ] **Section 6:** fully dressed use case **UC-02 Request Return**, with the main path and at least 3 alternatives: too late, already asked, the item was not kept.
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

## Everything your coding agent needs
You can give this whole file to Codex, Claude or another coding agent. Open the agent inside the `rakhlo` folder and start with:

> Read docs/team/ayesha.md and docs/team/pdf-checklist.md. Do only the first unfinished part, then stop and explain it to me in simple words.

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

**What Request Return really does**, from `RequestReturn.java`:
1. The website sends the customer, the order item and a reason to `POST /returns`.
2. `ReturnReason` accepts Damaged, Different from the listing or Wrong item.
3. Inside one transaction the item is found, but only among this customer's own orders.
4. `DeliveredItem.requestReturn` asks its `OrderState` if this item can come back, then checks the 7 days in Pakistan time (BR-07). **Allowed or refused here is your alt.**
5. The return is saved. A second request for the same item is refused.
6. `OrderEvents` tells the listeners, and the customer gets a return number, starting at 501.

**What happens after that**, from `web/server/return-actions.ts`: the Seller approves or rejects, the Delivery Agent picks the item up, Warehouse Staff record its condition and notes, then the Administrator refunds or rejects. The refund is the item's price times its quantity.

**Moves between return states:** Requested to Approved or Rejected. Approved to Picked Up. Picked Up to Inspected. Inspected to Refunded or Rejected. Refunded and Rejected are final.

**Files to make** in `docs/report/`, one per part:
- `04-business-rules.md`
- `05-requirements-ayesha.md`: FR-09 to FR-14, NFR-03, NFR-04
- `06-request-return.md`, `08-request-return.md`, `11-returns.md`, `12-state.md`
- `09-check-ayesha.md`: your check of Umar's part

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
- Work on the branch `ayesha/last-return-day`, never on `main`. Make one commit for each of my 5 parts, only after I have read it. Before the first commit check that `git config user.name` and `git config user.email` are mine.
- Stop after each part, show me what changed and ask me two questions about it that a teacher could ask.
