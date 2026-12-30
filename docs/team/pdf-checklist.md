# What the project PDF asks for

This is our master list. Section numbers and minimums come from the PDF. Tick a line only when the file is on `main` and the checker has read it.

| No. | The PDF wants at least | Ours | Owner | File in `docs/report/` |
|---|---|---|---|---|
| 1 | One or two paragraphs: what problem exists, who suffers, what the system does about it | same | Kaynat | `01-problem.md` |
| 2 | A table of all actors and what each needs | 5 actors | Kaynat | `02-actors.md` |
| 3 | Modules covered and what is out of scope | 5 modules | Kaynat | `03-scope.md` |
| 4 | 6 business rules | 10 | Ayesha | `04-business-rules.md` |
| 5 | 20 functional and 8 non-functional requirements, numbered, with MoSCoW | 24 and 8 | Everyone | `05-requirements-<name>.md` |
| 6 | Use case diagram with include and extend, 4 fully dressed use cases | 4 | One each, Umar draws the diagram | `06-<use-case>.md` |
| 7 | Clickable prototype of 6 screens, feedback log from a classmate | the website | Adeel | `07-prototype.md` |
| 8 | Domain model with 10 classes, system sequence diagrams, 3 detailed sequence diagrams (one with alt, one with loop) | 3 and 3 | Kaynat loop, Ayesha alt, Umar third, Adeel domain model | `08-<use-case>.md` |
| 9 | Peer review checklist, defect log, corrected models | one check for each part | Adeel (taken over on 30 December 2026) | `09-check-adeel.md`, `09-review-<part>.md`, `09-defect-log.md` |
| 10 | Architecture decision note, package diagram, design class diagram with types, visibility and operations | same | Adeel | `10-architecture.md` |
| 11 | 2 state machines, 2 activity diagrams with swimlanes | 2 and 2 | Ayesha returns, Adeel orders | `11-<returns or orders>.md` |
| 12 | 3 patterns, each with a class diagram and a short reason | 3 | Kaynat Strategy, Ayesha State, Adeel Observer | `12-<pattern>.md` |
| 13 | Working code of 2 use cases in Java, in Git, with commits from every member | Place Order, Request Return | Everyone | `order-service/` |
| 14 | 10 unit tests (normal, boundary, invalid), 1 integration test, traceability matrix | done and growing | Everyone, Adeel the matrix | `14-testing.md` |
| 15 | One PDF report, 15 minute presentation with a live demo | same | Adeel joins it, everyone presents | `Group2_ECommerceStore_Report.pdf` |

The final PDF also needs a title page, a table of contents and the group members with their roles.

## Rules in the PDF
- Submit each phase on its deadline. The PDF gives no dates, so we ask the instructor.
- Fix the mistakes of one phase before starting the next.
- Every diagram has a title, and its names match the requirements.
- Show draft diagrams to the instructor in class and write down the feedback.
- Copying another group's models, code or report gives zero for that part.
- Everyone must be able to explain any part in the viva.

## The 24 functional requirements
The titles are fixed, so our diagrams and the traceability matrix fit together. The owner writes the full sentence, the priority and how to test it.

| Kaynat | Ayesha | Umar | Adeel |
|---|---|---|---|
| FR-01 Browse products by group | FR-09 Request a return | FR-15 Pack an order | FR-21 Sign in with Google |
| FR-02 Search products | FR-10 Approve or reject a return | FR-16 Take a packed order | FR-22 Apply to sell and be approved |
| FR-03 See a product and its real size | FR-11 Pick up a returned item | FR-17 See an order's state and history | FR-23 Edit products and count stock |
| FR-04 Keep an item or put it back | FR-12 Inspect a returned item | FR-18 Open the parcel and pay for kept items | FR-24 Change roles, see sales and stock |
| FR-05 Choose a quantity up to 5 | FR-13 Refund or reject after inspection | FR-19 Record a failed attempt | |
| FR-06 Place an order and reserve its stock | FR-14 See the state of a return | FR-20 Cancel before packing | |
| FR-07 Pay by cash or test card | | | |
| FR-08 Get an order number, once per order | | | |

NFR-01 speed and NFR-02 ease of use (Kaynat), NFR-03 security and NFR-04 privacy (Ayesha), NFR-05 reliability and NFR-06 use on a phone (Umar), NFR-07 changeability and NFR-08 testability (Adeel).

## Use case numbers
The PDF asks for numbers on requirements only. We number the use cases too, so the diagram, the texts and the traceability matrix point to the same thing. Always write number and name, such as "UC-01 Place Order".

| No. | Use case | Main actor | Requirements | Detail |
|---|---|---|---|---|
| UC-01 | Place Order | Customer | FR-04 to FR-08 | Fully dressed, Java, Kaynat |
| UC-02 | Request Return | Customer | FR-09, FR-14 | Fully dressed, Java, Ayesha |
| UC-03 | Deliver Order | Delivery Agent | FR-16, FR-18 | Fully dressed, Umar |
| UC-04 | Approve Seller | Administrator | FR-22 | Fully dressed, Adeel |
| UC-05 | Browse Products | Customer | FR-01 to FR-03 | Diagram only |
| UC-06 | Pay | Customer | FR-07 | Diagram only, included by UC-01 |
| UC-07 | Track Order | Customer | FR-17 | Diagram only |
| UC-08 | Cancel Order | Customer | FR-20 | Diagram only |
| UC-09 | Pack Order | Warehouse Staff | FR-15 | Diagram only |
| UC-10 | Check Items | Customer | FR-18 | Diagram only, included by UC-03 |
| UC-11 | Record Failed Attempt | Delivery Agent | FR-19 | Diagram only, extends UC-03 |
| UC-12 | Approve Return | Seller | FR-10 | Diagram only |
| UC-13 | Pick Up Return | Delivery Agent | FR-11 | Diagram only |
| UC-14 | Inspect Return | Warehouse Staff | FR-12 | Diagram only |
| UC-15 | Issue Refund | Administrator | FR-13 | Diagram only |
| UC-16 | Apply to Sell | Seller | FR-22 | Diagram only |
| UC-17 | Edit Product | Seller | FR-23 | Diagram only |
| UC-18 | Count Stock | Warehouse Staff | FR-23 | Diagram only |
| UC-19 | Change Role | Administrator | FR-24 | Diagram only |
| UC-20 | See Sales | Administrator | FR-24 | Diagram only |
| UC-21 | Sign In | Everyone | FR-21 | Diagram only, included by everything except UC-05 |

## Peer review checklist (section 9)
Copy this into `09-check-<your name>.md` and answer every line with yes or no and a short note:
1. Does every diagram have a title?
2. Are actors, states and use cases spelled exactly like the shared names?
3. Does every step of the use case appear in its sequence diagrams?
4. Do the alternatives in the use case match a business rule?
5. Does every requirement have a number, a priority and a way to test it?
6. Does the text match what the code really does?
7. Can the owner explain it without reading?

Every "no" goes into `09-defect-log.md` with: number, date, found by, where, what was wrong, how it was fixed. **Keep the draft of a corrected diagram** as `<name>-v1`, because the PDF asks for the corrected models.
