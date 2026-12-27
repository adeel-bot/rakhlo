# Build brief: The Counter (e-commerce store)

You build it. Claude reviews it. Adeel decides. Read `docs/DESIGN.md` fully before starting, it is the design law. `docs/ideas/three-ideas.html` shows the idea only (first scene). Do not copy its fonts, drawings or layout.

The work has **3 large chunks**. Finish a whole chunk without stopping for small approvals. Stop only at the end of a chunk, or if something here is impossible.

1. **Whole UI:** every screen, every state, real images, sample data.
2. **All interactions:** the counter comes alive and every flow works in the browser.
3. **Backend:** database, OAuth, roles and the Java order service.

## Standing rules
- Work in `web/` (Next.js App Router, TypeScript, Tailwind, npm) and `order-service/` (Java, chunk 3). Use current stable versions and note them in `docs/BUILD-LOG.md`.
- shadcn/ui is for behaviour only (dialog, select, menu). Its default look must not be visible anywhere.
- Forms: React Hook Form with Zod and `zodResolver`. Errors sit beside the field. Input stays after a failed submit.
- Every delete or destructive action opens an AlertDialog that names the item and says if it cannot be undone.
- Notifications: Sonner, one toaster, real outcomes only.
- Buttons: pointer cursor, clear disabled state. While working: disabled, `Loader2` with `animate-spin`, stable width and a label such as "Saving...".
- Never open `.env` files or print environment values. Use variable names only.
- Never run migrations, seeds, pushes or SQL without Adeel approving the exact command.
- Do not commit, push or deploy.
- No text with long dashes. Label sample data as sample data where a visitor could mistake it for real.
- Write decisions and progress to `docs/BUILD-LOG.md`.

## Shared names
Use these exact names in code, UI and later in the SRS and diagrams.

**Actors:** Customer, Seller, Warehouse Staff, Delivery Agent, Administrator.

**Order states:** Placed, Packed, With Rider, At Door, Accepted, Partly Accepted, Refused, Cancelled.
**Return states:** Requested, Approved, Picked Up, Inspected, Refunded, Rejected.

**Business rules (all ten confirmed by Adeel, 27 December 2026):**
1. Stock is reserved when an order is placed. If one item is short, the order is not placed.
2. At most 5 of the same product in one order.
3. Cash on delivery is allowed up to Rs 50,000. Above that, card only.
4. A customer can cancel only before the order is Packed.
5. The customer opens the parcel and checks every item before paying. They pay only for the items they keep, and wrong items go back with the rider for free. All kept is Accepted, some kept is Partly Accepted, none kept is Refused and costs nothing. (Confirmed by Adeel, 27 December 2026)
6. A card is authorised at checkout and charged only for the items the customer keeps.
7. A return must be requested within 7 days of acceptance.
8. A refund is made only after Warehouse Staff inspect the item.
9. After 2 failed delivery attempts the parcel goes back to the warehouse and the order is Cancelled.
10. A seller can list products only after an Administrator approves them.

---

## Chunk 1: the whole UI

### 1A. Images first
Generated images decide if this looks premium or fake. Make the counter plate and 3 products first, place them together on the real first screen and look at them. If they do not look like one photograph, fix the prompt before making the rest. No stop is needed, but save that test screenshot.

**Base prompt, used word for word for every product:**
> Studio product photograph of a single [PRODUCT], standing upright and resting naturally on a flat surface. Straight-on view, camera about 8 degrees above the surface, 100mm lens, very little perspective. One large soft window light from the upper left, gentle falloff to the right side, no second light, no rim light. True material texture with tiny natural imperfections. Neutral white balance. The whole object is visible with space around it. Transparent background, no surface, no shadow, no props, no text, no logo, no brand marks. Realistic catalogue photography, not a 3D render.

If transparent output is not available, use a flat `#D3D9DB` background and cut it out cleanly. Check edges at 200% on light and dark.

**Counter plate (desktop 2880x1620, phone 1170x2100):**
> Empty shop counter seen straight on, camera about 8 degrees above the surface. Honed cool grey limestone top with very fine natural grain and a slightly worn front edge. Plain matte plaster wall behind it in a paler cool grey. One large soft window light from the upper left, light fading gently to the right. The counter top fills the lower third. Completely empty. No objects, no text, no plants, no people. Quiet, realistic interior photograph.

**Parcel set, same base light and camera:** plain brown cardboard box 34 cm wide in four states: closed and tied with red cotton string, closed with loose string, open and empty, open seen with the front panel as its own layer so products can sit inside. Also one small loop of red cotton string with a blank paper tag.

**Products (24, height in cm):**

| Group | Products |
|---|---|
| Home | Cobalt blue enamel dome lamp, lit (46). Oak dining chair (82). Pale celadon ceramic vase (31). Round aluminium wall clock on a stand (24) |
| Kitchen | Brushed steel stovetop kettle (23). Speckled off-white stoneware mug (9.5). Olive wood chopping board, standing (40). Dark green cast iron pot with lid (18) |
| Carry | Navy canvas backpack (43). Black leather wallet, standing slightly open (10). Undyed cotton tote bag, full shape (38). Slate grey cabin suitcase (55) |
| Wear | White leather trainers, one pair (12). Steel wristwatch with a dark dial on a small stand (9). Folded charcoal wool shawl (10). Round tortoiseshell glasses (5) |
| Listen | Black over-ear headphones, standing (19). Small cream table radio (16). Silver portable speaker (12). Matte black turntable, lid open (38) |
| Work | Black anglepoise desk lamp (48). Hardback notebook in dark blue cloth, standing (21). Brass and steel pen in a simple stand (15). Pale green mechanical keyboard, slightly raised at the back (4) |

Rules: one master per product, reused everywhere. Bodies, hands or faces are not needed. Reject any image with melted details, unreadable fake text, wrong part counts, plastic shine or different light. For the product page, crop into the same master for detail views instead of generating new versions. Save masters as WebP with width, height and height in cm in one typed catalogue file. Prices are sample prices in Pakistani rupees.

### 1B. First screen
Get this right first, because everything else follows it.
- The counter plate fills the viewport. The wall is quiet and mostly empty.
- One product, the cobalt lamp, stands right of centre. Its base touches the counter correctly.
- Left, on the wall: **"Open it first. Pay after."** in Statement type on two lines. Under it one sentence: "Your order arrives in a box you open in front of the rider. If something is wrong, hand it back."
- On the front edge of the counter, below the lamp: a shelf label with name, price and the **Keep it** button.
- At the right edge, part of the next product is visible, so visitors know there is more.
- Top bar: name, search, six group names, account and "On your counter (0)". One line, no box, no blur.
- Phone: product first, statement above it in smaller type, shelf label within thumb reach. Everything important fits in 375x812.

### 1C. All screens
| Actor | Screens |
|---|---|
| Customer | Home story, shelf (browse, filter, search), product, my counter (cart), checkout, order placed, my orders, order tracking, open and accept, return request, return status, account and addresses |
| Everyone | Sign in, 404, error, no access |
| Seller | Today (what needs doing), products list, add and edit product, orders to prepare, returns, apply to sell |
| Warehouse Staff | Pick and pack queue, one order packing screen, stock, returned items to inspect |
| Delivery Agent (phone first) | Today's stops, one delivery with accept or refuse, failed attempt, pickups for returns |
| Administrator | Today (problems first), users and roles, seller approvals, orders, refunds, groups |

**How the idea shows on key screens**
- **Home story, in order:** the counter with a few products one at a time, then the long shelves, then a parcel opening to explain "open first, pay after", then one quiet invitation for sellers, then the empty counter with footer links on its front edge.
- **Shelf:** products stand on long horizontal shelves at true relative size, not in equal cards. Each has a shelf label. Filters are plain words above the shelves. It must still be fast to scan and compare. On phones the shelf keeps true size with 2 or 3 items in a row.
- **Product:** the object is large on the counter. A switch, "See its size", stands it next to the mug. Shelf label holds price, options, stock and Keep it. Facts below as a simple list.
- **My counter:** kept things stand together with string loops. Beside them a normal readable list with quantity, price and "Put it back", so nobody has to guess.
- **Checkout:** one page: address, delivery, payment, total. The parcel beside it holds the items.
- **Tracking:** the tied parcel stands at its current place, with a plain sentence such as "Bilal has your parcel. It should reach you today by 6 pm." and a written history with times under it. No row of dots.
- **Open and accept:** the open box with the items, each can be ticked as right or marked wrong. Buttons: "Everything is right, pay Rs 24,500" and "Hand it back".
- **Return:** pick the item, reason, optional photo. Show the last day for a return as a real date.
- **404:** an empty counter with "Nothing here. The shelves are this way."

### 1D. States
Build loading, empty, error, success, disabled and no-access states for every screen that needs them. Test a 60 letter product name, a Rs 1,250,000 price, 1 item, 40 items and zero results. Loading shows the empty counter or plain table rows, not shimmering boxes.

### 1E. Finish line for chunk 1
- Every screen above can be opened by a link or a role switcher that exists only in development.
- Screenshots at 1440, 1024, 768 and 375 wide for every screen in `docs/screens/chunk-1/`.
- Look at your own screenshots. For each screen write its weakest point in the build log, fix it and take it again. Do at least two rounds on home, shelf, product, my counter and tracking.
- No sideways scrolling, cut text, console errors or layout jumps. Text contrast at least 4.5 to 1.
- Lint and typecheck pass.
- Self-test: hide the name and logo. If a screen could belong to any other shop, redesign it.

---

## Chunk 2: all interactions
- **Counter stage:** pinned section with native scroll, no scroll hijacking. Scroll, arrow keys, swipe and visible previous and next buttons all lay out the next product. Use GSAP ScrollTrigger. Provide a link that skips to the shelf.
- **Keep it:** the actual product moves to the kept area, the string loop appears, the count changes. "Put it back" reverses it. The same object continues from home to shelf to product to my counter.
- **Order placed:** items go into the box, it closes and the string is tied. At most 1.8 seconds, can be skipped, and it starts only after the order really succeeded.
- **Opening:** the string comes loose and the box opens when the customer presses "Open the parcel".
- **Shelf:** filters, sorting and search live in the URL. Items slide to their new place.
- **Role flows** work from start to finish on local sample data: seller lists, customer orders, warehouse packs, rider delivers, customer accepts or refuses, customer returns, warehouse inspects, admin refunds.
- Put data access behind typed functions, so chunk 3 replaces only their inside.
- Keyboard, visible focus, screen reader announcements for keep and put back, touch targets of at least 44px and full reduced motion support.
- Smooth on a mid-range phone: animate only transform and opacity, and load GSAP only where it is used.

**Finish line:** one browser test for the main path (keep, checkout, pack, deliver, accept) and one for a return. Short screen recordings of keep, order placed and opening in `docs/screens/chunk-2/`. Watch them frame by frame before calling it done.

---

## Chunk 3: backend
- **Database:** Neon Postgres. Drizzle owns the schema. Write the schema source, then stop and give Adeel the exact migration command.
- **Sign in:** Better Auth with Google OAuth. New users are Customers. Only an Administrator changes roles. Check role and ownership on the server for every read and write.
- **Java `order-service/`:** the course needs 2 use cases in Java. This service owns **Place Order** and **Request Return**, including the writes for them in one transaction. Everything else stays in Next.js.
  - Plain Java 21, Javalin, JDBC, Maven, JUnit 5. No Spring.
  - Packages: `domain`, `application`, `infrastructure`, `api`. Domain code knows nothing about HTTP or SQL.
  - Patterns only where they are useful: **State** for order and return states, **Strategy** for cash and card payment, **Observer** for order events.
  - Repositories are interfaces with a Postgres version and an in-memory version for tests.
  - Next.js calls it from the server only, with a shared service token and the signed-in user ID. It is never public to the browser.
  - Placing the same order twice with the same request key creates one order.
- **Payment:** cash on delivery and a clearly labelled test card. No real card details and no real payment provider.
- **Tests:** at least 10 JUnit tests covering normal, boundary and invalid cases for the business rules (for example quantity 5 and 6, day 7 and day 8, Rs 50,000 and Rs 50,001) and 1 integration test for Place Order.
- Never show raw database or Java errors to a visitor.

**Finish line:** the full path works with real sign in and the database, all tests pass, and `docs/BUILD-LOG.md` lists every class with the requirement it serves, ready for the traceability matrix.
