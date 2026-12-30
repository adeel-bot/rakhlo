# UC-01 Place Order

## UC-01 Place Order

| Field | Description |
|---|---|
| Use case ID | UC-01 |
| Primary actor | Customer |
| Stakeholders | Customer: gets the right items and pays nothing for wrong ones. Seller: sells only stock that exists. Warehouse Staff: receive a complete order to pack. |
| Goal | The Customer places an order for the items on "My counter". |
| Preconditions | The Customer is signed in, has a saved address and has at least one item on "My counter". |
| Trigger | The Customer opens checkout. |
| Success guarantee | One order is saved as Placed, its stock is reserved, the payment is Due (cash) or Authorised (test card), and the Customer gets an order number. |
| Minimal guarantee | If the order is refused, no order is saved and no stock changes. |
| Related requirements | FR-04 to FR-08 |

### Main success scenario

1. The Customer opens checkout.
2. The system shows the items, quantities, total, addresses, delivery slots and payment methods.
3. The Customer chooses an address, a delivery slot and a payment method.
4. The Customer confirms the order.
5. The system checks the quantities, payment method and delivery slot.
6. The system checks that the address belongs to the Customer.
7. For every product, the system checks and reserves the stock.
8. The system calculates the total and checks the payment rule.
9. The system saves the order as Placed.
10. The system shows the order number.

### Extensions (alternative paths)

| Step | Condition | What happens |
|---|---|---|
| 5a | More than 5 of one product | The system shows "You can order at most 5 of the same product." The Customer lowers the quantity and confirms again. |
| 5b | The delivery slot is not one of the two real slots | The system refuses the order and asks for a valid slot. |
| 6a | The address is not the Customer's | The system shows "Choose one of your addresses." |
| 7a | An item is sold out or short | The system names the item and how many are left. All stock reserved for this order is released. |
| 7b | An item is no longer for sale | The system refuses the whole order. |
| 8a | Cash on delivery and the total is above Rs 50,000 | The system asks the Customer to use the test card. All reserved stock is released. |
| 1a to 9a | The same request is sent again after the order was saved | The system returns the same order number and makes no second order. |
