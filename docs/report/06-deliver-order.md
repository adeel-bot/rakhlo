# UC-03 Deliver Order

## UC-03 Deliver Order

| Part | Description |
|---|---|
| Number and name | UC-03 Deliver Order |
| Primary actor | Delivery Agent |
| Goal | Hand over the parcel and take payment only for what the Customer keeps |
| Other people and what they want | The Customer wants to check every item before paying. Warehouse Staff want to know what comes back. The Seller wants to be paid for kept items. |
| Starts when | The Delivery Agent takes a Packed order |
| Before it starts | The Delivery Agent is signed in (UC-21). The order is Packed. |
| After it succeeds | The order is Accepted, Partly Accepted or Refused. The payment is Paid for the kept items, or Released when nothing is kept. |
| If it fails | The action that failed saves nothing. The order keeps its last saved state. |
| Related requirements | FR-16, FR-18, FR-19 |
| Related rules | BR-05, BR-06, BR-09 |

### Main path

1. The Delivery Agent chooses "Take parcel" on a Packed order.
2. Rakhlo checks the role, marks the order With Rider and remembers the agent.
3. The Delivery Agent reaches the address and chooses "I'm at the door".
4. Rakhlo checks that this agent took the order, marks it At Door and shows the items with their prices.
5. The Customer opens the parcel and checks every item. The Delivery Agent marks each one Right or Wrong (UC-10 Check Items).
6. Rakhlo shows the amount for the items marked Right.
7. The Delivery Agent collects the cash, or tells the Customer the card amount, and finishes the delivery.
8. Rakhlo saves the checks, marks the order Accepted, saves the payment as Paid and records the time.
9. Rakhlo shows that the order is finished.

### Alternatives

| Step | Condition | What happens |
|---|---|---|
| 2a | The order is no longer Packed, for example another agent took it | Rakhlo refuses and nothing changes. The use case ends. |
| 3a | Nobody is home (UC-11 Record Failed Attempt) | The Delivery Agent records the attempt with a reason. After the first one the order stays With Rider and the use case continues at step 3 on the next visit. |
| 3b | Nobody is home for the second time | The order is Cancelled, the stock is returned and the payment is Released (BR-09). The use case ends. |
| 5a | One or more items are wrong, but not all | Rakhlo shows the amount for the right items only. At step 8 the order becomes Partly Accepted (BR-05, BR-06). |
| 5b | Everything is refused | The agent chooses "Take everything back". The order becomes Refused, the payment is Released and the Customer pays nothing. The use case ends. |
| 7a | An item is not marked yet | The finish button stays disabled. The server also refuses an incomplete check. The use case continues at step 5. |
| 8a | The delivery cannot be saved | Nothing is changed and Rakhlo shows a message. The use case continues at step 7. |

### Notes

An item line with a quantity of 2 or more is marked Right or Wrong as a whole. Items that come back are not added to stock at the door.
