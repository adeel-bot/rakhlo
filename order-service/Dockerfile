# Builds the Java order service and runs its tests. Vercel uses this file, see vercel.json.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -q -B dependency:copy-dependencies -DincludeScope=runtime
COPY src src
RUN mvn -q -B package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /build/target/dependency lib
COPY --from=build /build/target/order-service-1.0.jar app.jar
# Inside the container it must listen for calls from outside. On our own computers it stays on 127.0.0.1:7070.
ENV HOST=0.0.0.0 PORT=80
CMD ["/opt/java/openjdk/bin/java", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:MaxRAMPercentage=60", "-cp", "app.jar:lib/*", "rakhlo.orders.api.Main"]
