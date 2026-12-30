# Design pattern: Strategy

## Strategy

![Strategy pattern: class diagram](diagrams/strategy-payment.png)

### Problem

Rakhlo has two ways to pay, and each follows different rules. Cash on delivery is allowed only up to Rs 50,000 and starts as "Due". A test card has no such limit and starts as "Authorised".

### Solution

`PaymentPolicy` is the common interface (the strategy). `CashOnDelivery` and `TestCard` are the concrete strategies. `PlaceOrder` picks one with `PaymentPolicy.named(...)`, and `Order` asks it to check the total without needing to know which one it is.

### Why we chose it

- Each payment rule is kept in its own class, so it is easy to read and test.
- `Order` has no `if` or `switch` on the payment method.
- A new payment method needs a new class and one new case in `named(...)`. The order logic stays the same. The website's list of payment choices must also be updated.

### Trade-off

For only two methods, an `if` would be shorter. We accept the extra classes because the rules differ and more payment methods can be added later.
