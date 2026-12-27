package rakhlo.orders.infrastructure;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import javax.sql.DataSource;
import rakhlo.orders.application.OrderRepository;
import rakhlo.orders.application.ProductRepository;
import rakhlo.orders.application.Receipt;
import rakhlo.orders.application.ReturnRepository;
import rakhlo.orders.application.Transactions;
import rakhlo.orders.domain.DeliveredItem;
import rakhlo.orders.domain.DeliveryAddress;
import rakhlo.orders.domain.Order;
import rakhlo.orders.domain.OrderLine;
import rakhlo.orders.domain.OrderState;
import rakhlo.orders.domain.Product;
import rakhlo.orders.domain.ReturnRequest;

/** The real store. Table names come from web/server/schema.ts, which owns the schema. */
public final class PostgresStore implements Transactions {
    private final DataSource source;

    public PostgresStore(DataSource source) {
        this.source = source;
    }

    @Override public <T> T run(Function<Repositories, T> work) {
        try (Connection connection = source.getConnection()) {
            connection.setAutoCommit(false);
            try {
                Session session = new Session(connection);
                T result = work.apply(new Repositories(session, session, session));
                connection.commit();
                return result;
            } catch (RuntimeException | SQLException e) {
                connection.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Database error " + e.getSQLState(), e);
        }
    }

    private interface Reader<T> {
        T read(ResultSet row) throws SQLException;
    }

    /** One transaction. Every value is a parameter and never part of the SQL text. */
    private record Session(Connection connection) implements ProductRepository, OrderRepository, ReturnRepository {
        private PreparedStatement prepare(String sql, Object... values) throws SQLException {
            PreparedStatement statement = connection.prepareStatement(sql);
            for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
            return statement;
        }

        private <T> List<T> query(Reader<T> reader, String sql, Object... values) {
            try (PreparedStatement statement = prepare(sql, values); ResultSet rows = statement.executeQuery()) {
                List<T> found = new ArrayList<>();
                while (rows.next()) found.add(reader.read(rows));
                return found;
            } catch (SQLException e) {
                throw new IllegalStateException("Database error " + e.getSQLState(), e);
            }
        }

        private void update(String sql, Object... values) {
            try (PreparedStatement statement = prepare(sql, values)) {
                statement.executeUpdate();
            } catch (SQLException e) {
                throw new IllegalStateException("Database error " + e.getSQLState(), e);
            }
        }

        private static Receipt receipt(ResultSet row) throws SQLException {
            return new Receipt(row.getObject("id", UUID.class), row.getInt("number"));
        }

        @Override public List<Product> lock(List<String> sortedIds) {
            return sortedIds.stream().flatMap(id -> query(
                    row -> new Product(row.getString("id"), row.getString("name"), row.getInt("price"),
                            row.getInt("stock"), row.getBoolean("listed")),
                    "select id, name, price, stock, listed from products where id = ? for update", id).stream()).toList();
        }

        @Override public void saveStock(Product product) {
            update("update products set stock = ?, updated_at = now() where id = ?", product.stock(), product.id());
        }

        @Override public Optional<Receipt> findByRequest(String customerId, UUID requestKey) {
            return query(Session::receipt,
                    "select id, number from orders where customer_id = ? and request_key = ?",
                    customerId, requestKey).stream().findFirst();
        }

        @Override public Optional<DeliveryAddress> address(UUID addressId, String customerId) {
            return query(row -> new DeliveryAddress(row.getString("full_name"), row.getString("street"),
                            row.getString("city"), row.getString("phone")),
                    "select full_name, street, city, phone from addresses where id = ? and user_id = ?",
                    addressId, customerId).stream().findFirst();
        }

        @Override public Optional<Receipt> add(Order order) {
            DeliveryAddress to = order.address();
            Optional<Receipt> receipt = query(Session::receipt, """
                    insert into orders (id, customer_id, request_key, full_name, street, city, phone, delivery_slot)
                    values (?, ?, ?, ?, ?, ?, ?, ?)
                    on conflict (customer_id, request_key) do nothing
                    returning id, number""",
                    order.id(), order.customerId(), order.requestKey(), to.fullName(), to.street(), to.city(),
                    to.phone(), order.deliverySlot()).stream().findFirst();
            if (receipt.isEmpty()) return receipt;
            for (OrderLine line : order.lines()) {
                update("""
                        insert into order_items (id, order_id, product_id, name, unit_price, quantity)
                        values (?, ?, ?, ?, ?, ?)""",
                        line.id(), order.id(), line.productId(), line.name(), line.unitPrice(), line.quantity());
            }
            update("""
                    insert into payments (order_id, method, state, amount)
                    values (?, ?::payment_method, ?::payment_state, ?)""",
                    order.id(), order.payment().method(), order.payment().openingState(), order.total());
            update("insert into order_events (order_id, state, actor_id) values (?, ?::order_state, ?)",
                    order.id(), OrderState.PLACED.label(), order.customerId());
            return receipt;
        }

        @Override public Optional<DeliveredItem> deliveredItem(UUID orderItemId, String customerId) {
            return query(row -> {
                OffsetDateTime accepted = row.getObject("accepted_at", OffsetDateTime.class);
                return new DeliveredItem(row.getObject("id", UUID.class), row.getString("customer_id"),
                        OrderState.of(row.getString("state")), row.getObject("kept", Boolean.class),
                        accepted == null ? null : accepted.toInstant());
            }, """
                    select i.id, o.customer_id, o.state::text as state, i.kept, o.accepted_at
                    from order_items i join orders o on o.id = i.order_id
                    where i.id = ? and o.customer_id = ?""",
                    orderItemId, customerId).stream().findFirst();
        }

        @Override public Optional<Receipt> add(ReturnRequest request) {
            return query(Session::receipt, """
                    insert into returns (id, order_item_id, customer_id, reason)
                    values (?, ?, ?, ?)
                    on conflict (order_item_id) do nothing
                    returning id, number""",
                    request.id(), request.orderItemId(), request.customerId(), request.reason().label())
                    .stream().findFirst();
        }
    }
}
