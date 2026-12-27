package rakhlo.orders.domain;

import java.util.Arrays;

public enum ReturnReason {
    DAMAGED("Damaged"),
    DIFFERENT("Different from the listing"),
    WRONG_ITEM("Wrong item");

    private final String label;

    ReturnReason(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static ReturnReason of(String label) {
        return Arrays.stream(values()).filter(r -> r.label.equals(label)).findFirst()
                .orElseThrow(() -> new RuleViolation("Choose a reason for the return."));
    }
}
