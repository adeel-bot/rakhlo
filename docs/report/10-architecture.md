# Architecture and Design

## Architecture decision note

Table: Architecture decision AD-01

| Part | Description |
|---|---|
| Title | AD-01: A website and a separate Java order service with four packages |
| Status | In use |
| Situation | The store needs a website for five actors. The project also asks for two use cases in Java, C++ or C#. The rules for stock, payment and returns must be correct when many people order at the same moment, and they must be easy to test. |
| Decision | The website is built with Next.js and TypeScript. A Java 21 service owns the use cases Place Order (UC-01) and Request Return (UC-02). Both use one PostgreSQL database. The Java service is divided into the packages api, application, domain and infrastructure. |

Table: Options

| Option | Good | Bad | Result |
|---|---|---|---|
| Everything in the website | One program, simple to run | No Java, so section 13 is not fulfilled | Rejected |
| Everything in Java, also the pages | One language | More work for a modern shop with many screens | Rejected |
| Website and Java service with one database | Each part uses the right tool. The rules of the two main use cases can be tested alone. | Two programs must run. Both must agree on the tables. | Chosen |

### Reasons

1. The business rules are in the domain package. It knows nothing about the web or the database, so a rule can be read, changed and tested in one place (NFR-07, NFR-08).
2. The application package uses interfaces for storage. The tests give it a store in memory and the real service gives it PostgreSQL.
3. An order is saved in one transaction. If one item is short, the stock of all other items goes back (BR-01).

### Results of this decision

1. The website asks the service over HTTP and sends a secret token and the number of the signed in person. The browser of the customer never talks to the service directly.
2. Only the website defines the database tables. The Java service uses the same names, so a changed table must be changed in both.
3. The business rules of the other use cases, such as Deliver Order and Approve Seller, are in the file rules.ts on the website and have their own tests.
4. If the Java service does not run, products can still be seen, but nobody can order or ask for a return.

## Package diagram

A dashed arrow means "uses". In the order service the packages api, application and infrastructure use the domain package. The domain package uses no other package.

![Package diagram of Rakhlo](diagrams/package-diagram.png)

Two weak points are visible in the diagram. On the website, the packages components and server use each other. The server package needs the product type and the sample products, which are stored in components. We accept this for now. The clean solution is an own package for these shared types. The packages app and components also use each other, because one screen in components shows the loading page of app. The clean solution is to move the loader into components.

## Design class diagram

The diagram has four parts, so it stays readable. A plus sign means public, a minus sign means private and a tilde means visible inside the package. Underlined members are static. Classes marked as record also have a public read operation for each attribute, which is not repeated here. MemoryStore is shown with its main operations only. PlaceOrder uses DeliverySlot to refuse an unknown delivery time before it touches the stock. Basket, PaymentPolicy, CashOnDelivery, DeliveredItem, OrderState and ReturnReason can also throw a RuleViolation. Only the arrows from Product and DeliverySlot are drawn, to keep the diagram readable.

Table: Where the main decisions can be seen

| Decision | Classes |
|---|---|
| A use case is one class with one public operation | PlaceOrder, RequestReturn |
| Storage can be exchanged | Transactions with PostgresStore and MemoryStore |
| The way to pay can be exchanged | PaymentPolicy with CashOnDelivery and TestCard |
| Others can react to a saved order | OrderEvents and OrderListener with ActivityLog and PackingList |
| An order cannot be changed after it is made | Order and OrderLine are records |

![Design class diagram, part 1: use cases](diagrams/class-diagram-1-use-cases.png "landscape")

![Design class diagram, part 2: storage](diagrams/class-diagram-2-storage.png "landscape")

![Design class diagram, part 3: domain classes of Place Order](diagrams/class-diagram-3-ordering.png)

![Design class diagram, part 4: domain classes of Request Return](diagrams/class-diagram-4-returns.png)
