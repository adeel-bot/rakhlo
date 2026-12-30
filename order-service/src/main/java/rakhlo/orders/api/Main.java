package rakhlo.orders.api;

import java.time.Clock;
import java.time.ZoneId;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.application.RequestReturn;
import rakhlo.orders.infrastructure.ActivityLog;
import rakhlo.orders.infrastructure.Database;
import rakhlo.orders.infrastructure.PackingList;
import rakhlo.orders.infrastructure.PostgresStore;

public final class Main {
    private Main() {}

    public static void main(String[] args) {
        var store = new PostgresStore(Database.connect(setting("DATABASE_URL")));
        var events = new OrderEvents(new ActivityLog(),
                new PackingList(org.slf4j.LoggerFactory.getLogger(PackingList.class)::info));
        var clock = Clock.system(ZoneId.of("Asia/Karachi"));
        new OrderApi(setting("ORDER_SERVICE_TOKEN"), new PlaceOrder(store, events),
                new RequestReturn(store, events, clock)).create()
                .start(setting("HOST", "127.0.0.1"), Integer.parseInt(setting("PORT", "7070")));
    }

    private static String setting(String name, String usual) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? usual : value;
    }

    private static String setting(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) throw new IllegalStateException(name + " is not set.");
        return value;
    }
}
