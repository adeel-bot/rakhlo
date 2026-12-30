# 6. Use Case: Request Return

| Field | Description |
|---|---|
| Use case ID | UC-RET-01 |
| Name | Request Return |
| Primary actor | Customer |
| Stakeholders and interests | **Customer:** wants to send back an item with a problem. **Seller:** wants only fair and timely returns. **Administrator:** wants refunds only for valid returns. |
| Preconditions | The Customer is signed in and has an order. |
| Trigger | The Customer chooses to return an item from an earlier order. |
| Success guarantee | One return is saved for the item in the Requested state, and the Customer gets a return number. |
| Minimal guarantee | If the request is refused, nothing is saved and the Customer is told why. |
| Related requirements | FR-09, NFR-03, NFR-04 |
| Related business rules | BR-05, BR-07 |

## Main success scenario

1. The Customer selects an item from an earlier order and asks to return it.
2. The System shows the reasons: Damaged, Different from the listing, Wrong item.
3. The Customer chooses a reason and submits the request.
4. The System checks that the item belongs to this Customer.
5. The System checks that the order is Accepted or Partly Accepted and that the Customer kept the item.
6. The System checks that no more than 7 days have passed since acceptance, counted in Pakistan time.
7. The System saves the return in the Requested state. No return may already exist for this item.
8. The System records that a return was requested and shows the Customer the return number.

## Alternative flows

**3a. No valid reason is chosen**
1. The System says "Choose a reason for the return."
2. The use case continues at step 3.

**4a. The item is not in the Customer's orders**
1. The System says "That item was not found in your orders."
2. The use case ends.

**5a. The order is not yet accepted, or it was Refused or Cancelled**
1. The System says "You can return an item only after you accept it."
2. The use case ends.

**5b. The item was not kept (Partly Accepted order)**
1. The System says "This item already went back with the rider."
2. The use case ends.

**6a. It is too late**
1. The System tells the Customer the last day on which the item could be returned.
2. The use case ends.

**7a. A return was already requested for this item**
1. The System says "You already asked to return this item."
2. The use case ends.

## Diagrams

System sequence diagram:

![System sequence diagram of Request Return](diagrams/request-return-ssd.png)

Detailed sequence diagram:

![Detailed sequence diagram of Request Return](diagrams/request-return-sequence.png)
