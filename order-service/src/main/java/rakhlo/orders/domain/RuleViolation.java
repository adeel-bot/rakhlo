package rakhlo.orders.domain;

/** A broken business rule. The message is safe to show to the customer. */
public class RuleViolation extends RuntimeException {
    public RuleViolation(String message) {
        super(message);
    }
}
