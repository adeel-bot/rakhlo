package rakhlo.orders.domain;

/** Rule 3: cash is allowed up to and including Rs 50,000. */
public final class CashOnDelivery implements PaymentPolicy {
    static final String NAME = "Cash on delivery";
    public static final int LIMIT = 50_000;

    @Override public String method() { return NAME; }

    @Override public String openingState() { return "Due"; }

    @Override public void check(long total) {
        if (total > LIMIT) throw new RuleViolation("Cash works up to Rs 50,000. Use the test card for this order.");
    }
}
