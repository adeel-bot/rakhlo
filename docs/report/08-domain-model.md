# Domain model

## Domain model

The domain model shows the 11 things our store works with and how they belong together. It has no data types and no operations, because it describes the business and not the code.

Table: Classes of the domain model

| Class | Meaning |
|---|---|
| User | A person with one role: Customer, Seller, Warehouse Staff, Delivery Agent or Administrator |
| Shop | The shop of a person who applied to sell. It is Pending, Approved or Rejected. |
| ProductGroup | A group of products on the shelf, such as Kitchen |
| Product | A product with its price and the number in stock |
| DeliveryAddress | An address that a Customer saved. An order keeps its own copy, so a later change does not alter old orders. |
| Order | What a Customer ordered, with its state and delivery slot |
| OrderLine | One product in an order, with the price on the day of the order, the quantity and if it was kept |
| OrderEvent | One entry in the history of an order: the new state, who changed it and when |
| Payment | How an order is paid and how much was really taken |
| ReturnRequest | The wish of a Customer to give one order line back, with the reason and the state |
| Refund | The money given back after an inspection |

The states of an order are Placed, Packed, With Rider, At Door, Accepted, Partly Accepted, Refused and Cancelled. The states of a return are Requested, Approved, Picked Up, Inspected, Refunded and Rejected.

![Domain model of Rakhlo](diagrams/domain-model.png "landscape")
