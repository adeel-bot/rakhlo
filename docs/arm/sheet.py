"""Packs the 14 rendered arms into one picture, 7 across. python3 sheet.py <folder> <out .webp>"""
import sys
import numpy as np
from PIL import Image, ImageFilter

W, H = 800, 540
sheet = Image.new("RGBA", (7 * 600, 2 * 405))
for i in range(14):
    raw = open(f"{sys.argv[1]}/arm0_{i * 3 - 0.5:g}.rgba", "rb").read()
    a = np.frombuffer(raw, np.uint8).reshape(H, W, 4)[::-1].astype(float)
    a = np.stack([np.asarray(Image.fromarray(a[..., c].astype("float32")).resize((600, 405), Image.LANCZOS)) for c in range(4)], -1)
    a = np.clip(a, 0, 255)
    # The shadow is soft anyway, so smoothing its grain makes the file much smaller.
    soft = np.asarray(Image.fromarray(a[..., 3].astype("uint8")).filter(ImageFilter.GaussianBlur(5))).astype(float)
    shadow = np.asarray(Image.fromarray(((a[..., 3] > 170) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))) == 0
    a[shadow, 3] = np.round(soft[shadow] / 3) * 3
    a[shadow, :3] = 0
    alpha = np.maximum(a[..., 3:], 1e-3)
    a[..., :3] = np.clip(a[..., :3] / alpha * 255, 0, 255)  # the renderer multiplies colour by alpha
    a[a[..., 3] < 1.5] = 0
    sheet.paste(Image.fromarray(a.astype("uint8"), "RGBA"), (i % 7 * 600, i // 7 * 405))
sheet.save(sys.argv[2], quality=78, alpha_quality=80, method=6)
