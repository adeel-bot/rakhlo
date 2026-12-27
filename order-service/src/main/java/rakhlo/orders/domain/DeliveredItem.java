package rakhlo.orders.domain;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

/** One line of an earlier order, seen from the side of a return. */
public record DeliveredItem(UUID id, String customerId, OrderState state, Boolean kept, Instant acceptedAt) {
    public static final int RETURN_DAYS = 7;

    public ReturnRequest requestReturn(ReturnReason reason, Clock clock) {
        state.checkReturnable(kept);
        // Rule 7: calendar days in the shop's time zone, so the whole last day counts.
        LocalDate accepted = LocalDate.ofInstant(acceptedAt, clock.getZone());
        if (ChronoUnit.DAYS.between(accepted, LocalDate.now(clock)) > RETURN_DAYS) {
            throw new RuleViolation("The " + RETURN_DAYS + " days to return this item are over.");
        }
        return new ReturnRequest(UUID.randomUUID(), id, customerId, reason);
    }
}
