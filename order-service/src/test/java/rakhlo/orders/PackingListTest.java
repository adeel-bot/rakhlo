package rakhlo.orders;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.domain.Basket;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Product;
import rakhlo.orders.domain.RuleViolation;
import rakhlo.orders.infrastructure.MemoryStore;
import rakhlo.orders.infrastructure.PackingList;

/** The packing list made when an order is placed. */
class PackingListTest {
    final MemoryStore store = new MemoryStore();
    final UUID address = UUID.randomUUID();
    final List<String> lines = new ArrayList<>();
    final PlaceOrder placeOrder = new PlaceOrder(store, new OrderEvents(new PackingList(lines::add)));

    @BeforeEach void fill() {
        store.put(new Product("lamp", "Cobalt dome lamp", 18_500, 6, true));
        store.put(new Product("vase", "Celadon vase", 4_000, 6, true));
        store.put(address, "samia", new DeliveryAddress("Samia Khan", "12 Garden Road", "Lahore", "03001234567"));
    }

    PlaceOrder.Command order(Basket.Line... items) {
        return new PlaceOrder.Command("samia", UUID.randomUUID(), address, "Tomorrow, 9 am to noon", "Cash on delivery",
                List.of(items));
    }

    @Test void listsEveryProductWithItsQuantity() {
        placeOrder.run(order(new Basket.Line("lamp", 1), new Basket.Line("vase", 2)));
        assertEquals(List.of("Pack order 1001: 1 x Cobalt dome lamp, 2 x Celadon vase"), lines);
    }

    @Test void makesNoLineForARefusedOrder() {
        var tooMany = order(new Basket.Line("lamp", 6));
        assertThrows(RuleViolation.class, () -> placeOrder.run(tooMany));
        assertTrue(lines.isEmpty());
    }
}
