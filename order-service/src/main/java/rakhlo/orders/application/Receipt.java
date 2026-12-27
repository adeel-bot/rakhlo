package rakhlo.orders.application;

import java.util.UUID;

/** What the customer gets back: the order or return number. */
public record Receipt(UUID id, int number) {}
