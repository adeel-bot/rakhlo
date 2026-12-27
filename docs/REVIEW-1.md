# Review notes for chunk 1

Collected by Claude while Codex builds. Adeel's feedback is added here too, then everything goes to Codex in one round.

## Home, first screen
Seen live in Adeel's Chrome at 1568x721.
1. **Must fix:** on a wide, short window the lamp is scaled by width, so its top is cut off by the screen edge. Size products by the available height as well. The whole product must always be visible at 1366x650, 1568x721, 1440x900 and 1920x1080.
2. **Must fix:** the top bar runs over the lamp. "Listen", "Work" and the account icon cannot be read on cobalt blue. No product may enter the top bar area.
3. The vase is as dominant as the lamp and looks cropped by accident. Show only a calm slice of it, so the lamp is clearly first.
4. The statement starts further right than the logo. Put both on the same left line.
5. Keep: the stone, the window light, the lettering, the shelf label and the phone version.

## Adeel's feedback
- The overall feel is good. Keep the stone, light and layout.
- **Must fix:** the headline font (wide Anek Latin) does not feel good. Replace it. Use Familjen Grotesk as set in the updated `docs/DESIGN.md`.
- Keep the Rakhlo logo exactly as it looks now.
- **Must fix:** no underline on hover anywhere: logo, product name, menu and links. Use a quiet colour change instead. Keep a clear keyboard focus outline.
- **Must fix:** all the other text is too small. Menu, labels, prices, buttons and reading text all go up.


## New home page: "surprise me"
Adeel asked for surprising sections. This replaces the "Home story, in order" part of the brief. Seven scenes, one idea each. All happen on or around the same counter, but each is a different kind of scene. In chunk 1 build each one finished and good while standing still, with simple working controls. The large scroll motion comes in chunk 2.

### 1. The counter (exists)
Fix the points above. One product, one promise.

### 2. "What do you need?" (the shopkeeper asks)
A shopkeeper asks before showing anything. One very large sentence with two choices inside it:
**"Something for [my kitchen] under [Rs 5,000]."**
The two choices are real select controls styled as part of the sentence. Below it, up to 3 matching products stand on the counter, from real catalogue filters. If nothing matches, say so and offer the closest one. It is a filter, so never call it smart or AI.

### 3. A day on the counter
The same counter at four hours. Only the light and the things on it change.
- **7 am**, pale low sun: kettle and mug
- **1 pm**, bright and flat: backpack and trainers
- **6 pm**, long gold light: turntable and headphones
- **11 pm**, dark: only the cobalt lamp gives light

Words: the hour, very large, and one short line. The visitor changes the hour with a labelled slider or by pressing an hour. Make the scenes by editing a composite of the real masters and the counter plate: "change only the light, keep every object, position and camera identical". Compare each with the master and reject it if a product changed shape, colour or detail. This is the only allowed exception to the one-image rule. The 11 pm scene is the most beautiful moment of the page, so give it the most care.

### 4. Smallest to tallest
All 24 products in one long line, sorted by real height, so they form a rising skyline from the 4 cm keyboard to the 82 cm chair.
Statement: **"From 4 cm to 82 cm."** taken from the catalogue data, never typed by hand. Real sizes, one shared floor line, name and height in cm under each. It scrolls sideways with drag, wheel, touch and keyboard. Each item links to its product. On the phone the line keeps true scale.

### 5. Open the box
The rule explained by doing it. An open parcel with three items and a bill beside it. The visitor marks each item "It's right" or "Something's wrong". An item marked wrong leaves the box, and the bill recalculates: **"You pay Rs 24,300 for what you keep."** With everything wrong it says **"You pay nothing."** Show clearly that this is an example. The amounts use the real cart calculation.

### 6. The other side of the counter
For sellers. The view turns round: we now stand behind the counter and look out into the shop. Generate a new plate with the same stone and light direction, seen from the shopkeeper's side with simple shelves under the top. Statement: **"Now stand on this side."** One line about selling here and the button "Apply to sell". No promises about income and no invented seller numbers.

### 7. Closing time
The empty counter at night, using the same dark light as 11 pm, with the lamp still on. Statement: **"Take your time. The light stays on."** Footer links sit on the front edge of the stone.

### Rules for these scenes
- Change the kind of scene each time: object, sentence, light, long line, box, reversed view, quiet end. No two neighbours may share a layout.
- Keep the wall mostly empty. One statement and one action for each scene.
- Every scene must work with keyboard, touch and reduced motion, and make sense with images still loading.
- Check on short windows too: 1366x650 and 1568x721.
- Load images below the first screen lazily, in the right size for each device.

## Round 2 direction (this wins over anything above that disagrees)
Seen by Adeel in his own browser: "these are different shades of shelves", "the page feels empty", "the footer has to be really good", "the whole website has to be really, really good".

### A. One real shelf, never tiles
Cause: `.rails article:before` paints the same counter picture behind each product, so every product brings its own seam and shade. Remove that approach everywhere.
- Generate one new wide master, **the long ledge**: "Straight-on photograph of one single continuous honed grey stone wall shelf running past both edges of the frame, pale cool plaster wall above and below, soft window light from the upper left, thin visible top surface, crisp front edge, natural soft shadow under the shelf on the wall, empty, no objects, no brackets, no joints, no text". Same stone, light and colour as the counter plate. Edit from the counter plate if that matches better.
- One row = one image spanning the **full screen width**, wall included. The wall behind the products is the photographed plaster, never flat grey. Rows stacked on each other must read as one wall with several shelves: same wall tone where two rows meet, no visible join.
- Never repeat, tile, mirror or stretch the stone. On phone use a crop of the same master.
- Products stand on the top surface with contact shadows, share one light direction and have cast shadows that end inside the scene. The chair's cast shadow runs off the shelf now.
- Remove the big white card under each product. Use a small **shelf-edge label** fixed on the front edge of the stone, as in a real shop: name, price and one compact Keep it control. One black block for every product is too heavy, so Keep it is quiet here and turns solid on hover, focus and when kept. It must stay visible and at least 44px on touch.
- Fill a shelf like a shopkeeper: group things that belong together, vary height, let some stand close, leave one deliberate gap. No even grid of lonely objects. The last shelf is never half cut: the stone always runs the full width.
- Scale is true within a row. Rows of small things (watch, wallet, glasses, pen) may be a closer view, so they are not specks.
- Image fixes: the silver speaker reads as a flask and the brass pen stands on a cone. Regenerate the speaker as a clearly recognisable speaker and the pen as a pen lying down.

### B. Why it feels empty, and the fix
Quiet is good, unfinished is not. Every scene must be a photographed place filled edge to edge, not text on flat `--wall`. Flat colour is for work screens and forms only.
- Build all seven home scenes above. "On the shelves", "Look inside" and "Have something to sell?" as they stand now are replaced by them.
- Scene 4 (smallest to tallest) is the home shelf: **one unbroken ledge** with all 24 products. The huge statement stands in the open wall above the small end, so that space has a job.
- Scenes should run into each other through stone, wall and light. No band of empty grey between them. Never more than about 12vh with nothing in it.
- Remove "Sample price", "Sample data" and "Sample prices" from the shop scenes. Say it once, quietly, in the footer: "Student project. Products and prices are examples."
- Move the "Sample screens" switcher off the page ends to its own development-only route `/screens`.

### C. The footer: closing time
It is the last thing people see, so treat it as a second hero, not a link strip.
- Full screen, continuous with scene 7: the counter at 11 pm, dark, one pool of warm light from the cobalt lamp falling across the stone. Same camera and stone as the first screen, so the page ends where it began, but at night.
- Statement on the dark wall: "Take your time. The light stays on."
- The Rakhlo logo runs very large across the front face of the stone, nearly edge to edge, as if cut into it: real text in the logo font, tone on tone, readable, caught by the lamp light at one side.
- Links sit in clear groups in the lit area, large enough to read (18px or more): Shop (the six categories), Your orders, Sell on Rakhlo, Account. Link only to routes that exist. No social icons, newsletter, invented address or phone number.
- The lamp has a real switch: a labelled button turns it off and on. Off, the scene dims but every link stays readable (AA contrast). It is the last small surprise.
- The same footer, in a shorter version, closes the shop pages. Work screens have none.
- On phone: lamp and statement first, then the links in two columns, then the logo.

### D. Quality bar
- Compare each finished scene with the first screen. If it is weaker than the first screen, redo it.
- Look at the full home page as one long picture at 1568 and 390 wide. Ask: is any part blank, repeated, tiled or template-like? Fix, then look again. At least two such passes, noted in BUILD-LOG.
- Adeel saw Next's "1 Issue" badge while you were working. Open each main page in development and clear every overlay issue, warning and hydration mismatch.
- Apply the new type, text sizes and no-underline hover to all 39 routes, including work screens.
