# Observer pattern

![Class diagram of the Observer pattern](diagrams/12-observer.png)

`OrderEvents` is the subject and `OrderListener` is the observer. `ActivityLog` and `PackingList` are the concrete observers. They are told only after the work is saved.

We chose Observer because more than one thing has to react to a saved order. The packing list was added as a new class and one new entry in `Main.java`, without changing `PlaceOrder`. A listener that fails is logged and does not undo the order or stop the other listeners.

The listeners are given once, when `OrderEvents` is created. They cannot be added or removed while the service runs.
