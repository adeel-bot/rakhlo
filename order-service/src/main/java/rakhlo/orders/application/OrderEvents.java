package rakhlo.orders.application;

import java.util.List;
import java.util.function.Consumer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Subject of the Observer pattern. A failing listener never undoes a saved order. */
public final class OrderEvents {
    private static final Logger log = LoggerFactory.getLogger(OrderEvents.class);
    private final List<OrderListener> listeners;

    public OrderEvents(OrderListener... listeners) {
        this.listeners = List.of(listeners);
    }

    void tell(Consumer<OrderListener> news) {
        for (OrderListener listener : listeners) {
            try {
                news.accept(listener);
            } catch (RuntimeException e) {
                log.warn("A listener failed: {}", e.getClass().getSimpleName());
            }
        }
    }
}
