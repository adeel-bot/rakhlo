# Review of the ordering part by Adeel Ahmad

## Review of the ordering part

Reviewer: Adeel Ahmad. Part: UC-01 Place Order by Kaynat Tahir. Date: 30 December 2026.

Table: Peer review checklist for UC-01

| No. | Question | Answer | Note |
|---|---|---|---|
| 1 | Does every diagram have a title? | Yes | All three diagrams have one |
| 2 | Are actors, states and use cases spelled exactly like the shared names? | No | Customer, Placed, Due and Authorised match the code, but the text said "the system" and not "Rakhlo". See defect D-09. |
| 3 | Does every step of the use case appear in its sequence diagrams? | Yes | Steps 5 to 10 are in the detailed diagram, in the order the code calls them |
| 4 | Do the alternatives in the use case match a business rule? | Yes | 5a is BR-02, 7a is BR-01, 8a is BR-03 |
| 5 | Does every requirement have a number, a priority and a way to test it? | No | Everything was there, but five numbers had another meaning than in our shared list. See defect D-02. |
| 6 | Does the text match what the code really does? | No | A Seller cannot add new products yet. See defect D-03. |
| 7 | Can the owner explain it without reading? | Open | To be checked in our practice for the viva |

The new class DeliverySlot was also read. It refuses an unknown delivery time before any stock is touched, and two tests cover it.
