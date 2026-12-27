# The record player's arm

The arm in `web/public/gold.webp` is part of the photo, so it cannot move. This folder rebuilds it in 3D from the photo's own camera angle and light, and saves it as two small pictures that `web/components/turntable.tsx` uses:

- `web/public/arm-plate.webp`: a patch that removes the arm from the photo and leaves its base
- `web/public/arm-swing.webp`: 14 positions of the arm, 3 degrees apart

If `gold.webp` changes, measure the pivot again in `arm.glsl` and make both pictures again:

1. `node render.mjs <folder> 8 1 1100,515,130,135 4 0` and `python3 plate.py ../../web/public/gold.webp <folder>/arm1_0.rgba ../../web/public/arm-plate.webp`
2. `node render.mjs <folder> 8 0 1010,515,200,135 4 -0.5 2.5 5.5 8.5 11.5 14.5 17.5 20.5 23.5 26.5 29.5 32.5 35.5 38.5` and `python3 sheet.py <folder> ../../web/public/arm-swing.webp`

It needs Google Chrome, `playwright-core` (set `PLAYWRIGHT` to the folder that holds it) and Python with numpy and Pillow.
