package rakhlo.orders.domain;

import java.util.UUID;

/** Name and price are copied, so a later price change does not alter the order. */
public record OrderLine(UUID id, String productId, String name, int unitPrice, int quantity) {
    public long total() {
        return (long) unitPrice * quantity;
    }
}
