# Sequence diagrams of UC-03 Deliver Order

## System sequence diagram

It shows only what the Delivery Agent sends to Rakhlo and what comes back.

![System sequence diagram](diagrams/08-deliver-order-system.png)

## Detailed sequence diagram

It shows the real TypeScript functions in the order the code calls them. Each action checks the role and locks the order before it changes anything.

![Detailed sequence diagram](diagrams/08-deliver-order-detailed.png)
