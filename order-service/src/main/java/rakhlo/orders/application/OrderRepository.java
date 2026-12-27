package rakhlo.orders.application;

import java.util.Optional;
import java.util.UUID;
import rakhlo.orders.domain.DeliveredItem;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Order;

public interface OrderRepository {
    Optional<Receipt> findByRequest(String customerId, UUID requestKey);

    /** Empty when the address does not exist or belongs to someone else. */
    Optional<DeliveryAddress> address(UUID addressId, String customerId);

    /** Empty when another request with the same key was saved first. */
    Optional<Receipt> add(Order order);

    /** Empty when the item does not exist or belongs to someone else. */
    Optional<DeliveredItem> deliveredItem(UUID orderItemId, String customerId);
}
