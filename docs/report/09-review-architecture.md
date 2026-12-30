# Check of the architecture part

## Check of the architecture part

Checked by: Adeel Ahmad, who also wrote this part. Part: UC-04 Approve Seller, the domain model and the architecture. Date: 30 December 2026.

Table: Checklist for UC-04 and the architecture

| No. | Question | Answer | Note |
|---|---|---|---|
| 1 | Does every diagram have a title? | Yes | The domain model, the package diagram and the four parts of the class diagram have one |
| 2 | Are actors, states and use cases spelled exactly like the shared names? | Yes | Pending, Approved and Rejected match the code |
| 3 | Does every step of the use case appear in its sequence diagrams? | Not applicable | UC-04 has no sequence diagram. The three detailed diagrams are for UC-01, UC-02 and UC-03. |
| 4 | Do the alternatives in the use case match a business rule? | Yes | The decision follows BR-10. The other alternatives are about access and errors. |
| 5 | Does every requirement have a number, a priority and a way to test it? | Yes | FR-21 to FR-24, NFR-07 and NFR-08 are complete |
| 6 | Does the text match what the code really does? | No | The class diagram missed new classes and the package diagram missed one arrow. See defects D-07 and D-11. |
| 7 | Can the owner explain it without reading? | Open | To be checked in our practice for the viva |
