# Design system: The Counter

Working store name: **Rakhlo** ("keep it", what a shopkeeper says). Not confirmed by Adeel yet, so keep the name in one constant.

## The idea
The store is one real counter. A shopkeeper lays things on it one at a time. What you keep stays there, gets tied into a parcel and is opened in front of the rider before you pay.

**Visual thesis:** a cool stone counter in soft window light, solid plain lettering, real objects with real weight and one red string that marks what is yours.

**Test for every screen:** what is on the counter now, and what happened to it because of the last action?

## The red string (the only signature detail)
Red string means "this is yours". It is never decoration.

| Moment | String |
|---|---|
| Browsing | None |
| Kept | A short loop of string with a small tag sits on the item |
| Checkout | The string runs round the parcel and is tied when the order is placed |
| Tracking | The tied parcel stands at a real place: seller, warehouse, rider or your door |
| Delivery | The string is untied and the box opens |
| Return | The item goes back on the counter with a loose string |

Do not draw the string as a progress bar, divider, underline or background line.

## Colour
| Token | Value | Use |
|---|---|---|
| `--wall` | `#D3D9DB` | Wall and page background |
| `--counter` | `#B7C0C3` | Counter top and grouped areas |
| `--counter-edge` | `#8E9A9F` | Front edge and strong lines |
| `--label` | `#EEF1F1` | Shelf labels, fields, dialogs, tables |
| `--ink` | `#14191C` | Text and main buttons |
| `--ink-soft` | `#3F4A4F` | Secondary text |
| `--string` | `#C93A22` | String and "yours" state only |
| `--danger` | `#8E1F14` | Destructive actions, always with words |

- Products bring the colour. The interface stays quiet.
- Main buttons are ink, not red. Red stays rare so it means something.
- No red or orange products in the first catalogue.
- Check contrast on the real rendered image, not only on the flat token.

## Type
**Familjen Grotesk** for everything, self-hosted through `next/font`. The **Rakhlo logo** keeps wide Anek Latin exactly as it looks now and is the only place that font is used.

| Role | Weight | Size |
|---|---|---|
| Statement | 500 | `clamp(2.9rem, 7.2vw, 7.5rem)`, line height .96, tracking -.045em |
| Product name and price | 500 | `clamp(1.6rem, 2.2vw, 2.4rem)`, tabular numbers |
| Reading text | 400 | `clamp(1.125rem, 1.4vw, 1.35rem)`, line height 1.45, at most 60 characters |
| Menu, labels and buttons | 500 | `clamp(1.0625rem, 1.25vw, 1.2rem)`, normal case |

Nothing is smaller than 1rem (16px). No serif, no monospace, no italic, no all-caps labels, no small text above headings.

**Hover:** no underlines on hover anywhere. Links and names change to `--ink-soft` or the object itself moves 2px. Keyboard focus keeps a clear outline. Links inside running text are underlined at rest, so they can be recognised.

## Shape and depth
- Radius is 2px on labels, fields and buttons. Nothing is a pill.
- Depth comes only from real objects. Interface parts have no shadow, glow, blur or glass.
- The shelf label is the only box: a small `--label` plate on the front edge of the counter, like a real price label.
- Icons: lucide-react, 1.75 stroke, only where a word does not fit.

## Product images
One light, one camera, one scale. This matters more than any other rule here.
- Camera: straight on, about 8 degrees above the counter, long lens.
- Light: one large soft window from the upper left. Shadows fall right.
- Each product has one approved master cut-out, reused on every screen. Never generate a second version of a product.
- Every product stores its real height in cm. Items standing together keep their true relative size, with a minimum drawn height of 56px.
- Shadows have two layers built from the product's own outline: a tight dark contact line and a soft cast shadow to the right. Never an ellipse, never a CSS `box-shadow`.

## Motion
Objects have weight. They slide, settle and stop. They never bounce, float, spin or fade up.

| Action | Motion | Time |
|---|---|---|
| Next product | Current slides off left, next slides in from the right | 700ms |
| Keep | Item moves to the kept area at true size, then the string appears | 600ms, then 200ms |
| Put back | The same path in reverse | 450ms |
| Button press | Moves 1px down | 100ms |

- Easing: `cubic-bezier(.2,.75,.2,1)`.
- One thing moves for one action. Nothing loops or plays by itself.
- Reduced motion: positions change at once with a 120ms fade. All information stays.

## Words
Short and plain, like a good shopkeeper: "Keep it", "Put it back", "Open it first. Pay after."
Never use: elevate, curated, seamless, discover, timeless, unleash, crafted with care.
No fake reviews, countdowns, discounts or customer numbers.

## Never
Card grids as the main layout, bento boxes, carousels with dots, pills, decorative gradients, giant words behind a product, marquee text, floating objects, custom cursors, tiny labels above headings, numbered sections, three icon columns, testimonials, newsletter popups, auto-playing anything.

## Work screens
Seller, warehouse, rider and admin use the same type and colours. They start from the job to do now, not a row of number boxes. Tables stay tables. Motion is almost none. The rider screens are designed for a phone first, with big buttons for one hand and sunlight.
