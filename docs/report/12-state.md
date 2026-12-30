# Design pattern: State

## State

![State pattern: class diagram](diagrams/return-state-pattern.png)

### Why we chose it

Whether an item can be returned depends on the state of its order. Each value of `OrderState` answers this itself through `checkReturnable`:

- By default a state refuses the return.
- `ACCEPTED` allows it.
- `PARTLY_ACCEPTED` allows it only if the Customer kept the item.

`DeliveredItem` just asks its state, so it needs no long `if` or `switch` over all the states. A new state is refused by default, which is the safe choice.

In Java we wrote the states as an enum with its own method body per value, instead of one class file per state, because the states hold no data of their own.
