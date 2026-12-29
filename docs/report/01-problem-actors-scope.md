# Rakhlo: E-Commerce Store

## 1. Problem Statement

Many people in Pakistan shop online but have to pay for a parcel before they can see what is inside, either in advance or in cash at the door. If the item is wrong, damaged or different from its picture, the customer has already paid and must return it and wait for the money. This costs customers time and trust. Sellers also suffer, because people who have had a bad experience hesitate to order again.

Rakhlo is an online store where the customer opens the parcel first, checks every item and pays only for the items they keep. Wrong items go back with the Delivery Agent at no charge. Customers can pay by cash on delivery (up to Rs 50,000) or by a test card, which is authorised at checkout and charged only for the items kept. The system also manages the product catalog, orders, packing, delivery, returns and refunds.

## 2. Actors

| Actor | What they need from the system |
|---|---|
| Customer | Browse and search products, keep items on "My counter", place and track orders, check the parcel before paying, and request returns. |
| Seller | Apply to sell, add and edit products once approved, prepare orders and see returns. |
| Warehouse Staff | See orders to pick and pack, manage stock and inspect returned items. |
| Delivery Agent | See the day's stops, record what the customer accepts or refuses, record failed attempts and collect returns. |
| Administrator | Approve sellers, manage users, roles and product groups, watch orders and handle refunds. |

## 3. Scope

### In scope

| Module | What it covers |
|---|---|
| Product catalog | Product listings, groups, search, filters and product details |
| Cart and checkout | "My counter", quantities, delivery address, delivery slot and placing the order |
| Payment | Cash on delivery and a test card |
| Order tracking | Order states, delivery, checking the parcel and accepting or refusing items |
| Returns and refunds | Return requests within 7 days of acceptance, inspection and refunds |

### Out of scope

- Real card payments and real payment providers (only a test card is used)
- A separate mobile app (Rakhlo is a website)
- Integration with outside courier companies
- Live GPS tracking of the Delivery Agent
