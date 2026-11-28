"""Resize a shop or food photo to WebP for the site, optionally blurring boxes (number plates, faces).

Needs Pillow:  pip install pillow
Usage:
  python tools/optimise-photo.py original.jpg img/name.webp --width 1100
  python tools/optimise-photo.py original.jpg img/name.webp --blur 0,1500,330,1700
  (blur box is left,top,right,bottom in the ORIGINAL photo's pixels; repeat --blur for more boxes)
"""
import argparse
from PIL import Image, ImageFilter, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("dst")
ap.add_argument("--width", type=int, default=1100)
ap.add_argument("--quality", type=int, default=70)
ap.add_argument("--blur", action="append", default=[])
a = ap.parse_args()

im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB")
for box in a.blur:
    b = tuple(int(v) for v in box.split(","))
    im.paste(im.crop(b).filter(ImageFilter.GaussianBlur(18)), b)
h = round(im.height * a.width / im.width)
im.resize((a.width, h), Image.LANCZOS).save(a.dst, "WEBP", quality=a.quality)
print(f"saved {a.dst} {a.width}x{h}")
