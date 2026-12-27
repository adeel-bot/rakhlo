package rakhlo.orders.infrastructure;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import rakhlo.orders.application.OrderListener;
import rakhlo.orders.application.Receipt;
import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.ReturnRequest;

/** Writes order news to the log, without any customer details. */
public final class ActivityLog implements OrderListener {
    private static final Logger log = LoggerFactory.getLogger(ActivityLog.class);

    @Override public void placed(Order order, Receipt receipt) {
        log.info("Order {} placed with {} products", receipt.number(), order.lines().size());
    }

    @Override public void returnRequested(ReturnRequest request, Receipt receipt) {
        log.info("Return {} requested", receipt.number());
    }
}
