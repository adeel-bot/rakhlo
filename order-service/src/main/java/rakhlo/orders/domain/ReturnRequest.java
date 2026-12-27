package rakhlo.orders.domain;

import java.util.UUID;

public record ReturnRequest(UUID id, UUID orderItemId, String customerId, ReturnReason reason) {}
