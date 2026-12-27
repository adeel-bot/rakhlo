"""Removes the arm from gold.webp and puts the rendered base in its place.
python3 plate.py <photo> <base .rgba> <out .webp>. The patch covers the photo at 1100,515 to 1230,650."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

photo = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
X, Y, W, H = 1100, 515, 130, 135
p = photo[Y:Y + H, X:X + W].copy()
def at(x, y): return x - X, y - Y
# Wall, lid and back edge of the plinth: carry each row across from the right of the weight.
for y in range(520, 557):
    j = y - Y
    p[j, 1149 - X:1181 - X] = photo[y, 1181:1185].mean(0)
    if y >= 531:  # the right end of the hinge, without the glint of the weight
        p[j, 1141 - X:1150 - X] = photo[y, 1136:1140].mean(0)
    for x in range(1174, 1181):  # soften the join
        t = (x - 1174) / 7
        p[j, x - X] = p[j, x - X] * (1 - t) + photo[y, 1181] * t
# Top of the plinth: smooth fill from its own edges.
mask = Image.new("L", (W, H), 0)
d = ImageDraw.Draw(mask)
d.polygon([at(1122, 560), at(1141, 557), at(1200, 557), at(1206, 580), at(1206, 614), at(1190, 646), at(1158, 646), at(1140, 604), at(1122, 588)], fill=255)
m = np.asarray(mask) > 0
m[: 557 - Y] = False
fill = p.copy()
fill[m] = p[~m & (np.indices((H, W))[0] > 85)].mean(0)
for _ in range(6000):
    q = (np.roll(fill, 1, 0) + np.roll(fill, -1, 0) + np.roll(fill, 1, 1) + np.roll(fill, -1, 1)) / 4
    fill[m] = q[m]
rng = np.random.default_rng(1)
fill[m] += rng.normal(0, 1.1, (m.sum(), 1))
K = 4
big = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype("uint8")).resize((W * K, H * K), Image.LANCZOS)).astype(float) / 255
base = np.frombuffer(open(sys.argv[2], "rb").read(), np.uint8).reshape(H * K, W * K, 4)[::-1].astype(float) / 255
big = big * (1 - base[..., 3:]) + base[..., :3]
# Feathered border, so the patch melts into the photo.
a = Image.new("L", (W * K, H * K), 0)
ImageDraw.Draw(a).polygon([(v[0] * K, v[1] * K) for v in [at(1144, 519), at(1184, 519), at(1184, 556), at(1210, 560), at(1212, 618), at(1194, 647), at(1154, 647), at(1134, 606), at(1118, 592), at(1118, 566), at(1142, 556)]], fill=255)
a = a.filter(ImageFilter.GaussianBlur(5))
Image.merge("RGBA", (*Image.fromarray(np.clip(big * 255, 0, 255).astype("uint8")).split(), a)).save(sys.argv[3], quality=90, method=6)
