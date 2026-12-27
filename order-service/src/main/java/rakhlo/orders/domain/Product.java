package rakhlo.orders.domain;

public record Product(String id, String name, int price, int stock, boolean listed) {
    /** Rule 1: an order takes the stock at once, or fails. */
    public Product reserve(int quantity) {
        if (!listed) throw new RuleViolation(name + " is no longer for sale.");
        if (stock < quantity) {
            throw new RuleViolation(stock == 0 ? name + " is sold out." : "Only " + stock + " left of " + name + ".");
        }
        return new Product(id, name, price, stock - quantity, true);
    }
}
