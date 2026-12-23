"""Smaller copies of the photos, picked by the browser through srcset (js/render.js).

Run from anywhere after adding photos: python scripts/make-sizes.py
"""
from pathlib import Path
from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "assets" / "img"
OUT = IMG / "w480"


def save(src, out, width, quality=74):
    im = Image.open(src).convert("RGB")
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(out, "WEBP", quality=quality, method=6)
    print(f"{out.name}: {src.stat().st_size // 1024} -> {out.stat().st_size // 1024} KB")


OUT.mkdir(exist_ok=True)
for photo in sorted(IMG.glob("*.webp")):
    if not photo.name.startswith("mascot") and "-row" not in photo.name and photo.name != "tafilalt-grid.webp":
        # the Dactylo banner is shown cropped to its height, so it needs more width
        save(photo, OUT / photo.name, 960 if photo.name == "dactylo.webp" else 480)
save(IMG / "tafilalt-grid.webp", IMG / "tafilalt-grid-640.webp", 640)
save(IMG / "tafilalt-grid.webp", IMG / "tafilalt-grid-960.webp", 960)
