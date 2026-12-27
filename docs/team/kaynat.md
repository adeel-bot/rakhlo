# Kaynat: a customer places an order

Read [the team plan](README.md) first and set up your computer.

## Your report parts
- [ ] **Section 1, Problem:** one or two paragraphs. Our angle: people in Pakistan pay for a parcel before they can see what is inside. In Rakhlo they open it first and pay only for what they keep.
- [ ] **Section 2, Actors:** a table of the 5 actors and what each one needs.
- [ ] **Section 3, Scope:** the 5 modules, and what is out of scope. Real card payments are out of scope, because we only have a test card.
- [ ] **FR-01 to FR-08:** catalog, search, "My counter" (the cart), checkout and payment. Give each one a MoSCoW priority.
- [ ] **NFR-01 and NFR-02:** speed, and how easy the shop is to use. Write numbers that can be tested, not "fast".
- [ ] **Section 6:** fully dressed use case **Place Order**, with the main path and at least 3 alternatives: an item is short, cash above Rs 50,000, more than 5 of one product.
- [ ] **Section 8:** a system sequence diagram and a detailed sequence diagram of Place Order. Yours is the one with the **loop**: the service goes over every product and reserves its stock.
- [ ] **Section 12, Strategy:** a class diagram of `PaymentPolicy`, `CashOnDelivery` and `TestCard`, and why we chose it.

## Read this code first
All in `order-service/src/main/java/rakhlo/orders/`:
1. `application/PlaceOrder.java`: the whole use case. Start at `run`, then `place`.
2. `domain/Basket.java`: at most 5 of one product.
3. `domain/Product.java`: reserving stock.
4. `domain/PaymentPolicy.java` and the two classes that use it.

## Your Java task: check the delivery slot
**The problem:** a customer can choose only two slots on the website, but the Java service accepts any text. Someone could order for "yesterday".

**Build it:**
1. Add `domain/DeliverySlot.java`, an enum with these two slots: `Tomorrow, 9 am to noon` and `Tomorrow, 3 to 6 pm`. `ReturnReason.java` has the same shape, so study it first.
2. Any other text must throw a `RuleViolation` with a message a customer understands.
3. Use it in `PlaceOrder.run`, before any stock is touched.

**Test it** in `PlaceOrderTest.java`:
- both real slots work
- an unknown slot is refused, and the stock is still the same afterwards

**Expect this:** some older tests will turn red, because they use the made-up slot "Tomorrow". That is your change working. Give them a real slot.

**Done when:** all tests are green, you pushed your branch and opened a pull request.

## Can you answer these?
- What happens to the lamp's stock if the vase in the same order is sold out? Why?
- What happens if the customer presses the order button twice?
- Why is payment a Strategy and not an `if`? What changes if we add a third way to pay?
- Why does the order copy the product's price?
