package rakhlo.orders.domain;

import java.util.List;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

/** What the customer wants to buy. The same product on two lines counts together. */
public final class Basket {
    public static final int MAX_PER_PRODUCT = 5;
    private static final int MAX_LINES = 50;

    public record Line(String productId, int quantity) {}

    // Sorted, so two orders always lock products in the same order and cannot block each other.
    private final SortedMap<String, Integer> quantities = new TreeMap<>();

    public Basket(List<Line> lines) {
        if (lines.isEmpty()) throw new RuleViolation("Keep at least one item first.");
        if (lines.size() > MAX_LINES) throw new RuleViolation("That is too many items for one order.");
        for (Line line : lines) {
            if (line.quantity() < 1) throw new RuleViolation("Choose at least 1 of each item.");
            int sum = quantities.getOrDefault(line.productId(), 0) + Math.min(line.quantity(), MAX_PER_PRODUCT + 1);
            // Rule 2
            if (sum > MAX_PER_PRODUCT) {
                throw new RuleViolation("You can order at most " + MAX_PER_PRODUCT + " of the same product.");
            }
            quantities.put(line.productId(), sum);
        }
    }

    public Map<String, Integer> quantities() {
        return Map.copyOf(quantities);
    }

    public List<String> productIds() {
        return List.copyOf(quantities.keySet());
    }
}
