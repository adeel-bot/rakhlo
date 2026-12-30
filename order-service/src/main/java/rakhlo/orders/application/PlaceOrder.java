package rakhlo.orders.application;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import rakhlo.orders.domain.Basket;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.DeliverySlot;
import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.OrderLine;
import rakhlo.orders.domain.PaymentPolicy;
import rakhlo.orders.domain.Product;
import rakhlo.orders.domain.RuleViolation;

/** Use case: Place Order. */
public final class PlaceOrder {
    public record Command(String customerId, UUID requestKey, UUID addressId, String deliverySlot,
                          String paymentMethod, List<Basket.Line> lines) {}

    private record Placed(Order order, Receipt receipt) {}

    /** Thrown inside the transaction so the reserved stock is given back. */
    private static final class SavedByOtherRequest extends RuntimeException {}

    private final Transactions transactions;
    private final OrderEvents events;

    public PlaceOrder(Transactions transactions, OrderEvents events) {
        this.transactions = transactions;
        this.events = events;
    }

    public Receipt run(Command command) {
        Optional<Receipt> earlier = earlier(command);
        if (earlier.isPresent()) return earlier.get();

        Basket basket = new Basket(command.lines());
        PaymentPolicy payment = PaymentPolicy.named(command.paymentMethod());
        DeliverySlot.of(command.deliverySlot()); // refuse a made-up slot before any stock is touched
        Placed placed;
        try {
            placed = transactions.run(repositories -> place(command, basket, payment, repositories));
        } catch (SavedByOtherRequest e) {
            return earlier(command).orElseThrow();
        } catch (RuleViolation e) {
            // A twin request may have just taken the last item for this same order.
            return earlier(command).orElseThrow(() -> e);
        }
        events.tell(listener -> listener.placed(placed.order(), placed.receipt()));
        return placed.receipt();
    }

    private Optional<Receipt> earlier(Command command) {
        return transactions.run(r -> r.orders().findByRequest(command.customerId(), command.requestKey()));
    }

    private Placed place(Command command, Basket basket, PaymentPolicy payment, Transactions.Repositories repositories) {
        DeliveryAddress address = repositories.orders().address(command.addressId(), command.customerId())
                .orElseThrow(() -> new RuleViolation("Choose one of your addresses."));
        List<Product> products = repositories.products().lock(basket.productIds());
        if (products.size() != basket.productIds().size()) {
            throw new RuleViolation("One of these items is no longer for sale.");
        }
        List<OrderLine> lines = new ArrayList<>();
        for (Product product : products) {
            int quantity = basket.quantities().get(product.id());
            repositories.products().saveStock(product.reserve(quantity));
            lines.add(new OrderLine(UUID.randomUUID(), product.id(), product.name(), product.price(), quantity));
        }
        Order order = Order.place(command.customerId(), command.requestKey(), lines, address,
                command.deliverySlot(), payment);
        return new Placed(order, repositories.orders().add(order).orElseThrow(SavedByOtherRequest::new));
    }
}
