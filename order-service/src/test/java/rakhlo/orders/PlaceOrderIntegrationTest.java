package rakhlo.orders;

import static org.junit.jupiter.api.Assertions.*;

import io.javalin.Javalin;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import rakhlo.orders.api.OrderApi;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.application.RequestReturn;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Product;
import rakhlo.orders.infrastructure.MemoryStore;

/** Place Order from a real HTTP request down to the saved order. */
class PlaceOrderIntegrationTest {
    static final String TOKEN = "made-up-token-used-only-by-this-test";
    final MemoryStore store = new MemoryStore();
    final UUID address = UUID.randomUUID();
    Javalin server;

    @BeforeEach void start() {
        store.put(new Product("lamp", "Cobalt dome lamp", 18_500, 6, true));
        store.put(address, "samia", new DeliveryAddress("Samia Khan", "12 Garden Road", "Lahore", "03001234567"));
        var events = new OrderEvents();
        server = new OrderApi(TOKEN, new PlaceOrder(store, events),
                new RequestReturn(store, events, Clock.systemUTC())).create().start("127.0.0.1", 0);
    }

    @AfterEach void stop() {
        server.stop();
    }

    HttpResponse<String> send(String token, String body) throws Exception {
        try (HttpClient client = HttpClient.newHttpClient()) {
            return client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.port() + "/orders"))
                    .header("Authorization", "Bearer " + token).header("X-User-Id", "samia")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
        }
    }

    String order(int quantity) {
        return """
                {"requestKey":"%s","addressId":"%s","deliverySlot":"Tomorrow, 9 am to noon","paymentMethod":"Cash on delivery",
                 "lines":[{"productId":"lamp","quantity":%d}]}""".formatted(UUID.randomUUID(), address, quantity);
    }

    @Test void placesAnOrderOverHttp() throws Exception {
        var answer = send(TOKEN, order(2));
        assertEquals(201, answer.statusCode());
        assertTrue(answer.body().contains("\"number\":1001"), answer.body());
        assertEquals(37_000, store.orders().getFirst().total());
        assertEquals(4, store.product("lamp").stock());
    }

    @Test void explainsABrokenRule() throws Exception {
        var answer = send(TOKEN, order(6));
        assertEquals(422, answer.statusCode());
        assertTrue(answer.body().contains("at most 5"), answer.body());
    }

    @Test void refusesAWrongTokenAndABrokenBody() throws Exception {
        assertEquals(401, send("wrong", order(1)).statusCode());
        for (String body : new String[] {"", "null", "{}", "{oops", "[]"}) assertEquals(400, send(TOKEN, body).statusCode(), body);
        assertTrue(store.orders().isEmpty());
    }
}
