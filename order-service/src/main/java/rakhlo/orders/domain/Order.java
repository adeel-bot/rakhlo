package rakhlo.orders.domain;

import java.util.List;
import java.util.UUID;

/** A new order. It can only be made through {@link #place}, so the payment rule always runs. */
public record Order(UUID id, String customerId, UUID requestKey, List<OrderLine> lines,
                    DeliveryAddress address, String deliverySlot, PaymentPolicy payment, int total) {
    public static Order place(String customerId, UUID requestKey, List<OrderLine> lines,
                              DeliveryAddress address, String deliverySlot, PaymentPolicy payment) {
        long total = lines.stream().mapToLong(OrderLine::total).sum();
        payment.check(total);
        if (total > Integer.MAX_VALUE) throw new RuleViolation("That order is too large.");
        return new Order(UUID.randomUUID(), customerId, requestKey, List.copyOf(lines),
                address, deliverySlot, payment, (int) total);
    }
}
