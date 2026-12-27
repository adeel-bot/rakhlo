package rakhlo.orders.infrastructure;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.postgresql.ds.PGSimpleDataSource;

/** Reads the same postgresql:// address that Next.js uses. */
public final class Database {
    private Database() {}

    public static DataSource connect(String address) {
        HikariConfig config = new HikariConfig();
        config.setDataSource(parse(address));
        config.setMaximumPoolSize(5);
        config.setInitializationFailTimeout(-1);
        return new HikariDataSource(config);
    }

    static PGSimpleDataSource parse(String address) {
        try {
            URI uri = URI.create(address);
            String[] login = uri.getRawUserInfo().split(":", 2);
            PGSimpleDataSource source = new PGSimpleDataSource();
            source.setServerNames(new String[] {uri.getHost()});
            if (uri.getPort() > 0) source.setPortNumbers(new int[] {uri.getPort()});
            source.setDatabaseName(uri.getPath().substring(1));
            source.setUser(decode(login[0]));
            source.setPassword(decode(login[1]));
            source.setSslMode("require");
            return source;
        } catch (RuntimeException e) {
            // The cause is left out on purpose, because its message contains the password.
            throw new IllegalArgumentException("DATABASE_URL is not a valid postgresql:// address.");
        }
    }

    private static String decode(String text) {
        return URLDecoder.decode(text.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}
