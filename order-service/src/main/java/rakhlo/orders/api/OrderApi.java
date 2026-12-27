package rakhlo.orders.api;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.javalin.Javalin;
import io.javalin.http.Context;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import rakhlo.orders.application.PlaceOrder;
import rakhlo.orders.application.RequestReturn;
import rakhlo.orders.domain.Basket;
import rakhlo.orders.domain.RuleViolation;

/** HTTP side of the service. Only Next.js calls it, with a shared token and the signed-in user ID. */
public final class OrderApi {
    private static final Logger log = LoggerFactory.getLogger(OrderApi.class);
    private static final int MIN_TOKEN = 32;

    record OrderBody(UUID requestKey, UUID addressId, String deliverySlot, String paymentMethod,
                     List<Basket.Line> lines) {}

    record ReturnBody(UUID orderItemId, String reason) {}

    private static final class BadRequest extends RuntimeException {}

    private static final class NotAllowed extends RuntimeException {}

    private final ObjectMapper json = new ObjectMapper();
    private final byte[] token;
    private final PlaceOrder placeOrder;
    private final RequestReturn requestReturn;

    public OrderApi(String token, PlaceOrder placeOrder, RequestReturn requestReturn) {
        if (token == null || token.length() < MIN_TOKEN) {
            throw new IllegalArgumentException("ORDER_SERVICE_TOKEN needs at least " + MIN_TOKEN + " characters.");
        }
        this.token = ("Bearer " + token).getBytes(StandardCharsets.UTF_8);
        this.placeOrder = placeOrder;
        this.requestReturn = requestReturn;
    }

    public Javalin create() {
        return Javalin.create(config -> {
            config.http.maxRequestSize = 64_000L;
            config.startup.showJavalinBanner = false;
            config.routes.post("/orders", this::placeOrder);
            config.routes.post("/returns", this::requestReturn);
            config.routes.exception(RuleViolation.class, (e, ctx) -> reply(ctx, 422, message(e.getMessage())));
            config.routes.exception(BadRequest.class, (e, ctx) -> reply(ctx, 400, message("That request is not complete.")));
            config.routes.exception(NotAllowed.class, (e, ctx) -> reply(ctx, 401, message("Not allowed.")));
            config.routes.exception(RuntimeException.class, (e, ctx) -> {
                log.error("Request failed: {}", e.getMessage());
                reply(ctx, 500, message("That didn’t work. Please try again."));
            });
        });
    }

    private void placeOrder(Context ctx) {
        String customer = customer(ctx);
        OrderBody body = read(ctx, OrderBody.class);
        if (body.requestKey() == null || body.addressId() == null || blank(body.deliverySlot())
                || body.deliverySlot().length() > 100 || body.paymentMethod() == null || body.lines() == null
                || body.lines().stream().anyMatch(line -> line == null || blank(line.productId()))) {
            throw new BadRequest();
        }
        reply(ctx, 201, placeOrder.run(new PlaceOrder.Command(customer, body.requestKey(), body.addressId(),
                body.deliverySlot(), body.paymentMethod(), body.lines())));
    }

    private void requestReturn(Context ctx) {
        String customer = customer(ctx);
        ReturnBody body = read(ctx, ReturnBody.class);
        if (body.orderItemId() == null || body.reason() == null) throw new BadRequest();
        reply(ctx, 201, requestReturn.run(new RequestReturn.Command(customer, body.orderItemId(), body.reason())));
    }

    /** Checks the token first and in constant time, before the body is read. */
    private String customer(Context ctx) {
        String sent = ctx.header("Authorization");
        if (sent == null || !MessageDigest.isEqual(token, sent.getBytes(StandardCharsets.UTF_8))) throw new NotAllowed();
        String customer = ctx.header("X-User-Id");
        if (blank(customer)) throw new NotAllowed();
        return customer;
    }

    private <T> T read(Context ctx, Class<T> type) {
        try {
            T body = json.readValue(ctx.body(), type);
            if (body == null) throw new BadRequest();
            return body;
        } catch (JsonProcessingException e) {
            throw new BadRequest();
        }
    }

    private void reply(Context ctx, int status, Object body) {
        try {
            ctx.status(status).contentType("application/json; charset=utf-8").result(json.writeValueAsString(body));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not write the answer", e);
        }
    }

    private static Map<String, String> message(String text) {
        return Map.of("message", text);
    }

    private static boolean blank(String text) {
        return text == null || text.isBlank();
    }
}
