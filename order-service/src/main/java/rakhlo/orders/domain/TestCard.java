package rakhlo.orders.domain;

/** Rule 6: the card is only authorised here. It is charged at the door. */
public final class TestCard implements PaymentPolicy {
    static final String NAME = "Test card";

    @Override public String method() { return NAME; }

    @Override public String openingState() { return "Authorised"; }

    @Override public void check(long total) {}
}
