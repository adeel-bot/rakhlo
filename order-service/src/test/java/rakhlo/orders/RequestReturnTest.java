package rakhlo.orders;

import static org.junit.jupiter.api.Assertions.*;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.RequestReturn;
import rakhlo.orders.domain.DeliveredItem;
import rakhlo.orders.domain.OrderState;
import rakhlo.orders.domain.RuleViolation;
import rakhlo.orders.infrastructure.MemoryStore;

class RequestReturnTest {
    // 22 December 2026, 3 pm in Pakistan
    static final Instant ACCEPTED = Instant.parse("2026-12-22T10:00:00Z");
    final MemoryStore store = new MemoryStore();

    UUID item(OrderState state, Boolean kept) {
        UUID id = UUID.randomUUID();
        store.put(new DeliveredItem(id, "samia", state, kept, ACCEPTED));
        return id;
    }

    int ask(UUID item, String customer, String now, String reason) {
        Clock clock = Clock.fixed(Instant.parse(now), ZoneId.of("Asia/Karachi"));
        return new RequestReturn(store, new OrderEvents(), clock)
                .run(new RequestReturn.Command(customer, item, reason)).number();
    }

    int ask(UUID item, String now) {
        return ask(item, "samia", now, "Damaged");
    }

    @Test void rule7TheWholeSeventhDayCounts() {
        // 29 December, 11:59 pm in Pakistan
        assertEquals(501, ask(item(OrderState.ACCEPTED, true), "2026-12-29T18:59:00Z"));
    }

    @Test void rule7TheEighthDayIsTooLate() {
        // 30 December, 12:00 am in Pakistan
        assertThrows(RuleViolation.class, () -> ask(item(OrderState.ACCEPTED, true), "2026-12-29T19:00:00Z"));
    }

    @Test void onlyKeptItemsOfAPartlyAcceptedOrderCanComeBack() {
        ask(item(OrderState.PARTLY_ACCEPTED, true), "2026-12-23T10:00:00Z");
        assertThrows(RuleViolation.class, () -> ask(item(OrderState.PARTLY_ACCEPTED, false), "2026-12-23T10:00:00Z"));
    }

    @Test void nothingCanBeReturnedBeforeItIsAccepted() {
        for (OrderState state : EnumSet.complementOf(EnumSet.of(OrderState.ACCEPTED, OrderState.PARTLY_ACCEPTED))) {
            assertThrows(RuleViolation.class, () -> ask(item(state, null), "2026-12-23T10:00:00Z"), state.label());
        }
    }

    @Test void anItemIsReturnedOnlyOnce() {
        UUID item = item(OrderState.ACCEPTED, true);
        ask(item, "2026-12-23T10:00:00Z");
        assertThrows(RuleViolation.class, () -> ask(item, "2026-12-23T10:05:00Z"));
    }

    @Test void anotherCustomerCannotReturnItAndTheReasonMustBeKnown() {
        UUID item = item(OrderState.ACCEPTED, true);
        assertThrows(RuleViolation.class, () -> ask(item, "ali", "2026-12-23T10:00:00Z", "Damaged"));
        assertThrows(RuleViolation.class, () -> ask(item, "samia", "2026-12-23T10:00:00Z", "Changed my mind"));
    }
}
