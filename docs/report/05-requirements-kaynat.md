# Requirements: Customer Places an Order

**Priority (MoSCoW):** Must = the system cannot work without it. Should = important, but the system works without it. Could = useful if time allows.

## Functional requirements FR-01 to FR-08

| ID | Requirement | Priority | How to check |
|---|---|---|---|
| FR-01 | The system shall show the listed products of approved Sellers, with name, price, group and picture, and show when a product is sold out. | Must | A sold out product shows "Sold out" and cannot be kept. |
| FR-02 | The system shall let the Customer search products by name or material. | Should | Searching a material shows only matching products. |
| FR-03 | The system shall let the Customer filter products by group and sort them by price. | Could | Choosing a group and a price order changes the list correctly. |
| FR-04 | The system shall let the Customer keep a product on "My counter", change its quantity from 1 to 5 and put it back. | Must | A sixth unit of the same product is not accepted. |
| FR-05 | The system shall keep the items on "My counter" after a page refresh and after sign in, in the same browser, and show their total price. | Should | Refresh the page: the same items and total are shown. |
| FR-06 | At checkout, the system shall require a signed-in Customer to choose one of their own addresses, a delivery slot ("Tomorrow, 9 am to noon" or "Tomorrow, 3 to 6 pm") and a payment method. | Must | Any other delivery slot is refused. |
| FR-07 | The system shall place an order only if every item is in stock, reserve all the stock together, and create only one order if the same request is sent twice. | Must | If one item is short, no order is made and no stock changes. |
| FR-08 | The system shall accept cash on delivery for totals up to Rs 50,000 and require the test card above that. A test card is authorised at checkout and charged only for the items kept. | Must | Cash is accepted at Rs 50,000 and refused at Rs 50,001. |

## Non-functional requirements NFR-01 and NFR-02

| ID | Type | Requirement | Priority | How to check |
|---|---|---|---|---|
| NFR-01 | Performance | On a 10 Mbps connection, at least 19 of 20 attempts shall show the product list within 3 seconds and confirm a placed order within 3 seconds. | Should | Time 20 attempts of each in the browser's developer tools. |
| NFR-02 | Usability | At least 4 of 5 first-time users, already signed in with a saved address, shall place an order of one product in under 3 minutes without help. | Should | Watch 5 classmates and time each one. |
