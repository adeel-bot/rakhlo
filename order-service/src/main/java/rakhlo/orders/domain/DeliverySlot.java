package rakhlo.orders.domain;

import java.util.Arrays;

/** The only times a parcel can be delivered. */
public enum DeliverySlot {
    MORNING("Tomorrow, 9 am to noon"),
    AFTERNOON("Tomorrow, 3 to 6 pm");

    private final String label;

    DeliverySlot(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static DeliverySlot of(String label) {
        return Arrays.stream(values()).filter(s -> s.label.equals(label)).findFirst()
                .orElseThrow(() -> new RuleViolation("Choose one of the delivery times shown."));
    }
}
