# Review of the delivery part

## Review of the delivery part

Reviewer: Adeel Ahmad. Part: UC-03 Deliver Order and the use case diagram by Umar Aziz. Date: 30 December 2026.

Table: Peer review checklist for UC-03

| No. | Question | Answer | Note |
|---|---|---|---|
| 1 | Does every diagram have a title? | Yes | All three diagrams have one |
| 2 | Are actors, states and use cases spelled exactly like the shared names? | Yes | The 21 use cases have the shared numbers and names |
| 3 | Does every step of the use case appear in its sequence diagrams? | Yes | Both visits, the check of every item and the payment are drawn |
| 4 | Do the alternatives in the use case match a business rule? | Yes | 3a and 3b follow BR-09, 5a and 5b follow BR-05 and BR-06 |
| 5 | Does every requirement have a number, a priority and a way to test it? | Yes | FR-15 to FR-20, NFR-05 and NFR-06 are complete |
| 6 | Does the text match what the code really does? | Yes | The buttons, the states and the locked order match the website. The test of the packing list did not fit the new delivery times. See defect D-01. |
| 7 | Can the owner explain it without reading? | Open | To be checked in our practice for the viva |

One point to remember for FR-15: the page lets Warehouse Staff finish only after every item is checked off. The server checks the role and the state of the order, but it does not receive the checked items.
