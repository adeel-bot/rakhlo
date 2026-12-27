package rakhlo.orders.domain;

/** Strategy: how an order is paid decides what is allowed and what happens first. */
public interface PaymentPolicy {
    String method();

    String openingState();

    void check(long total);

    static PaymentPolicy named(String method) {
        return switch (method) {
            case CashOnDelivery.NAME -> new CashOnDelivery();
            case TestCard.NAME -> new TestCard();
            default -> throw new RuleViolation("Choose cash on delivery or the test card.");
        };
    }
}
