package rakhlo.orders.application;

import java.util.Optional;
import rakhlo.orders.domain.ReturnRequest;

public interface ReturnRepository {
    /** Empty when this item already has a return. */
    Optional<Receipt> add(ReturnRequest request);
}
