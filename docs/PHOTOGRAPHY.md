# Photography standard

Adeel: "the images seem to be of low quality". Every picture must hold up next to a real product campaign, at full size on his screen. This file wins over earlier image notes. The place, light direction, colours and products stay the same.

## Measured causes
| Problem | Measured |
|---|---|
| The skyline shelf is stretched | `ledge.webp` is 2172 px wide and drawn about 5481 px wide |
| Full-screen scenes are too small | generated at 1672x941, shown on screens of 1800 px and up |
| The first screen is enlarged | `counter.webp` says 2880x1620 but was scaled up from 1672x941, so it has no extra detail |
| Compressed twice | scenes are saved as WebP, then compressed again by Next at quality 75 |
| Flat pictures | everything equally sharp, light too even, weak contact shadows |

## 1. Real pixels
The built-in tool gives about 1.5 megapixels per picture, so spend them where the eye looks.
- **Never enlarge.** Drawn width x device pixel ratio must not be more than the real generated width. Check at 1568 wide with ratio 1.15, 1920 wide with ratio 1, and 390 wide with ratio 3. Scaling a file up does not count as detail.
- **Build large scenes from separately generated layers**, each using its full picture for one job:
  1. *Wall:* far behind, truly out of focus with soft light. Softness here is natural depth, so size is not a problem.
  2. *Stone:* the top and front edge as their own wide picture, sharp, with visible grain. For very wide shelves generate neighbouring sections by extending the previous one, with matching ends, blended in plain areas. No visible repeat or seam.
  3. *Products:* each one fills its own frame, so it is always shown smaller than its file.
- Products that own a scene (lamp, kettle, mug, turntable, headphones, parcel) get their own large masters, one product for each picture. Never crop them out of a group scene.
- Keep PNG masters outside `public/`. Export once: WebP quality 90 or higher, or AVIF of equal visual quality. No second compression. Serve sizes per device, so phones do not download desktop files.

## 2. Art direction for every prompt
Write each prompt as a photographer's brief and cover all of these. Save the final prompts in `docs/image-prompts.md`.
- **Composition:** one clear subject, planned empty space for the words, deliberate overlap and distance between things. Not everything lined up side by side.
- **Camera:** 85 to 100 mm product lens, slightly above the counter, the same height in every scene.
- **Focus:** sharpest on the front of the subject, the far edge and wall falling off softly.
- **Light:** one large window from the upper left, a soft fill from the right and clear light and dark sides so the form reads. The highlight shape must fit the material.
- **Shadow:** a tight dark contact line where it touches, then a softer shadow falling right. Slight reflection only on polished stone.
- **Material:** name the real surface: brushed steel grain, enamel edge wear, glaze pooling, canvas weave, leather pores, open wood grain, honed stone with fine pits.
- **Depth:** a foreground edge, the subject and a distant wall.
- **Colour:** neutral white balance, rich but not oversaturated, detail kept in highlights and blacks.
- **Truth:** correct proportions, straight verticals, small imperfections. No text, logos, extra parts, plastic smoothness, halos or glow.

## 3. Accept or reject
View every picture at 100% before using it. Reject it for soft or smeared texture, wrong anatomy, cut-out edges, light fringes, floating, wrong shadow direction or a plastic look. Generate at least 2 candidates for each scene layer and each scene-owning product, and keep the better one. Compare on the page beside the first screen, not alone.

## 4. Who does what
Astra is the art director: it writes the briefs, inspects and accepts. If your tools allow sub-agents, use a cheaper model for running the batch, exports and size checks. If not, do it yourself. The acceptance check is never handed to the cheaper model.

## Redo in this order
1. Stone and wall for the first screen, and the lamp
2. The long shelf for the skyline
3. The four hours
4. The open box
5. The seller side
6. The footer at night, lamp on and off with the exact same camera
7. Any of the 24 products that fails section 3 at the size shown on its product page
