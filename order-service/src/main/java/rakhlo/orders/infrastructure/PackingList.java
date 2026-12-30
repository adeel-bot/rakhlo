package rakhlo.orders.infrastructure;

import java.util.function.Consumer;
import java.util.stream.Collectors;
import rakhlo.orders.application.OrderListener;
import rakhlo.orders.application.Receipt;
import rakhlo.orders.domain.Order;

/** Tells Warehouse Staff what to put in the box of a new order. */
public final class PackingList implements OrderListener {
    private final Consumer<String> out;

    public PackingList(Consumer<String> out) {
        this.out = out;
    }

    @Override public void placed(Order order, Receipt receipt) {
        String items = order.lines().stream()
                .map(line -> line.quantity() + " x " + line.name())
                .collect(Collectors.joining(", "));
        out.accept("Pack order " + receipt.number() + ": " + items);
    }
}
