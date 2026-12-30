<div align="center">

# Rakhlo

**Open it first. Pay after.**

An online store where the customer opens the box in front of the rider, keeps what is right and hands back the rest.

[**Open the live store**](https://rakhlo-store.vercel.app) · [Read the report](docs/report/Group2_ECommerceStore_Report.pdf) · [See the slides](docs/report/Group2_ECommerceStore_Presentation.pptx)

![Next.js 16](https://img.shields.io/badge/Next.js-16-14181a) ![React 19](https://img.shields.io/badge/React-19-14181a) ![TypeScript 6](https://img.shields.io/badge/TypeScript-6-14181a) ![Java 21](https://img.shields.io/badge/Java-21-14181a) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-14181a)

</div>

![The Rakhlo home page with a blue lamp on a stone counter](docs/readme/home.webp)

| A product on the counter | Signing in |
|---|---|
| ![The product page of a green vase with its price and stock](docs/readme/product.webp) | ![The sign-in page, written on a paper tag](docs/readme/signin.webp) |

Rakhlo means "keep it" in Urdu. It is the semester project of Group 2 for Object Oriented Analysis and Design at Government College University Faisalabad.

## What each person can do

| Role | Work |
|---|---|
| **Customer** | Searches the shelves, places an order, cancels it before it is packed, follows it and asks for a return |
| **Seller** | Opens a shop, edits its products and sees its sales |
| **Warehouse Staff** | Packs orders, counts stock and inspects returned items |
| **Delivery Agent** | Takes parcels, records what was kept at the door and picks up returns |
| **Administrator** | Approves shops, gives roles, decides on returns and refunds and sees sales and stock |

## Rules the store keeps

- An order never takes more than the stock, even when two customers buy the last item at the same time.
- Pressing the order button twice makes one order.
- Cash on delivery stops at Rs 50,000.
- An item can be returned within 7 days of accepting it.
- A second failed delivery cancels the order.

All ten rules are in section 4 of the [report](docs/report/Group2_ECommerceStore_Report.pdf).

## How it is built

```mermaid
flowchart LR
    B[Browser] --> W[Website<br/>Next.js]
    W -->|place an order<br/>request a return| J[Order service<br/>Java 21]
    W -->|everything else| D[(PostgreSQL)]
    J --> D
    W --> G[Google sign-in]
```

The Java service holds the two main use cases, Place Order and Request Return. Its rules do not know about the web or the database, so they can be tested alone. It uses three design patterns:

| Pattern | Where | Why |
|---|---|---|
| Strategy | [`PaymentPolicy`](order-service/src/main/java/rakhlo/orders/domain/PaymentPolicy.java) | Each way to pay has its own rule |
| State | [`OrderState`](order-service/src/main/java/rakhlo/orders/domain/OrderState.java) | Each state decides if an item can be returned |
| Observer | [`OrderEvents`](order-service/src/main/java/rakhlo/orders/application/OrderEvents.java) | The packing list and the log hear about a saved order |

```text
web/             the website, its rules and the database tables
order-service/   the Java service and its tests
docs/report/     the report, the slides and every diagram
docs/team/       who did what
```

## Run it on your computer

You need 64-bit Linux (or WSL on Windows), Node 22.18 or newer, Java 21, Maven and a PostgreSQL database that accepts SSL. A free [Neon](https://neon.com) database works. The Java service alone also runs on Windows and Mac.

**1. Get the project**

```bash
git clone https://github.com/adeel-bot/rakhlo.git
cd rakhlo/web
npm ci
```

**2. Create `web/.env.local`** with your own values. Git ignores this file. Keep the quotes.

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET="A_LONG_RANDOM_TEXT"
GOOGLE_CLIENT_ID="YOUR_CLIENT_ID"
GOOGLE_CLIENT_SECRET="YOUR_CLIENT_SECRET"
ORDER_SERVICE_URL="http://127.0.0.1:7070"
ORDER_SERVICE_TOKEN="ANOTHER_LONG_RANDOM_TEXT"
```

`openssl rand -base64 32` makes a good random text. In the Google Cloud console, add `http://localhost:3000/api/auth/callback/google` to the redirect addresses of your OAuth client.

**3. Create the tables and the 24 products**

> [!WARNING]
> These two commands change the database in `DATABASE_URL`. Use a new, empty one.

```bash
node --env-file=.env.local node_modules/drizzle-kit/bin.cjs migrate
node --env-file=.env.local server/seed.ts
```

**4. Start both parts**, each in its own terminal

```bash
# in web/
npm run dev
```

```bash
# in order-service/
set -a; . ../web/.env.local; set +a
mvn compile exec:java
```

Open [localhost:3000](http://localhost:3000).

**5. Make the first Administrator.** Every new account is a Customer. Sign in once, then run this in your database. After that, roles are given on the Users page.

```sql
UPDATE "user" SET role = 'Administrator' WHERE email = 'YOUR_EMAIL';
```

## Tests

```bash
# in order-service/, 35 tests
mvn test
```

```bash
# in web/, 22 tests
npm test
npm run typecheck
npm run lint
```

The Java tests need no database. Every push to `main` goes online through Vercel, and a failing Java test stops it. See [Putting Rakhlo online](docs/DEPLOY.md).

## Not built yet

- Sellers edit products but cannot add new ones.
- A return has a reason but no photos.
- Card payment is a test only. No real money moves.

## Group 2

| Member | Part |
|---|---|
| Kaynat Tahir | Ordering |
| Ayesha Majeed | Returns |
| Umar Aziz | Delivery |
| Adeel Ahmad | Website and architecture |

Submitted to Rizwana Usman, December 2026.
