package rakhlo.orders.application;

import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.ReturnRequest;

/** Observer: told only after the work is safely saved. */
public interface OrderListener {
    default void placed(Order order, Receipt receipt) {}

    default void returnRequested(ReturnRequest request, Receipt receipt) {}
}
