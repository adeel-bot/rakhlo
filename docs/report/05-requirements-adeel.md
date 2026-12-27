# Requirements by Adeel Ahmad

## Functional requirements FR-21 to FR-24

| No. | Requirement | Priority | Rule | How it is tested |
|---|---|---|---|---|
| FR-21 | **Sign in with Google.** The system shall let a person sign in with a Google account. A new account shall get the Customer role, and nobody shall be able to choose their own role while signing in. | Must | None | Sign in with a new account and check that the role is Customer. Open the orders page while signed out and check that the sign in page appears. |
| FR-22 | **Apply to sell and be approved.** The system shall let a Customer apply once with a shop name and what the shop sells. It shall let an Administrator approve or reject each waiting application. An approved Customer shall become a Seller. | Must | BR-10 | Apply, approve as an Administrator and check that the applicant is a Seller. Decide the same application a second time and check that it is refused. |
| FR-23 | **Edit products and count stock.** The system shall let an approved Seller change the name, group, price and stock of the products of their own shop. It shall let Warehouse Staff record a new stock count. If the stock changed in the meantime, the change shall be refused. | Should | BR-10 | Edit a product of another shop and check that it is refused. Change the stock from two windows and check that the second change is refused. |
| FR-24 | **Change roles, see sales and stock.** The system shall let an Administrator change the role of another person, but not their own. It shall show an Administrator the sales of the last 7 days, the last 30 days or all time, and the stock of every product. | Should | None | Try to change your own role and check that it is refused. Compare the sales page with orders whose result is known. |

## Non-functional requirements NFR-07 and NFR-08

| No. | Requirement | Priority | How it is tested |
|---|---|---|---|
| NFR-07 | **Changeability.** A change of a business rule in the order service shall need changes only in the domain package. The domain package shall import nothing from the other three packages of the service. A new way to pay shall need one new class and one new line in PaymentPolicy on the side of the service. | Should | Search the imports of the domain package. The number of imports from the packages api, application and infrastructure must be 0. |
| NFR-08 | **Testability.** All tests of the order service shall run without a real database, a password or an internet connection, and shall finish within 60 seconds on a student laptop. | Must | Run "mvn test" in the folder order-service with no settings and measure the time. |
