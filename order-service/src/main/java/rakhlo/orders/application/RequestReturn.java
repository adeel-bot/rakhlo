package rakhlo.orders.application;

import java.time.Clock;
import java.util.UUID;
import rakhlo.orders.domain.ReturnReason;
import rakhlo.orders.domain.ReturnRequest;
import rakhlo.orders.domain.RuleViolation;

/** Use case: Request Return. */
public final class RequestReturn {
    public record Command(String customerId, UUID orderItemId, String reason) {}

    private record Requested(ReturnRequest request, Receipt receipt) {}

    private final Transactions transactions;
    private final OrderEvents events;
    private final Clock clock;

    public RequestReturn(Transactions transactions, OrderEvents events, Clock clock) {
        this.transactions = transactions;
        this.events = events;
        this.clock = clock;
    }

    public Receipt run(Command command) {
        ReturnReason reason = ReturnReason.of(command.reason());
        Requested requested = transactions.run(repositories -> {
            ReturnRequest request = repositories.orders()
                    .deliveredItem(command.orderItemId(), command.customerId())
                    .orElseThrow(() -> new RuleViolation("That item was not found in your orders."))
                    .requestReturn(reason, clock);
            Receipt receipt = repositories.returns().add(request)
                    .orElseThrow(() -> new RuleViolation("You already asked to return this item."));
            return new Requested(request, receipt);
        });
        events.tell(listener -> listener.returnRequested(requested.request(), requested.receipt()));
        return requested.receipt();
    }
}
