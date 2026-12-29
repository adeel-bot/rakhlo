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

    UUID acceptedItem(String acceptedAt) {
        UUID id = UUID.randomUUID();
        store.put(new DeliveredItem(id, "samia", OrderState.ACCEPTED, true, Instant.parse(acceptedAt)));
        return id;
    }

    String refusal(UUID item, String now) {
        return assertThrows(RuleViolation.class, () -> ask(item, now)).getMessage();
    }

    @Test void theLateMessageNamesTheLastDay() {
        assertEquals("The last day to return this item was 29 December 2026.",
                refusal(item(OrderState.ACCEPTED, true), "2026-12-30T10:00:00Z"));
    }

    @Test void theSevenDaysCanRunIntoTheNextYear() {
        // Accepted 28 December 2026, asked on 4 January 2027 at 11:59 pm in Pakistan
        assertDoesNotThrow(() -> ask(acceptedItem("2026-12-28T10:00:00Z"), "2027-01-04T18:59:00Z"));
    }

    @Test void acceptedLateAtNightCountsFromThatDayInPakistan() {
        // Accepted 22 December at 11:30 pm in Pakistan
        assertEquals("The last day to return this item was 29 December 2026.",
                refusal(acceptedItem("2026-12-22T18:30:00Z"), "2026-12-29T19:00:00Z"));
    }

    @Test void acceptedJustAfterMidnightUsesThePakistanDateNotTheLondonDate() {
        // 23 December at 12:30 am in Pakistan is still 22 December in London
        assertDoesNotThrow(() -> ask(acceptedItem("2026-12-22T19:30:00Z"), "2026-12-30T10:00:00Z"));
    }
}
