# 5. Requirements: Returns

Priorities follow MoSCoW: Must have, Should have, Could have, Won't have.

## Functional requirements FR-09 to FR-14

| ID | Requirement | Priority | How to check |
|---|---|---|---|
| FR-09 | The system shall let a Customer request a return of an item they kept, within 7 days of acceptance, by choosing one reason: Damaged, Different from the listing, or Wrong item. An item can be requested for return only once. | Must | Ask on day 7 and on day 8: the first is accepted, the second is refused. Ask twice for the same item: the second is refused. |
| FR-10 | The system shall let the Seller of the item approve or reject a return that is in the Requested state. | Must | Decide a Requested return, then decide it again: the second decision is refused. |
| FR-11 | The system shall let a Delivery Agent record that an Approved return has been picked up. | Must | Pick up an Approved return. Try a Requested one: it is refused. |
| FR-12 | The system shall let Warehouse Staff record the condition and inspection notes of a Picked Up item, which makes the return Inspected. | Must | Inspect a Picked Up item and check that the state is Inspected and the notes are saved. |
| FR-13 | The system shall let an Administrator refund or reject an Inspected return. The refund amount shall be calculated from the order line (unit price x quantity). | Must | Refund a line of 2 units and check that the amount is twice the unit price. Try to refund before the inspection: it is refused. |
| FR-14 | The system shall show the Customer the return number and current state of each item they have asked to return. | Should | Compare the number and the state on the order page with the last action of the staff. |

## Non-functional requirements NFR-03 and NFR-04

| ID | Type | Requirement | Priority | How to check |
|---|---|---|---|---|
| NFR-03 | Security | Every return action shall require a signed-in user with the correct role. A request without the correct role shall be refused and shall change nothing. A Seller shall be able to decide only returns of their own products. | Must | Call each return action signed out and with every wrong role: 0 of the calls may change a return. |
| NFR-04 | Privacy | A Customer shall never be able to see or return another customer's item. An attempt to return another customer's item shall get the same "not found" answer as an item that does not exist. | Must | Ask to return another customer's item and an item that does not exist: both answers must be the same. |
