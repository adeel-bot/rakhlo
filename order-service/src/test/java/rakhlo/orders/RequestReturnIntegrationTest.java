package rakhlo.orders;

import static org.junit.jupiter.api.Assertions.*;

import io.javalin.Javalin;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import rakhlo.orders.api.OrderApi;
import rakhlo.orders.application.OrderEvents;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.application.RequestReturn;
import rakhlo.orders.domain.DeliveredItem;
import rakhlo.orders.domain.OrderState;
import rakhlo.orders.infrastructure.MemoryStore;

/** Request Return from a real HTTP request down to the saved return. */
class RequestReturnIntegrationTest {
    static final String TOKEN = "made-up-token-used-only-by-this-test";
    final MemoryStore store = new MemoryStore();
    final UUID item = UUID.randomUUID();
    Javalin server;

    @BeforeEach void start() {
        store.put(new DeliveredItem(item, "samia", OrderState.ACCEPTED, true, Instant.now()));
        var events = new OrderEvents();
        server = new OrderApi(TOKEN, new PlaceOrder(store, events),
                new RequestReturn(store, events, Clock.systemUTC())).create().start("127.0.0.1", 0);
    }

    @AfterEach void stop() {
        server.stop();
    }

    HttpResponse<String> send(String token) throws Exception {
        String body = "{\"orderItemId\":\"%s\",\"reason\":\"Damaged\"}".formatted(item);
        try (HttpClient client = HttpClient.newHttpClient()) {
            return client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.port() + "/returns"))
                    .header("Authorization", "Bearer " + token).header("X-User-Id", "samia")
                    .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
        }
    }

    @Test void acceptsAReturnOverHttp() throws Exception {
        var answer = send(TOKEN);
        assertEquals(201, answer.statusCode());
        assertTrue(answer.body().contains("\"number\":501"), answer.body());
    }

    @Test void refusesASecondReturnOfTheSameItem() throws Exception {
        assertEquals(201, send(TOKEN).statusCode());
        var answer = send(TOKEN);
        assertEquals(422, answer.statusCode());
        assertTrue(answer.body().contains("already asked"), answer.body());
    }

    @Test void refusesAWrongToken() throws Exception {
        assertEquals(401, send("wrong").statusCode());
    }
}
