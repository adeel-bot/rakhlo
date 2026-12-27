package rakhlo.orders.infrastructure;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import rakhlo.orders.application.OrderRepository;
import rakhlo.orders.application.ProductRepository;
import rakhlo.orders.application.Receipt;
import rakhlo.orders.application.ReturnRepository;
import rakhlo.orders.application.Transactions;
import rakhlo.orders.domain.DeliveredItem;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.Product;
import rakhlo.orders.domain.ReturnRequest;

/** Keeps everything in memory for tests. One request at a time, and a failure restores the old state. */
public final class MemoryStore implements Transactions, ProductRepository, OrderRepository, ReturnRepository {
    private record OwnedAddress(String customerId, DeliveryAddress address) {}

    private Map<String, Product> products = new HashMap<>();
    private Map<UUID, OwnedAddress> addresses = new HashMap<>();
    private Map<UUID, DeliveredItem> delivered = new HashMap<>();
    private List<Order> orders = new ArrayList<>();
    private List<ReturnRequest> returns = new ArrayList<>();

    @Override public synchronized <T> T run(Function<Repositories, T> work) {
        var oldProducts = new HashMap<>(products);
        var oldOrders = new ArrayList<>(orders);
        var oldReturns = new ArrayList<>(returns);
        try {
            return work.apply(new Repositories(this, this, this));
        } catch (RuntimeException e) {
            products = oldProducts;
            orders = oldOrders;
            returns = oldReturns;
            throw e;
        }
    }

    public void put(Product product) { products.put(product.id(), product); }

    public void put(UUID id, String customerId, DeliveryAddress address) {
        addresses.put(id, new OwnedAddress(customerId, address));
    }

    public void put(DeliveredItem item) { delivered.put(item.id(), item); }

    public Product product(String id) { return products.get(id); }

    public List<Order> orders() { return List.copyOf(orders); }

    @Override public List<Product> lock(List<String> sortedIds) {
        return sortedIds.stream().map(products::get).filter(Objects::nonNull).toList();
    }

    @Override public void saveStock(Product product) { put(product); }

    @Override public Optional<Receipt> findByRequest(String customerId, UUID requestKey) {
        for (int i = 0; i < orders.size(); i++) {
            Order order = orders.get(i);
            if (order.customerId().equals(customerId) && order.requestKey().equals(requestKey)) {
                return Optional.of(new Receipt(order.id(), 1001 + i));
            }
        }
        return Optional.empty();
    }

    @Override public Optional<DeliveryAddress> address(UUID addressId, String customerId) {
        return Optional.ofNullable(addresses.get(addressId))
                .filter(a -> a.customerId().equals(customerId)).map(OwnedAddress::address);
    }

    @Override public Optional<Receipt> add(Order order) {
        if (findByRequest(order.customerId(), order.requestKey()).isPresent()) return Optional.empty();
        orders.add(order);
        return Optional.of(new Receipt(order.id(), 1000 + orders.size()));
    }

    @Override public Optional<DeliveredItem> deliveredItem(UUID orderItemId, String customerId) {
        return Optional.ofNullable(delivered.get(orderItemId)).filter(i -> i.customerId().equals(customerId));
    }

    @Override public Optional<Receipt> add(ReturnRequest request) {
        if (returns.stream().anyMatch(r -> r.orderItemId().equals(request.orderItemId()))) return Optional.empty();
        returns.add(request);
        return Optional.of(new Receipt(request.id(), 500 + returns.size()));
    }
}
