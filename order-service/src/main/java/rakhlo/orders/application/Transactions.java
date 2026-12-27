package rakhlo.orders.application;

import java.util.function.Function;

/** Runs work completely or not at all. */
public interface Transactions {
    record Repositories(ProductRepository products, OrderRepository orders, ReturnRepository returns) {}

    <T> T run(Function<Repositories, T> work);
}
