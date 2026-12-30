# 5. Requirements: Returns

Priorities follow MoSCoW: Must have, Should have, Could have, Won't have.

## Functional requirements FR-09 to FR-14

| ID | Requirement | Priority |
|---|---|---|
| FR-09 | The system shall let a Customer request a return of an item they kept, within 7 days of acceptance, by choosing one reason: Damaged, Different from the listing, or Wrong item. An item can be requested for return only once. | Must |
| FR-10 | The system shall let the Seller of the item approve or reject a return that is in the Requested state. | Must |
| FR-11 | The system shall let a Delivery Agent record that an Approved return has been picked up. | Must |
| FR-12 | The system shall let Warehouse Staff record the condition and inspection notes of a Picked Up item, which makes the return Inspected. | Must |
| FR-13 | The system shall let an Administrator refund or reject an Inspected return. The refund amount shall be calculated from the order line (unit price x quantity). | Must |
| FR-14 | The system shall show the Customer the return number and current state of each item they have asked to return. | Should |

## Non-functional requirements NFR-03 and NFR-04

| ID | Type | Requirement | Priority |
|---|---|---|---|
| NFR-03 | Security | Every return action shall require a signed-in user with the correct role. A request without the correct role shall be refused and shall change nothing. A Seller shall be able to decide only returns of their own products. | Must |
| NFR-04 | Privacy | A Customer shall never be able to see or return another customer's item. An attempt to return another customer's item shall get the same "not found" answer as an item that does not exist. | Must |
