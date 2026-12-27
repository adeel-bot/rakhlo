package rakhlo.orders.domain;

import java.util.Arrays;

/** State: each order state decides for itself whether an item can be returned. */
public enum OrderState {
    PLACED("Placed"),
    PACKED("Packed"),
    WITH_RIDER("With Rider"),
    AT_DOOR("At Door"),
    ACCEPTED("Accepted") {
        @Override void checkReturnable(Boolean kept) {}
    },
    PARTLY_ACCEPTED("Partly Accepted") {
        @Override void checkReturnable(Boolean kept) {
            if (!Boolean.TRUE.equals(kept)) throw new RuleViolation("This item already went back with the rider.");
        }
    },
    REFUSED("Refused"),
    CANCELLED("Cancelled");

    private final String label;

    OrderState(String label) {
        this.label = label;
    }

    void checkReturnable(Boolean kept) {
        throw new RuleViolation("You can return an item only after you accept it.");
    }

    public String label() {
        return label;
    }

    public static OrderState of(String label) {
        return Arrays.stream(values()).filter(s -> s.label.equals(label)).findFirst().orElseThrow();
    }
}
