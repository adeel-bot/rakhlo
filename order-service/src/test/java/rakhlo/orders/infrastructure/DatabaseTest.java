package rakhlo.orders.infrastructure;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class DatabaseTest {
    @Test void readsAPostgresAddress() {
        var source = Database.parse("postgresql://user:p%40ss+word@example.invalid/shop?sslmode=require&channel_binding=require");
        assertEquals("example.invalid", source.getServerNames()[0]);
        assertEquals("shop", source.getDatabaseName());
        assertEquals("user", source.getUser());
        assertEquals("p@ss+word", source.getPassword());
        assertEquals("require", source.getSslMode());
    }

    @Test void aBadAddressIsRefusedWithoutRepeatingIt() {
        var e = assertThrows(IllegalArgumentException.class, () -> Database.parse("postgresql://user:hidden word@x/y"));
        assertFalse(e.getMessage().contains("hidden"));
        assertNull(e.getCause());
    }
}
