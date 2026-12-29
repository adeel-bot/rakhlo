package rakhlo.orders.domain;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

/** One line of an earlier order, seen from the side of a return. */
public record DeliveredItem(UUID id, String customerId, OrderState state, Boolean kept, Instant acceptedAt) {
    public static final int RETURN_DAYS = 7;

    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH);

    /** Rule 7: calendar days in the shop's time zone, so the whole last day counts. */
    public LocalDate lastReturnDay(ZoneId shopZone) {
        return LocalDate.ofInstant(acceptedAt, shopZone).plusDays(RETURN_DAYS);
    }

    public ReturnRequest requestReturn(ReturnReason reason, Clock clock) {
        state.checkReturnable(kept);
        LocalDate lastDay = lastReturnDay(clock.getZone());
        if (LocalDate.now(clock).isAfter(lastDay)) {
            throw new RuleViolation("The last day to return this item was " + DAY.format(lastDay) + ".");
        }
        return new ReturnRequest(UUID.randomUUID(), id, customerId, reason);
    }
}
