# Design pattern: Observer

## Observer

![Observer pattern: class diagram](diagrams/observer-pattern.png)

### Problem

Other parts of the store want to know about a new order. The log writes it down and Warehouse Staff need a packing list. PlaceOrder should not know all these parts, because it would change every time a new one is added.

### Solution

OrderEvents is the subject and OrderListener is the observer. PlaceOrder and RequestReturn tell OrderEvents what happened, and OrderEvents tells every listener. ActivityLog and PackingList are the two listeners. They are given to OrderEvents in the class Main.

### Why we chose it

- PackingList was added later with one new class and one change in Main. PlaceOrder was not changed for it.
- The listeners are told only after the order is saved, so nobody hears about a refused order.
- OrderEvents catches the error of a listener. A broken listener never undoes an order and never stops the other listeners. The test listenersHearOnlyAboutSavedOrdersAndCannotBreakThem checks this.

### Trade-off

If a listener fails, its news is written to the log as a warning and is not sent again. For a packing list this is acceptable, because the order itself is saved and is still in the queue of Warehouse Staff.
