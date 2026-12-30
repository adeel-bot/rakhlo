# Requirements: Customer Places an Order

**Priority (MoSCoW):** Must = the system cannot work without it. Should = important, but the system works without it. Could = useful if time allows.

## Functional requirements FR-01 to FR-08

| ID | Requirement | Priority | How to check |
|---|---|---|---|
| FR-01 | **Browse products by group.** The system shall show the listed products of approved Sellers, with name, price and picture, and show when a product is sold out. It shall let the Customer filter them by group and sort them by price. | Must | A sold out product shows "Sold out" and cannot be kept. Choosing a group and a price order changes the list correctly. |
| FR-02 | **Search products.** The system shall let the Customer search products by name or material. | Should | Searching a material shows only matching products. |
| FR-03 | **See a product and its real size.** The system shall show one product on its own page with its picture, price, material, height and the number in stock. | Must | Open a product from the shelf and compare the page with the list. |
| FR-04 | **Keep an item or put it back.** The system shall let the Customer keep a product on "My counter" and put it back. The items shall stay after a page refresh and after sign in, in the same browser, with their total price. | Must | Keep an item and refresh the page: the same items and total are shown. |
| FR-05 | **Choose a quantity up to 5.** The system shall let the Customer choose a quantity from 1 to 5 for each product. | Must | A sixth unit of the same product is not accepted. |
| FR-06 | **Place an order and reserve its stock.** The system shall require a signed-in Customer to choose one of their own addresses and a delivery slot ("Tomorrow, 9 am to noon" or "Tomorrow, 3 to 6 pm"). It shall place the order only if every item is in stock, and reserve all the stock together. | Must | Any other delivery slot is refused. If one item is short, no order is made and no stock changes. |
| FR-07 | **Pay by cash or test card.** The system shall accept cash on delivery for totals up to Rs 50,000 and require the test card above that. A test card is authorised at checkout and charged only for the items kept. | Must | Cash is accepted at Rs 50,000 and refused at Rs 50,001. |
| FR-08 | **Get an order number, once per order.** The system shall give the Customer an order number and create only one order if the same request is sent twice. | Must | Send the same request twice: both answers have the same order number. |

## Non-functional requirements NFR-01 and NFR-02

| ID | Type | Requirement | Priority | How to check |
|---|---|---|---|---|
| NFR-01 | Performance | On a 10 Mbps connection, at least 19 of 20 attempts shall show the product list within 3 seconds and confirm a placed order within 3 seconds. | Should | Time 20 attempts of each in the browser's developer tools. |
| NFR-02 | Usability | At least 4 of 5 first-time users, already signed in with a saved address, shall place an order of one product in under 3 minutes without help. | Should | Watch 5 classmates and time each one. |
