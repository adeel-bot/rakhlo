package rakhlo.orders;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.OrderListener;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.application.Receipt;
import rakhlo.orders.domain.Basket;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.Product;
import rakhlo.orders.domain.RuleViolation;
import rakhlo.orders.infrastructure.MemoryStore;

class PlaceOrderTest {
    static final String CASH = "Cash on delivery";
    static final String CARD = "Test card";
    final MemoryStore store = new MemoryStore();
    final UUID address = UUID.randomUUID();
    final PlaceOrder placeOrder = new PlaceOrder(store, new OrderEvents());

    @BeforeEach void fillShelf() {
        store.put(new Product("lamp", "Cobalt dome lamp", 18_500, 6, true));
        store.put(new Product("vase", "Celadon vase", 6_000, 3, true));
        store.put(new Product("fifty", "Exactly at the limit", 50_000, 9, true));
        store.put(new Product("over", "One rupee over", 50_001, 9, true));
        store.put(new Product("shawl", "Wool shawl", 6_900, 0, true));
        store.put(new Product("hidden", "Old clock", 500, 9, false));
        store.put(address, "samia", new DeliveryAddress("Samia Khan", "12 Garden Road", "Lahore", "03001234567"));
    }

    Receipt place(String customer, UUID key, String payment, Basket.Line... lines) {
        return placeOrder.run(new PlaceOrder.Command(customer, key, address, "Tomorrow, 9 am to noon", payment, List.of(lines)));
    }

    Receipt place(String payment, Basket.Line... lines) {
        return place("samia", UUID.randomUUID(), payment, lines);
    }

    static Basket.Line line(String id, int quantity) {
        return new Basket.Line(id, quantity);
    }

    @Test void placesOrderAndReservesStock() {
        place(CASH, line("lamp", 1), line("vase", 2));
        assertEquals(30_500, store.orders().getFirst().total());
        assertEquals(5, store.product("lamp").stock());
        assertEquals(1, store.product("vase").stock());
    }

    @Test void rule1OneShortItemStopsTheWholeOrder() {
        var e = assertThrows(RuleViolation.class, () -> place(CASH, line("lamp", 1), line("vase", 4)));
        assertEquals("Only 3 left of Celadon vase.", e.getMessage());
        assertEquals(6, store.product("lamp").stock(), "the lamp must go back on the shelf");
        assertTrue(store.orders().isEmpty());
    }

    @Test void rule1TheLastItemsCanBeBought() {
        place(CASH, line("vase", 3));
        assertEquals(0, store.product("vase").stock());
    }

    @Test void soldOutUnlistedAndUnknownItemsAreRefused() {
        for (String id : List.of("shawl", "hidden", "nothing")) {
            assertThrows(RuleViolation.class, () -> place(CASH, line(id, 1)), id);
        }
    }

    @Test void rule2FiveAreAllowed() {
        place(CARD, line("lamp", 5));
        assertEquals(1, store.product("lamp").stock());
    }

    @Test void rule2SixAreNotEvenOnTwoLines() {
        assertThrows(RuleViolation.class, () -> place(CARD, line("lamp", 6)));
        assertThrows(RuleViolation.class, () -> place(CARD, line("lamp", 3), line("lamp", 3)));
        assertThrows(RuleViolation.class, () -> place(CARD, line("lamp", Integer.MAX_VALUE), line("lamp", 1)));
    }

    @Test void zeroNegativeAndEmptyAreRefused() {
        assertThrows(RuleViolation.class, () -> place(CASH, line("lamp", 0)));
        assertThrows(RuleViolation.class, () -> place(CASH, line("lamp", -1)));
        assertThrows(RuleViolation.class, () -> place(CASH));
    }

    @Test void rule3CashWorksAtExactlyFiftyThousand() {
        place(CASH, line("fifty", 1));
        assertEquals("Due", store.orders().getFirst().payment().openingState());
    }

    @Test void rule3CashStopsOneRupeeLaterButCardWorks() {
        assertThrows(RuleViolation.class, () -> place(CASH, line("over", 1)));
        assertEquals(9, store.product("over").stock());
        place(CARD, line("over", 1));
        assertEquals("Authorised", store.orders().getFirst().payment().openingState());
    }

    @Test void bothRealDeliverySlotsWork() {
        for (String slot : List.of("Tomorrow, 9 am to noon", "Tomorrow, 3 to 6 pm")) {
            placeOrder.run(new PlaceOrder.Command("samia", UUID.randomUUID(), address, slot, CASH,
                    List.of(line("vase", 1))));
        }
        assertEquals(2, store.orders().size());
    }

    @Test void unknownOrMissingDeliverySlotIsRefusedAndStockStays() {
        for (String slot : new String[] {"Yesterday", "Tomorrow", "", null}) {
            var e = assertThrows(RuleViolation.class, () -> placeOrder.run(new PlaceOrder.Command(
                    "samia", UUID.randomUUID(), address, slot, CASH, List.of(line("vase", 1)))), slot);
            assertEquals("Choose one of the delivery times shown.", e.getMessage());
        }
        assertEquals(3, store.product("vase").stock());
        assertTrue(store.orders().isEmpty());
    }

    @Test void someoneElsesAddressIsRefused() {
        assertThrows(RuleViolation.class, () -> place("ali", UUID.randomUUID(), CASH, line("lamp", 1)));
        assertEquals(6, store.product("lamp").stock());
    }

    @Test void sameRequestTwiceMakesOneOrder() {
        UUID key = UUID.randomUUID();
        assertEquals(place("samia", key, CASH, line("vase", 3)), place("samia", key, CASH, line("vase", 3)));
        assertEquals(1, store.orders().size());
        assertEquals(0, store.product("vase").stock());
    }

    @Test void twentyPressesAtOnceMakeOneOrder() throws Exception {
        UUID key = UUID.randomUUID();
        Callable<Receipt> press = () -> place("samia", key, CASH, line("vase", 3));
        try (var pool = Executors.newFixedThreadPool(20)) {
            var numbers = new java.util.HashSet<Receipt>();
            for (var result : pool.invokeAll(java.util.Collections.nCopies(20, press))) numbers.add(result.get());
            assertEquals(1, numbers.size());
        }
        assertEquals(1, store.orders().size());
    }

    @Test void listenersHearOnlyAboutSavedOrdersAndCannotBreakThem() {
        var heard = new java.util.ArrayList<Integer>();
        OrderListener broken = new OrderListener() {
            @Override public void placed(Order order, Receipt receipt) { throw new IllegalStateException(); }
        };
        OrderListener good = new OrderListener() {
            @Override public void placed(Order order, Receipt receipt) { heard.add(receipt.number()); }
        };
        var loud = new PlaceOrder(store, new OrderEvents(broken, good));
        loud.run(new PlaceOrder.Command("samia", UUID.randomUUID(), address, "Tomorrow, 9 am to noon", CASH, List.of(line("lamp", 1))));
        assertThrows(RuleViolation.class, () -> loud.run(new PlaceOrder.Command("samia", UUID.randomUUID(), address,
                "Tomorrow, 9 am to noon", CASH, List.of(line("shawl", 1)))));
        assertEquals(List.of(1001), heard);
    }
}
