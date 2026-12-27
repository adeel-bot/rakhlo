package rakhlo.orders.application;

import java.util.List;
import rakhlo.orders.domain.Product;

public interface ProductRepository {
    /** Finds the products and locks them until the transaction ends. */
    List<Product> lock(List<String> sortedIds);

    void saveStock(Product product);
}
