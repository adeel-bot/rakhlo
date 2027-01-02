# Testing Requirements

## Unit tests and integration tests

The order service has 29 unit tests and 6 integration tests. The website has 22 more unit tests. All 57 tests passed on 30 December 2026, after the work of all members was joined.

Table: Unit tests in Java

| No. | Test | Kind | Rule |
|---|---|---|---|
| 1 | placesOrderAndReservesStock | Normal | BR-01 |
| 2 | rule1OneShortItemStopsTheWholeOrder | Invalid | BR-01 |
| 3 | rule1TheLastItemsCanBeBought | Boundary | BR-01 |
| 4 | soldOutUnlistedAndUnknownItemsAreRefused | Invalid | BR-01 |
| 5 | rule2FiveAreAllowed | Boundary | BR-02 |
| 6 | rule2SixAreNotEvenOnTwoLines | Boundary | BR-02 |
| 7 | zeroNegativeAndEmptyAreRefused | Invalid | BR-02 |
| 8 | rule3CashWorksAtExactlyFiftyThousand | Boundary | BR-03 |
| 9 | rule3CashStopsOneRupeeLaterButCardWorks | Boundary | BR-03 |
| 10 | someoneElsesAddressIsRefused | Invalid | None |
| 11 | sameRequestTwiceMakesOneOrder | Normal | None |
| 12 | twentyPressesAtOnceMakeOneOrder | Normal | None |
| 13 | listenersHearOnlyAboutSavedOrdersAndCannotBreakThem | Normal | None |
| 14 | rule7TheWholeSeventhDayCounts | Boundary | BR-07 |
| 15 | rule7TheEighthDayIsTooLate | Boundary | BR-07 |
| 16 | onlyKeptItemsOfAPartlyAcceptedOrderCanComeBack | Normal | BR-05 |
| 17 | nothingCanBeReturnedBeforeItIsAccepted | Invalid | BR-07 |
| 18 | anItemIsReturnedOnlyOnce | Invalid | None |
| 19 | anotherCustomerCannotReturnItAndTheReasonMustBeKnown | Invalid | None |
| 20 | readsAPostgresAddress | Normal | None |
| 21 | aBadAddressIsRefusedWithoutRepeatingIt | Invalid | None |
| 22 | bothRealDeliverySlotsWork | Normal | None |
| 23 | unknownOrMissingDeliverySlotIsRefusedAndStockStays | Invalid | BR-01 |
| 24 | theLateMessageNamesTheLastDay | Invalid | BR-07 |
| 25 | theSevenDaysCanRunIntoTheNextYear | Boundary | BR-07 |
| 26 | acceptedLateAtNightCountsFromThatDayInPakistan | Boundary | BR-07 |
| 27 | acceptedJustAfterMidnightUsesThePakistanDateNotTheLondonDate | Boundary | BR-07 |
| 28 | listsEveryProductWithItsQuantity | Normal | None |
| 29 | makesNoLineForARefusedOrder | Invalid | BR-02 |

Table: Integration tests in Java

| No. | Test | What works together |
|---|---|---|
| 1 | placesAnOrderOverHttp | A real HTTP request, OrderApi, PlaceOrder, the domain classes and the store in memory |
| 2 | explainsABrokenRule | The same path with a broken rule. The answer is 422 with a message. |
| 3 | refusesAWrongTokenAndABrokenBody | OrderApi refuses a wrong token and a request that is not complete |
| 4 | acceptsAReturnOverHttp | A real HTTP request, OrderApi, RequestReturn, the domain classes and the store in memory |
| 5 | refusesASecondReturnOfTheSameItem | The same path, asked twice. The second answer is 422 with a message. |
| 6 | refusesAWrongToken | OrderApi refuses a return with a wrong token |

## Traceability matrix

The matrix connects each requirement with its use case, class, code and test. The Java code is in order-service/src/main/java/rakhlo/orders and the website code is in web. On the website some parts are functions in a file and not classes. "By hand" means that no automatic test exists and the check described in section 5 is done by a person.

<!-- landscape -->

Table: Traceability matrix of the functional requirements

| Requirement | Use case | Class or function | Code | Test |
|---|---|---|---|---|
| FR-01 Browse products by group | UC-05 | listProducts | server/list-products.ts | "all words may match different fields, with an independent group filter" |
| FR-02 Search products | UC-05 | Product query | server/product-query.ts | "filtered count and stable price order survive pagination" and 3 more in product-query.test.ts |
| FR-03 See a product and its real size | UC-05 | Product page | app/product/[id]/page.tsx | By hand |
| FR-04 Keep an item or put it back | UC-01 | addUnkept, Basket | components/bag.ts, domain/Basket.java | "adds unkept items once, preserving quantities and skipping items with no stock", zeroNegativeAndEmptyAreRefused |
| FR-05 Choose a quantity up to 5 | UC-01 | Basket | domain/Basket.java | rule2FiveAreAllowed, rule2SixAreNotEvenOnTwoLines |
| FR-06 Place an order and reserve its stock | UC-01 | PlaceOrder, DeliverySlot, Product, Order | application/PlaceOrder.java, domain/DeliverySlot.java, domain/Product.java, domain/Order.java | placesOrderAndReservesStock, rule1OneShortItemStopsTheWholeOrder, rule1TheLastItemsCanBeBought, bothRealDeliverySlotsWork, unknownOrMissingDeliverySlotIsRefusedAndStockStays, placesAnOrderOverHttp |
| FR-07 Pay by cash or test card | UC-01, UC-06 | PaymentPolicy, CashOnDelivery, TestCard | domain/PaymentPolicy.java and its two classes | rule3CashWorksAtExactlyFiftyThousand, rule3CashStopsOneRupeeLaterButCardWorks |
| FR-08 Get an order number, once per order | UC-01 | PlaceOrder, Receipt | application/PlaceOrder.java, application/Receipt.java | sameRequestTwiceMakesOneOrder, twentyPressesAtOnceMakeOneOrder |
| FR-09 Request a return | UC-02 | RequestReturn, DeliveredItem, ReturnReason | application/RequestReturn.java, domain/DeliveredItem.java | rule7TheWholeSeventhDayCounts, rule7TheEighthDayIsTooLate, theLateMessageNamesTheLastDay, anItemIsReturnedOnlyOnce, acceptsAReturnOverHttp |
| FR-10 Approve or reject a return | UC-12 | decideReturn, moveReturn | server/return-actions.ts, server/rules.ts | By hand |
| FR-11 Pick up a returned item | UC-13 | pickUpReturn, moveReturn | server/return-actions.ts, server/rules.ts | By hand |
| FR-12 Inspect a returned item | UC-14 | inspectReturn, moveReturn | server/return-actions.ts, server/rules.ts | By hand |
| FR-13 Refund or reject after inspection | UC-15 | settleReturn, moveReturn | server/return-actions.ts, server/rules.ts | "rule 8: only an Inspected return is refunded" |
| FR-14 See the state of a return | UC-02 | Customer orders | server/my-orders.ts | By hand |
| FR-15 Pack an order | UC-09 | packOrder, moveOrder, PackingList | server/order-actions.ts, server/rules.ts, infrastructure/PackingList.java | "an order cannot skip packing or leave a final state", listsEveryProductWithItsQuantity |
| FR-16 Take a packed order | UC-03 | takeOrder, moveOrder | server/order-actions.ts, server/rules.ts | "an order cannot skip packing or leave a final state" |
| FR-17 See an order's state and history | UC-07 | Customer orders | server/my-orders.ts | By hand |
| FR-18 Open the parcel and pay for kept items | UC-03, UC-10 | finishDelivery, settleDelivery | server/order-actions.ts, server/rules.ts | 4 tests for rule 5 and 1 test for rule 6 in rules.test.ts |
| FR-19 Record a failed attempt | UC-11 | recordFailedAttempt, failDelivery | server/order-actions.ts, server/rules.ts | "rule 9: first failure keeps the order, second cancels it" |
| FR-20 Cancel before packing | UC-08 | cancelOrder, cancelByCustomer | server/order-actions.ts, server/rules.ts | "rule 4: cancelling works only while Placed" |
| FR-21 Sign in with Google | UC-21 | getAuth, getMe, requireRole | server/auth.ts, server/access.ts | By hand |
| FR-22 Apply to sell and be approved | UC-04, UC-16 | applyToSell, decideShop, assertCanList | server/shop-actions.ts, server/rules.ts | "rule 10: only approved shops can list". The decision itself by hand. |
| FR-23 Edit products and count stock | UC-17, UC-18 | updateListing, recordCount, assertCanList | server/shop-actions.ts, server/rules.ts | "rule 10: only approved shops can list". The stock count by hand. |
| FR-24 Change roles, see sales and stock | UC-19, UC-20 | changeRole, salesFor, inventory, tally | server/shop-actions.ts, server/sales.ts, server/tally.ts | "only kept items are sales, and the parts add up to everything ordered" and 3 more in tally.test.ts. The role change by hand. |

Table: Traceability matrix of the non-functional requirements

| Requirement | Use case | Class or function | Code | Test |
|---|---|---|---|---|
| NFR-01 Speed | All | Whole system | web, order-service | By hand |
| NFR-02 Ease of use | All | All screens | web/app, web/components | Group findings in section 7.2, timed test with classmates still open |
| NFR-03 Security | All | requireRole, OrderApi | server/access.ts, api/OrderApi.java | refusesAWrongTokenAndABrokenBody, refusesAWrongToken |
| NFR-04 Privacy | UC-01, UC-02 | OrderRepository, Database | application/OrderRepository.java, infrastructure/Database.java | someoneElsesAddressIsRefused, anotherCustomerCannotReturnItAndTheReasonMustBeKnown, aBadAddressIsRefusedWithoutRepeatingIt |
| NFR-05 Reliability | UC-01 | PlaceOrder, Transactions, OrderEvents | application/PlaceOrder.java, infrastructure/PostgresStore.java | twentyPressesAtOnceMakeOneOrder, listenersHearOnlyAboutSavedOrdersAndCannotBreakThem |
| NFR-06 Use on a phone | All | All screens | web/app, web/components | By hand |
| NFR-07 Changeability | UC-01, UC-02 | Domain package | domain/ | Search of the imports, see section 5 |
| NFR-08 Testability | UC-01, UC-02 | MemoryStore | infrastructure/MemoryStore.java | All 35 Java tests run without a database |

<!-- portrait -->
