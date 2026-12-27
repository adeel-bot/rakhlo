# Implementation

## Two use cases in Java

The use cases Place Order (UC-01) and Request Return (UC-02) are written in Java 21. The code is in the folder order-service of our Git repository, https://github.com/adeel-bot/rakhlo. The website uses this service for every real order and every return request.

Table: Packages of the order service

| Package | Job | Main classes |
|---|---|---|
| api | Receives requests from the website and checks the token | OrderApi, Main |
| application | Runs the two use cases | PlaceOrder, RequestReturn, OrderEvents |
| domain | Keeps the business rules | Basket, Product, Order, PaymentPolicy, OrderState, DeliveredItem |
| infrastructure | Saves and loads data | PostgresStore, MemoryStore, Database |

Table: Requests to the order service

| Request | Use case | Answer when it works | Answer when a rule is broken |
|---|---|---|---|
| POST /orders | UC-01 Place Order | 201 with the order number | 422 with a message for the customer |
| POST /returns | UC-02 Request Return | 201 with the return number | 422 with a message for the customer |

The tests are started with the command "mvn test" in the folder order-service. They need no database and no password.

## Work in Git

Every member works on their own branch and commits in their own name. The work is read by another member in a pull request and is then merged without changing the commits.
