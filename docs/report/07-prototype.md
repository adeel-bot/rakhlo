# Prototype

## Clickable prototype

Our prototype is the working website of Rakhlo. It can be opened at https://rakhlo-store.vercel.app. All screens are connected, so the way from the home page to an order can be clicked through. The pictures are shown in black and white and were taken with sample products and sample orders.

Table: Screens of the prototype

| No. | Screen | Who uses it | What can be done | Requirement |
|---|---|---|---|---|
| 1 | Home | Everyone | See products and open one | FR-01 |
| 2 | Shelf | Everyone | Filter, sort and search products | FR-01, FR-02 |
| 3 | Product | Everyone | See one product, choose a quantity and keep it | FR-03, FR-04, FR-05 |
| 4 | My counter | Customer | See kept products, change them or put them back | FR-04, FR-05 |
| 5 | Checkout | Customer | Choose address, delivery time and payment | FR-06, FR-07 |
| 6 | Order tracking | Customer | See the state of an order | FR-17 |
| 7 | Open the parcel | Customer and Delivery Agent | Check every item and pay for the kept ones | FR-18 |
| 8 | Sign in | Everyone | Sign in with Google | FR-21 |

![Home screen](screens/1-home.png)

![Shelf screen](screens/2-shelf.png)

![Product screen](screens/3-product.png)

![My counter screen](screens/4-counter.png)

![Checkout screen](screens/5-checkout.png)

![Order tracking screen](screens/6-tracking.png)

![Open the parcel screen](screens/7-open.png)

![Sign in screen](screens/8-signin.png)

## Feedback log

Adeel Ahmad went through the prototype as a customer on 27 December 2026. These are findings of our own group. Each one led to a change.

Table: Findings of the group and what was changed

| No. | Screen | Finding | What we changed |
|---|---|---|---|
| 1 | All screens | The pages open too slowly. | The shelf and product pages are now built ahead of time. Before, the server made them again for every visit. |
| 2 | Shelf | Search and filters should work on the server, not only in the browser. | Search, filters, sorting and paging now run on the server. |
| 3 | Sign in | Signing in needs a page of its own. | We made a separate sign-in page. |
| 4 | Home | The section that compares product sizes does not help a shopper. | We removed the section. |
| 5 | All screens | The footer looks unfinished. | We designed a new footer. |

The test with a classmate from outside our group is still open. The classmate gets these tasks without help: find a vase and keep two of it, change the quantity to one, go to the checkout, and find out where to follow an order.
